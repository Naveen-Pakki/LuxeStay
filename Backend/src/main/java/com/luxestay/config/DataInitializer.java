package com.luxestay.config;

import com.luxestay.entity.Room;
import com.luxestay.entity.User;
import com.luxestay.enums.Role;
import com.luxestay.enums.RoomCategory;
import com.luxestay.repository.RoomRepository;
import com.luxestay.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${luxestay.bootstrap.seed-sample-data:true}")
    private boolean seedSampleData;

    @Value("${luxestay.bootstrap.init-admin.enabled:true}")
    private boolean initAdminEnabled;

    @Value("${luxestay.bootstrap.init-admin.full-name:LuxeStay Administrator}")
    private String adminFullName;

    @Value("${luxestay.bootstrap.init-admin.email:admin@luxestay.com}")
    private String adminEmail;

    @Value("${luxestay.bootstrap.init-admin.phone:+91 22 4800 9100}")
    private String adminPhone;

    @Value("${luxestay.bootstrap.init-admin.password:}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (initAdminEnabled) {
            seedFirstAdmin();
        }
        if (seedSampleData && roomRepository.count() == 0) {
            seedRooms();
        }
    }

    private void seedFirstAdmin() {
        if (userRepository.existsByEmailIgnoreCase(adminEmail)) {
            return;
        }
        if (adminPassword == null || adminPassword.isBlank()) {
            log.warn("Admin initialization skipped: ADMIN_PASSWORD environment variable is not set. " +
                    "Set ADMIN_PASSWORD (min 6 chars) to bootstrap the first admin account ({}).", adminEmail);
            return;
        }
        User admin = User.builder()
                .fullName(adminFullName)
                .email(adminEmail.toLowerCase())
                .phone(adminPhone)
                .passwordHash(passwordEncoder.encode(adminPassword))
                .role(Role.ADMIN)
                .city("Mumbai")
                .build();
        userRepository.save(admin);
        log.info("Initialized first ADMIN account: {}", adminEmail);
    }

    private void seedRooms() {
        List<Room> rooms = List.of(
                Room.builder()
                        .roomNumber("101")
                        .name("Classic Solo Retreat")
                        .category(RoomCategory.SINGLE)
                        .description("A tranquil, smartly designed single room featuring warm oak millwork, acoustic comfort, crisp linens, and a dedicated desk tailored for solo business or leisure travelers.")
                        .facilities("High-Speed Wi-Fi,Single Plush Bed,Work Desk,Rain Shower,Smart TV,Air Conditioning,Tea & Coffee Bar")
                        .capacity(1).sizeSqFt(260).bedType("1 Queen Solo Bed")
                        .pricePerNight(new BigDecimal("4200.00"))
                        .imageUrl("/images/room-garden-twin.jpg")
                        .available(true).featured(false).build(),

                Room.builder()
                        .roomNumber("102")
                        .name("Courtyard Single Room")
                        .category(RoomCategory.SINGLE)
                        .description("Sunlit ground-floor sanctuary overlooking landscaped greenery with peaceful interiors, natural limestone finishes, and curated everyday luxuries.")
                        .facilities("High-Speed Wi-Fi,Garden View,Rain Shower,Smart TV,Air Conditioning,In-Room Safe,24/7 Room Service")
                        .capacity(1).sizeSqFt(290).bedType("1 Single Luxe Bed")
                        .pricePerNight(new BigDecimal("4800.00"))
                        .imageUrl("/images/room-deluxe-king.jpg")
                        .available(true).featured(false).build(),

                Room.builder()
                        .roomNumber("201")
                        .name("Garden Courtyard Twin")
                        .category(RoomCategory.DOUBLE)
                        .description("Airy double-occupancy room with twin ivory beds and sliding doors opening onto a serene private garden patio, ideal for companions seeking calm botanical surroundings.")
                        .facilities("Garden Patio Access,High-Speed Wi-Fi,Rain Shower,Smart 50\" TV,Tea & Coffee Bar,Air Conditioning,In-Room Safe")
                        .capacity(2).sizeSqFt(430).bedType("2 Twin Beds")
                        .pricePerNight(new BigDecimal("6900.00"))
                        .imageUrl("/images/room-garden-twin.jpg")
                        .available(true).featured(false).build(),

                Room.builder()
                        .roomNumber("202")
                        .name("Harbor Double Room")
                        .category(RoomCategory.DOUBLE)
                        .description("Refined double room dressed in navy velvet accents and warm brass fixtures, offering plush bedding, ample wardrobe space, and tranquil evening lighting.")
                        .facilities("High-Speed Wi-Fi,City Skyline View,King Pillow-Top Bed,Rain Shower,Smart 55\" TV,Mini Bar,Air Conditioning")
                        .capacity(2).sizeSqFt(460).bedType("1 King Bed")
                        .pricePerNight(new BigDecimal("7600.00"))
                        .imageUrl("/images/room-executive.jpg")
                        .available(true).featured(true).build(),

                Room.builder()
                        .roomNumber("301")
                        .name("Deluxe King Sanctuary")
                        .category(RoomCategory.DELUXE)
                        .description("Spacious deluxe accommodation with fluted walnut paneling, crisp ivory bedding, marble rain shower, espresso station, and sunlit city vistas.")
                        .facilities("High-Speed Wi-Fi,King Pillow-Top Bed,Smart 55\" TV,Rain Shower,Mini Bar & Espresso,Air Conditioning,In-Room Safe,24/7 Room Service")
                        .capacity(3).sizeSqFt(520).bedType("1 King Bed + Sofa")
                        .pricePerNight(new BigDecimal("9800.00"))
                        .imageUrl("/images/room-deluxe-king.jpg")
                        .available(true).featured(true).build(),

                Room.builder()
                        .roomNumber("302")
                        .name("Executive Deluxe Room")
                        .category(RoomCategory.DELUXE)
                        .description("Tailored for discerning guests with espresso millwork, a stone executive desk, lounge armchair, breakfast privilege, and sweeping boulevard dusk views.")
                        .facilities("Executive Work Desk,Club Lounge Access,High-Speed Wi-Fi,Breakfast Included,Rain Shower,Smart 55\" TV,Express Laundry")
                        .capacity(3).sizeSqFt(590).bedType("1 King Bed")
                        .pricePerNight(new BigDecimal("11500.00"))
                        .imageUrl("/images/room-executive.jpg")
                        .available(true).featured(false).build(),

                Room.builder()
                        .roomNumber("401")
                        .name("Oceanview Terrace Suite")
                        .category(RoomCategory.SUITE)
                        .description("Signature coastal suite with floor-to-ceiling sliding glass doors opening onto a travertine balcony overlooking calm turquoise waters, paired with a soaking tub and living lounge.")
                        .facilities("Private Sea Balcony,Soaking Bathtub,High-Speed Wi-Fi,Breakfast Included,Smart 65\" TV,Mini Bar & Espresso,Complimentary Spa Access")
                        .capacity(4).sizeSqFt(720).bedType("1 King Bed + Daybed")
                        .pricePerNight(new BigDecimal("15800.00"))
                        .imageUrl("/images/room-ocean-suite.jpg")
                        .available(true).featured(true).build(),

                Room.builder()
                        .roomNumber("402")
                        .name("Grand Family Suite")
                        .category(RoomCategory.SUITE)
                        .description("Expansive two-queen residence with tall arched windows, serene stone palette, dedicated family lounge, and dual-vanity marble bathroom crafted for effortless group stays.")
                        .facilities("Two Queen Beds,Separate Living Area,Dual Vanity Bath,Breakfast Included,High-Speed Wi-Fi,Smart 65\" TV,Poolside Access")
                        .capacity(4).sizeSqFt(860).bedType("2 Queen Beds")
                        .pricePerNight(new BigDecimal("18200.00"))
                        .imageUrl("/images/room-family-suite.jpg")
                        .available(true).featured(false).build(),

                Room.builder()
                        .roomNumber("501")
                        .name("Royal Penthouse Suite")
                        .category(RoomCategory.SUITE)
                        .description("Our flagship double-height suite crowned with a sculptural marble fireplace, private dining salon, panoramic twilight skyline walls, and attentive butler service.")
                        .facilities("Private Butler Service,Airport Transfer,Panoramic Terrace,Dining Lounge,Soaking Bathtub,Complimentary Spa Access,Breakfast Included")
                        .capacity(4).sizeSqFt(1450).bedType("1 King + 1 Queen Suite")
                        .pricePerNight(new BigDecimal("32000.00"))
                        .imageUrl("/images/room-penthouse.jpg")
                        .available(true).featured(false).build()
        );
        roomRepository.saveAll(rooms);
        log.info("Seeded {} sample rooms across SINGLE, DOUBLE, DELUXE, and SUITE categories.", rooms.size());
    }
}
