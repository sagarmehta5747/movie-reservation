package com.moviereservation.mapper;

import com.moviereservation.dto.MovieDTO;
import com.moviereservation.entity.Genre;
import com.moviereservation.entity.Movie;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.Named;

import java.util.Set;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface MovieMapper {

    @Mapping(target = "genres", source = "genres", qualifiedByName = "mapGenresToStrings")
    MovieDTO toDto(Movie movie);

    @Named("mapGenresToStrings")
    default Set<String> mapGenresToStrings(Set<Genre> genres) {
        if (genres == null) {
            return null;
        }
        return genres.stream()
                .map(Genre::getName)
                .collect(Collectors.toSet());
    }
}
