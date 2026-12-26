package com.luxestay.repository;

import com.luxestay.entity.Room;
import com.luxestay.enums.RoomCategory;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface RoomRepository extends JpaRepository<Room, Long> {

    boolean existsByRoomNumberIgnoreCase(String roomNumber);

    Optional<Room> findByRoomNumberIgnoreCase(String roomNumber);

    long countByAvailableTrue();

    List<Room> findAllByOrderByFeaturedDescIdAsc();

    List<Room> findByCategoryOrderByPricePerNightAsc(RoomCategory category);

    /**
     * Pessimistic write lock on the room row to prevent concurrent double bookings.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT r FROM Room r WHERE r.id = :id")
    Optional<Room> findByIdForUpdate(@Param("id") Long id);

    /**
     * Finds enabled rooms meeting guest capacity with no overlapping active bookings.
     */
    @Query("""
            SELECT r FROM Room r
            WHERE r.available = true
              AND r.capacity >= :guests
              AND (:category IS NULL OR r.category = :category)
              AND NOT EXISTS (
                SELECT b.id FROM Booking b
                WHERE b.room = r
                  AND b.status IN (com.luxestay.enums.BookingStatus.PENDING_PAYMENT, com.luxestay.enums.BookingStatus.CONFIRMED)
                  AND b.checkInDate < :checkOut
                  AND b.checkOutDate > :checkIn
              )
            ORDER BY r.featured DESC, r.pricePerNight ASC
            """)
    List<Room> findAvailableRooms(
            @Param("checkIn") LocalDate checkIn,
            @Param("checkOut") LocalDate checkOut,
            @Param("guests") int guests,
            @Param("category") RoomCategory category
    );
}
