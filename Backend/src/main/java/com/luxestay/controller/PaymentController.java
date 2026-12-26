package com.luxestay.controller;

import com.luxestay.dto.PaymentDtos.*;
import com.luxestay.service.PaymentService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/initiate")
    public ResponseEntity<PaymentResponse> initiate(
            Authentication auth,
            @Valid @RequestBody InitiatePaymentRequest request
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(paymentService.initiatePayment(auth.getName(), request));
    }

    @PostMapping("/{id}/simulate-success")
    public ResponseEntity<PaymentResponse> simulateSuccess(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody(required = false) SimulatePaymentRequest request
    ) {
        String note = request != null ? request.notes() : null;
        return ResponseEntity.ok(paymentService.simulateSuccess(id, auth.getName(), note));
    }

    @PostMapping("/{id}/simulate-failure")
    public ResponseEntity<PaymentResponse> simulateFailure(
            @PathVariable Long id,
            Authentication auth,
            @RequestBody(required = false) SimulatePaymentRequest request
    ) {
        String note = request != null ? request.notes() : null;
        return ResponseEntity.ok(paymentService.simulateFailure(id, auth.getName(), note));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PaymentResponse> getPaymentById(@PathVariable Long id, Authentication auth) {
        return ResponseEntity.ok(paymentService.getPaymentById(id, auth.getName()));
    }
}
