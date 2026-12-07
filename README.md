# EduHub — Online Learning Platform

EduHub is a full-stack Ed-Tech web application built for the Wipro Capstone Project. Students can search and browse courses by category or keyword, view course details, enroll in courses, track lecture progress, and submit reviews. Instructors and administrators can create, update, organize (sections and lectures), and manage courses.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, React Router DOM, Redux Toolkit, Tailwind CSS, Axios |
| **Backend** | Java 25, Spring Boot 4, Spring Web MVC, Spring Data JPA, Spring Security, JWT, `RestClient` |
| **Services** | `auth-service` (`8081`), `course-service` (`8082`), `enrollment-service` (`8083`), `progress-service` (`8084`), `shared-core` |
| **Database** | MySQL (`learnify` schema) |
| **Integrations** | Cloudinary (media uploads), JavaMailSender / SMTP (OTP emails) |

---

## Repository Structure

```text
EduHub/
├── frontend/                   # React frontend application
├── backend/
│   ├── shared-core/            # Shared entities, DTOs, repositories, exceptions & JWT security
│   ├── auth-service/           # Authentication, OTP, profile & user dashboard (port 8081)
│   ├── course-service/         # Categories, courses, search, sections, lectures & reviews (port 8082)
│   ├── enrollment-service/     # Student enrollment + RestClient course verification (port 8083)
│   └── progress-service/       # Lecture completion & course progress tracking (port 8084)
├── database/
│   └── init.sql                # MySQL setup & seed script (roles & categories)
├── docs/
│   ├── API_DOCUMENTATION.md    # REST API reference & microservice integration notes
│   ├── TEST_CASES.md           # Automated test results & validation checklist
│   ├── DEMO_GUIDE.md           # Step-by-step project demonstration guide
│   └── screenshots/            # Application UI screenshots
└── README.md                   # Project overview & setup guide
```

---

## Prerequisites

- **Java JDK 25** & **Maven** (or included `backend/mvnw`)
- **Node.js** (18+) & **npm**
- **MySQL** (8.0+)

---

## Local Setup Guide

### 1. Database Setup

Start your MySQL server and run [database/init.sql](database/init.sql) to create the `learnify` database and seed the required roles (`STUDENT`, `INSTRUCTOR`, `ADMIN`) and initial course categories:

```bash
mysql -u root -p < database/init.sql
```

---

### 2. Backend Setup (`backend/`)

1. Navigate to the backend folder:
   ```bash
   cd backend
   ```
2. Create a `.env` file using `.env.example` as a reference:
   ```properties
   DB_URL=jdbc:mysql://localhost:3306/learnify
   DB_USERNAME=root
   DB_PASSWORD=your_mysql_password

   JWT_SECRET=your_base64_or_long_jwt_secret_key
   JWT_EXPIRATION_MS=86400000

   MAIL_USERNAME=your_smtp_email
   MAIL_PASSWORD=your_smtp_app_password

   CLOUDINARY_CLOUD_NAME=your_cloud_name
   CLOUDINARY_API_KEY=your_api_key
   CLOUDINARY_API_SECRET=your_api_secret

   COURSE_SERVICE_URL=http://localhost:8082
   ```
3. Start `course-service` first (configured with `ddl-auto=update`), then start the remaining services (`auth-service`, `enrollment-service`, `progress-service`):
   ```bash
   ./mvnw -pl course-service -am spring-boot:run
   ./mvnw -pl auth-service -am spring-boot:run
   ./mvnw -pl enrollment-service -am spring-boot:run
   ./mvnw -pl progress-service -am spring-boot:run
   ```

---

### 3. Frontend Setup (`frontend/`)

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Verify `frontend/.env` maps each microservice port:
   ```properties
   REACT_APP_BASE_URL=http://localhost:8082/api
   REACT_APP_AUTH_URL=http://localhost:8081/api
   REACT_APP_COURSE_URL=http://localhost:8082/api
   REACT_APP_ENROLLMENT_URL=http://localhost:8083/api
   REACT_APP_PROGRESS_URL=http://localhost:8084/api
   ```
3. Install dependencies and start the React dev server (`http://localhost:3000`):
   ```bash
   npm install
   npm start
   ```

---

## Key User Flows

- **Student Flow**: Send OTP → Register (`STUDENT`) → Login → Browse Catalog / Search Courses → View Course Details → Enroll in Course → View Enrolled Courses → Track Lecture Progress & Submit Review
- **Instructor / Admin Flow**: Login (`INSTRUCTOR` or `ADMIN`) → Create Course → Add Sections & Lectures → Edit / Delete Course → View Dashboard

---

## Documentation

- [REST API Documentation](docs/API_DOCUMENTATION.md) — Endpoint reference across all four microservices, role permissions, sample payloads, and integration notes.
- [Test Cases & Results](docs/TEST_CASES.md) — Automated JUnit/Mockito and React Testing Library test results plus verification checklist.
- [Project Demonstration Guide](docs/DEMO_GUIDE.md) — Step-by-step live walkthrough for Instructor/Admin and Student flows.

---

## Screenshots

| Home Page | Search Page |
| --- | --- |
| ![Home](docs/screenshots/home.png) | ![Search](docs/screenshots/search.png) |

| Login Page | Signup Page |
| --- | --- |
| ![Login](docs/screenshots/login.png) | ![Signup](docs/screenshots/signup.png) |

| About Us Page | |
| --- | --- |
| ![About](docs/screenshots/about.png) | |
