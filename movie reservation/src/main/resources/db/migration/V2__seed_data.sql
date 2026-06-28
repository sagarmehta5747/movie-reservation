-- =============================================================
-- V2: Seed data
-- Admin user password is set by the DataSeeder at runtime
-- (BCrypt hash cannot be hardcoded without the encoder).
-- This migration seeds genres, theatre, and seats only.
-- =============================================================

-- ===== GENRES =====
INSERT INTO genres (name) VALUES
    ('Action'),
    ('Comedy'),
    ('Drama');

-- ===== THEATRE =====
INSERT INTO theatres (name, location) VALUES
    ('Grand Cinema', '123 Main Street, Downtown');

-- ===== SEATS: 5 rows (A–E) × 6 seats each = 30 seats =====
-- Row A: PREMIUM (front row)
INSERT INTO seats (theatre_id, row_label, seat_number, category) VALUES
    (1, 'A', 1, 'PREMIUM'),
    (1, 'A', 2, 'PREMIUM'),
    (1, 'A', 3, 'PREMIUM'),
    (1, 'A', 4, 'PREMIUM'),
    (1, 'A', 5, 'PREMIUM'),
    (1, 'A', 6, 'PREMIUM');

-- Row B: PREMIUM
INSERT INTO seats (theatre_id, row_label, seat_number, category) VALUES
    (1, 'B', 1, 'PREMIUM'),
    (1, 'B', 2, 'PREMIUM'),
    (1, 'B', 3, 'PREMIUM'),
    (1, 'B', 4, 'PREMIUM'),
    (1, 'B', 5, 'PREMIUM'),
    (1, 'B', 6, 'PREMIUM');

-- Row C: STANDARD
INSERT INTO seats (theatre_id, row_label, seat_number, category) VALUES
    (1, 'C', 1, 'STANDARD'),
    (1, 'C', 2, 'STANDARD'),
    (1, 'C', 3, 'STANDARD'),
    (1, 'C', 4, 'STANDARD'),
    (1, 'C', 5, 'STANDARD'),
    (1, 'C', 6, 'STANDARD');

-- Row D: STANDARD
INSERT INTO seats (theatre_id, row_label, seat_number, category) VALUES
    (1, 'D', 1, 'STANDARD'),
    (1, 'D', 2, 'STANDARD'),
    (1, 'D', 3, 'STANDARD'),
    (1, 'D', 4, 'STANDARD'),
    (1, 'D', 5, 'STANDARD'),
    (1, 'D', 6, 'STANDARD');

-- Row E: STANDARD
INSERT INTO seats (theatre_id, row_label, seat_number, category) VALUES
    (1, 'E', 1, 'STANDARD'),
    (1, 'E', 2, 'STANDARD'),
    (1, 'E', 3, 'STANDARD'),
    (1, 'E', 4, 'STANDARD'),
    (1, 'E', 5, 'STANDARD'),
    (1, 'E', 6, 'STANDARD');
