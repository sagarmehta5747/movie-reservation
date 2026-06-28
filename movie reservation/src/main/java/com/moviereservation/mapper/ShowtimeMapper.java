package com.moviereservation.mapper;

import com.moviereservation.dto.response.ShowtimeResponse;
import com.moviereservation.entity.Showtime;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface ShowtimeMapper {

    @Mapping(target = "movieId", source = "movie.id")
    @Mapping(target = "movieTitle", source = "movie.title")
    @Mapping(target = "theatreId", source = "theatre.id")
    @Mapping(target = "theatreName", source = "theatre.name")
    ShowtimeResponse toDto(Showtime showtime);
}
