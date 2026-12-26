# LuxeStay — Hotel Reservation Management System

**Tagline:** *Your Stay, Your Comfort.*

A complete, beginner-friendly full-stack Hotel Reservation Management System built with **React + Vite**, **Java 21 + Spring Boot**, **Spring Security + JWT**, **Spring Data JPA / Hibernate**, and **MySQL 8**. Designed with a refined **Navy Blue & Gold** aesthetic across separate Customer and Admin portals.

---

## Features

### Customer Portal
- **Home Page** — Hero showcase, availability search bar, featured rooms fetched live from the backend, hotel facilities, and footer.
- **Registration & Login** — BCrypt-hashed accounts with validation and JWT Bearer authentication.
- **Rooms & Availability Search** — Filter by category (`Single Room`, `Double Room`, `Deluxe Room`, `Suite Room`), keyword, check-in/out dates, and guest count using real backend overlap checks.
- **Room Details** — Photography, specs, facilities, policies, and automatic nightly + 12% GST price calculator.
- **Booking & Conflict Prevention** — Login-protected booking flow with past-date checks, capacity checks, duplicate submission prevention (`Idempotency-Key`), and pessimistic DB row locking.
- **Simulated Payments** — Educational test simulator for **UPI**, **Card**, and **Cash** (no real payment gateway or sensitive card data collected).
- **Booking Confirmation** — Printable confirmation screen with booking ID, dates, itemized total, payment status, and transaction reference.
- **My Bookings** — Upcoming, Completed, and Cancelled tabs with eligible booking cancellation (releases availability & marks successful payments as `REFUNDED`).
- **Customer Profile** — View/update profile details and change password securely.

### Admin Portal (Role-Protected `ADMIN`)
- **Separate Admin Login** (`/admin/login`)
- **Dashboard** — Total rooms, available rooms, total customers, total/pending/completed bookings, and simulated payment summary.
- **Room Management** — Add, edit, delete, set image URL, enable/disable rooms.
- **Booking Management** — Search, filter by status, inspect customer details, confirm/cancel/complete bookings.
- **Customer Management** — View/search customers and inspect individual booking histories.
- **Payment Management** — Filter simulated payments by method/status and **Mark Cash Payment as Received**.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, React Router 6, Axios, Lucide Icons, CSS3 |
| Backend | Java 21, Spring Boot 3.4.2, Spring Web, Spring Data JPA, Hibernate, Spring Security, JWT (JJWT 0.12.6), Lombok, Bean Validation, Maven |
| Database | MySQL 8 (`luxestay_db`) |
| Testing | JUnit 5, Mockito, Spring Boot MockMvc, H2 (MySQL compatibility mode for tests), Postman |

---

## Prerequisites

- **Java 21 JDK** (Temurin / Oracle JDK)
- **Maven 3.9+**
- **MySQL 8.0** running on `localhost:3306`
- **Node.js 20+** and **npm**

---

## Project Structure

```text
LuxeStay/
├── FrontEnd/                 # React + Vite frontend (Customer & Admin portals)
│   ├── public/images/        # Local luxury hotel photography
│   └── src/
│       ├── components/       # common, customer, admin reusable components
│       ├── context/          # AuthContext & toast notifications
│       ├── pages/            # customer (10 pages) & admin (6 pages)
│       ├── services/api.js   # Axios API client with JWT interceptors
│       └── utils/pricing.js  # Date & GST calculation helpers
├── Backend/                  # Java 21 + Spring Boot REST API
│   └── src/
│       ├── main/java/com/luxestay/
│       │   ├── config/       # SecurityConfig, DataInitializer
│       │   ├── controller/   # Auth, Room, Booking, Payment, User, Admin
│       │   ├── dto/          # Request/response records with Bean Validation
│       │   ├── entity/       # User, Room, Booking, Payment
│       │   ├── enums/        # Role, RoomCategory, BookingStatus, PaymentMethod/Status
│       │   ├── exception/    # Custom exceptions & GlobalExceptionHandler
│       │   ├── repository/   # Spring Data JPA repositories + locking queries
│       │   ├── security/     # JwtService, JwtAuthenticationFilter, UserDetailsService
│       │   └── service/      # Business logic & transactional workflows
│       └── test/             # JUnit 5 + Mockito + MockMvc integration tests
├── database/
│   ├── schema.sql            # MySQL 8 schema for luxestay_db
│   └── seed.sql              # Initial rooms across Single, Double, Deluxe, Suite
└── README.md
```

---

## MySQL Database Setup

1. Ensure MySQL 8 is running.
2. Execute the schema and seed scripts (optional — Hibernate `ddl-auto: update` and `DataInitializer` also auto-create tables and seed rooms if empty):

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

Tables created in `luxestay_db`:
- `users` (`id`, `full_name`, `email`, `phone`, `password_hash`, `role`, `city`, timestamps)
- `rooms` (`id`, `room_number`, `name`, `category`, `description`, `facilities`, `capacity`, `size_sq_ft`, `bed_type`, `price_per_night`, `image_url`, `available`, `featured`, timestamps)
- `bookings` (`id`, `booking_code`, `user_id`, `room_id`, `check_in_date`, `check_out_date`, `num_guests`, `nights`, `price_per_night`, `subtotal_amount`, `tax_amount`, `total_amount`, `special_requests`, `status`, `idempotency_key`, timestamps)
- `payments` (`id`, `transaction_reference`, `booking_id`, `amount`, `method`, `status`, `notes`, timestamps)

---

## Environment Variables (`Backend/.env.example`)

Never hardcode production secrets. Export these environment variables before starting the backend:

| Variable | Default (Dev) | Purpose |
| --- | --- | --- |
| `DB_URL` | `jdbc:mysql://localhost:3306/luxestay_db?...` | MySQL 8 JDBC URL |
| `DB_USERNAME` | `root` | MySQL username |
| `DB_PASSWORD` | *(empty)* | MySQL password (required for password-protected root) |
| `JWT_SECRET` | dev-only fallback | HS256 signing key (min 32 bytes; **override in production**) |
| `INIT_ADMIN_ENABLED` | `true` | Bootstraps the first admin user on startup if absent |
| `ADMIN_EMAIL` | `admin@luxestay.com` | First admin account email |
| `ADMIN_PASSWORD` | *(empty — skipped if unset)* | Password for bootstrapping the first admin account |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend origins |

---

## Running Backend & Frontend

### 1. Backend (Spring Boot with MySQL 8)

**Windows PowerShell:**
```powershell
cd Backend
$env:DB_USERNAME="root"
$env:DB_PASSWORD="your_mysql_password"
$env:ADMIN_PASSWORD="StrongAdminPassword123!"
mvn spring-boot:run
```

> **Quick H2 Dev Profile (no MySQL password needed):**
> `mvn spring-boot:run -Dspring-boot.run.profiles=h2`
> Uses embedded H2 in MySQL compatibility mode (`./data/luxestay_dev`) for quick smoke testing. Default profile always uses **MySQL 8**.

API runs at `http://localhost:8081`.

### 2. Frontend (React + Vite)

```bash
cd FrontEnd
npm install
npm run dev
```

Frontend runs at `http://localhost:5173` (Vite proxies `/api` requests automatically to `http://localhost:8081`).

---

## Sample Admin & Customer Setup

- **First Admin Account:** Safe development bootstrap is handled by `DataInitializer`. When `ADMIN_PASSWORD` is provided and no user exists for `ADMIN_EMAIL` (`admin@luxestay.com`), the backend hashes the password with BCrypt and creates the `ADMIN` record automatically.
- **Customer Account:** Register directly on `/register` (or `POST /api/auth/register`). Every registered user receives the `CUSTOMER` role.

---

## Simulated Payment System Explanation

> **Educational / Testing Only** — No Razorpay, Stripe, PayPal, or real money gateway is integrated. No real card numbers, CVVs, UPI PINs, or banking credentials are collected or stored.

- **UPI / Card:** Initiates a `PENDING` record (`LXS-TXN-...`). The customer clicks **Simulate Payment Success** (marks payment `SUCCESS` and booking `CONFIRMED`) or **Simulate Payment Failure** (marks payment `FAILED`, booking remains `PENDING_PAYMENT`).
- **Cash:** Initiates a `PENDING` record (`LXS-CASH-...`). The booking remains `PENDING_PAYMENT` until an **Admin** clicks **Mark Cash Received** in `/admin/payments`, which transitions payment to `SUCCESS` and booking to `CONFIRMED`.
- **Cancellation Refund:** Cancelling a `CONFIRMED` booking releases room availability immediately and marks any `SUCCESS` payment record as `REFUNDED`.

---

## REST API Endpoint Documentation

### Authentication (`/api/auth`)
- `POST /api/auth/register` — Register customer account (`CUSTOMER`)
- `POST /api/auth/login` — Customer login (returns JWT)
- `POST /api/auth/admin/login` — Admin login (requires `ADMIN` role, returns JWT)

### Rooms (`/api/rooms`)
- `GET /api/rooms?category=` — Public list of rooms
- `GET /api/rooms/available?checkIn=YYYY-MM-DD&checkOut=YYYY-MM-DD&guests=2&category=` — Search non-overlapping available rooms
- `GET /api/rooms/{id}` — Room details
- `POST /api/rooms` *(ADMIN)* — Add room
- `PUT /api/rooms/{id}` *(ADMIN)* — Update room
- `PATCH /api/rooms/{id}/toggle-availability` *(ADMIN)* — Enable/disable room
- `DELETE /api/rooms/{id}` *(ADMIN)* — Delete room (blocked if active bookings exist)

### Bookings (`/api/bookings`) *(Authenticated)*
- `POST /api/bookings` — Create booking (transactional + row lock + `Idempotency-Key` support)
- `GET /api/bookings/my` — Customer's own booking history
- `GET /api/bookings/{id}` — Booking details (owner or `ADMIN`)
- `PATCH /api/bookings/{id}/cancel` — Cancel eligible booking & issue simulated refund

### Payments (`/api/payments`) *(Authenticated)*
- `POST /api/payments/initiate` — Create simulated `PENDING` payment record
- `POST /api/payments/{id}/simulate-success` — Simulate UPI/Card success -> confirms booking
- `POST /api/payments/{id}/simulate-failure` — Simulate UPI/Card failure -> booking stays pending
- `GET /api/payments/{id}` — View payment record (owner or `ADMIN`)

### Customer Profile (`/api/users`) *(Authenticated)*
- `GET /api/users/me` — View current user profile
- `PUT /api/users/me` — Update profile details
- `PUT /api/users/me/password` — Change password (verifies current password)

### Admin Console (`/api/admin`) *(Role: `ADMIN`)*
- `GET /api/admin/dashboard` — Aggregate statistics & payment summary
- `GET /api/admin/bookings?status=&search=` — Search/filter all bookings
- `PATCH /api/admin/bookings/{id}/status` — Update booking lifecycle status
- `GET /api/admin/customers?search=` — View/search customers
- `GET /api/admin/customers/{id}/bookings` — View a customer's booking history
- `GET /api/admin/payments?method=&status=` — View/filter all payment records
- `PATCH /api/admin/payments/{id}/mark-received` — Confirm cash receipt -> confirms booking

---

## Testing Instructions

### Automated Backend Tests (JUnit 5 + Mockito + MockMvc)
```bash
cd Backend
mvn test
```
Tests cover: registration/login, duplicate email rejection, RBAC authorization separation (`401`/`403`), room CRUD & availability search, past-date validation, guest capacity checks, duplicate idempotency key handling, overlapping conflict prevention (`409`), simulated payment success/failure/cash receipt flows, and booking cancellation with simulated refund.

### Frontend Production Build
```bash
cd FrontEnd
npm run build
```

---

## Screenshots

Add screenshots of your running application here after launching locally:
- *Home Page (Navy & Gold Hero + Featured Rooms)*
- *Rooms & Availability Search*
- *Booking & Simulated Payment Screen*
- *Admin Dashboard & Room Management*
