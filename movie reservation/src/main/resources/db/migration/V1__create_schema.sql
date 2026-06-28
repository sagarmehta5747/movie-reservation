-- =============================================================
-- V1: Core schema for Movie Reservation System
-- =============================================================

-- ===== USERS =====
CREATE TABLE users (
    id            BIGSERIAL    PRIMARY KEY,
    name          VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role          VARCHAR(20)  NOT NULL DEFAULT 'USER'
                               CHECK (role IN ('ADMIN', 'USER')),
    created_at    TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_users_email ON users (email);

-- ===== GENRES =====
CREATE TABLE genres (
    id   BIGSERIAL    PRIMARY KEY,
    name VARCHAR(50)  NOT NULL UNIQUE
);

-- ===== MOVIES =====
CREATE TABLE movies (
    id             BIGSERIAL     PRIMARY KEY,
    title          VARCHAR(255)  NOT NULL,
    description    TEXT,
    poster_url     VARCHAR(500),
    duration_mins  INT           NOT NULL CHECK (duration_mins > 0),
    created_at     TIMESTAMP     NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_movies_title ON movies (title);

-- ===== MOVIE ↔ GENRE (many-to-many) =====
CREATE TABLE movie_genre (
    movie_id BIGINT NOT NULL REFERENCES movies (id) ON DELETE CASCADE,
    genre_id BIGINT NOT NULL REFERENCES genres (id) ON DELETE CASCADE,
    PRIMARY KEY (movie_id, genre_id)
);

-- ===== THEATRES =====
CREATE TABLE theatres (
    id       BIGSERIAL    PRIMARY KEY,
    name     VARCHAR(100) NOT NULL,
    location VARCHAR(255) NOT NULL
);

-- ===== SEATS =====
CREATE TABLE seats (
    id          BIGSERIAL   PRIMARY KEY,
    theatre_id  BIGINT      NOT NULL REFERENCES theatres (id) ON DELETE CASCADE,
    row_label   VARCHAR(5)  NOT NULL,
    seat_number INT         NOT NULL CHECK (seat_number > 0),
    category    VARCHAR(20) NOT NULL DEFAULT 'STANDARD'
                             CHECK (category IN ('STANDARD', 'PREMIUM')),
    UNIQUE (theatre_id, row_label, seat_number)
);

CREATE INDEX idx_seats_theatre ON seats (theatre_id);

-- ===== SHOWTIMES =====
CREATE TABLE showtimes (
    id           BIGSERIAL      PRIMARY KEY,
    movie_id     BIGINT         NOT NULL REFERENCES movies (id) ON DELETE CASCADE,
    theatre_id   BIGINT         NOT NULL REFERENCES theatres (id) ON DELETE CASCADE,
    start_time   TIMESTAMP      NOT NULL,
    end_time     TIMESTAMP      NOT NULL,
    ticket_price NUMERIC(10, 2) NOT NULL CHECK (ticket_price >= 0),
    CONSTRAINT chk_showtime_range CHECK (end_time > start_time)
);

CREATE INDEX idx_showtimes_movie   ON showtimes (movie_id);
CREATE INDEX idx_showtimes_theatre ON showtimes (theatre_id);
CREATE INDEX idx_showtimes_start   ON showtimes (start_time);

-- ===== RESERVATIONS =====
CREATE TABLE reservations (
    id           BIGSERIAL      PRIMARY KEY,
    user_id      BIGINT         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    showtime_id  BIGINT         NOT NULL REFERENCES showtimes (id) ON DELETE CASCADE,
    status       VARCHAR(20)    NOT NULL DEFAULT 'CONFIRMED'
                                 CHECK (status IN ('CONFIRMED', 'CANCELLED')),
    total_amount NUMERIC(10, 2) NOT NULL CHECK (total_amount >= 0),
    created_at   TIMESTAMP      NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_reservations_user     ON reservations (user_id);
CREATE INDEX idx_reservations_showtime ON reservations (showtime_id);

-- ===== RESERVATION SEATS =====
-- Denormalized showtime_id enables a clean unique constraint for overbooking prevention.
-- The application layer keeps this in sync (always set from reservation.showtime_id).
CREATE TABLE reservation_seats (
    id             BIGSERIAL PRIMARY KEY,
    reservation_id BIGINT   NOT NULL REFERENCES reservations (id) ON DELETE CASCADE,
    seat_id        BIGINT   NOT NULL REFERENCES seats (id) ON DELETE CASCADE,
    showtime_id    BIGINT   NOT NULL REFERENCES showtimes (id) ON DELETE CASCADE
);

CREATE INDEX idx_reservation_seats_reservation ON reservation_seats (reservation_id);
CREATE INDEX idx_reservation_seats_seat        ON reservation_seats (seat_id);

-- A seat can only be reserved ONCE per showtime (among CONFIRMED reservations).
-- Overbooking prevention is also enforced at the application layer with SELECT ... FOR UPDATE.
CREATE UNIQUE INDEX uq_seat_per_showtime
    ON reservation_seats (showtime_id, seat_id);
