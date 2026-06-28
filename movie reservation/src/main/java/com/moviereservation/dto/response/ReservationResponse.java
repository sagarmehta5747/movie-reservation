package com.moviereservation.dto.response;

import com.moviereservation.entity.enums.ReservationStatus;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
public class ReservationResponse {
    private Long id;
    private Long showtimeId;
    private String movieTitle;
    private String theatreName;
    private LocalDateTime startTime;
    private ReservationStatus status;
    private BigDecimal totalAmount;
    private LocalDateTime createdAt;
    private List<String> seatLabels; // e.g., ["A1", "A2"]
}
