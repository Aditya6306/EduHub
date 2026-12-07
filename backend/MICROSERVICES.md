# EduHub microservices (no Docker)

Two independently executable Spring Boot applications. The original `learnify-backend` module remains the Course Service (including existing auth, profile, review and progress functionality) at port 8080. Enrollment Service at port 8083 runs the existing enrollment implementation. The original student API controller acts as a compatibility facade: it forwards the Bearer Authorization header and requests using RestClient. Enrollment validates the published course through Course Service's GET /api/course/{id}/enrollment-info using RestClient before enrollment is written. No payment endpoints are added.

## Run locally (Windows / PowerShell)

Use the existing MySQL database and the same JWT secret in both processes. Keep your existing `backend/learnify-backend/.env` (never commit it). Enrollment loads that file or accepts environment variables. Start Course Service first so it initializes the schema.

Terminal 1, from repository root:
```powershell
cd backend/learnify-backend
.\mvnw.cmd spring-boot:run
```

Terminal 2, from repository root:
```powershell
cd backend/enrollment-service
.\mvnw.cmd spring-boot:run
```

Terminal 3:
```powershell
cd frontend
npm install
npm start
```

Existing frontend API base URL remains http://localhost:8080/api (or the existing configured value). Use ENROLLMENT_SERVICE_URL and COURSE_SERVICE_URL when changing ports. Enrollment binds to loopback by default.

## Course search

GET /api/course/search?query=java — public; case-insensitive literal substring match on published course name, description, category or tags. Blank query returns published courses. React navbar Search links to /search.

## Compatibility / boundary

This is an incremental split. Both services intentionally use the existing MySQL schema; Enrollment Service uses schema validation rather than DDL updates. Course Service still reads enrollment for course visibility, lecture playback and progress. This preserves existing accounts, enrollments and JPA relations, but means the persistence layer is not fully isolated. Do not describe this as database-per-service. Extracting Auth and Progress and migrating the join table into a separate enrollment database require further API and data migration work.

## Verification checklist

Run Maven tests in each module. With both processes running, verify login; published/free course enrollment; duplicate enrollment; paid course rejection; enrolled-course progress; preview and private lecture access; search by title, description, category and tag; draft exclusion. Stop Enrollment Service and verify enrollment endpoints fail with 503; call Enrollment Service directly with Course Service stopped and verify new enrollment fails without writing. No Docker is required.
