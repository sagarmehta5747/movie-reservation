package com.moviereservation.mapper;

import com.moviereservation.dto.response.ReservationResponse;
import com.moviereservation.entity.Movie;
import com.moviereservation.entity.Reservation;
import com.moviereservation.entity.Showtime;
import com.moviereservation.entity.Theatre;
import java.time.LocalDateTime;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-28T23:57:19+0530",
    comments = "version: 1.6.3, compiler: Eclipse JDT (IDE) 3.46.0.v20260407-0427, environment: Java 21.0.10 (Eclipse Adoptium)"
)
@Component
public class ReservationMapperImpl implements ReservationMapper {

    @Override
    public ReservationResponse toDto(Reservation reservation) {
        if ( reservation == null ) {
            return null;
        }

        ReservationResponse reservationResponse = new ReservationResponse();

        reservationResponse.setShowtimeId( reservationShowtimeId( reservation ) );
        reservationResponse.setMovieTitle( reservationShowtimeMovieTitle( reservation ) );
        reservationResponse.setTheatreName( reservationShowtimeTheatreName( reservation ) );
        reservationResponse.setStartTime( reservationShowtimeStartTime( reservation ) );
        reservationResponse.setSeatLabels( mapSeatsToLabels( reservation.getReservationSeats() ) );
        reservationResponse.setCreatedAt( reservation.getCreatedAt() );
        reservationResponse.setId( reservation.getId() );
        reservationResponse.setStatus( reservation.getStatus() );
        reservationResponse.setTotalAmount( reservation.getTotalAmount() );

        return reservationResponse;
    }

    private Long reservationShowtimeId(Reservation reservation) {
        Showtime showtime = reservation.getShowtime();
        if ( showtime == null ) {
            return null;
        }
        return showtime.getId();
    }

    private String reservationShowtimeMovieTitle(Reservation reservation) {
        Showtime showtime = reservation.getShowtime();
        if ( showtime == null ) {
            return null;
        }
        Movie movie = showtime.getMovie();
        if ( movie == null ) {
            return null;
        }
        return movie.getTitle();
    }

    private String reservationShowtimeTheatreName(Reservation reservation) {
        Showtime showtime = reservation.getShowtime();
        if ( showtime == null ) {
            return null;
        }
        Theatre theatre = showtime.getTheatre();
        if ( theatre == null ) {
            return null;
        }
        return theatre.getName();
    }

    private LocalDateTime reservationShowtimeStartTime(Reservation reservation) {
        Showtime showtime = reservation.getShowtime();
        if ( showtime == null ) {
            return null;
        }
        return showtime.getStartTime();
    }
}
