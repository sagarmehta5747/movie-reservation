package com.moviereservation.repository;

import com.moviereservation.entity.ReservationSeat;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ReservationSeatRepository extends JpaRepository<ReservationSeat, Long> {

    /**
     * Find all seat IDs that are already reserved for a given showtime
     * (only from CONFIRMED reservations).
     */
    @Query("""
            SELECT rs.seat.id FROM ReservationSeat rs
            WHERE rs.showtime.id = :showtimeId
              AND rs.reservation.status = com.moviereservation.entity.enums.ReservationStatus.CONFIRMED
            """)
    List<Long> findReservedSeatIdsByShowtimeId(@Param("showtimeId") Long showtimeId);

    /**
     * Check if any of the given seats are already reserved for the showtime.
     */
    @Query("""
            SELECT COUNT(rs) > 0 FROM ReservationSeat rs
            WHERE rs.showtime.id = :showtimeId
              AND rs.seat.id IN :seatIds
              AND rs.reservation.status = com.moviereservation.entity.enums.ReservationStatus.CONFIRMED
            """)
    boolean existsByShowtimeIdAndSeatIdIn(@Param("showtimeId") Long showtimeId,
                                          @Param("seatIds") List<Long> seatIds);
}
