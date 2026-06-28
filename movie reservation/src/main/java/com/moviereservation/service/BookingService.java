package com.moviereservation.service;

import com.moviereservation.dto.request.ReservationRequest;
import com.moviereservation.dto.response.ReservationResponse;
import com.moviereservation.entity.*;
import com.moviereservation.entity.enums.ReservationStatus;
import com.moviereservation.exception.ForbiddenException;
import com.moviereservation.exception.ResourceNotFoundException;
import com.moviereservation.exception.SeatUnavailableException;
import com.moviereservation.mapper.ReservationMapper;
import com.moviereservation.repository.*;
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
public class BookingService {

    private final ReservationRepository reservationRepository;
    private final ShowtimeRepository showtimeRepository;
    private final SeatRepository seatRepository;
    private final UserRepository userRepository;
    private final ReservationSeatRepository reservationSeatRepository;
    private final ReservationMapper reservationMapper;

    @Transactional
    public ReservationResponse createReservation(Long userId, ReservationRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Showtime showtime = showtimeRepository.findById(request.getShowtimeId())
                .orElseThrow(() -> new ResourceNotFoundException("Showtime not found"));

        // Overbooking prevention: Acquire pessimistic write locks on the requested seats
        List<Seat> selectedSeats = seatRepository.findAllByIdWithLock(request.getSeatIds());
        if (selectedSeats.size() != request.getSeatIds().size()) {
            throw new ResourceNotFoundException("One or more seats not found");
        }

        // Verify seats belong to the correct theatre
        boolean wrongTheatre = selectedSeats.stream()
                .anyMatch(seat -> !seat.getTheatre().getId().equals(showtime.getTheatre().getId()));
        if (wrongTheatre) {
            throw new IllegalArgumentException("Seats do not belong to this showtime's theatre");
        }

        // Check if any seat is already reserved for this showtime
        boolean alreadyReserved = reservationSeatRepository.existsByShowtimeIdAndSeatIdIn(
                showtime.getId(), request.getSeatIds());
        if (alreadyReserved) {
            throw new SeatUnavailableException("One or more selected seats are already reserved for this showtime");
        }

        // Calculate total amount
        BigDecimal totalAmount = showtime.getTicketPrice().multiply(BigDecimal.valueOf(selectedSeats.size()));

        // Create reservation
        Reservation reservation = Reservation.builder()
                .user(user)
                .showtime(showtime)
                .status(ReservationStatus.CONFIRMED)
                .totalAmount(totalAmount)
                .build();

        // Add reservation seats
        List<ReservationSeat> reservationSeats = selectedSeats.stream()
                .map(seat -> ReservationSeat.builder()
                        .reservation(reservation)
                        .seat(seat)
                        .showtime(showtime)
                        .build())
                .collect(Collectors.toList());

        reservation.setReservationSeats(reservationSeats);

        Reservation savedReservation = reservationRepository.save(reservation);
        log.info("Created reservation {} for user {}", savedReservation.getId(), userId);
        
        return reservationMapper.toDto(savedReservation);
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getUserReservations(Long userId) {
        return reservationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(reservationMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<ReservationResponse> getReservationsByShowtime(Long showtimeId) {
        return reservationRepository.findByShowtimeId(showtimeId)
                .stream()
                .map(reservationMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void cancelReservation(Long userId, Long reservationId) {
        Reservation reservation = reservationRepository.findById(reservationId)
                .orElseThrow(() -> new ResourceNotFoundException("Reservation not found"));

        if (!reservation.getUser().getId().equals(userId)) {
            throw new ForbiddenException("You can only cancel your own reservations");
        }

        if (reservation.getStatus() == ReservationStatus.CANCELLED) {
            throw new IllegalArgumentException("Reservation is already cancelled");
        }

        // Cancellation guard: if showtime.startTime is not after now(), return 403
        if (!reservation.getShowtime().getStartTime().isAfter(LocalDateTime.now())) {
            throw new ForbiddenException("Cannot cancel a reservation for a showtime that has already started or ended");
        }

        reservation.setStatus(ReservationStatus.CANCELLED);
        // We delete the reservation seats to free them up, or we can just rely on the status check.
        // Based on the spec queries, we check `status = CONFIRMED`, so leaving them or deleting them works.
        // Deleting them is cleaner to free up the unique constraint.
        reservation.getReservationSeats().clear();

        reservationRepository.save(reservation);
        log.info("Cancelled reservation {}", reservationId);
    }
}
