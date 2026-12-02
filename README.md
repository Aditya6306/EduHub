# EduHub (Learnify) — Online Learning Platform

EduHub is a full-stack Ed-Tech web application built for the Wipro Capstone Project. Students can browse courses by category, view course details, enroll in courses, track lecture progress, and submit reviews. Instructors and administrators can create, update, organize (sections and lectures), and manage courses.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, React Router DOM, Redux Toolkit, Tailwind CSS, Axios |
| **Backend** | Java, Spring Boot 4, Spring Web MVC, Spring Data JPA, Spring Security, JWT |
| **Database** | MySQL (`learnify` schema) |
| **Integrations** | Cloudinary (media uploads), JavaMailSender / SMTP (OTP emails) |

---

## Repository Structure

```text
EduHub/
├── frontend/                   # React frontend application
├── backend/
│   └── learnify-backend/       # Spring Boot backend APIs
├── database/
│   └── schema_and_seed.sql     # MySQL database schema & initial seed data
└── README.md                   # Project overview & setup guide
```

---

## Prerequisites

- **Java JDK** (17+ / matching `pom.xml` configuration) & **Maven** (or included `./mvnw`)
- **Node.js** (18+) & **npm**
- **MySQL** (8.0+)

---

## Local Setup Guide

### 1. Database Setup

Start your MySQL server and run the setup & seed script to create the `learnify` database, required roles (`STUDENT`, `INSTRUCTOR`, `ADMIN`), and initial course categories:

```bash
mysql -u root -p < database/schema_and_seed.sql
```

> **Important:** The `role` table must contain `STUDENT` and `INSTRUCTOR` rows before registering new users via `/api/auth/register`.

---

### 2. Backend Setup (`backend/learnify-backend`)

1. Navigate to the backend folder:
   ```bash
   cd backend/learnify-backend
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
   ```
3. Run the backend (default port `8080`):
   ```bash
   ./mvnw spring-boot:run
   ```

---

### 3. Frontend Setup (`frontend`)

1. Navigate to the frontend folder:
   ```bash
   cd frontend
   ```
2. Verify `frontend/.env` points to the Spring Boot backend URL (`http://localhost:8080/api`):
   ```properties
   REACT_APP_BASE_URL=http://localhost:8080/api
   ```
3. Install dependencies and start the React dev server (`http://localhost:3000`):
   ```bash
   npm install
   npm start
   ```

---

## Key User Flows

- **Student Flow**: Send OTP → Register (`STUDENT`) → Login → Browse Catalog / Course Details → Enroll in Course → View Enrolled Courses → Track Lecture Progress & Submit Review
- **Instructor / Admin Flow**: Register (`INSTRUCTOR`) / Login → Create Course → Add Sections & Lectures → Edit / Delete Course → View Instructor Dashboard

---

## Integration, Testing & Documentation Roadmap (Task 4)

- **Day 1**: Repository audit, MySQL schema & seed script (`database/schema_and_seed.sql`), and root project `README.md`
- **Day 2**: Frontend–backend integration verification/fixes and API documentation (`docs/API_DOCUMENTATION.md`)
- **Day 3**: Automated backend unit/API & validation tests (JUnit / Mockito)
- **Day 4**: End-to-end test cases & execution results (`docs/TEST_CASES.md`) + application screenshots
- **Day 5**: Final documentation polish and project demonstration guide (`docs/DEMO_GUIDE.md`)
