# EduHub — REST API Documentation

EduHub's backend is organized into four Spring Boot microservices sharing common domain models in `backend/shared-core`:

| Microservice | Port | Base Path | Responsibility |
| --- | --- | --- | --- |
| `auth-service` | `8081` | `http://localhost:8081/api` | Auth, OTP, profile & instructor dashboard |
| `course-service` | `8082` | `http://localhost:8082/api` | Categories, courses, search, sections, lectures & reviews |
| `enrollment-service` | `8083` | `http://localhost:8083/api` | Student enrollment & `RestClient` course verification |
| `progress-service` | `8084` | `http://localhost:8084/api` | Lecture completion & course progress tracking |

**Authentication:** Bearer JWT token in the `Authorization` header for protected routes:

```http
Authorization: Bearer <accessToken>
```

---

## Standard Error Response Format

All validation and runtime errors are returned consistently by `GlobalExceptionHandler`:

```json
{
  "success": false,
  "status": 400,
  "message": "Validation failed",
  "errors": {
    "email": "Please enter a valid email address"
  },
  "path": "/api/auth/login",
  "timestamp": "2026-12-07T10:15:30"
}
```

---

## 1. Authentication & Profile (`auth-service` — `:8081`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/send-otp` | Public | Sends a 6-digit OTP to the user's email |
| `POST` | `/api/auth/register` | Public | Registers a new `STUDENT` or `INSTRUCTOR` |
| `POST` | `/api/auth/login` | Public | Authenticates user and returns JWT + user profile |
| `PUT` | `/api/auth/changePassword` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Changes the logged-in user's password |
| `GET` | `/api/profile/getUserDetails` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Returns authenticated user profile |
| `PUT` | `/api/profile/updateProfile` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Updates user name, DOB, gender, phone, and bio |
| `PUT` | `/api/profile/updateDisplayPicture` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Uploads new avatar (`multipart/form-data`, `displayPicture`) |
| `GET` | `/api/user/instructorDetails` | `INSTRUCTOR`, `ADMIN` | Returns course stats, student count, and revenue |

### Sample Auth Payloads

**`POST /api/auth/register`**
```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "email": "student@example.com",
  "password": "Password123",
  "confirmPassword": "Password123",
  "role": "STUDENT",
  "otp": "123456"
}
```
Response (`201 Created`): `"User created successfully"`

**`POST /api/auth/login`**
```json
{
  "email": "student@example.com",
  "password": "Password123"
}
```
Response (`200 OK`):
```json
{
  "accessToken": "<jwt-token>",
  "user": {
    "id": 1,
    "firstName": "Aarav",
    "lastName": "Sharma",
    "email": "student@example.com",
    "image": "https://api.dicebear.com/5.x/initials/svg?seed=Aarav",
    "role": "STUDENT",
    "additionalDetails": null
  }
}
```

---

## 2. Categories, Courses, Lectures & Reviews (`course-service` — `:8082`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/course` | `ADMIN` | Creates a new course category |
| `GET` | `/api/course/showAllCategories` | Public | Returns all course categories |
| `GET` | `/api/course/catalog/{categoryId}` | Public | Returns selected category, other category & courses |
| `GET` | `/api/course` | Public | Lists all published courses |
| `GET` | `/api/course/search?query={keyword}` | Public | Searches published courses by name, description, or category |
| `GET` | `/api/course/{id}` | Public | Fetches summary of a course by ID |
| `GET` | `/api/course/category/{categoryId}` | Public | Lists courses under a category |
| `GET` | `/api/course/getCourseDetails/{courseId}` | Public | Returns full course details, sections, reviews & duration |
| `GET` | `/api/course/{id}/enrollment-info` | Public (internal) | Returns `{ id, status }` used by `enrollment-service` |
| `POST` | `/api/course/createCourse` | `INSTRUCTOR`, `ADMIN` | Creates a course (`multipart/form-data`) |
| `PUT` | `/api/course/editCourse` | `INSTRUCTOR`, `ADMIN` | Updates an existing course (`multipart/form-data`) |
| `DELETE` | `/api/course/deleteCourse` | `INSTRUCTOR`, `ADMIN` | Deletes a course (`{ "id": 1 }`) |
| `GET` | `/api/course/getInstructorCourses` | `INSTRUCTOR`, `ADMIN` | Lists instructor's courses (or all courses for `ADMIN`) |
| `POST` | `/api/course/section/addSection` | `INSTRUCTOR`, `ADMIN` | Adds a section to a course |
| `PUT` | `/api/course/section/{id}` | `INSTRUCTOR`, `ADMIN` | Updates section name |
| `DELETE` | `/api/course/section/{id}` | `INSTRUCTOR`, `ADMIN` | Deletes a section |
| `POST` | `/api/course/subsection/addSubSection` | `INSTRUCTOR`, `ADMIN` | Adds a lecture with video (`multipart/form-data`) |
| `PUT` | `/api/course/subsection/{id}` | `INSTRUCTOR`, `ADMIN` | Updates a lecture (`multipart/form-data`) |
| `DELETE` | `/api/course/subsection/{id}` | `INSTRUCTOR`, `ADMIN` | Deletes a lecture |
| `GET` | `/api/course/subsection/{id}/playback` | Public (checked in service) | Returns `{ lectureId, videoUrl }` |
| `POST` | `/api/student/reviews/{courseId}` | `STUDENT` | Creates a rating & review (`1`–`5`) |
| `PUT` | `/api/student/reviews/{courseId}` | `STUDENT` | Updates the student's review |
| `DELETE` | `/api/student/reviews/{courseId}` | `STUDENT` | Deletes the student's review (`204 No Content`) |
| `GET` | `/api/student/reviews/{courseId}/my-review` | `STUDENT` | Fetches the student's review for `{courseId}` |

---

## 3. Enrollment (`enrollment-service` — `:8083`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/student/enrollFreeCourse/{courseId}` | `STUDENT` | Verifies course via `course-service` (`RestClient`) and enrolls student in free published course (`price == 0`) |
| `GET` | `/api/student/enrolledCourses` | `STUDENT` | Lists enrolled courses with progress metrics |
| `GET` | `/api/student/isEnrolled/{courseId}` | `STUDENT` | Checks whether student is enrolled in `{courseId}` |

---

## 4. Progress Tracking (`progress-service` — `:8084`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `PUT` | `/api/student/progress/{courseId}/lecture/{lectureId}/complete` | `STUDENT` | Marks a lecture complete |
| `PUT` | `/api/student/progress/{courseId}/lecture/{lectureId}/incomplete` | `STUDENT` | Marks a lecture incomplete |
| `GET` | `/api/student/progress/{courseId}` | `STUDENT` | Fetches progress summary for a course |

---

## 5. Integration Notes

- **CORS:** All four microservices permit requests from `http://localhost:3000`.
- **Frontend Service Routing:** [frontend/src/services/apis.js](../frontend/src/services/apis.js) routes auth/profile endpoints to `:8081`, course/review endpoints to `:8082`, enrollment endpoints to `:8083`, and progress endpoints to `:8084` (configurable via [frontend/.env](../frontend/.env)).
- **Inter-Service Communication:** `enrollment-service` calls `course-service` (`GET /api/course/{id}/enrollment-info`) via Spring's `RestClient` (`CourseVerificationClient`) before enrolling a student.
- **Unimplemented Legacy UI Endpoints:** Paid Razorpay checkout (`/payment/*`), password reset (`/auth/reset-password*`), contact form (`/reach/contact`), and account deletion (`/profile/deleteProfile`) are not implemented on the backend; use free courses (`price = 0`) for end-to-end enrollment demos.
