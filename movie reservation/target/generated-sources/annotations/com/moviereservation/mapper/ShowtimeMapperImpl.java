package com.moviereservation.mapper;

import com.moviereservation.dto.response.ShowtimeResponse;
import com.moviereservation.entity.Movie;
import com.moviereservation.entity.Showtime;
import com.moviereservation.entity.Theatre;
import javax.annotation.processing.Generated;
import org.springframework.stereotype.Component;

@Generated(
    value = "org.mapstruct.ap.MappingProcessor",
    date = "2026-06-28T23:57:19+0530",
    comments = "version: 1.6.3, compiler: Eclipse JDT (IDE) 3.46.0.v20260407-0427, environment: Java 21.0.10 (Eclipse Adoptium)"
)
@Component
public class ShowtimeMapperImpl implements ShowtimeMapper {

    @Override
    public ShowtimeResponse toDto(Showtime showtime) {
        if ( showtime == null ) {
            return null;
        }

        ShowtimeResponse showtimeResponse = new ShowtimeResponse();

        showtimeResponse.setMovieId( showtimeMovieId( showtime ) );
        showtimeResponse.setMovieTitle( showtimeMovieTitle( showtime ) );
        showtimeResponse.setTheatreId( showtimeTheatreId( showtime ) );
        showtimeResponse.setTheatreName( showtimeTheatreName( showtime ) );
        showtimeResponse.setEndTime( showtime.getEndTime() );
        showtimeResponse.setId( showtime.getId() );
        showtimeResponse.setStartTime( showtime.getStartTime() );
        showtimeResponse.setTicketPrice( showtime.getTicketPrice() );

        return showtimeResponse;
    }

    private Long showtimeMovieId(Showtime showtime) {
        Movie movie = showtime.getMovie();
        if ( movie == null ) {
            return null;
        }
        return movie.getId();
    }

    private String showtimeMovieTitle(Showtime showtime) {
        Movie movie = showtime.getMovie();
        if ( movie == null ) {
            return null;
        }
        return movie.getTitle();
    }

    private Long showtimeTheatreId(Showtime showtime) {
        Theatre theatre = showtime.getTheatre();
        if ( theatre == null ) {
            return null;
        }
        return theatre.getId();
    }

    private String showtimeTheatreName(Showtime showtime) {
        Theatre theatre = showtime.getTheatre();
        if ( theatre == null ) {
            return null;
        }
        return theatre.getName();
    }
}
