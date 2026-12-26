package com.luxestay.dto;

import com.luxestay.enums.RoomCategory;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

public class RoomDtos {

    public record RoomRequest(
            @NotBlank(message = "Room number is required.")
            @Size(max = 20)
            String roomNumber,

            @NotBlank(message = "Room name is required.")
            @Size(max = 140)
            String name,

            @NotNull(message = "Room category is required.")
            RoomCategory category,

            @NotBlank(message = "Description is required.")
            String description,

            @NotBlank(message = "Facilities list is required.")
            String facilities,

            @NotNull(message = "Capacity is required.")
            @Min(value = 1, message = "Capacity must be at least 1 guest.")
            @Max(value = 10, message = "Capacity cannot exceed 10 guests.")
            Integer capacity,

            @Min(value = 100, message = "Room size must be at least 100 sq ft.")
            Integer sizeSqFt,

            @Size(max = 80)
            String bedType,

            @NotNull(message = "Price per night is required.")
            @DecimalMin(value = "1.00", message = "Price per night must be positive.")
            BigDecimal pricePerNight,

            @NotBlank(message = "Image URL is required.")
            @Size(max = 500)
            String imageUrl,

            Boolean available,
            Boolean featured
    ) {}

    public record RoomResponse(
            Long id,
            String roomNumber,
            String name,
            RoomCategory category,
            String description,
            String facilities,
            List<String> facilityList,
            Integer capacity,
            Integer sizeSqFt,
            String bedType,
            BigDecimal pricePerNight,
            String imageUrl,
            Boolean available,
            Boolean featured,
            LocalDateTime createdAt,
            LocalDateTime updatedAt
    ) {}
}
