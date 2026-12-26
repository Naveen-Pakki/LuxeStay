package com.luxestay.service;

import com.luxestay.dto.BookingDtos.CreateBookingRequest;
import com.luxestay.entity.Booking;
import com.luxestay.entity.Room;
import com.luxestay.entity.User;
import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.Role;
import com.luxestay.enums.RoomCategory;
import com.luxestay.exception.BadRequestException;
import com.luxestay.exception.ConflictException;
import com.luxestay.repository.BookingRepository;
import com.luxestay.repository.PaymentRepository;
import com.luxestay.repository.RoomRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class BookingServiceUnitTest {

    @Mock private BookingRepository bookingRepository;
    @Mock private RoomRepository roomRepository;
    @Mock private PaymentRepository paymentRepository;
    @Mock private UserService userService;

    @InjectMocks private BookingService bookingService;

    private User customer;
    private Room room;

    @BeforeEach
    void setUp() {
        ReflectionTestUtils.setField(bookingService, "taxRate", new BigDecimal("0.12"));
        customer = User.builder().id(1L).fullName("Priya Nair").email("priya@example.com").role(Role.CUSTOMER).build();
        room = Room.builder().id(10L).roomNumber("401").name("Ocean Suite").category(RoomCategory.SUITE)
                .capacity(2).pricePerNight(new BigDecimal("15000.00")).available(true).build();
    }

    @Test
    void rejectsWhenGuestsExceedRoomCapacity() {
        when(userService.getByEmail("priya@example.com")).thenReturn(customer);
        when(roomRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(room));

        CreateBookingRequest req = new CreateBookingRequest(
                10L, LocalDate.now().plusDays(1), LocalDate.now().plusDays(3), 4, null, null
        );
        assertThatThrownBy(() -> bookingService.createBooking("priya@example.com", req, null))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("exceeds room capacity");
    }

    @Test
    void rejectsWhenCheckOutNotAfterCheckIn() {
        when(userService.getByEmail("priya@example.com")).thenReturn(customer);
        LocalDate sameDay = LocalDate.now().plusDays(2);
        CreateBookingRequest req = new CreateBookingRequest(10L, sameDay, sameDay, 1, null, null);

        assertThatThrownBy(() -> bookingService.createBooking("priya@example.com", req, null))
                .isInstanceOf(BadRequestException.class)
                .hasMessageContaining("after check-in");
    }

    @Test
    void rejectsWhenOverlappingBookingExists() {
        when(userService.getByEmail("priya@example.com")).thenReturn(customer);
        when(roomRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(room));
        when(bookingRepository.existsOverlappingBooking(
                eq(10L), any(), any(), eq(BookingService.BLOCKING_STATUSES)
        )).thenReturn(true);

        CreateBookingRequest req = new CreateBookingRequest(
                10L, LocalDate.now().plusDays(1), LocalDate.now().plusDays(4), 2, null, null
        );
        assertThatThrownBy(() -> bookingService.createBooking("priya@example.com", req, null))
                .isInstanceOf(ConflictException.class);
    }

    @Test
    void calculatesTotalCorrectlyOnValidBooking() {
        when(userService.getByEmail("priya@example.com")).thenReturn(customer);
        when(roomRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(room));
        when(bookingRepository.existsOverlappingBooking(any(), any(), any(), any())).thenReturn(false);
        when(bookingRepository.save(any(Booking.class))).thenAnswer(inv -> {
            Booking b = inv.getArgument(0);
            b.setId(77L);
            return b;
        });
        when(paymentRepository.findTopByBookingIdOrderByCreatedAtDesc(77L)).thenReturn(Optional.empty());

        CreateBookingRequest req = new CreateBookingRequest(
                10L, LocalDate.now().plusDays(1), LocalDate.now().plusDays(3), 2, "Early check-in", null
        );
        var resp = bookingService.createBooking("priya@example.com", req, null);
        assertThat(resp.nights()).isEqualTo(2);
        assertThat(resp.subtotalAmount()).isEqualByComparingTo("30000.00");
        assertThat(resp.taxAmount()).isEqualByComparingTo("3600.00");
        assertThat(resp.totalAmount()).isEqualByComparingTo("33600.00");
        assertThat(resp.status()).isEqualTo(BookingStatus.PENDING_PAYMENT);
    }
}
