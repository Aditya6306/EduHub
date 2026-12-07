# EduHub — Test Cases & Execution Results

This document covers the automated backend test suite (JUnit 5 + Mockito + Spring `MockMvc`), frontend form validation tests (Jest + React Testing Library), and manual end-to-end verification scenarios for EduHub.

---

## 1. Automated Test Execution Summary

### Backend Multi-Module Suite (JDK 25)
```bash
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-25.jdk/Contents/Home \
  mvn -f backend/pom.xml test \
  -Dtest='*ControllerTest,*ServiceImplTest' \
  -Dsurefire.failIfNoSpecifiedTests=false
```

| Module | Test Classes | Run | Passed | Failed | Skipped |
| --- | --- | --- | --- | --- | --- |
| `auth-service` | `AuthControllerTest` | 4 | 4 | 0 | 0 |
| `course-service` | `CourseControllerTest`, `RatingAndReviewControllerTest`, `CourseServiceImplTest` | 8 | 8 | 0 | 0 |
| `enrollment-service` | `StudentCourseControllerTest`, `StudentCourseServiceImplTest` | 8 | 8 | 0 | 0 |
| `progress-service` | `CourseProgressControllerTest`, `CourseProgressServiceImplTest` | 11 | 11 | 0 | 0 |
| **Backend Total** | **8 test classes across 4 microservices** | **31** | **31** | **0** | **0** |

> **Note:** `CourseServiceApplicationTests` (`@SpringBootTest`) requires a running MySQL database and `.env` secrets, so isolated `MockMvc` + Mockito tests are executed with `-Dtest='*ControllerTest,*ServiceImplTest'` when running without MySQL.

### Frontend Suite (Jest + React Testing Library)
```bash
CI=true npm --prefix frontend test -- --watchAll=false
```

| Test File | Tests | Run | Passed | Failed |
| --- | --- | --- | --- | --- |
| `src/App.test.js` | `LoginForm` required fields & `SignupForm` password mismatch validation | 2 | 2 | 0 |

---

## 2. Automated Test Cases

### A. Authentication & Form Validation (`AuthControllerTest`, `App.test.js`)

| ID | Scenario | Target / Input | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-AUTH-01 | Successful login | `POST /api/auth/login` with valid email & password | `200 OK`, returns `accessToken` and `user` (`role: STUDENT`) | Pass |
| TC-AUTH-02 | Unsuccessful login | `POST /api/auth/login` with invalid password (`BadCredentialsException`) | `401 Unauthorized`, `success: false`, `"Invalid email or password"` | Pass |
| TC-AUTH-03 | Login field validation (API) | `POST /api/auth/login` with malformed email & empty password | `400 Bad Request`, `"Validation failed"` with `errors.email` & `errors.password` | Pass |
| TC-AUTH-04 | Registration validation (API) | `POST /api/auth/register` with 1-char `firstName`, short `password`, invalid `role`, invalid `otp` | `400 Bad Request` with field errors for `firstName`, `password`, `role`, `otp` | Pass |
| TC-UI-01 | Login form required inputs (Jest) | Render `LoginForm` | Email and password inputs carry `required` validation | Pass |
| TC-UI-02 | Signup password mismatch (Jest) | Submit `SignupForm` with mismatched `password` & `confirmPassword` | Shows `"Passwords do not match"` toast and blocks OTP API call | Pass |

### B. Courses, Search & Reviews (`CourseControllerTest`, `CourseServiceImplTest`, `RatingAndReviewControllerTest`)

| ID | Scenario | Target / Input | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-CRS-01 | Create course (valid) | `POST /api/course/createCourse` multipart with title, description, benefits, `price=0`, `categoryId=1`, `thumbnailImage` | `201 Created`, returns saved `CourseResponseDto` (`status: Draft`) | Pass |
| TC-CRS-02 | Create course validation | `POST /api/course/createCourse` with short `courseName` (`"AB"`), negative `price` (`-50`), missing thumbnail | `400 Bad Request`, `errors.courseName`, `errors.price`, `errors.thumbnailImage` | Pass |
| TC-CRS-03 | Retrieve all courses | `GET /api/course` | `200 OK`, JSON array of published courses | Pass |
| TC-CRS-04 | Retrieve course by ID (found & missing) | `GET /api/course/2` and `GET /api/course/99` | `200 OK` for ID `2`; `404 Not Found` (`"Course not found"`) for ID `99` | Pass |
| TC-CRS-05 | Course details duration & completed videos | `CourseServiceImpl.getCourseDetails(1L)` | Returns `completedVideos` for enrolled student, empty for guest, formatted duration | Pass |
| TC-REV-01 | Submit course review (valid) | `POST /api/student/reviews/1` with `rating: 5`, non-empty `review` | `201 Created`, returns `RatingAndReviewDto` | Pass |
| TC-REV-02 | Review field validation | `POST /api/student/reviews/1` with `rating: 6`, blank `review` | `400 Bad Request`, field errors on `rating` and `review` | Pass |

### C. Enrollment & Progress (`StudentCourseControllerTest`, `StudentCourseServiceImplTest`, `CourseProgressControllerTest`, `CourseProgressServiceImplTest`)

| ID | Scenario | Target / Input | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-ENR-01 | Enroll in free course (API) | `POST /api/student/enrollFreeCourse/1` | `200 OK`, `success: true`, `courseId: 1`, success message | Pass |
| TC-ENR-02 | Reject paid course on free endpoint (API) | `POST /api/student/enrollFreeCourse/5` | `400 Bad Request`, `"This is a paid course. Please complete payment"` | Pass |
| TC-ENR-03 | Get enrolled courses | `GET /api/student/enrolledCourses` | `200 OK`, JSON array with `progressPercentage` | Pass |
| TC-ENR-04 | Check enrollment status | `GET /api/student/isEnrolled/1` | `200 OK`, `{ "courseId": 1, "enrolled": true }` | Pass |
| TC-ENR-05 | Service: free enrollment + course verification | `StudentCourseServiceImpl.enrollFreeCourse(1L)` | Calls `CourseVerificationClient`, adds student & saves course | Pass |
| TC-ENR-06 | Service: reject paid course & unavailable course | `StudentCourseServiceImpl.enrollFreeCourse(2L)` | Throws `BadRequestException` & never saves course | Pass |
| TC-PRG-01 | Progress API endpoints | `PUT .../complete`, `PUT .../incomplete`, `GET /api/student/progress/{courseId}` | `200 OK` with updated `completedLectures` & `progressPercentage`; `400` on invalid ID | Pass |
| TC-PRG-02 | Progress service business rules | `CourseProgressServiceImplTest` (7 cases) | Verifies completion percentage, idempotency, unenroll/foreign lecture rejection & incomplete toggle | Pass |

---

## 3. End-to-End Manual Verification Checklist

Use this checklist when running MySQL + all 4 microservices + the React app for live demonstration:

| ID | Flow | Steps | Expected Behavior |
| --- | --- | --- | --- |
| TC-E2E-01 | Course Search | Open `/search` and enter a course keyword | Displays matching published courses from `GET /api/course/search` |
| TC-E2E-02 | Student Flow | Register (`STUDENT`) → Login → Browse/Search → View Course → Enroll (free) → View Enrolled Courses → Complete Lecture → Review | Course appears in Enrolled Courses; progress updates and review saves |
| TC-E2E-03 | Instructor / Admin Flow | Login (`INSTRUCTOR` or `ADMIN`) → Create Course → Add Section & Lecture → Edit / Delete Course | Course appears under My Courses and updates/deletes cleanly |
