package com.moviereservation.controller;

import com.moviereservation.dto.response.ReservationResponse;
import com.moviereservation.dto.response.RevenueReportResponse;
import com.moviereservation.service.BookingService;
import com.moviereservation.service.ReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
@Tag(name = "Admin Reports", description = "Endpoints for admin reporting and management")
@SecurityRequirement(name = "Bearer Authentication")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    private final BookingService bookingService;
    private final ReportService reportService;

    @GetMapping("/reservations")
    @Operation(summary = "Get all reservations for a specific showtime")
    public List<ReservationResponse> getReservationsByShowtime(@RequestParam Long showtimeId) {
        return bookingService.getReservationsByShowtime(showtimeId);
    }

    @GetMapping("/reports/revenue")
    @Operation(summary = "Generate revenue and capacity report for all showtimes")
    public List<RevenueReportResponse> getRevenueReport() {
        return reportService.generateRevenueReport();
    }
}
