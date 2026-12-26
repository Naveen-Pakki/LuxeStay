package com.luxestay;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.luxestay.dto.AuthDtos.LoginRequest;
import com.luxestay.dto.AuthDtos.RegisterRequest;
import com.luxestay.dto.BookingDtos.CreateBookingRequest;
import com.luxestay.dto.PaymentDtos.InitiatePaymentRequest;
import com.luxestay.dto.RoomDtos.RoomRequest;
import com.luxestay.enums.PaymentMethod;
import com.luxestay.enums.RoomCategory;
import com.luxestay.repository.BookingRepository;
import com.luxestay.repository.PaymentRepository;
import com.luxestay.repository.RoomRepository;
import com.luxestay.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class LuxeStayIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;
    @Autowired private PaymentRepository paymentRepository;
    @Autowired private BookingRepository bookingRepository;
    @Autowired private RoomRepository roomRepository;
    @Autowired private UserRepository userRepository;

    private String adminToken;
    private String customerToken;
    private Long roomId;

    @BeforeEach
    void setUp() throws Exception {
        paymentRepository.deleteAll();
        bookingRepository.deleteAll();
        roomRepository.deleteAll();
        userRepository.findByEmailIgnoreCase("guest@example.com").ifPresent(userRepository::delete);
        userRepository.findByEmailIgnoreCase("other@example.com").ifPresent(userRepository::delete);

        adminToken = loginAndGetToken("/api/auth/admin/login", "admin@luxestay.com", "TestAdminPassword123!");

        RegisterRequest register = new RegisterRequest(
                "Aarav Mehta", "guest@example.com", "+91 98765 43210",
                "Secret123!", "Secret123!", "Mumbai"
        );
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(register)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.user.role").value("CUSTOMER"))
                .andReturn();
        customerToken = objectMapper.readTree(regRes.getResponse().getContentAsString()).get("token").asText();

        RoomRequest roomReq = new RoomRequest(
                "301", "Royal Deluxe", RoomCategory.DELUXE,
                "Spacious deluxe room with warm navy and gold finishes.",
                "Wi-Fi,King Bed,AC,Smart TV",
                2, 500, "1 King Bed",
                new BigDecimal("10000.00"),
                "/images/room-deluxe-king.jpg",
                true, true
        );
        MvcResult roomRes = mockMvc.perform(post("/api/rooms")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(roomReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.roomNumber").value("301"))
                .andReturn();
        roomId = objectMapper.readTree(roomRes.getResponse().getContentAsString()).get("id").asLong();
    }

    @Test
    void customerRegistrationAndLoginWorkAndRejectDuplicates() throws Exception {
        // Duplicate registration rejected
        RegisterRequest dup = new RegisterRequest(
                "Dup User", "guest@example.com", "+91 90000 00000",
                "Secret123!", "Secret123!", "Delhi"
        );
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(dup)))
                .andExpect(status().isConflict());

        // Customer login works
        String token = loginAndGetToken("/api/auth/login", "guest@example.com", "Secret123!");
        assertThat(token).isNotBlank();
    }

    @Test
    void authorizationStrictlySeparatesCustomerAndAdmin() throws Exception {
        // Unauthenticated cannot access bookings or admin dashboard
        mockMvc.perform(get("/api/bookings/my")).andExpect(status().isUnauthorized());
        mockMvc.perform(get("/api/admin/dashboard")).andExpect(status().isUnauthorized());

        // Customer cannot access admin endpoints or mutate rooms
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        RoomRequest forbiddenRoom = new RoomRequest(
                "999", "Hack Room", RoomCategory.SINGLE,
                "Should fail", "Wi-Fi", 1, 200, "Single",
                new BigDecimal("1000.00"), "/images/room-garden-twin.jpg", true, false
        );
        mockMvc.perform(post("/api/rooms")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(forbiddenRoom)))
                .andExpect(status().isForbidden());

        // Admin can access dashboard stats
        mockMvc.perform(get("/api/admin/dashboard")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalRooms").value(1))
                .andExpect(jsonPath("$.totalCustomers").value(1));
    }

    @Test
    void adminRoomCrudAndAvailabilitySearchWork() throws Exception {
        LocalDate checkIn = LocalDate.now().plusDays(2);
        LocalDate checkOut = LocalDate.now().plusDays(4);

        mockMvc.perform(get("/api/rooms/available")
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString())
                        .param("guests", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // Update room
        RoomRequest update = new RoomRequest(
                "301", "Royal Deluxe Updated", RoomCategory.DELUXE,
                "Updated description.", "Wi-Fi,King Bed,Balcony",
                3, 550, "1 King Bed",
                new BigDecimal("11500.00"), "/images/room-deluxe-king.jpg", true, true
        );
        mockMvc.perform(put("/api/rooms/" + roomId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(update)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Royal Deluxe Updated"))
                .andExpect(jsonPath("$.capacity").value(3));

        // Toggle unavailable removes room from availability search
        mockMvc.perform(patch("/api/rooms/" + roomId + "/toggle-availability")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.available").value(false));

        mockMvc.perform(get("/api/rooms/available")
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString())
                        .param("guests", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(0));

        // Delete room
        mockMvc.perform(delete("/api/rooms/" + roomId)
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());
    }

    @Test
    void bookingDateValidationAndConflictPreventionWork() throws Exception {
        LocalDate past = LocalDate.now().minusDays(2);
        LocalDate checkIn = LocalDate.now().plusDays(3);
        LocalDate checkOut = LocalDate.now().plusDays(6);

        // Past check-in rejected
        CreateBookingRequest pastReq = new CreateBookingRequest(
                roomId, past, checkOut, 2, null, null
        );
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(pastReq)))
                .andExpect(status().isBadRequest());

        // Valid booking succeeds with calculated total (3 nights * 10000 + 12% GST = 33600)
        CreateBookingRequest validReq = new CreateBookingRequest(
                roomId, checkIn, checkOut, 2, "Quiet floor", "idem-key-1"
        );
        MvcResult bookingRes = mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReq)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nights").value(3))
                .andExpect(jsonPath("$.totalAmount").value(33600.0))
                .andExpect(jsonPath("$.status").value("PENDING_PAYMENT"))
                .andReturn();
        Long firstId = objectMapper.readTree(bookingRes.getResponse().getContentAsString()).get("id").asLong();

        // Duplicate idempotency key returns same booking (no duplicate row)
        MvcResult dupIdem = mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(validReq)))
                .andExpect(status().isCreated())
                .andReturn();
        assertThat(objectMapper.readTree(dupIdem.getResponse().getContentAsString()).get("id").asLong())
                .isEqualTo(firstId);

        // Overlapping booking rejected with 409 Conflict
        CreateBookingRequest overlapReq = new CreateBookingRequest(
                roomId, checkIn.plusDays(1), checkOut.plusDays(1), 1, null, "idem-key-2"
        );
        mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(overlapReq)))
                .andExpect(status().isConflict());
    }

    @Test
    void paymentSuccessFailureCashAndCancellationFlowWork() throws Exception {
        LocalDate checkIn = LocalDate.now().plusDays(5);
        LocalDate checkOut = LocalDate.now().plusDays(7);

        // Create booking
        CreateBookingRequest bookingReq = new CreateBookingRequest(
                roomId, checkIn, checkOut, 2, null, "pay-flow-1"
        );
        MvcResult bkRes = mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(bookingReq)))
                .andExpect(status().isCreated())
                .andReturn();
        Long bookingId = objectMapper.readTree(bkRes.getResponse().getContentAsString()).get("id").asLong();

        // 1. Initiate Card payment and simulate FAILURE -> booking remains PENDING_PAYMENT
        InitiatePaymentRequest cardInit = new InitiatePaymentRequest(bookingId, PaymentMethod.CARD, null);
        MvcResult failInitRes = mockMvc.perform(post("/api/payments/initiate")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cardInit)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();
        Long failPayId = objectMapper.readTree(failInitRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/payments/" + failPayId + "/simulate-failure")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("FAILED"));

        mockMvc.perform(get("/api/bookings/" + bookingId)
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PENDING_PAYMENT"));

        // 2. Initiate UPI payment and simulate SUCCESS -> booking becomes CONFIRMED
        InitiatePaymentRequest upiInit = new InitiatePaymentRequest(bookingId, PaymentMethod.UPI, null);
        MvcResult okInitRes = mockMvc.perform(post("/api/payments/initiate")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(upiInit)))
                .andExpect(status().isCreated())
                .andReturn();
        Long okPayId = objectMapper.readTree(okInitRes.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(post("/api/payments/" + okPayId + "/simulate-success")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"));

        mockMvc.perform(get("/api/bookings/" + bookingId)
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));

        // 3. Cancel confirmed booking -> booking CANCELLED, payment REFUNDED, room released
        mockMvc.perform(patch("/api/bookings/" + bookingId + "/cancel")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"))
                .andExpect(jsonPath("$.latestPaymentStatus").value("REFUNDED"));

        mockMvc.perform(get("/api/rooms/available")
                        .param("checkIn", checkIn.toString())
                        .param("checkOut", checkOut.toString())
                        .param("guests", "2"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1));

        // 4. Cash payment stays PENDING until Admin marks received
        CreateBookingRequest cashBk = new CreateBookingRequest(
                roomId, checkIn.plusDays(5), checkOut.plusDays(5), 2, null, "cash-flow-1"
        );
        MvcResult cashBkRes = mockMvc.perform(post("/api/bookings")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cashBk)))
                .andExpect(status().isCreated())
                .andReturn();
        Long cashBookingId = objectMapper.readTree(cashBkRes.getResponse().getContentAsString()).get("id").asLong();

        InitiatePaymentRequest cashInit = new InitiatePaymentRequest(cashBookingId, PaymentMethod.CASH, null);
        MvcResult cashPayRes = mockMvc.perform(post("/api/payments/initiate")
                        .header("Authorization", "Bearer " + customerToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(cashInit)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PENDING"))
                .andReturn();
        Long cashPayId = objectMapper.readTree(cashPayRes.getResponse().getContentAsString()).get("id").asLong();

        // Customer forbidden from confirming cash receipt
        mockMvc.perform(post("/api/payments/" + cashPayId + "/simulate-success")
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isForbidden());

        // Admin marks cash received -> SUCCESS & booking CONFIRMED
        mockMvc.perform(patch("/api/admin/payments/" + cashPayId + "/mark-received")
                        .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SUCCESS"));

        mockMvc.perform(get("/api/bookings/" + cashBookingId)
                        .header("Authorization", "Bearer " + customerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CONFIRMED"));
    }

    private String loginAndGetToken(String endpoint, String email, String password) throws Exception {
        LoginRequest req = new LoginRequest(email, password);
        MvcResult res = mockMvc.perform(post(endpoint)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return json.get("token").asText();
    }
}
