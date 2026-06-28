package com.moviereservation.repository;

import com.moviereservation.entity.Reservation;
import com.moviereservation.entity.enums.ReservationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationRepository extends JpaRepository<Reservation, Long> {

    /**
     * All reservations for the authenticated user, ordered newest first.
     */
    List<Reservation> findByUserIdOrderByCreatedAtDesc(Long userId);

    /**
     * Admin: all reservations for a specific showtime.
     */
    List<Reservation> findByShowtimeId(Long showtimeId);

    /**
     * Revenue report: total revenue and reservation count per showtime.
     * Returns Object[] rows: [showtimeId, movieTitle, theatreName, startTime,
     *                         reservationCount, totalRevenue, theatreCapacity]
     */
    @Query("""
            SELECT s.id,
                   m.title,
                   t.name,
                   s.startTime,
                   COUNT(r.id),
                   COALESCE(SUM(r.totalAmount), 0),
                   (SELECT COUNT(seat) FROM Seat seat WHERE seat.theatre.id = t.id)
            FROM Showtime s
            JOIN s.movie m
            JOIN s.theatre t
            LEFT JOIN Reservation r ON r.showtime = s AND r.status = :status
            GROUP BY s.id, m.title, t.name, s.startTime, t.id
            ORDER BY s.startTime DESC
            """)
    List<Object[]> getRevenueReport(@Param("status") ReservationStatus status);
}
