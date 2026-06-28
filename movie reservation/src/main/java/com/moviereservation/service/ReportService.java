package com.moviereservation.service;

import com.moviereservation.dto.response.RevenueReportResponse;
import com.moviereservation.entity.enums.ReservationStatus;
import com.moviereservation.repository.ReservationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ReportService {

    private final ReservationRepository reservationRepository;

    @Transactional(readOnly = true)
    public List<RevenueReportResponse> generateRevenueReport() {
        List<Object[]> results = reservationRepository.getRevenueReport(ReservationStatus.CONFIRMED);

        return results.stream().map(row -> {
            Long showtimeId = (Long) row[0];
            String movieTitle = (String) row[1];
            String theatreName = (String) row[2];
            LocalDateTime startTime = (LocalDateTime) row[3];
            Long reservationCount = (Long) row[4];
            BigDecimal totalRevenue = (BigDecimal) row[5];
            Long capacity = (Long) row[6];
            
            Double capacityPercentage = 0.0;
            if (capacity != null && capacity > 0) {
                capacityPercentage = (reservationCount.doubleValue() / capacity.doubleValue()) * 100;
            }

            return RevenueReportResponse.builder()
                    .showtimeId(showtimeId)
                    .movieTitle(movieTitle)
                    .theatreName(theatreName)
                    .startTime(startTime)
                    .reservationCount(reservationCount)
                    .totalRevenue(totalRevenue)
                    .theatreCapacity(capacity)
                    .capacityPercentage(Math.round(capacityPercentage * 100.0) / 100.0) // 2 decimal places
                    .build();
        }).collect(Collectors.toList());
    }
}
