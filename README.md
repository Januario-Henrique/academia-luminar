# Academia Luminar — Front-end (React + Vite + Axios)

> **Individual Full-Stack Web Application Project** — In-home school tutoring management platform in Luanda, Angola, built with **ReactJS** and **Axios**, integrated with the **Spring Boot + Spring Data JPA + PostgreSQL** back-end API.

---

## 1. Project Overview

### Problem Statement
Families in Luanda seeking private in-home tutoring often manage enrollments, tutor assignments, weekly schedules, proof-of-payment receipts, and lesson cancellations manually over phone calls and scattered messages. Tutors lack a centralized weekly timetable, and administrators lack a unified dashboard to verify transfer receipts and assign classes.

### Purpose
**Academia Luminar** provides a bilingual (**Portuguese / English**) ReactJS web application that digitizes:
- Student registration and 3-day-per-week in-home tutoring enrollment requests;
- Role-based dashboards for **Parents**, **Tutors**, and **Administrators**;
- Payment submission with photo/PDF receipt uploads, verification status tracking, and **Excel (`.xlsx`) / PDF** reports;
- Interactive weekly tutor calendars with lesson cancellation notices and one-click WhatsApp parent alerts;
- Protected routes and two-step password recovery (`/forgot-password`).

### Intended Users
| Role | Responsibilities & Access |
| :--- | :--- |
| **Parent (`parent`)** | Registers account, manages children profiles (full CRUD), submits/edits/deletes enrollment requests, uploads payment proofs (image/PDF), tracks invoice status, and views cancelled lesson alerts. |
| **Tutor (`tutor`)** | Views assigned active students, inspects full 7-day weekly lesson calendar, cancels scheduled lessons with reason + WhatsApp parent notification, restores cancelled lessons, and logs/deletes lesson session notes. |
| **Administrator (`admin`)** | Monitors pending requests and receipts from the Admin Dashboard, assigns eligible tutors to enrollment requests, creates and activates/deactivates tutor accounts, approves/rejects/deletes payments, previews receipts, and exports Excel/PDF reports. |

---

## 2. Front-end Technologies

| Layer | Technology |
| :--- | :--- |
| **UI Library** | React 19 (JSX, Functional Components, `useState`, `useEffect`, Context API) |
| **Routing & Guards** | `react-router-dom` v7 (`AppLayout`, `Only`, `GuestOnly`) |
| **API Communication** | `axios` (`src/services/api.js` with base instance & response/error interceptors) |
| **Reports & Exports** | `xlsx` (Excel `.xlsx`), `jspdf` + `jspdf-autotable` (PDF reports) |
| **Styling** | Custom CSS (`src/index.css`) with responsive Grid/Flexbox layouts |
| **Build & Tooling** | Vite 8, ESLint 10 |

---

## 3. Configuration

Create a `.env` file in the root of this front-end repository (based on `.env.example`):

```env
VITE_API_URL=http://localhost:8082/api
```

> When `VITE_API_URL` is configured, Axios sends all requests to the Spring Boot back-end API. When left empty, the UI falls back to browser `localStorage` preview mode.

---

## 4. How to Run Both Applications

### 1. Start the Back-end (Separate Repository)
Ensure PostgreSQL is running and start the Spring Boot API server on port `8082` (with CORS allowing `http://localhost:3000`).

### 2. Start the Front-end (This Repository)
```bash
npm install
npm run dev
```
Open **`http://localhost:3000`** in your browser.

### Scripts
```bash
npm run dev      # Start Vite dev server on port 3000
npm run build    # Build production bundle
npm run lint     # Run ESLint
```

---

## 5. Demo Accounts

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@luminar.ao` | `admin123` |
| **Tutor** | `tutor@luminar.ao` | `tutor123` |
| **Parent** | `parent@luminar.ao` | `parent123` |

---

## 6. Project Structure

```text
src/
├── components/
│   └── Logo.jsx          # Brand mark component
├── hooks/
│   └── useLocalStorage.js
├── pages/
│   ├── Auth.jsx          # Login, Register, ForgotPassword
│   ├── Home.jsx          # Public landing page
│   ├── Overview.jsx      # Role-specific dashboard (Admin / Tutor / Parent)
│   ├── parent.jsx        # Children CRUD & Enrollment Requests CRUD
│   ├── payments.jsx      # Payment submission, proof modal, Excel/PDF export
│   └── staff.jsx         # Admin requests/tutors & Tutor calendar/sessions
├── services/
│   └── api.js            # Axios HTTP client + REST endpoint wrappers
├── App.jsx               # Route definitions with role & guest guards
├── data.js               # Static plans, schedule constants & seed fallback
├── i18n.jsx              # Bilingual PT/EN dictionary
├── index.css             # Responsive styling
├── layouts.jsx           # PublicLayout, AppLayout, Only & GuestOnly guards
└── store.jsx             # Global state via useState, useEffect & Axios
```


> Back-end repository: **[https://github.com/Januario-Henrique/academia-luminar-backend](https://github.com/Januario-Henrique/academia-luminar-backend)**

📁 **Project documentation & screenshots:** [View `docs/` in the front-end repository](https://github.com/Januario-Henrique/academia-luminar/tree/main/docs)




## Connect with me

[![GitHub](https://img.shields.io/badge/GitHub-Janu%C3%A1rio%20Henrique-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Januario-Henrique)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Janu%C3%A1rio%20Henrique-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/januario-henrique-98335a314/)
[![Email](https://img.shields.io/badge/Email-Contacto-D14836?style=for-the-badge&logo=gmail&logoColor=white)](mailto:januarioinocenciohenriques@gmail.com)

<p align="center">
  <sub>Built with ❤️ in Kigali, Rwanda · © 2025 Januário Henrique</sub>
</p>