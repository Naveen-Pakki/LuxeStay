package com.luxestay.dto;

import com.luxestay.enums.PaymentMethod;
import com.luxestay.enums.PaymentStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PaymentDtos {

    public record InitiatePaymentRequest(
            @NotNull(message = "Booking ID is required.")
            Long bookingId,

            @NotNull(message = "Payment method is required.")
            PaymentMethod method,

            @Size(max = 255)
            String notes
    ) {}

    public record SimulatePaymentRequest(
            @Size(max = 255)
            String notes
    ) {}

    public record PaymentResponse(
            Long id,
            String transactionReference,
            Long bookingId,
            String bookingCode,
            String customerName,
            String customerEmail,
            BigDecimal amount,
            PaymentMethod method,
            PaymentStatus status,
            String notes,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
