package com.moviereservation.service;

import com.moviereservation.dto.request.ShowtimeRequest;
import com.moviereservation.dto.response.SeatResponse;
import com.moviereservation.dto.response.ShowtimeResponse;
import com.moviereservation.entity.Movie;
import com.moviereservation.entity.Seat;
import com.moviereservation.entity.Showtime;
import com.moviereservation.entity.Theatre;
import com.moviereservation.exception.ConflictException;
import com.moviereservation.exception.ResourceNotFoundException;
import com.moviereservation.mapper.ShowtimeMapper;
import com.moviereservation.repository.MovieRepository;
import com.moviereservation.repository.ReservationSeatRepository;
import com.moviereservation.repository.SeatRepository;
import com.moviereservation.repository.ShowtimeRepository;
import com.moviereservation.repository.TheatreRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShowtimeService {

    private final ShowtimeRepository showtimeRepository;
    private final MovieRepository movieRepository;
    private final TheatreRepository theatreRepository;
    private final SeatRepository seatRepository;
    private final ReservationSeatRepository reservationSeatRepository;
    private final ShowtimeMapper showtimeMapper;

    @Transactional(readOnly = true)
    public List<ShowtimeResponse> getShowtimesForMovie(Long movieId, LocalDate date) {
        return showtimeRepository.findByMovieIdAndOptionalDate(movieId, date).stream()
                .map(showtimeMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public ShowtimeResponse createShowtime(ShowtimeRequest request) {
        Movie movie = movieRepository.findById(request.getMovieId())
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found"));

        Theatre theatre = theatreRepository.findById(request.getTheatreId())
                .orElseThrow(() -> new ResourceNotFoundException("Theatre not found"));

        LocalDateTime startTime = request.getStartTime();
        LocalDateTime endTime = startTime.plusMinutes(movie.getDurationMins());

        // Showtime conflict detection:
        if (showtimeRepository.existsOverlapping(theatre.getId(), startTime, endTime)) {
            throw new ConflictException("Showtime overlaps with an existing showtime in this theatre");
        }

        Showtime showtime = Showtime.builder()
                .movie(movie)
                .theatre(theatre)
                .startTime(startTime)
                .endTime(endTime)
                .ticketPrice(request.getTicketPrice())
                .build();

        Showtime savedShowtime = showtimeRepository.save(showtime);
        log.info("Created showtime {} for movie {}", savedShowtime.getId(), movie.getTitle());
        return showtimeMapper.toDto(savedShowtime);
    }

    @Transactional
    public void deleteShowtime(Long id) {
        if (!showtimeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Showtime not found");
        }
        showtimeRepository.deleteById(id);
        log.info("Deleted showtime: {}", id);
    }

    @Transactional(readOnly = true)
    public List<SeatResponse> getSeatsForShowtime(Long showtimeId) {
        Showtime showtime = showtimeRepository.findById(showtimeId)
                .orElseThrow(() -> new ResourceNotFoundException("Showtime not found"));

        List<Seat> allSeats = seatRepository.findByTheatreId(showtime.getTheatre().getId());
        List<Long> reservedSeatIds = reservationSeatRepository.findReservedSeatIdsByShowtimeId(showtimeId);

        return allSeats.stream()
                .map(seat -> SeatResponse.builder()
                        .id(seat.getId())
                        .rowLabel(seat.getRowLabel())
                        .seatNumber(seat.getSeatNumber())
                        .category(seat.getCategory())
                        .status(reservedSeatIds.contains(seat.getId()) ? "RESERVED" : "AVAILABLE")
                        .build())
                .collect(Collectors.toList());
    }
}
