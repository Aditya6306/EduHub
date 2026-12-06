# EduHub — Project Demonstration Guide

This guide provides a straightforward walkthrough for demonstrating EduHub end-to-end during the project presentation.

---

## 1. Architecture Overview (Quick Explanation)

- **Frontend (React + Redux Toolkit + Tailwind CSS)**: Runs on `http://localhost:3000` and communicates with the backend through REST APIs configured via `REACT_APP_BASE_URL=http://localhost:8080/api`.
- **Backend (Spring Boot + Spring Data JPA + Spring Security + JWT)**: Runs on `http://localhost:8080`, exposes `/api/auth`, `/api/course`, `/api/student`, `/api/profile`, and `/api/user` endpoints, and enforces role-based access (`STUDENT`, `INSTRUCTOR`, `ADMIN`).
- **Database (MySQL)**: Stores users, roles, profiles, categories, courses, sections, lectures, enrollments, progress, and reviews in the `learnify` schema.

---

## 2. Pre-Demo Startup Checklist

1. **MySQL**: Ensure MySQL is running with the `learnify` database created and `STUDENT` / `INSTRUCTOR` / `ADMIN` rows present in `role` (plus sample categories in `categories`).
2. **Backend**:
   ```bash
   cd backend/learnify-backend
   ./mvnw spring-boot:run
   ```
   Confirm `backend/learnify-backend/.env` has valid `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `MAIL_USERNAME`, and `MAIL_PASSWORD`.
3. **Frontend**:
   ```bash
   cd frontend
   npm start
   ```
   Open `http://localhost:3000`.

---

## 3. Live Demo Walkthrough

### Part A — Instructor Flow (Course Creation & Management)

1. **Sign Up / Login as Instructor**:
   - Open `/signup`, select the **Instructor** tab, enter details, verify email OTP, and log in at `/login`.
   - Point out that login returns a JWT token stored in Redux / `localStorage`.
2. **Create a Course**:
   - Navigate to **Dashboard → Add Course** (`/dashboard/add-course`).
   - Fill in course title, description, price (`0` for free demo enrollment or paid price), category, benefits, and upload a thumbnail.
   - Add a **Section** and upload a **Lecture** (SubSection) in Course Builder, then publish the course.
3. **Manage Courses**:
   - Open **My Courses** (`/dashboard/my-courses`) to show the created course, edit details, or view **Instructor Dashboard** (`/dashboard/instructor`) stats.

### Part B — Student Flow (Browse, Enroll, Learn & Review)

1. **Sign Up / Login as Student**:
   - Register a **Student** account and log in at `/login`.
2. **Browse & View Course Details**:
   - Open the **Catalog** dropdown in the navbar to browse courses by category (`/catalog/:catalogName`), then click into a course (`/courses/getCourseDetails/:courseId`).
   - Show the course curriculum, instructor info, and ratings.
3. **Enroll & Track Progress**:
   - Enroll in a free published course (`POST /api/student/enrollFreeCourse/{courseId}`).
   - Open **Dashboard → Enrolled Courses** (`/dashboard/enrolled-courses`) and launch the course player (`/view-course/:courseId/...`).
   - Play a lecture, mark it complete (`PUT /api/student/progress/{courseId}/lecture/{lectureId}/complete`), and show the updated progress percentage.
4. **Submit a Rating & Review**:
   - Open the **Add Review** modal in the course viewer and submit a 1–5 star rating and review (`POST /api/student/reviews/{courseId}`).

---

## 4. Verification Highlights to Mention

- **API Documentation**: [API_DOCUMENTATION.md](API_DOCUMENTATION.md) lists all endpoints, roles, and request/response payloads.
- **Automated Backend Tests**: Verified with JUnit 5, Mockito, and Spring `MockMvc` covering login (success & failure), validation errors, course creation/retrieval, enrollment, lecture progress tracking, and reviews (see [TEST_CASES.md](TEST_CASES.md)).
