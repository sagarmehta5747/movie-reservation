package com.moviereservation.service;

import com.moviereservation.dto.MovieDTO;
import com.moviereservation.entity.Genre;
import com.moviereservation.entity.Movie;
import com.moviereservation.exception.ResourceNotFoundException;
import com.moviereservation.mapper.MovieMapper;
import com.moviereservation.repository.GenreRepository;
import com.moviereservation.repository.MovieRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.time.LocalDate;
import java.util.List;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class MovieService {

    private final MovieRepository movieRepository;
    private final GenreRepository genreRepository;
    private final MovieMapper movieMapper;

    private final String POSTER_DIR = "./uploads/posters";

    @Transactional(readOnly = true)
    public List<MovieDTO> getMovies(String genre, LocalDate date) {
        return movieRepository.findByFilters(genre, date).stream()
                .map(movieMapper::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public MovieDTO getMovie(Long id) {
        return movieRepository.findById(id)
                .map(movieMapper::toDto)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found"));
    }

    @Transactional
    public MovieDTO createMovie(String title, String description, Integer durationMins, 
                                Set<String> genreNames, MultipartFile posterFile) {
        
        Movie movie = Movie.builder()
                .title(title)
                .description(description)
                .durationMins(durationMins)
                .build();

        if (genreNames != null && !genreNames.isEmpty()) {
            Set<Genre> genres = genreNames.stream()
                    .map(name -> genreRepository.findByNameIgnoreCase(name)
                            .orElseGet(() -> genreRepository.save(Genre.builder().name(name).build())))
                    .collect(Collectors.toSet());
            movie.setGenres(genres);
        }

        if (posterFile != null && !posterFile.isEmpty()) {
            String posterUrl = savePosterFile(posterFile);
            movie.setPosterUrl(posterUrl);
        }

        Movie savedMovie = movieRepository.save(movie);
        log.info("Created movie: {}", savedMovie.getTitle());
        return movieMapper.toDto(savedMovie);
    }

    @Transactional
    public MovieDTO updateMovie(Long id, MovieDTO updateDto) {
        Movie movie = movieRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Movie not found"));

        if (updateDto.getTitle() != null) movie.setTitle(updateDto.getTitle());
        if (updateDto.getDescription() != null) movie.setDescription(updateDto.getDescription());
        if (updateDto.getDurationMins() != null) movie.setDurationMins(updateDto.getDurationMins());
        
        if (updateDto.getGenres() != null) {
            Set<Genre> genres = updateDto.getGenres().stream()
                    .map(name -> genreRepository.findByNameIgnoreCase(name)
                            .orElseGet(() -> genreRepository.save(Genre.builder().name(name).build())))
                    .collect(Collectors.toSet());
            movie.setGenres(genres);
        }

        Movie updatedMovie = movieRepository.save(movie);
        log.info("Updated movie: {}", updatedMovie.getId());
        return movieMapper.toDto(updatedMovie);
    }

    @Transactional
    public void deleteMovie(Long id) {
        if (!movieRepository.existsById(id)) {
            throw new ResourceNotFoundException("Movie not found");
        }
        movieRepository.deleteById(id);
        log.info("Deleted movie: {}", id);
    }

    private String savePosterFile(MultipartFile file) {
        try {
            Path uploadPath = Paths.get(POSTER_DIR);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }

            String filename = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
            Path filePath = uploadPath.resolve(filename);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);

            return "/posters/" + filename; // Return relative URL
        } catch (IOException e) {
            throw new RuntimeException("Failed to store poster file", e);
        }
    }
}
