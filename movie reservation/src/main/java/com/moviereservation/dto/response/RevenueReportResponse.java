package com.moviereservation.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RevenueReportResponse {
    private Long showtimeId;
    private String movieTitle;
    private String theatreName;
    private LocalDateTime startTime;
    private Long reservationCount;
    private BigDecimal totalRevenue;
    private Long theatreCapacity;
    private Double capacityPercentage;
}
