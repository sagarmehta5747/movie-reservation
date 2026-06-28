package com.moviereservation.mapper;

import com.moviereservation.dto.response.ReservationResponse;
import com.moviereservation.entity.Reservation;
import com.moviereservation.entity.ReservationSeat;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface ReservationMapper {

    @Mapping(target = "showtimeId", source = "showtime.id")
    @Mapping(target = "movieTitle", source = "showtime.movie.title")
    @Mapping(target = "theatreName", source = "showtime.theatre.name")
    @Mapping(target = "startTime", source = "showtime.startTime")
    @Mapping(target = "seatLabels", source = "reservationSeats", qualifiedByName = "mapSeatsToLabels")
    ReservationResponse toDto(Reservation reservation);

    @Named("mapSeatsToLabels")
    default List<String> mapSeatsToLabels(List<ReservationSeat> reservationSeats) {
        if (reservationSeats == null) {
            return null;
        }
        return reservationSeats.stream()
                .map(rs -> rs.getSeat().getRowLabel() + rs.getSeat().getSeatNumber())
                .collect(Collectors.toList());
    }
}
