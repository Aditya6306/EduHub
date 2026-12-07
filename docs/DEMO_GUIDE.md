# EduHub — Project Demonstration Guide

This guide provides a straightforward walkthrough for demonstrating EduHub end-to-end during the project presentation.

---

## 1. Architecture Overview (Quick Explanation)

- **Frontend (React + Redux Toolkit + Tailwind CSS)**: Runs on `http://localhost:3000` and routes requests to the four backend microservices via [apis.js](../frontend/src/services/apis.js).
- **Backend Microservices (Spring Boot + Spring Data JPA + Spring Security + JWT)**:
  - `auth-service` (`8081`): Registration, OTP email, login (JWT), profile & dashboard stats
  - `course-service` (`8082`): Categories, courses, keyword search, sections, lectures & reviews
  - `enrollment-service` (`8083`): Free course enrollment & enrolled courses (`RestClient` calls `course-service` via `CourseVerificationClient` to verify published courses)
  - `progress-service` (`8084`): Lecture completion & course progress tracking
- **Database (MySQL)**: Stores users, roles, profiles, categories, courses, sections, lectures, enrollments, progress, and reviews in the `learnify` schema.

---

## 2. Pre-Demo Startup Checklist

1. **MySQL**: Ensure MySQL is running and execute [database/init.sql](../database/init.sql) to create `learnify` and seed `STUDENT` / `INSTRUCTOR` / `ADMIN` roles plus sample categories.
2. **Backend (`backend/.env`)**: Configure `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `MAIL_USERNAME`, `MAIL_PASSWORD`, Cloudinary credentials, and `COURSE_SERVICE_URL=http://localhost:8082`.
   Start `course-service` first (`ddl-auto=update`), then start the other three services:
   ```bash
   cd backend
   ./mvnw -pl course-service -am spring-boot:run
   ./mvnw -pl auth-service -am spring-boot:run
   ./mvnw -pl enrollment-service -am spring-boot:run
   ./mvnw -pl progress-service -am spring-boot:run
   ```
3. **Frontend**:
   ```bash
   cd frontend
   npm start
   ```
   Open `http://localhost:3000`.

---

## 3. Live Demo Walkthrough

### Part A — Instructor / Admin Flow (Course Creation & Management)

1. **Login as Instructor or Admin**:
   - Sign up as `INSTRUCTOR` (or log in with a seeded `ADMIN` account) at `/login`.
   - Point out that login returns a JWT token stored in Redux / `localStorage`.
2. **Create a Course**:
   - Navigate to **Dashboard → Add Course** (`/dashboard/add-course`).
   - Fill in course title, description, price (`0` for free demo enrollment), category, benefits, and upload a thumbnail.
   - Add a **Section** and upload a **Lecture** in Course Builder, then publish the course.
3. **Manage Courses**:
   - Open **My Courses** (`/dashboard/my-courses`) to view, edit, or delete courses, and open **Dashboard** (`/dashboard/instructor`) for stats.

### Part B — Student Flow (Browse, Search, Enroll, Learn & Review)

1. **Sign Up / Login as Student**:
   - Register a **Student** account at `/signup` (with OTP verification) and log in at `/login`.
2. **Browse & Search Courses**:
   - Browse categories via **Catalog** or search by keyword at `/search` (`GET /api/course/search`).
   - Click a course to open `/courses/getCourseDetails/:courseId`.
3. **Enroll & Track Progress**:
   - Enroll in a free published course (`POST /api/student/enrollFreeCourse/{courseId}` on `:8083`, which verifies the course on `:8082` via `RestClient`).
   - Open **Dashboard → Enrolled Courses** (`/dashboard/enrolled-courses`) and launch the course player (`/view-course/:courseId/...`).
   - Mark a lecture complete (`PUT /api/student/progress/{courseId}/lecture/{lectureId}/complete` on `:8084`) and show the updated progress percentage.
4. **Submit a Rating & Review**:
   - Open the **Add Review** modal in the course viewer and submit a 1–5 star rating and review (`POST /api/student/reviews/{courseId}` on `:8082`).

---

## 4. Verification Highlights to Mention

- **API Documentation**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md) lists all endpoints across the four services, role permissions, and sample payloads.
- **Automated Tests**: `31` backend tests (JUnit 5 + Mockito + `MockMvc` across all 4 microservices) and `2` frontend form validation tests (Jest + React Testing Library) — see [TEST_CASES.md](TEST_CASES.md).
