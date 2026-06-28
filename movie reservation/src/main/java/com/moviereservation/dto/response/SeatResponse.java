package com.moviereservation.dto.response;

import com.moviereservation.entity.enums.SeatCategory;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SeatResponse {
    private Long id;
    private String rowLabel;
    private Integer seatNumber;
    private SeatCategory category;
    private String status; // AVAILABLE or RESERVED
}
