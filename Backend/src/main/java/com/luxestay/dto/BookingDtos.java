package com.luxestay.dto;

import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.PaymentMethod;
import com.luxestay.enums.PaymentStatus;
import com.luxestay.enums.RoomCategory;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

public class BookingDtos {

    public record CreateBookingRequest(
            @NotNull(message = "Room ID is required.")
            Long roomId,

            @NotNull(message = "Check-in date is required.")
            LocalDate checkInDate,

            @NotNull(message = "Check-out date is required.")
            LocalDate checkOutDate,

            @NotNull(message = "Number of guests is required.")
            @Min(value = 1, message = "At least 1 guest is required.")
            Integer numGuests,

            @Size(max = 500, message = "Special requests must be under 500 characters.")
            String specialRequests,

            @Size(max = 80)
            String idempotencyKey
    ) {}

    public record UpdateBookingStatusRequest(
            @NotNull(message = "Booking status is required.")
            BookingStatus status
    ) {}

    public record BookingResponse(
            Long id,
            String bookingCode,
            Long userId,
            String customerName,
            String customerEmail,
            String customerPhone,
            Long roomId,
            String roomNumber,
            String roomName,
            RoomCategory roomCategory,
            String roomImageUrl,
            LocalDate checkInDate,
            LocalDate checkOutDate,
            Integer numGuests,
            Integer nights,
            BigDecimal pricePerNight,
            BigDecimal subtotalAmount,
            BigDecimal taxAmount,
            BigDecimal totalAmount,
            String specialRequests,
            BookingStatus status,
            PaymentStatus latestPaymentStatus,
            PaymentMethod latestPaymentMethod,
            String latestTransactionReference,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
