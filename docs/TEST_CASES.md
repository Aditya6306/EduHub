# EduHub — Test Cases & Execution Results

This document covers the automated backend test suite (JUnit 5 + Mockito + Spring `MockMvc`) and functional/form validation test scenarios for EduHub.

---

## 1. Automated Backend Test Execution Summary

**Command Run (JDK 25):**
```bash
JAVA_HOME=/Library/Java/JavaVirtualMachines/jdk-25.jdk/Contents/Home \
  mvn -f backend/learnify-backend/pom.xml test \
  -Dtest=AuthControllerTest,CourseControllerTest,StudentCourseControllerTest,CourseProgressControllerTest,RatingAndReviewControllerTest,StudentCourseServiceImplTest,CourseProgressServiceImplTest,CourseServiceImplTest
```

| Test Class | Scope | Run | Passed | Failed | Skipped |
| --- | --- | --- | --- | --- | --- |
| `AuthControllerTest` | Login success/failure & auth input validation | 4 | 4 | 0 | 0 |
| `CourseControllerTest` | Course creation, validation, list & lookup by ID | 4 | 4 | 0 | 0 |
| `StudentCourseControllerTest` | Free enrollment, paid rejection, enrolled list & check | 4 | 4 | 0 | 0 |
| `CourseProgressControllerTest` | Mark lecture complete/incomplete, fetch progress & ID check | 4 | 4 | 0 | 0 |
| `RatingAndReviewControllerTest` | Review creation & rating/review validation (`1`–`5`) | 2 | 2 | 0 | 0 |
| `StudentCourseServiceImplTest` | Enrollment service business rules (Mockito unit tests) | 3 | 3 | 0 | 0 |
| `CourseProgressServiceImplTest` | Progress tracking, idempotency & enrollment checks | 7 | 7 | 0 | 0 |
| `CourseServiceImplTest` | Course details completed videos & duration calculation | 2 | 2 | 0 | 0 |
| **Total** | **All isolated API, validation & service tests** | **30** | **30** | **0** | **0** |

> **Note:** The default Spring Boot `@SpringBootTest` class (`LearnifyBackendApplicationTests`) requires a running MySQL database and `.env` secrets, so isolated `MockMvc` + Mockito tests are executed with `-Dtest=...` when running offline/without MySQL.

---

## 2. Automated Backend API & Validation Test Cases

### A. Authentication & Validation (`AuthControllerTest`)

| ID | Scenario | Endpoint / Input | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-AUTH-01 | Successful login | `POST /api/auth/login` with valid email & password | `200 OK`, returns `accessToken` and `user` (`role: STUDENT`) | Pass |
| TC-AUTH-02 | Unsuccessful login | `POST /api/auth/login` with invalid password (`BadCredentialsException`) | `401 Unauthorized`, `success: false`, `"Invalid email or password"` | Pass |
| TC-AUTH-03 | Login field validation | `POST /api/auth/login` with malformed email & empty password | `400 Bad Request`, `"Validation failed"` with `errors.email` & `errors.password` | Pass |
| TC-AUTH-04 | Registration validation | `POST /api/auth/register` with 1-char `firstName`, short `password`, invalid `role`, invalid `otp` | `400 Bad Request` with field errors for `firstName`, `password`, `role`, `otp` | Pass |

### B. Course Creation, Retrieval & Validation (`CourseControllerTest`)

| ID | Scenario | Endpoint / Input | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-CRS-01 | Create course (valid) | `POST /api/course/createCourse` multipart with title, description, benefits, `price=0`, `categoryId=1`, `thumbnailImage` | `201 Created`, returns saved `CourseResponseDto` (`status: Draft`) | Pass |
| TC-CRS-02 | Create course validation | `POST /api/course/createCourse` with short `courseName` (`"AB"`), negative `price` (`-50`), missing thumbnail | `400 Bad Request`, `errors.courseName`, `errors.price`, `errors.thumbnailImage` | Pass |
| TC-CRS-03 | Retrieve all courses | `GET /api/course` | `200 OK`, JSON array of published courses | Pass |
| TC-CRS-04 | Retrieve course by ID (found & missing) | `GET /api/course/2` and `GET /api/course/99` | `200 OK` for ID `2`; `404 Not Found` (`"Course not found"`) for ID `99` | Pass |

### C. Enrollment, Progress & Reviews (`StudentCourseControllerTest`, `StudentCourseServiceImplTest`, `CourseProgressControllerTest`, `RatingAndReviewControllerTest`)

| ID | Scenario | Target / Input | Expected Result | Status |
| --- | --- | --- | --- | --- |
| TC-ENR-01 | Enroll in free course (API) | `POST /api/student/enrollFreeCourse/1` | `200 OK`, `success: true`, `courseId: 1`, success message | Pass |
| TC-ENR-02 | Reject paid course on free endpoint (API) | `POST /api/student/enrollFreeCourse/5` | `400 Bad Request`, `"This is a paid course. Please complete payment"` | Pass |
| TC-ENR-03 | Get enrolled courses | `GET /api/student/enrolledCourses` | `200 OK`, JSON array with `progressPercentage` | Pass |
| TC-ENR-04 | Check enrollment status | `GET /api/student/isEnrolled/1` | `200 OK`, `{ "courseId": 1, "enrolled": true }` | Pass |
| TC-ENR-05 | Service: enroll student in free published course | `StudentCourseServiceImpl.enrollFreeCourse(1L)` | Adds student to course & calls `courseRepository.save(course)` | Pass |
| TC-ENR-06 | Service: reject paid course | `StudentCourseServiceImpl.enrollFreeCourse(2L)` (`price = 499.0`) | Throws `BadRequestException` & never saves course | Pass |
| TC-ENR-07 | Service: verify enrollment lookup | `StudentCourseServiceImpl.isEnrolled(1L)` | Returns `true` when repository confirms enrollment | Pass |
| TC-PRG-01 | Mark lecture completed | `PUT /api/student/progress/1/lecture/10/complete` | `200 OK`, returns updated `completedLectures`, `progressPercentage`, `completedLectureIds` | Pass |
| TC-PRG-02 | Invalid course ID on progress lookup | `GET /api/student/progress/0` | `400 Bad Request`, `"A valid Course ID is required"` | Pass |
| TC-REV-01 | Submit course review (valid) | `POST /api/student/reviews/1` with `rating: 5`, non-empty `review` | `201 Created`, returns `RatingAndReviewDto` | Pass |
| TC-REV-02 | Review field validation | `POST /api/student/reviews/1` with `rating: 6`, blank `review` | `400 Bad Request`, field errors on `rating` and `review` | Pass |

---

## 3. Frontend Form Validation & End-to-End Verification Checklist

Use this checklist when running the full stack (`MySQL + Spring Boot :8080 + React :3000`) for live manual testing and demonstration:

| ID | Screen / Flow | What to Verify | Expected Behavior |
| --- | --- | --- | --- |
| TC-UI-01 | Signup Form (`SignupForm.jsx`) | Submit with mismatched `password` and `confirmPassword` or empty required fields | Browser `required` blocks empty fields; mismatch shows `"Passwords do not match"` toast and prevents OTP call |
| TC-UI-02 | Login Form (`LoginForm.jsx`) | Submit with empty fields / wrong credentials / valid credentials | Empty fields blocked by `required`; wrong password shows error toast; valid login saves JWT & navigates to `/dashboard/my-profile` |
| TC-UI-03 | Course Form (`CourseInformationForm.jsx`) | Enter negative/invalid price or leave title/description/thumbnail missing | Inline `react-hook-form` validation errors block submission until corrected |
| TC-UI-04 | Student Flow (E2E) | Register (`STUDENT`) → Login → Browse Catalog → View Course Details → Enroll → View Enrolled Courses → Watch Lecture & Mark Complete → Submit Review | Course appears under Enrolled Courses and progress percentage updates after completing a lecture |
| TC-UI-05 | Instructor Flow (E2E) | Register (`INSTRUCTOR`) → Login → Create Course → Add Section & Lecture → Edit Course → Delete Course | Course appears in My Courses and updates/removes cleanly without errors |
