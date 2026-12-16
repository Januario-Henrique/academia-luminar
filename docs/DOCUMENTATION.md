# Academia Luminar — Technical Project Documentation

This document compiles the architecture, data modeling, CRUD verification, input validation, and test cases aligned with the **Individual Full-Stack Web Application Project** assessment rubric.

---

## 1. System Architecture

```text
[ ReactJS SPA (Port 3000) ]
   ├── UI Pages (Home, Auth, Overview, Children, Enroll, Payments, Requests, Tutors, Calendar, Sessions)
   ├── State Management (useState + useEffect + Context API in src/store.jsx)
   ├── Role Route Guards (AppLayout, Only, GuestOnly in src/layouts.jsx)
   └── Axios HTTP Client (src/services/api.js -> VITE_API_URL)
            │
            │  HTTP / JSON (REST API + CORS)
            ▼
[ Spring Boot API (Port 8082) ]
   ├── Controllers (@RestController /api/**)
   ├── Services (@Service + @Transactional business rules)
   ├── Repositories (Spring Data JPA interfaces)
   ├── JPA Entities (@Entity, @ManyToOne, @OneToOne, @ManyToMany)
   └── GlobalExceptionHandler (@RestControllerAdvice JSON errors)
            │
            │  JDBC / Hibernate ORM
            ▼
[ PostgreSQL Database ]
```

---

## 2. Minimum Functional Requirements Checklist

| Requirement | Implementation Evidence |
| :--- | :--- |
| **i. Clear project title, purpose & intended users** | **Academia Luminar** — Home tutoring management in Luanda for **Parents**, **Tutors**, and **Admins**. |
| **ii. ReactJS interface & organized navigation** | Public header navigation + Role-specific sidebar (`PublicLayout` & `AppLayout` in `src/layouts.jsx`). |
| **iii. Relevant data entities** | `User`, `TutorProfile`, `Plan`, `Subject`, `Child`, `EnrollmentRequest`, `Payment`, `LessonSession`, `LessonCancellation`, `PasswordResetToken`. |
| **iv. JPA entities with annotations** | `@Entity`, `@Table`, `@Id`, `@GeneratedValue`, `@Column`, `@OneToOne`, `@ManyToOne`, `@ManyToMany`, `@Enumerated`. |
| **v. Spring Data JPA repositories** | 9+ `JpaRepository` interfaces with derived query methods (`findByParentId`, `findByEmailIgnoreCase`, `existsByChildIdAndPlanId`, etc.). |
| **vi. REST API endpoints** | Full `/api/auth`, `/api/tutors`, `/api/children`, `/api/requests`, `/api/payments`, `/api/sessions`, `/api/cancellations`. |
| **vii. Full CRUD operations** | Create, Read, Update, Delete implemented end-to-end (e.g., Children CRUD, Enrollment Requests CRUD, Payments CRUD + Approve/Reject, Sessions CRD). |
| **viii. React forms & validation** | Client validation + HTML5 constraints + server Bean Validation (`@Valid`, `@NotBlank`, `@Email`, `@Positive`, `@Min`/`@Max`). |
| **ix. Records retrieved from back end** | Initial and post-mutation fetches via `axios` inside `useEffect` and async store actions in `src/store.jsx`. |
| **x. User feedback & error handling** | Inline success/error alerts (`ok` / `err` banners), HTTP status handling in `GlobalExceptionHandler` & Axios interceptor. |

---

## 3. Test Cases (Valid & Invalid Inputs)

| Module | Test Case | Expected Behavior |
| :--- | :--- | :--- |
| **Login** | Valid parent/tutor/admin credentials | Authenticates via `POST /api/auth/login` and redirects to role dashboard `/app`. |
| **Login** | Wrong password or deactivated tutor | Returns `401 Unauthorized` / `403 Forbidden`; UI shows localized error banner. |
| **Forgot Password** | Unregistered email | `POST /api/auth/forgot-password` returns `404`; UI shows *"No account found with that email"*. |
| **Forgot Password** | Valid email -> valid 6-digit code -> new password | `POST /api/auth/reset-password` updates `password_hash` in PostgreSQL and allows login with new password. |
| **Children CRUD** | Add child (`age = 9`), Edit age to `10`, Delete child | Changes persist in `children` table and update React table immediately. |
| **Children CRUD** | Invalid age (`age = 1` or `25`) | Rejected by HTML5 validation and Spring Boot `@Min(3) @Max(19)`. |
| **Enrollments** | Secondary plan with `< 3` subjects or `!= 3` days | Validation error displayed (`Choose at least 3 subjects` / `Choose exactly 3 days`). |
| **Enrollments** | Duplicate enrollment for same child + plan | `POST /api/requests` returns `409 Conflict`. |
| **Payments** | Submit without receipt or unsupported file `> 1.5 MB` | Form blocks submission and shows validation message. |
| **Payments** | Admin rejects with reason -> Parent resubmits | Status transitions `submitted` -> `rejected` (reason visible) -> `submitted` -> `paid`. |
| **Route Security** | Logged in as `parent`, navigate directly to `/app/tutors` | `<Only roles={["admin"]}>` blocks access and redirects back to `/app`. |
| **Calendar** | Tutor cancels a lesson & notifies parent | Saves to `lesson_cancellations`, updates Parent Dashboard alert, generates prefilled `wa.me` WhatsApp link. |

---

## 4. Demonstration & Screenshot Checklist

Capture and attach screenshots of the following screens when submitting the assignment:
1. Home page (`/`), Plans section, and *Why Academia Luminar* cards.
2. Registration, Login, and Forgot Password (`/forgot-password`) screens.
3. Parent Dashboard (`/app`), Children CRUD (`/app/children`), and Enrollment Request form (`/app/enroll`).
4. Payment upload + Receipt modal + Excel/PDF report export (`/app/payments`).
5. Admin Dashboard (`/app`), Tutor Management (`/app/tutors`), and Enrollment Approval (`/app/requests`).
6. Tutor Weekly Calendar (`/app/calendar`) + Lesson Cancellation & WhatsApp alert modal.
7. PostgreSQL query output (`SELECT * FROM users;`, `SELECT * FROM payments;`) verifying real persistence.
