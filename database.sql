-- ============================================================================
-- IT304 Faculty-Student 1-on-1 Consultation Booking System
-- Complete Database Schema (Web Portal + PHP API + Expo Mobile App)
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+08:00";

CREATE DATABASE IF NOT EXISTS it304_consultation
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE it304_consultation;

-- Drop existing tables in reverse dependency order for clean re-import
DROP TABLE IF EXISTS user_tokens;
DROP TABLE IF EXISTS consultation_notes;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS slots;
DROP TABLE IF EXISTS users;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- Stores both Student and Faculty portal accounts
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique user identifier',
    full_name VARCHAR(120) NOT NULL COMMENT 'Full name of student or faculty member',
    email VARCHAR(150) NOT NULL UNIQUE COMMENT 'Institutional email used for login',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
    role ENUM('student', 'faculty') NOT NULL DEFAULT 'student' COMMENT 'System access role',
    account_status ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT 'Account login status',
    student_id VARCHAR(50) NULL UNIQUE COMMENT 'Student ID number (NULL for faculty)',
    department VARCHAR(100) NULL COMMENT 'Academic department or section (e.g., BSIT-3D)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    CONSTRAINT fk_users_self_check CHECK (role IN ('student', 'faculty'))
) ENGINE=InnoDB COMMENT='Registered students and faculty members';

-- ----------------------------------------------------------------------------
-- 2. USER TOKENS TABLE
-- Stores SHA-256 hashes of active Bearer tokens for Expo mobile app sessions
-- ----------------------------------------------------------------------------
CREATE TABLE user_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique token record ID',
    user_id INT NOT NULL COMMENT 'Authenticated user ID',
    token_hash CHAR(64) NOT NULL UNIQUE COMMENT 'SHA-256 hash of Bearer token',
    expires_at TIMESTAMP NOT NULL COMMENT 'Token expiration timestamp (30 days)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Login timestamp',
    INDEX idx_token_expires (token_hash, expires_at),
    CONSTRAINT fk_user_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Active mobile device Bearer tokens';

-- ----------------------------------------------------------------------------
-- 3. CONSULTATION SLOTS TABLE
-- Time schedules published by faculty for 1-on-1 consultation
-- ----------------------------------------------------------------------------
CREATE TABLE slots (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique consultation slot ID',
    faculty_id INT NOT NULL COMMENT 'Owner faculty user ID',
    slot_date DATE NOT NULL COMMENT 'Scheduled consultation date',
    start_time TIME NOT NULL COMMENT 'Slot start time',
    end_time TIME NOT NULL COMMENT 'Slot end time',
    mode ENUM('face_to_face', 'online') NOT NULL DEFAULT 'face_to_face' COMMENT 'Consultation setup mode',
    location VARCHAR(150) NOT NULL DEFAULT 'Faculty Room / Online' COMMENT 'Room number or meeting link',
    status ENUM('available', 'booked', 'closed') NOT NULL DEFAULT 'available' COMMENT 'Current slot availability',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When the slot was created',
    INDEX idx_slots_status_date (status, slot_date),
    CONSTRAINT fk_slots_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Faculty consultation schedules';

-- ----------------------------------------------------------------------------
-- 4. BOOKINGS TABLE
-- Exclusive 1-on-1 student reservation (UNIQUE slot_id prevents double booking)
-- ----------------------------------------------------------------------------
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique booking transaction ID',
    slot_id INT NOT NULL UNIQUE COMMENT 'Enforces 1 slot = 1 student exclusivity',
    student_id INT NOT NULL COMMENT 'Booking student user ID',
    purpose TEXT NOT NULL COMMENT 'Student consultation topic or agenda',
    urgency ENUM('normal', 'urgent') NOT NULL DEFAULT 'normal' COMMENT 'Priority level of consultation',
    status ENUM('pending', 'approved', 'declined', 'rescheduled', 'completed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT 'Booking approval workflow status',
    faculty_remarks TEXT NULL COMMENT 'Faculty response, reschedule reason, or instructions',
    student_comment TEXT NULL COMMENT 'Additional student note or follow-up comment',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Booking submission timestamp',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last status or remark update',
    INDEX idx_bookings_student_status (student_id, status),
    CONSTRAINT fk_bookings_slot FOREIGN KEY (slot_id) REFERENCES slots(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Student 1-on-1 consultation bookings';

-- ----------------------------------------------------------------------------
-- 5. CONSULTATION NOTES TABLE
-- Official advising log and action items recorded by faculty after sessions
-- ----------------------------------------------------------------------------
CREATE TABLE consultation_notes (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique consultation note ID',
    booking_id INT NOT NULL COMMENT 'Related consultation booking ID',
    faculty_id INT NOT NULL COMMENT 'Faculty who recorded the note',
    note_text TEXT NOT NULL COMMENT 'Summary of discussion and advising remarks',
    action_items TEXT NULL COMMENT 'Required next steps or deliverables for the student',
    follow_up_status ENUM('none', 'pending', 'resolved') NOT NULL DEFAULT 'pending' COMMENT 'Follow-up tracking state',
    comment TEXT NULL COMMENT 'Additional post-session comment or student acknowledgment',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Timestamp when note was logged',
    CONSTRAINT fk_notes_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_notes_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Faculty advising logs and student follow-up items';

-- ============================================================================
-- SEED DATA (Default Password for all accounts: password)
-- ============================================================================

INSERT INTO users (id, full_name, email, password_hash, role, account_status, student_id, department) VALUES
(1, 'Prof. Renato Serino', 'faculty@ustp.edu.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'faculty', 'active', NULL, 'Information Technology'),
(2, 'Juan Dela Cruz', 'student@ustp.edu.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'active', '2023300123', 'BSIT-3D');

-- Sample Consultation Slots (3 available for booking, 2 booked for sample history)
INSERT INTO slots (id, faculty_id, slot_date, start_time, end_time, mode, location, status) VALUES
(1, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '09:00:00', '09:30:00', 'face_to_face', 'IT Faculty Room 204', 'available'),
(2, 1, DATE_ADD(CURDATE(), INTERVAL 1 DAY), '10:00:00', '10:30:00', 'online', 'Google Meet (Link sent upon approval)', 'available'),
(3, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '14:00:00', '14:30:00', 'face_to_face', 'IT Faculty Room 204', 'available'),
(4, 1, DATE_ADD(CURDATE(), INTERVAL 2 DAY), '15:00:00', '15:30:00', 'online', 'https://meet.google.com/it304-advise', 'booked'),
(5, 1, DATE_SUB(CURDATE(), INTERVAL 2 DAY), '13:00:00', '13:30:00', 'face_to_face', 'IT Faculty Room 204', 'booked');

-- Sample Bookings for Juan Dela Cruz (id = 2)
INSERT INTO bookings (id, slot_id, student_id, purpose, urgency, status, faculty_remarks, student_comment) VALUES
(1, 4, 2, 'IT304 Mobile & API integration checking before final defense', 'normal', 'pending', NULL, 'Will prepare the APK build and database ERD.'),
(2, 5, 2, 'Capstone proposal title & scope consultation', 'urgent', 'completed', 'Approved title with minor revisions on system architecture.', 'Thank you sir, noted on the revisions.');

-- Sample Advising Note for Completed Booking #2
INSERT INTO consultation_notes (id, booking_id, faculty_id, note_text, action_items, follow_up_status, comment) VALUES
(1, 2, 1, 'Reviewed system flow and database normalization. Approved 1-on-1 booking workflow and mobile token authentication.', '1. Finalize ER diagram\n2. Implement Bearer token expiration check\n3. Submit revised Chapter 1-3', 'pending', NULL);

COMMIT;-- ============================================================================
-- IT304 Faculty-Student 1-on-1 Consultation Booking System
-- Complete Database Schema (Web Portal + PHP API + Expo Mobile App)
-- ============================================================================

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+08:00";

CREATE DATABASE IF NOT EXISTS it304_consultation
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE it304_consultation;

-- Drop existing tables in reverse dependency order for clean re-import
DROP TABLE IF EXISTS user_tokens;
DROP TABLE IF EXISTS consultation_notes;
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS slots;
DROP TABLE IF EXISTS users;

-- ----------------------------------------------------------------------------
-- 1. USERS TABLE
-- Stores both Student and Faculty portal accounts
-- ----------------------------------------------------------------------------
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique user identifier',
    full_name VARCHAR(120) NOT NULL COMMENT 'Full name of student or faculty member',
    email VARCHAR(150) NOT NULL UNIQUE COMMENT 'Institutional email used for login',
    password_hash VARCHAR(255) NOT NULL COMMENT 'Bcrypt hashed password',
    role ENUM('student', 'faculty') NOT NULL DEFAULT 'student' COMMENT 'System access role',
    account_status ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT 'Account login status',
    student_id VARCHAR(50) NULL UNIQUE COMMENT 'Student ID number (NULL for faculty)',
    department VARCHAR(100) NULL COMMENT 'Academic department or section (e.g., BSIT-3D)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Record creation timestamp',
    CONSTRAINT fk_users_self_check CHECK (role IN ('student', 'faculty'))
) ENGINE=InnoDB COMMENT='Registered students and faculty members';

-- ----------------------------------------------------------------------------
-- 2. USER TOKENS TABLE
-- Stores SHA-256 hashes of active Bearer tokens for Expo mobile app sessions
-- ----------------------------------------------------------------------------
CREATE TABLE user_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique token record ID',
    user_id INT NOT NULL COMMENT 'Authenticated user ID',
    token_hash CHAR(64) NOT NULL UNIQUE COMMENT 'SHA-256 hash of Bearer token',
    expires_at TIMESTAMP NOT NULL COMMENT 'Token expiration timestamp (30 days)',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Login timestamp',
    INDEX idx_token_expires (token_hash, expires_at),
    CONSTRAINT fk_user_tokens_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Active mobile device Bearer tokens';

-- ----------------------------------------------------------------------------
-- 3. CONSULTATION SLOTS TABLE
-- Time schedules published by faculty for 1-on-1 consultation
-- ----------------------------------------------------------------------------
CREATE TABLE slots (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique consultation slot ID',
    faculty_id INT NOT NULL COMMENT 'Owner faculty user ID',
    slot_date DATE NOT NULL COMMENT 'Scheduled consultation date',
    start_time TIME NOT NULL COMMENT 'Slot start time',
    end_time TIME NOT NULL COMMENT 'Slot end time',
    mode ENUM('face_to_face', 'online') NOT NULL DEFAULT 'face_to_face' COMMENT 'Consultation setup mode',
    location VARCHAR(150) NOT NULL DEFAULT 'Faculty Room / Online' COMMENT 'Room number or meeting link',
    status ENUM('available', 'booked', 'closed') NOT NULL DEFAULT 'available' COMMENT 'Current slot availability',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'When the slot was created',
    INDEX idx_slots_status_date (status, slot_date),
    CONSTRAINT fk_slots_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Faculty consultation schedules';

-- ----------------------------------------------------------------------------
-- 4. BOOKINGS TABLE
-- Exclusive 1-on-1 student reservation (UNIQUE slot_id prevents double booking)
-- ----------------------------------------------------------------------------
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique booking transaction ID',
    slot_id INT NOT NULL UNIQUE COMMENT 'Enforces 1 slot = 1 student exclusivity',
    student_id INT NOT NULL COMMENT 'Booking student user ID',
    purpose TEXT NOT NULL COMMENT 'Student consultation topic or agenda',
    urgency ENUM('normal', 'urgent') NOT NULL DEFAULT 'normal' COMMENT 'Priority level of consultation',
    status ENUM('pending', 'approved', 'declined', 'rescheduled', 'completed', 'cancelled') NOT NULL DEFAULT 'pending' COMMENT 'Booking approval workflow status',
    faculty_remarks TEXT NULL COMMENT 'Faculty response, reschedule reason, or instructions',
    student_comment TEXT NULL COMMENT 'Additional student note or follow-up comment',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Booking submission timestamp',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT 'Last status or remark update',
    INDEX idx_bookings_student_status (student_id, status),
    CONSTRAINT fk_bookings_slot FOREIGN KEY (slot_id) REFERENCES slots(id) ON DELETE CASCADE,
    CONSTRAINT fk_bookings_student FOREIGN KEY (student_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Student 1-on-1 consultation bookings';

-- ----------------------------------------------------------------------------
-- 5. CONSULTATION NOTES TABLE
-- Official advising log and action items recorded by faculty after sessions
-- ----------------------------------------------------------------------------
CREATE TABLE consultation_notes (
    id INT AUTO_INCREMENT PRIMARY KEY COMMENT 'Unique consultation note ID',
    booking_id INT NOT NULL COMMENT 'Related consultation booking ID',
    faculty_id INT NOT NULL COMMENT 'Faculty who recorded the note',
    note_text TEXT NOT NULL COMMENT 'Summary of discussion and advising remarks',
    action_items TEXT NULL COMMENT 'Required next steps or deliverables for the student',
    follow_up_status ENUM('none', 'pending', 'resolved') NOT NULL DEFAULT 'pending' COMMENT 'Follow-up tracking state',
    comment TEXT NULL COMMENT 'Additional post-session comment or student acknowledgment',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Timestamp when note was logged',
    CONSTRAINT fk_notes_booking FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    CONSTRAINT fk_notes_faculty FOREIGN KEY (faculty_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB COMMENT='Faculty advising logs and student follow-up items';

-- ============================================================================
-- SEED DATA (Default Password for all accounts: password)
-- ============================================================================

INSERT INTO users (id, full_name, email, password_hash, role, account_status, student_id, department) VALUES
(1, 'Prof. Renato Serino', 'faculty@ustp.edu.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'faculty', 'active', NULL, 'Information Technology'),
(2, 'Juan Dela Cruz', 'student@ustp.edu.ph', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'active', '2023300123', 'BSIT-3D');

COMMIT;