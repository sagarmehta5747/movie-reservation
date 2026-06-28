package com.moviereservation.controller;

import com.moviereservation.dto.request.ShowtimeRequest;
import com.moviereservation.dto.response.SeatResponse;
import com.moviereservation.dto.response.ShowtimeResponse;
import com.moviereservation.service.ShowtimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/showtimes")
@RequiredArgsConstructor
@Tag(name = "Showtimes", description = "Endpoints for showtimes and seat availability")
public class ShowtimeController {

    private final ShowtimeService showtimeService;

    @GetMapping("/{id}/seats")
    @Operation(summary = "Get all seats with their availability status for a showtime (public)")
    public List<SeatResponse> getSeatsForShowtime(@PathVariable Long id) {
        return showtimeService.getSeatsForShowtime(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create a showtime (Admin only)")
    public ShowtimeResponse createShowtime(@Valid @RequestBody ShowtimeRequest request) {
        return showtimeService.createShowtime(request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Delete a showtime (Admin only)")
    public void deleteShowtime(@PathVariable Long id) {
        showtimeService.deleteShowtime(id);
    }
}
