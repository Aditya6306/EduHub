-- ============================================================================
-- EduHub - MySQL Setup & Seed Script
-- ============================================================================
-- 1. Creates the `learnify` database used by all backend services.
-- 2. Note: Start `course-service` first (ddl-auto=update) to generate tables,
--    or run this script after tables exist to seed roles and categories.
-- ============================================================================

CREATE DATABASE IF NOT EXISTS learnify
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE learnify;

CREATE TABLE IF NOT EXISTS role (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  role_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS categories (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description VARCHAR(1000)
);

-- Required roles for registration & role-based access
INSERT IGNORE INTO role (role_name) VALUES
  ('STUDENT'),
  ('INSTRUCTOR'),
  ('ADMIN');

-- Initial course categories for catalog & course creation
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
SELECT 'Cloud & DevOps', 'Application deployment, containers, and cloud fundamentals'
WHERE NOT EXISTS (SELECT 1 FROM categories WHERE name = 'Cloud & DevOps');
