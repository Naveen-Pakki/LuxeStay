package com.luxestay.service;

import com.luxestay.dto.DashboardStatsResponse;
import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.PaymentStatus;
import com.luxestay.enums.Role;
import com.luxestay.repository.BookingRepository;
import com.luxestay.repository.PaymentRepository;
import com.luxestay.repository.RoomRepository;
import com.luxestay.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    @Transactional(readOnly = true)
    public DashboardStatsResponse getStats() {
        return new DashboardStatsResponse(
                roomRepository.count(),
                roomRepository.countByAvailableTrue(),
                userRepository.countByRole(Role.CUSTOMER),
                bookingRepository.count(),
                bookingRepository.countByStatus(BookingStatus.PENDING_PAYMENT),
                bookingRepository.countByStatus(BookingStatus.CONFIRMED),
                bookingRepository.countByStatus(BookingStatus.COMPLETED),
                bookingRepository.countByStatus(BookingStatus.CANCELLED),
                paymentRepository.count(),
                paymentRepository.countByStatus(PaymentStatus.SUCCESS),
                paymentRepository.countByStatus(PaymentStatus.PENDING),
                paymentRepository.countByStatus(PaymentStatus.FAILED),
                paymentRepository.countByStatus(PaymentStatus.REFUNDED),
                paymentRepository.sumAmountByStatus(PaymentStatus.SUCCESS),
                paymentRepository.sumAmountByStatus(PaymentStatus.PENDING)
        );
    }
}
