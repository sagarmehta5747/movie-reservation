package com.moviereservation.mapper;

import com.moviereservation.dto.MovieDTO;
import com.moviereservation.entity.Movie;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-28T23:57:19+0530",
    comments = "version: 1.6.3, compiler: Eclipse JDT (IDE) 3.46.0.v20260407-0427, environment: Java 21.0.10 (Eclipse Adoptium)"
)
@Component
public class MovieMapperImpl implements MovieMapper {

    @Override
    public MovieDTO toDto(Movie movie) {
        if ( movie == null ) {
            return null;
        }

        MovieDTO movieDTO = new MovieDTO();

        movieDTO.setGenres( mapGenresToStrings( movie.getGenres() ) );
        movieDTO.setCreatedAt( movie.getCreatedAt() );
        movieDTO.setDescription( movie.getDescription() );
        movieDTO.setDurationMins( movie.getDurationMins() );
        movieDTO.setId( movie.getId() );
        movieDTO.setPosterUrl( movie.getPosterUrl() );
        movieDTO.setTitle( movie.getTitle() );

        return movieDTO;
    }
}
