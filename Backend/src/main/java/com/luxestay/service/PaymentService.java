package com.luxestay.service;

import com.luxestay.dto.PaymentDtos.*;
import com.luxestay.entity.Booking;
import com.luxestay.entity.Payment;
import com.luxestay.entity.User;
import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.PaymentMethod;
import com.luxestay.enums.PaymentStatus;
import com.luxestay.enums.Role;
import com.luxestay.exception.BadRequestException;
import com.luxestay.exception.ConflictException;
import com.luxestay.exception.ForbiddenException;
import com.luxestay.exception.ResourceNotFoundException;
import com.luxestay.repository.BookingRepository;
import com.luxestay.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserService userService;

    /**
     * Initiates a simulated payment record. Never accepts or stores real card/UPI/bank details.
     */
    @Transactional
    public PaymentResponse initiatePayment(String requesterEmail, InitiatePaymentRequest request) {
        User requester = userService.getByEmail(requesterEmail);
        Booking booking = bookingRepository.findByIdWithDetails(request.bookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking not found with ID: " + request.bookingId()));

        if (requester.getRole() != Role.ADMIN && !booking.getUser().getId().equals(requester.getId())) {
            throw new ForbiddenException("You do not have permission to initiate payment for this booking.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Cannot pay for a cancelled booking.");
        }
        if (booking.getStatus() == BookingStatus.CONFIRMED || booking.getStatus() == BookingStatus.COMPLETED) {
            throw new ConflictException("This booking has already been paid and confirmed.");
        }

        String prefix = request.method() == PaymentMethod.CASH ? "LXS-CASH-" : "LXS-TXN-";
        String ref = prefix + UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();

        String defaultNote = switch (request.method()) {
            case UPI -> "Simulated UPI payment initiated — awaiting test confirmation.";
            case CARD -> "Simulated Card payment initiated — no card details collected.";
            case CASH -> "Cash payment selected — pending receipt confirmation by Admin.";
        };

        Payment payment = Payment.builder()
                .transactionReference(ref)
                .booking(booking)
                .amount(booking.getTotalAmount())
                .method(request.method())
                .status(PaymentStatus.PENDING)
                .notes(request.notes() != null && !request.notes().isBlank() ? request.notes().trim() : defaultNote)
                .build();

        return toResponse(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentResponse simulateSuccess(Long paymentId, String requesterEmail, String note) {
        User requester = userService.getByEmail(requesterEmail);
        Payment payment = paymentRepository.findByIdWithDetails(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));

        Booking booking = payment.getBooking();
        if (requester.getRole() != Role.ADMIN && !booking.getUser().getId().equals(requester.getId())) {
            throw new ForbiddenException("You do not have permission to update this payment.");
        }
        if (payment.getMethod() == PaymentMethod.CASH && requester.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Cash payments remain PENDING until an administrator marks them as received.");
        }
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Cannot confirm payment for a cancelled booking.");
        }
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            return toResponse(payment);
        }

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setNotes(note != null && !note.isBlank()
                ? note.trim()
                : "Simulated " + payment.getMethod().name() + " payment succeeded.");

        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
        return toResponse(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentResponse simulateFailure(Long paymentId, String requesterEmail, String note) {
        User requester = userService.getByEmail(requesterEmail);
        Payment payment = paymentRepository.findByIdWithDetails(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));

        Booking booking = payment.getBooking();
        if (requester.getRole() != Role.ADMIN && !booking.getUser().getId().equals(requester.getId())) {
            throw new ForbiddenException("You do not have permission to update this payment.");
        }
        if (payment.getStatus() == PaymentStatus.SUCCESS) {
            throw new ConflictException("A successful payment cannot be marked as failed.");
        }

        payment.setStatus(PaymentStatus.FAILED);
        payment.setNotes(note != null && !note.isBlank()
                ? note.trim()
                : "Simulated " + payment.getMethod().name() + " payment failure (test scenario).");

        // Ensure booking stays PENDING_PAYMENT (never CONFIRMED on failed payment)
        if (booking.getStatus() == BookingStatus.CONFIRMED) {
            booking.setStatus(BookingStatus.PENDING_PAYMENT);
            bookingRepository.save(booking);
        }
        return toResponse(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentResponse markCashReceived(Long paymentId) {
        Payment payment = paymentRepository.findByIdWithDetails(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + paymentId));
        if (payment.getMethod() != PaymentMethod.CASH) {
            throw new BadRequestException("Only CASH payments can be marked as received via this endpoint.");
        }
        Booking booking = payment.getBooking();
        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new BadRequestException("Cannot mark payment received for a cancelled booking.");
        }
        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setNotes("Cash payment confirmed as received by Admin.");
        booking.setStatus(BookingStatus.CONFIRMED);
        bookingRepository.save(booking);
        return toResponse(paymentRepository.save(payment));
    }

    @Transactional(readOnly = true)
    public PaymentResponse getPaymentById(Long id, String requesterEmail) {
        User requester = userService.getByEmail(requesterEmail);
        Payment payment = paymentRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found with ID: " + id));
        if (requester.getRole() != Role.ADMIN && !payment.getBooking().getUser().getId().equals(requester.getId())) {
            throw new ForbiddenException("You do not have permission to view this payment.");
        }
        return toResponse(payment);
    }

    @Transactional(readOnly = true)
    public List<PaymentResponse> getAllPayments(PaymentMethod methodFilter, PaymentStatus statusFilter) {
        return paymentRepository.findAllWithDetails().stream()
                .filter(p -> methodFilter == null || p.getMethod() == methodFilter)
                .filter(p -> statusFilter == null || p.getStatus() == statusFilter)
                .map(this::toResponse)
                .toList();
    }

    private PaymentResponse toResponse(Payment p) {
        return new PaymentResponse(
                p.getId(),
                p.getTransactionReference(),
                p.getBooking().getId(),
                p.getBooking().getBookingCode(),
                p.getBooking().getUser().getFullName(),
                p.getBooking().getUser().getEmail(),
                p.getAmount(),
                p.getMethod(),
                p.getStatus(),
                p.getNotes(),
                p.getCreatedAt(),
                p.getUpdatedAt()
        );
    }
}
