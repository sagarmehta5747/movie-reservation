package com.moviereservation.repository;

import com.moviereservation.entity.Movie;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface MovieRepository extends JpaRepository<Movie, Long> {

    /**
     * Filter movies by genre name (optional) and by date when a showtime exists (optional).
     * Both filters are applied only when the corresponding parameter is non-null.
     */
    @Query("""
            SELECT DISTINCT m FROM Movie m
            LEFT JOIN m.genres g
            LEFT JOIN Showtime s ON s.movie = m
            WHERE (:genre IS NULL OR LOWER(g.name) = LOWER(:genre))
              AND (:date IS NULL OR CAST(s.startTime AS localdate) = :date)
            """)
    List<Movie> findByFilters(@Param("genre") String genre,
                              @Param("date") LocalDate date);
}
