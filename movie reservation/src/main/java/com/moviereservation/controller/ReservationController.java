package com.moviereservation.controller;

import com.moviereservation.dto.request.ReservationRequest;
import com.moviereservation.dto.response.ReservationResponse;
import com.moviereservation.service.BookingService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/reservations")
@RequiredArgsConstructor
@Tag(name = "Reservations", description = "Endpoints for user ticket reservations")
@SecurityRequirement(name = "Bearer Authentication")
@PreAuthorize("hasRole('USER') or hasRole('ADMIN')") // Admin can also book tickets if they want
public class ReservationController {

    private final BookingService bookingService;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    @Operation(summary = "Create a new reservation")
    public ReservationResponse createReservation(
            @Valid @RequestBody ReservationRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {
        // We'll extract userId from the UserDetails custom implementation we build in Security
        Long userId = ((com.moviereservation.security.CustomUserDetails) userDetails).getId();
        return bookingService.createReservation(userId, request);
    }

    @GetMapping("/my")
    @Operation(summary = "Get current user's reservations")
    public List<ReservationResponse> getMyReservations(
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = ((com.moviereservation.security.CustomUserDetails) userDetails).getId();
        return bookingService.getUserReservations(userId);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Cancel a reservation (if showtime is in the future)")
    public void cancelReservation(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        Long userId = ((com.moviereservation.security.CustomUserDetails) userDetails).getId();
        bookingService.cancelReservation(userId, id);
    }
}
