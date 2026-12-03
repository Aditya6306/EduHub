# EduHub — REST API Documentation

**Base URL:** `http://localhost:8080/api`  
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
  "timestamp": "2026-12-03T10:15:30"
}
```

---

## 1. Authentication (`/api/auth`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/auth/send-otp` | Public | Sends a 6-digit OTP to the user's email |
| `POST` | `/api/auth/register` | Public | Registers a new `STUDENT` or `INSTRUCTOR` |
| `POST` | `/api/auth/login` | Public | Authenticates user and returns JWT + user profile |
| `PUT` | `/api/auth/changePassword` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Changes the logged-in user's password |

### Sample Requests & Responses

**`POST /api/auth/send-otp`**
```json
{
  "email": "student@example.com"
}
```
Response (`200 OK`): `"OTP sent successfully"`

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

**`PUT /api/auth/changePassword`**
```json
{
  "oldPassword": "Password123",
  "newPassword": "NewPassword123",
  "confirmPassword": "NewPassword123"
}
```
Response (`200 OK`): `"Password changed successfully"`

---

## 2. Categories & Catalog (`/api/course`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/course` | `ADMIN` | Creates a new course category |
| `GET` | `/api/course/showAllCategories` | Public | Returns all course categories |
| `GET` | `/api/course/catalog/{categoryId}` | Public | Returns selected category, other category, and top courses |

**`POST /api/course`**
```json
{
  "categoryName": "Web Development",
  "description": "Frontend and full-stack web courses"
}
```

---

## 3. Courses (`/api/course`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/api/course` | Public | Lists all courses |
| `GET` | `/api/course/{id}` | Public | Fetches summary of a course by ID |
| `GET` | `/api/course/category/{categoryId}` | Public | Lists courses under a category |
| `GET` | `/api/course/getCourseDetails/{courseId}` | Public | Returns full course details, sections, reviews, and duration |
| `POST` | `/api/course/createCourse` | `INSTRUCTOR` | Creates a course (`multipart/form-data`) |
| `PUT` | `/api/course/editCourse` | `INSTRUCTOR` | Updates an existing course (`multipart/form-data`) |
| `DELETE` | `/api/course/deleteCourse` | `INSTRUCTOR` | Deletes a course (`{ "id": 1 }`) |
| `GET` | `/api/course/getInstructorCourses` | `INSTRUCTOR` | Lists courses created by the logged-in instructor |

**`POST /api/course/createCourse` (`multipart/form-data`)**
- Form fields: `courseName`, `courseDescription`, `whatYouWillLearn`, `price`, `categoryId`, `thumbnailImage` (file), optional `status`.
- Response (`201 Created`):
```json
{
  "id": 1,
  "courseName": "Spring Boot Fundamentals",
  "courseDescription": "Build REST APIs with Spring Boot and JPA.",
  "whatYouWillLearn": "REST controllers, JPA repositories, and JWT auth",
  "price": 0.0,
  "categoryId": 1,
  "categoryName": "Java & Spring Boot",
  "courseContent": [],
  "status": "Draft",
  "thumbnail": "https://res.cloudinary.com/..."
}
```

---

## 4. Sections & Lectures (`/api/course/section`, `/api/course/subsection`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/course/section/addSection` | `INSTRUCTOR` | Adds a section to a course |
| `GET` | `/api/course/section/{id}` | Authenticated | Lists sections for course `{id}` |
| `PUT` | `/api/course/section/{id}` | `INSTRUCTOR` | Updates section name |
| `DELETE` | `/api/course/section/{id}` | `INSTRUCTOR` | Deletes a section |
| `POST` | `/api/course/subsection/addSubSection` | `INSTRUCTOR` | Adds a lecture with video (`multipart/form-data`) |
| `PUT` | `/api/course/subsection/{id}` | `INSTRUCTOR` | Updates a lecture (`multipart/form-data`) |
| `DELETE` | `/api/course/subsection/{id}` | `INSTRUCTOR` | Deletes a lecture |
| `GET` | `/api/course/subsection/{id}/playback` | Public (checked in service) | Returns `{ lectureId, videoUrl }` for authorized viewers |

**`POST /api/course/section/addSection`**
```json
{
  "sectionName": "Getting Started",
  "courseId": 1
}
```

---

## 5. Student Enrollment, Progress & Reviews (`/api/student`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `POST` | `/api/student/enrollFreeCourse/{courseId}` | `STUDENT` | Enrolls student in a free published course (`price == 0`) |
| `GET` | `/api/student/enrolledCourses` | `STUDENT` | Lists enrolled courses with progress metrics |
| `GET` | `/api/student/isEnrolled/{courseId}` | `STUDENT` | Checks whether student is enrolled in `{courseId}` |
| `PUT` | `/api/student/progress/{courseId}/lecture/{lectureId}/complete` | `STUDENT` | Marks a lecture complete |
| `PUT` | `/api/student/progress/{courseId}/lecture/{lectureId}/incomplete` | `STUDENT` | Marks a lecture incomplete |
| `GET` | `/api/student/progress/{courseId}` | `STUDENT` | Fetches progress summary for a course |
| `POST` | `/api/student/reviews/{courseId}` | `STUDENT` | Creates a rating & review (`1`–`5`) |
| `PUT` | `/api/student/reviews/{courseId}` | `STUDENT` | Updates the student's review |
| `DELETE` | `/api/student/reviews/{courseId}` | `STUDENT` | Deletes the student's review (`204 No Content`) |
| `GET` | `/api/student/reviews/{courseId}/my-review` | `STUDENT` | Fetches the student's review for `{courseId}` |

**`POST /api/student/enrollFreeCourse/{courseId}`**  
Response (`200 OK`):
```json
{
  "success": true,
  "courseId": 1,
  "message": "Successfully enrolled in the free course"
}
```

**`PUT /api/student/progress/{courseId}/lecture/{lectureId}/complete`**  
Response (`200 OK`):
```json
{
  "courseId": 1,
  "totalLectures": 5,
  "completedLectures": 1,
  "progressPercentage": 20.0,
  "courseCompleted": false,
  "completedLectureIds": [10]
}
```

**`POST /api/student/reviews/{courseId}`**
```json
{
  "rating": 5,
  "review": "Clear explanations and helpful examples."
}
```

---

## 6. Profile & Instructor Dashboard (`/api/profile`, `/api/user`)

| Method | Endpoint | Auth / Role | Description |
| --- | --- | --- | --- |
| `GET` | `/api/profile/getUserDetails` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Returns authenticated user profile |
| `PUT` | `/api/profile/updateProfile` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Updates user name, DOB, gender, phone, and bio |
| `PUT` | `/api/profile/updateDisplayPicture` | `STUDENT`, `INSTRUCTOR`, `ADMIN` | Uploads new avatar (`multipart/form-data`, `displayPicture`) |
| `GET` | `/api/user/instructorDetails` | Authenticated | Returns instructor course stats, student count, and revenue |

**`PUT /api/profile/updateProfile`**
```json
{
  "firstName": "Aarav",
  "lastName": "Sharma",
  "dateOfBirth": "2002-05-14",
  "gender": "Male",
  "contactNumber": "9876543210",
  "about": "Final-year CS student"
}
```

---

## 7. Frontend–Backend Integration Notes

- **CORS:** [SpringSecurityConfig.java](../backend/learnify-backend/src/main/java/com/learnify_backend/config/SpringSecurityConfig.java) allows requests from `http://localhost:3000`.
- **Base URL:** [frontend/.env](../frontend/.env) is aligned to `http://localhost:8080/api`.
- **Legacy Frontend Endpoints Not Implemented on Backend:**
  - Payment gateway endpoints (`/payment/capturePayment`, `/payment/verifyPayment`, `/payment/sendPaymentSuccessEmail`) — free courses use `POST /api/student/enrollFreeCourse/{courseId}` instead.
  - Password reset (`/auth/reset-password-token`, `/auth/reset-password`), contact form (`/reach/contact`), account deletion (`/profile/deleteProfile`), and global reviews (`/course/getReviews`).
