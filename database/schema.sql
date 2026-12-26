-- =========================================================
-- LuxeStay Hotel Reservation Management System
-- Database Schema (MySQL 8)
-- =========================================================

CREATE DATABASE IF NOT EXISTS luxestay_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE luxestay_db;

-- 1. Users table (Customers & Admins)
CREATE TABLE IF NOT EXISTS users (
  id            BIGINT AUTO_INCREMENT PRIMARY KEY,
  full_name     VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  phone         VARCHAR(30)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  role          ENUM('CUSTOMER', 'ADMIN') NOT NULL DEFAULT 'CUSTOMER',
  city          VARCHAR(80)  NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_users_email UNIQUE (email)
) ENGINE=InnoDB;

-- 2. Rooms table
CREATE TABLE IF NOT EXISTS rooms (
  id              BIGINT AUTO_INCREMENT PRIMARY KEY,
  room_number     VARCHAR(20)    NOT NULL,
  name            VARCHAR(140)   NOT NULL,
  category        ENUM('SINGLE', 'DOUBLE', 'DELUXE', 'SUITE') NOT NULL,
  description     TEXT           NOT NULL,
  facilities      TEXT           NOT NULL,
  capacity        INT            NOT NULL,
  size_sq_ft      INT            NOT NULL DEFAULT 320,
  bed_type        VARCHAR(80)    NOT NULL DEFAULT '1 King Bed',
  price_per_night DECIMAL(10, 2) NOT NULL,
  image_url       VARCHAR(500)   NOT NULL,
  available       BOOLEAN        NOT NULL DEFAULT TRUE,
  featured        BOOLEAN        NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_rooms_room_number UNIQUE (room_number),
  CONSTRAINT chk_rooms_capacity CHECK (capacity >= 1),
  CONSTRAINT chk_rooms_price CHECK (price_per_night > 0)
) ENGINE=InnoDB;

-- 3. Bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  booking_code     VARCHAR(40)    NOT NULL,
  user_id          BIGINT         NOT NULL,
  room_id          BIGINT         NOT NULL,
  check_in_date    DATE           NOT NULL,
  check_out_date   DATE           NOT NULL,
  num_guests       INT            NOT NULL,
  nights           INT            NOT NULL,
  price_per_night  DECIMAL(10, 2) NOT NULL,
  subtotal_amount  DECIMAL(10, 2) NOT NULL,
  tax_amount       DECIMAL(10, 2) NOT NULL,
  total_amount     DECIMAL(10, 2) NOT NULL,
  special_requests VARCHAR(500)   NULL,
  status           ENUM('PENDING_PAYMENT', 'CONFIRMED', 'CANCELLED', 'COMPLETED') NOT NULL DEFAULT 'PENDING_PAYMENT',
  idempotency_key  VARCHAR(80)    NULL,
  created_at       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at       TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_bookings_code UNIQUE (booking_code),
  CONSTRAINT uk_bookings_idempotency UNIQUE (idempotency_key),
  CONSTRAINT fk_bookings_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE RESTRICT,
  CONSTRAINT fk_bookings_room FOREIGN KEY (room_id) REFERENCES rooms (id) ON DELETE RESTRICT,
  CONSTRAINT chk_bookings_dates CHECK (check_out_date > check_in_date),
  CONSTRAINT chk_bookings_guests CHECK (num_guests >= 1),
  CONSTRAINT chk_bookings_nights CHECK (nights >= 1)
) ENGINE=InnoDB;

CREATE INDEX idx_bookings_room_dates_status ON bookings (room_id, check_in_date, check_out_date, status);
CREATE INDEX idx_bookings_user ON bookings (user_id);

-- 4. Payments table (Simulated test payment records only — NO real card/UPI credentials)
CREATE TABLE IF NOT EXISTS payments (
  id                    BIGINT AUTO_INCREMENT PRIMARY KEY,
  transaction_reference VARCHAR(64)    NOT NULL,
  booking_id            BIGINT         NOT NULL,
  amount                DECIMAL(10, 2) NOT NULL,
  method                ENUM('UPI', 'CARD', 'CASH') NOT NULL,
  status                ENUM('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
  notes                 VARCHAR(255)   NULL,
  created_at            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at            TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uk_payments_txn_ref UNIQUE (transaction_reference),
  CONSTRAINT fk_payments_booking FOREIGN KEY (booking_id) REFERENCES bookings (id) ON DELETE CASCADE,
  CONSTRAINT chk_payments_amount CHECK (amount >= 0)
) ENGINE=InnoDB;

CREATE INDEX idx_payments_booking ON payments (booking_id);
CREATE INDEX idx_payments_status ON payments (status);
