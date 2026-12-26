package com.luxestay.controller;

import com.luxestay.dto.AuthDtos.UserResponse;
import com.luxestay.dto.BookingDtos.BookingResponse;
import com.luxestay.dto.BookingDtos.UpdateBookingStatusRequest;
import com.luxestay.dto.DashboardStatsResponse;
import com.luxestay.dto.PaymentDtos.PaymentResponse;
import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.PaymentMethod;
import com.luxestay.enums.PaymentStatus;
import com.luxestay.service.BookingService;
import com.luxestay.service.DashboardService;
import com.luxestay.service.PaymentService;
import com.luxestay.service.UserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
@RequiredArgsConstructor
public class AdminController {

    private final DashboardService dashboardService;
    private final BookingService bookingService;
    private final UserService userService;
    private final PaymentService paymentService;

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardStatsResponse> getDashboardStats() {
        return ResponseEntity.ok(dashboardService.getStats());
    }

    @GetMapping("/bookings")
    public ResponseEntity<List<BookingResponse>> getAllBookings(
            @RequestParam(required = false) BookingStatus status,
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(bookingService.getAllBookings(status, search));
    }

    @PatchMapping("/bookings/{id}/status")
    public ResponseEntity<BookingResponse> updateBookingStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateBookingStatusRequest request
    ) {
        return ResponseEntity.ok(bookingService.adminUpdateStatus(id, request.status()));
    }

    @GetMapping("/customers")
    public ResponseEntity<List<UserResponse>> getAllCustomers(
            @RequestParam(required = false) String search
    ) {
        return ResponseEntity.ok(userService.getAllCustomers(search));
    }

    @GetMapping("/customers/{id}/bookings")
    public ResponseEntity<List<BookingResponse>> getCustomerBookings(@PathVariable Long id) {
        return ResponseEntity.ok(bookingService.getBookingsForCustomer(id));
    }

    @GetMapping("/payments")
    public ResponseEntity<List<PaymentResponse>> getAllPayments(
            @RequestParam(required = false) PaymentMethod method,
            @RequestParam(required = false) PaymentStatus status
    ) {
        return ResponseEntity.ok(paymentService.getAllPayments(method, status));
    }

    @PatchMapping("/payments/{id}/mark-received")
    public ResponseEntity<PaymentResponse> markCashReceived(@PathVariable Long id) {
        return ResponseEntity.ok(paymentService.markCashReceived(id));
    }
}
