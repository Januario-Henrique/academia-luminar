# Academia Luminar — Back-end (Spring Boot + Spring Data JPA)

## 1. Overview
REST API built with **Java Spring Boot** and **Spring Data JPA** persisting data in **PostgreSQL**.

## 2. Database Setup (PostgreSQL)
```sql
CREATE DATABASE academia_luminar;
```
Configure credentials in `src/main/resources/application.properties` (or set `DB_USERNAME` and `DB_PASSWORD` environment variables).  
On startup, Spring Boot runs `src/main/resources/schema.sql` and `src/main/resources/data.sql`.

## 3. Run the Back-end
```bash
cd backend
mvn spring-boot:run
```
The API runs on `http://localhost:8080/api`.
