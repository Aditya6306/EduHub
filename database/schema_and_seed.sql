-- ============================================================================
-- EduHub (Learnify) - Database Setup & Seed Script (MySQL)
-- Capstone Role: Task 4 - Integration, Testing & Documentation
-- ============================================================================
-- Note: Spring Boot is configured with `spring.jpa.hibernate.ddl-auto=update`,
-- so Hibernate also manages table creation/updates on startup. Running this
-- script ensures the `learnify` database, tables, and required initial roles
-- and course categories exist before testing or demoing the application.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS learnify
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE learnify;

-- 1. Roles (Required for user registration & role-based access control)
CREATE TABLE IF NOT EXISTS role (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE
);

-- 2. Profiles
CREATE TABLE IF NOT EXISTS profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  gender VARCHAR(50),
  date_of_birth DATE,
  about VARCHAR(1000)
);

-- 3. Users
CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(255) NOT NULL,
  last_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  image VARCHAR(500),
  token VARCHAR(500),
  reset_password_expires DATETIME(6),
  phone_no VARCHAR(50),
  profile_id BIGINT,
  role_id BIGINT,
  CONSTRAINT fk_users_profile FOREIGN KEY (profile_id) REFERENCES profiles(id),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES role(id)
);

-- 4. Categories
CREATE TABLE IF NOT EXISTS categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description VARCHAR(1000)
);

-- 5. Courses
CREATE TABLE IF NOT EXISTS courses (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  course_name VARCHAR(255),
  course_description VARCHAR(2000),
  what_you_will_learn VARCHAR(255),
  price DOUBLE,
  thumbnail VARCHAR(500),
  instructor_id BIGINT NOT NULL,
  category_id BIGINT NOT NULL,
  status VARCHAR(50),
  created_at DATETIME(6),
  CONSTRAINT fk_courses_instructor FOREIGN KEY (instructor_id) REFERENCES users(id),
  CONSTRAINT fk_courses_category FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- 6. Course Tags (ElementCollection)
CREATE TABLE IF NOT EXISTS course_tag (
  course_id BIGINT NOT NULL,
  tag VARCHAR(255),
  CONSTRAINT fk_course_tag_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 7. Sections
CREATE TABLE IF NOT EXISTS sections (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  section_name VARCHAR(255),
  course_id BIGINT NOT NULL,
  CONSTRAINT fk_sections_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 8. Sub-Sections (Lectures)
CREATE TABLE IF NOT EXISTS sub_sections (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255),
  description VARCHAR(1000),
  video_url VARCHAR(500),
  video_public_id VARCHAR(255),
  video_format VARCHAR(50),
  duration INT NOT NULL DEFAULT 0,
  order_index INT NOT NULL DEFAULT 0,
  free_preview BOOLEAN NOT NULL DEFAULT FALSE,
  section_id BIGINT NOT NULL,
  CONSTRAINT fk_subsections_section FOREIGN KEY (section_id) REFERENCES sections(id)
);

-- 9. Enrollment Join Tables
CREATE TABLE IF NOT EXISTS course_students (
  course_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  CONSTRAINT fk_cs_course FOREIGN KEY (course_id) REFERENCES courses(id),
  CONSTRAINT fk_cs_user FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS user_courses (
  user_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  CONSTRAINT fk_uc_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_uc_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 10. Course Progress
CREATE TABLE IF NOT EXISTS course_progress (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  CONSTRAINT uk_progress_user_course UNIQUE (user_id, course_id),
  CONSTRAINT fk_cp_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_cp_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

CREATE TABLE IF NOT EXISTS course_progress_completed_videos (
  course_progress_id BIGINT NOT NULL,
  sub_section_id BIGINT NOT NULL,
  CONSTRAINT uk_progress_completed_video UNIQUE (course_progress_id, sub_section_id),
  CONSTRAINT fk_cpcv_progress FOREIGN KEY (course_progress_id) REFERENCES course_progress(id),
  CONSTRAINT fk_cpcv_subsection FOREIGN KEY (sub_section_id) REFERENCES sub_sections(id)
);

-- 11. Ratings and Reviews
CREATE TABLE IF NOT EXISTS rating_and_reviews (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  rating INT NOT NULL,
  review VARCHAR(2000) NOT NULL,
  user_id BIGINT NOT NULL,
  course_id BIGINT NOT NULL,
  CONSTRAINT uk_review_user_course UNIQUE (user_id, course_id),
  CONSTRAINT fk_rr_user FOREIGN KEY (user_id) REFERENCES users(id),
  CONSTRAINT fk_rr_course FOREIGN KEY (course_id) REFERENCES courses(id)
);

-- 12. OTP Verification Records
CREATE TABLE IF NOT EXISTS otp (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(100) NOT NULL,
  otp VARCHAR(6) NOT NULL,
  created_at DATETIME(6) NOT NULL
);

-- ============================================================================
-- Seed Data (Idempotent)
-- ============================================================================

INSERT IGNORE INTO role (role_name) VALUES
  ('STUDENT'),
  ('INSTRUCTOR'),
  ('ADMIN');

INSERT INTO categories (name, description)
SELECT 'Web Development', 'Frontend and full-stack web application development courses'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Web Development');

INSERT INTO categories (name, description)
SELECT 'Java & Spring Boot', 'Backend development using Java, Spring Boot, and REST APIs'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Java & Spring Boot');

INSERT INTO categories (name, description)
SELECT 'Database & SQL', 'Relational database design and query optimization with MySQL'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Database & SQL');

INSERT INTO categories (name, description)
SELECT 'Cloud & DevOps', 'Application deployment, CI/CD, and cloud fundamentals'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Cloud & DevOps');
