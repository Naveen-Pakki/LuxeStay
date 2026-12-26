package com.luxestay.dto;

import java.math.BigDecimal;

public record DashboardStatsResponse(
        long totalRooms,
        long availableRooms,
        long totalCustomers,
        long totalBookings,
        long pendingBookings,
        long confirmedBookings,
        long completedBookings,
        long cancelledBookings,
        long totalPayments,
        long successfulPayments,
        long pendingPayments,
        long failedPayments,
        long refundedPayments,
        BigDecimal totalCollectedAmount,
        BigDecimal pendingCashAmount
) {}
