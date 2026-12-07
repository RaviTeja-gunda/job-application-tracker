# Job Application Tracker

A full-stack web application to manage and track job applications with secure authentication and user-specific data isolation. The project is designed with a strong focus on backend architecture using Spring Boot.

---

## 🚀 Features

* User Registration and Login with JWT authentication
* Secure, stateless session management using Spring Security
* Create, update, delete, and view job applications
* Filter and search applications by company name and status
* Pagination and sorting support for scalable data handling
* Dashboard with aggregated statistics (Applied, Interview, Rejected, Offer)
* User-level data isolation (no cross-user access)
* Global exception handling with standardized API responses

---

## 🛠️ Tech Stack

### Backend

* Java 17
* Spring Boot
* Spring Security
* JWT (JSON Web Token)
* Spring Data JPA (Hibernate)
* MySQL
* Lombok
* Hibernate Validator

### Frontend

* Angular (Standalone Components)
* TypeScript
* HTML/CSS

---

## 🧱 Project Structure

```
job-application-tracker/
├── backend/
│   ├── pom.xml
│   └── src/
│       └── main/
│           ├── java/com/jobtracker/backend/
│           │   ├── controller/
│           │   ├── service/
│           │   ├── repository/
│           │   ├── entity/
│           │   ├── dto/
│           │   ├── security/
│           │   ├── config/
│           │   └── exception/
│           └── resources/
│               └── application.properties
├── frontend/
│   ├── angular.json
│   ├── package.json
│   ├── package-lock.json
│   ├── tsconfig.json
│   ├── tsconfig.app.json
│   └── src/
│       ├── index.html
│       ├── main.ts
│       ├── styles.css
│       └── app/
│           ├── core/
│           │   ├── services/
│           │   ├── interceptors/
│           │   └── guards/
│           └── features/
│               ├── auth/
│               ├── dashboard/
│               └── applications/
└── README.md
```

---

## 🔐 Authentication Flow

1. User registers or logs in
2. Server validates credentials and generates JWT
3. JWT is stored in browser (localStorage)
4. Angular attaches token via HttpInterceptor
5. Backend validates token for every secured request

---

## 📊 API Endpoints

### Auth

* `POST /api/auth/register`
* `POST /api/auth/login`

### Job Applications

* `POST /api/applications`
* `GET /api/applications`
* `GET /api/applications/{id}`
* `PUT /api/applications/{id}`
* `DELETE /api/applications/{id}`

### Dashboard

* `GET /api/dashboard/summary`

---

## ⚙️ Configuration

### Backend (`application.properties`)

```
spring.datasource.url=${DB_URL}
spring.datasource.username=${DB_USERNAME}
spring.datasource.password=${DB_PASSWORD}

jwt.secret=${JWT_SECRET}
jwt.expiration=${JWT_EXPIRATION}

app.cors.allowed-origin=${FRONTEND_URL}
```

---

## ▶️ Running Locally

### 1. Clone Repository

```
git clone https://github.com/your-username/job-application-tracker.git
cd job-application-tracker
```

---

### 2. Setup MySQL

Create database:

```
CREATE DATABASE job_tracker_db;
```

Update credentials in `application.properties` or environment variables.

---

### 3. Run Backend

```
cd backend
mvn spring-boot:run
```

Backend runs on:

```
http://localhost:8080
```

---

### 4. Run Frontend

```
cd frontend
npm install
npm start
```

Frontend runs on:

```
http://localhost:4200
```

---

## 🧪 Testing

You can test APIs using Postman:

Example:

```
POST /api/auth/register
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123"
}
```

---

## 📌 Key Design Decisions

* Layered architecture for separation of concerns
* Stateless authentication using JWT
* DTO pattern for clean API contracts
* Centralized exception handling
* Pagination for scalable data retrieval

---

## 🚧 Future Improvements

* Role-based access control (Admin/User)
* Email notifications for application updates
* File upload for resumes
* Docker containerization
* CI/CD pipeline integration

---

## 👨‍💻 Author

Ravi Teja Gunda

---

## 📄 License

This project is for educational and demonstration purposes.
