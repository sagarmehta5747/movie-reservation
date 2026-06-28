package com.moviereservation.repository;

import com.moviereservation.entity.Showtime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ShowtimeRepository extends JpaRepository<Showtime, Long> {

    /**
     * Find showtimes for a movie, optionally filtered to a specific date.
     */
    @Query("""
            SELECT s FROM Showtime s
            WHERE s.movie.id = :movieId
              AND (:date IS NULL OR CAST(s.startTime AS localdate) = :date)
            ORDER BY s.startTime
            """)
    List<Showtime> findByMovieIdAndOptionalDate(@Param("movieId") Long movieId,
                                                 @Param("date") LocalDate date);

    /**
     * Showtime conflict detection:
     * Returns true if the theatre already has a showtime that overlaps
     * with the given [start, end) window.
     */
    @Query("""
            SELECT CASE WHEN COUNT(s) > 0 THEN true ELSE false END
            FROM Showtime s
            WHERE s.theatre.id = :theatreId
              AND NOT (s.endTime <= :startTime OR s.startTime >= :endTime)
            """)
    boolean existsOverlapping(@Param("theatreId") Long theatreId,
                              @Param("startTime") LocalDateTime startTime,
                              @Param("endTime") LocalDateTime endTime);
}
