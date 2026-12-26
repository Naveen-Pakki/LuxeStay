package com.luxestay.service;

import com.luxestay.dto.RoomDtos.*;
import com.luxestay.entity.Room;
import com.luxestay.enums.BookingStatus;
import com.luxestay.enums.RoomCategory;
import com.luxestay.exception.BadRequestException;
import com.luxestay.exception.ConflictException;
import com.luxestay.exception.ResourceNotFoundException;
import com.luxestay.repository.BookingRepository;
import com.luxestay.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.Arrays;
import java.util.List;

@Service
@RequiredArgsConstructor
public class RoomService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    @Transactional(readOnly = true)
    public List<RoomResponse> getAllRooms(RoomCategory category) {
        List<Room> rooms = (category != null)
                ? roomRepository.findByCategoryOrderByPricePerNightAsc(category)
                : roomRepository.findAllByOrderByFeaturedDescIdAsc();
        return rooms.stream().map(RoomService::toResponse).toList();
    }

    @Transactional(readOnly = true)
    public RoomResponse getRoomById(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));
        return toResponse(room);
    }

    @Transactional(readOnly = true)
    public List<RoomResponse> searchAvailableRooms(
            LocalDate checkIn,
            LocalDate checkOut,
            int guests,
            RoomCategory category
    ) {
        if (checkIn == null || checkOut == null) {
            throw new BadRequestException("Check-in and check-out dates are required.");
        }
        if (checkIn.isBefore(LocalDate.now())) {
            throw new BadRequestException("Check-in date cannot be in the past.");
        }
        if (!checkOut.isAfter(checkIn)) {
            throw new BadRequestException("Check-out date must be after check-in date.");
        }
        if (guests < 1) {
            throw new BadRequestException("At least 1 guest is required.");
        }
        return roomRepository.findAvailableRooms(checkIn, checkOut, guests, category)
                .stream()
                .map(RoomService::toResponse)
                .toList();
    }

    @Transactional
    public RoomResponse createRoom(RoomRequest request) {
        if (roomRepository.existsByRoomNumberIgnoreCase(request.roomNumber().trim())) {
            throw new ConflictException("Room number " + request.roomNumber().trim() + " already exists.");
        }
        Room room = Room.builder()
                .roomNumber(request.roomNumber().trim())
                .name(request.name().trim())
                .category(request.category())
                .description(request.description().trim())
                .facilities(request.facilities().trim())
                .capacity(request.capacity())
                .sizeSqFt(request.sizeSqFt() != null ? request.sizeSqFt() : 320)
                .bedType(request.bedType() != null && !request.bedType().isBlank()
                        ? request.bedType().trim() : "1 King Bed")
                .pricePerNight(request.pricePerNight())
                .imageUrl(request.imageUrl().trim())
                .available(request.available() == null || request.available())
                .featured(Boolean.TRUE.equals(request.featured()))
                .build();
        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));

        String newRoomNumber = request.roomNumber().trim();
        if (!room.getRoomNumber().equalsIgnoreCase(newRoomNumber)
                && roomRepository.existsByRoomNumberIgnoreCase(newRoomNumber)) {
            throw new ConflictException("Room number " + newRoomNumber + " is already in use.");
        }

        room.setRoomNumber(newRoomNumber);
        room.setName(request.name().trim());
        room.setCategory(request.category());
        room.setDescription(request.description().trim());
        room.setFacilities(request.facilities().trim());
        room.setCapacity(request.capacity());
        if (request.sizeSqFt() != null) room.setSizeSqFt(request.sizeSqFt());
        if (request.bedType() != null && !request.bedType().isBlank()) room.setBedType(request.bedType().trim());
        room.setPricePerNight(request.pricePerNight());
        room.setImageUrl(request.imageUrl().trim());
        if (request.available() != null) room.setAvailable(request.available());
        if (request.featured() != null) room.setFeatured(request.featured());

        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public RoomResponse toggleAvailability(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));
        room.setAvailable(!Boolean.TRUE.equals(room.getAvailable()));
        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room not found with ID: " + id));

        boolean hasActive = bookingRepository.existsByRoomIdAndStatusIn(
                id,
                List.of(BookingStatus.PENDING_PAYMENT, BookingStatus.CONFIRMED)
        );
        if (hasActive) {
            throw new ConflictException("Cannot delete room while active or pending bookings exist. Disable availability instead.");
        }
        roomRepository.delete(room);
    }

    public static RoomResponse toResponse(Room room) {
        List<String> facilityList = Arrays.stream((room.getFacilities() == null ? "" : room.getFacilities()).split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        return new RoomResponse(
                room.getId(),
                room.getRoomNumber(),
                room.getName(),
                room.getCategory(),
                room.getDescription(),
                room.getFacilities(),
                facilityList,
                room.getCapacity(),
                room.getSizeSqFt(),
                room.getBedType(),
                room.getPricePerNight(),
                room.getImageUrl(),
                room.getAvailable(),
                room.getFeatured(),
                room.getCreatedAt(),
                room.getUpdatedAt()
        );
    }
}
