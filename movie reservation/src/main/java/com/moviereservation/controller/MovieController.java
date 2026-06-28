package com.moviereservation.controller;

import com.moviereservation.dto.MovieDTO;
import com.moviereservation.dto.response.ShowtimeResponse;
import com.moviereservation.service.MovieService;
import com.moviereservation.service.ShowtimeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@RestController
@RequestMapping("/movies")
@RequiredArgsConstructor
@Tag(name = "Movies", description = "Endpoints for movie management")
public class MovieController {

    private final MovieService movieService;
    private final ShowtimeService showtimeService;

    @GetMapping
    @Operation(summary = "List movies (public)", description = "Optionally filter by genre and/or date")
    public List<MovieDTO> getMovies(
            @RequestParam(required = false) String genre,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return movieService.getMovies(genre, date);
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get movie details (public)")
    public MovieDTO getMovie(@PathVariable Long id) {
        return movieService.getMovie(id);
    }

    @GetMapping("/{id}/showtimes")
    @Operation(summary = "Get showtimes for a movie (public)", description = "Optionally filter by date")
    public List<ShowtimeResponse> getShowtimes(
            @PathVariable Long id,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return showtimeService.getShowtimesForMovie(id, date);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Create a movie with poster (Admin only)")
    public MovieDTO createMovie(
            @RequestParam String title,
            @RequestParam(required = false) String description,
            @RequestParam Integer durationMins,
            @RequestParam(required = false) Set<String> genres,
            @RequestPart(required = false) MultipartFile poster) {
        return movieService.createMovie(title, description, durationMins, genres, poster);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Update a movie (Admin only)")
    public MovieDTO updateMovie(@PathVariable Long id, @RequestBody MovieDTO updateDto) {
        return movieService.updateMovie(id, updateDto);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @PreAuthorize("hasRole('ADMIN')")
    @SecurityRequirement(name = "Bearer Authentication")
    @Operation(summary = "Delete a movie (Admin only)")
    public void deleteMovie(@PathVariable Long id) {
        movieService.deleteMovie(id);
    }
}
