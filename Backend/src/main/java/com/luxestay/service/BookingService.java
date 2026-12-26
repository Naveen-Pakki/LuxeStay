package com.luxestay.service;

import com.luxestay.dto.BookingDtos.*;
import com.luxestay.entity.Booking;
import com.luxestay.entity.Payment;
import com.luxestay.entity.Room;
import com.luxestay.entity.User;
import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.PaymentStatus;
import com.luxestay.enums.Role;
import com.luxestay.exception.BadRequestException;
import com.luxestay.exception.ConflictException;
import com.luxestay.exception.ForbiddenException;
import com.luxestay.exception.ResourceNotFoundException;
import com.luxestay.repository.BookingRepository;
import com.luxestay.repository.PaymentRepository;
import com.luxestay.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Year;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingService {

    public static final List<BookingStatus> BLOCKING_STATUSES =
            List.of(BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED);

    private final BookingRepository bookingRepository;
    private final RoomRepository roomRepository;
    private final PaymentRepository paymentRepository;
    private final UserService userService;

    @Value("${luxestay.tax-rate:0.12}")
    private BigDecimal taxRate;

    @Transactional
    public BookingResponse createBooking(String customerEmail, CreateBookingRequest request, String headerIdempotencyKey) {
        User customer = userService.getByEmail(customerEmail);

        // Prevent duplicate submissions via idempotency key
        String idemKey = firstNonBlank(request.idempotencyKey(), headerIdempotencyKey);
        if (idemKey != null) {
            Optional<Booking> existing = bookingRepository.findByIdempotencyKey(idemKey);
            if (existing.isPresent()) {
                Booking found = existing.get();
                if (!found.getUser().getId().equals(customer.getId())) {
                    throw new ConflictException("Duplicate idempotency key.");
                }
                return toResponse(found);
            }
        }

        validateDates(request.checkInDate(), request.checkOutDate());

        // Acquire pessimistic write lock on the room row to prevent race-condition double bookings
        Room room = roomRepository.findByIdForUpdate(request.roomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + request.roomId()));

        if (!Boolean.TRUE.equals(room.getAvailable())) {
            throw new BadRequestException("This room is currently disabled and unavailable for booking.");
        }
        if (request.numGuests() < 1 || request.numGuests() > room.getCapacity()) {
            throw new BadRequestException(
                    "Number of guests (" + request.numGuests() + ") exceeds room capacity (" + room.getCapacity() + ")."
            );
        }

        boolean conflict = bookingRepository.existsOverlappingBooking(
                room.getId(),
                request.checkInDate(),
                request.checkOutDate(),
                BLOCKING_STATUSES
        );
        if (conflict) {
            throw new ConflictException(
                    "Room " + room.getRoomNumber() + " is already reserved or awaiting payment for the selected dates."
            );
        }

        int nights = (int) ChronoUnit.DAYS.between(request.checkInDate(), request.checkOutDate());
        BigDecimal subtotal = room.getPricePerNight()
                .multiply(BigDecimal.valueOf(nights))
                .setScale(2, RoundingMode.HALF_UP);
        BigDecimal tax = subtotal.multiply(taxRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal total = subtotal.add(tax).setScale(2, RoundingMode.HALF_UP);

        Booking booking = Booking.builder()
                .bookingCode(generateBookingCode())
                .user(customer)
                .room(room)
                .checkInDate(request.checkInDate())
                .checkOutDate(request.checkOutDate())
                .numGuests(request.numGuests())
                .nights(nights)
                .pricePerNight(room.getPricePerNight())
                .subtotalAmount(subtotal)
                .taxAmount(tax)
                .totalAmount(total)
                .specialRequests(request.specialRequests() != null ? request.specialRequests().trim() : null)
                .status(BookingStatus.PENDING_PAYMENT)
                .idempotencyKey(idemKey)
                .build();

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getMyBookings(String customerEmail) {
        User customer = userService.getByEmail(customerEmail);
        return toResponseList(bookingRepository.findByUserIdWithDetails(customer.getId()));
    }

    @Transactional(readOnly = true)
    public BookingResponse getBookingById(Long id, String requesterEmail) {
        User requester = userService.getByEmail(requesterEmail);
        Booking booking = bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));
        if (requester.getRole() != Role.ADMIN && !booking.getUser().getId().equals(requester.getId())) {
            throw new ForbiddenException("You do not have permission to view this booking.");
        }
        return toResponse(booking);
    }

    @Transactional
    public BookingResponse cancelBooking(Long id, String requesterEmail) {
        User requester = userService.getByEmail(requesterEmail);
        Booking booking = bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

        if (requester.getRole() != Role.ADMIN && !booking.getUser().getId().equals(requester.getId())) {
            throw new ForbiddenException("You do not have permission to cancel this booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("This booking is already cancelled.");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new BadRequestException("Completed bookings cannot be cancelled.");
        }
        if (requester.getRole() != Role.ADMIN && booking.getCheckInDate().isBefore(LocalDate.now())) {
            throw new BadRequestException("Past check-in bookings cannot be cancelled online.");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        bookingRepository.save(booking);

        // Simulated refund / release for associated payment records
        List<Payment> payments = paymentRepository.findByBookingIdOrderByCreatedAtDesc(booking.getId());
        for (Payment p : payments) {
            if (p.getStatus() == PaymentStatus.SUCCESS) {
                p.setStatus(PaymentStatus.REFUNDED);
                p.setNotes("Simulated refund issued due to booking cancellation.");
                paymentRepository.save(p);
            } else if (p.getStatus() == PaymentStatus.PENDING) {
                p.setStatus(PaymentStatus.FAILED);
                p.setNotes("Payment cancelled because booking was cancelled.");
                paymentRepository.save(p);
            }
        }
        return toResponse(booking);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getAllBookings(BookingStatus statusFilter, String search) {
        List<Booking> filtered = bookingRepository.findAllWithDetails().stream()
                .filter(b -> statusFilter == null || b.getStatus() == statusFilter)
                .filter(b -> {
                    if (search == null || search.isBlank()) return true;
                    String q = search.trim().toLowerCase();
                    return b.getBookingCode().toLowerCase().contains(q)
                            || b.getUser().getFullName().toLowerCase().contains(q)
                            || b.getUser().getEmail().toLowerCase().contains(q)
                            || b.getRoom().getName().toLowerCase().contains(q)
                            || b.getRoom().getRoomNumber().toLowerCase().contains(q);
                })
                .toList();
        return toResponseList(filtered);
    }

    @Transactional(readOnly = true)
    public List<BookingResponse> getBookingsForCustomer(Long userId) {
        return toResponseList(bookingRepository.findByUserIdWithDetails(userId));
    }

    @Transactional
    public BookingResponse adminUpdateStatus(Long id, BookingStatus targetStatus) {
        Booking booking = bookingRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + id));

        if (targetStatus == BookingStatus.CONFIRMED || targetStatus == BookingStatus.PENDING_PAYMENT) {
            boolean overlap = bookingRepository.existsOverlappingBookingExcluding(
                    booking.getRoom().getId(),
                    booking.getId(),
                    booking.getCheckInDate(),
                    booking.getCheckOutDate(),
                    BLOCKING_STATUSES
            );
            if (overlap) {
                throw new ConflictException("Cannot transition status: overlapping active booking exists for this room.");
            }
        }

        booking.setStatus(targetStatus);
        if (targetStatus == BookingStatus.CANCELLED) {
            List<Payment> payments = paymentRepository.findByBookingIdOrderByCreatedAtDesc(booking.getId());
            for (Payment p : payments) {
                if (p.getStatus() == PaymentStatus.SUCCESS) {
                    p.setStatus(PaymentStatus.REFUNDED);
                    p.setNotes("Simulated refund issued by admin cancellation.");
                    paymentRepository.save(p);
                } else if (p.getStatus() == PaymentStatus.PENDING) {
                    p.setStatus(PaymentStatus.FAILED);
                    p.setNotes("Payment cancelled by admin.");
                    paymentRepository.save(p);
                }
            }
        }
        return toResponse(bookingRepository.save(booking));
    }

    private void validateDates(LocalDate checkIn, LocalDate checkOut) {
        if (checkIn == null || checkOut == null) {
            throw new BadRequestException("Check-in and check-out dates are required.");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new BadRequestException("Past dates cannot be selected for check-in.");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new BadRequestException("Check-out date must be after check-in date.");
        }
    }

    private String generateBookingCode() {
        String shortUuid = UUID.randomUUID().toString().replace("-", "").substring(0, 6).toUpperCase();
        return "LS-" + Year.now().getValue() + "-" + shortUuid;
    }

    private String firstNonBlank(String a, String b) {
        if (a != null && !a.isBlank()) return a.trim();
        if (b != null && !b.isBlank()) return b.trim();
        return null;
    }

    private List<BookingResponse> toResponseList(List<Booking> bookings) {
        if (bookings.isEmpty()) {
            return List.of();
        }
        List<Long> bookingIds = bookings.stream().map(Booking::getId).toList();
        java.util.Map<Long, Payment> latestByBooking = new java.util.HashMap<>();
        for (Payment p : paymentRepository.findByBookingIdInOrderByCreatedAtDesc(bookingIds)) {
            latestByBooking.putIfAbsent(p.getBooking().getId(), p);
        }
        return bookings.stream()
                .map(b -> toResponse(b, Optional.ofNullable(latestByBooking.get(b.getId()))))
                .toList();
    }

    public BookingResponse toResponse(Booking b) {
        return toResponse(b, paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(b.getId()));
    }

    private BookingResponse toResponse(Booking b, Optional<Payment> latestOpt) {
        return new BookingResponse(
                b.getId(),
                b.getBookingCode(),
                b.getUser().getId(),
                b.getUser().getFullName(),
                b.getUser().getEmail(),
                b.getUser().getPhone(),
                b.getRoom().getId(),
                b.getRoom().getRoomNumber(),
                b.getRoom().getName(),
                b.getRoom().getCategory(),
                b.getRoom().getImageUrl(),
                b.getCheckInDate(),
                b.getCheckOutDate(),
                b.getNumGuests(),
                b.getNights(),
                b.getPricePerNight(),
                b.getSubtotalAmount(),
                b.getTaxAmount(),
                b.getTotalAmount(),
                b.getSpecialRequests(),
                b.getStatus(),
                latestOpt.map(Payment::getStatus).orElse(null),
                latestOpt.map(Payment::getMethod).orElse(null),
                latestOpt.map(Payment::getTransactionReference).orElse(null),
                b.getCreatedAt(),
                b.getUpdatedAt()
        );
    }
}
