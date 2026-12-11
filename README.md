# NAVIA Boutique

**Last updated: 8 December 2026**

A full-stack e-commerce web application built as a technical assessment for Navia Markets Limited.

---

## What it is

NAVIA Boutique is an online clothing store. Customers browse a 24-product catalogue, add items to a cart, and place orders with a shipping address. Admins manage the product catalogue, monitor orders, and view business analytics. The app has a real database, real authentication, and transactional order processing. A wishlist bonus feature is also implemented.

---

## Features

### Customer features
- Register, log in, update profile, reset password
- Browse products by category, search by keyword
- View product detail with size selection
- Add to cart, adjust quantities, remove items
- Cart persists across page refreshes and sessions (server-side)
- Checkout with a shipping address
- View order history and track order status
- Cancel orders that are Pending or Confirmed
- Personal dashboard with order stats and recent purchases

### Admin features
- Dashboard with total users, products, orders, and revenue
- Low-stock alert (products with stock <= 5 units, configurable)
- Add, edit, and soft-delete products (with image upload)
- View all orders across all customers
- Update order status: Pending -> Confirmed -> Shipped -> Delivered
- View all registered users

### Bonus feature -- Wishlist
- Save products to a personal wishlist using the heart icon
- Wishlist count badge in the navbar
- Items that become unavailable (inactive or out of stock) stay visible but greyed out and cannot be added to the cart
- "Select Size" on a wishlist item navigates to the product page so the customer picks a size there

---

## Tech stack

| Layer | Technology | Version |
|---|---|---|
| Frontend framework | React | 19.3.1 |
| Build tool | Vite | 8.4.0 |
| CSS framework | Tailwind CSS v4 | 4.3.5 |
| Client-side routing | react-router-dom | 7.18.7 |
| HTTP client | Axios | 1.22.0 |
| Toast notifications | react-hot-toast | 2.6.1 |
| Icons | lucide-react | 1.88.0 |
| Backend | Node.js + Express | 22.14.0 / 4.18.3 |
| Database | SQLite via knex ORM | 5.1.7 / 3.1.0 |
| Authentication | JWT + bcryptjs | 9.0.2 / 2.4.3 |
| File upload | Multer | 2.0.0 |

---

## Prerequisites

- **Node.js v18 or higher** (verified with v22.14.0)
- **npm** (verified with v11.1.0)
- Windows PowerShell (for the automated tests)

No other software is needed. SQLite is bundled -- no database server to install.

---

## Setup

Open two PowerShell terminals. Run the commands below exactly as shown.

### Terminal 1 -- Backend

```powershell
cd navia-boutique\server
npm install
copy .env.example .env
# Edit .env and fill in GMAIL_USER and GMAIL_PASS for password reset emails
npm run dev
```

The API starts at `http://localhost:5000`.

> **Note:** The repository includes a pre-seeded `navia.db` with all 24 products and both demo accounts. You do **not** need to run `node database/seed.js` on a fresh clone.
> Run it only if you want to reset the database to a clean state (wipes all orders, users, and products):
> ```powershell
> node database\seed.js
> ```

### Terminal 2 -- Frontend

```powershell
cd navia-boutique\client
npm install
npm run dev
```

The UI starts at `http://localhost:5173`.

### Open the app

Navigate to `http://localhost:5173` in your browser.

---

## How the database is created and seeded

The database file (`server/database/navia.db`) is created automatically when the server starts. Running `node database/seed.js` does three things:

1. Drops all existing rows from every table (safe to re-run).
2. Inserts 1 admin user and 1 demo customer with bcrypt-hashed passwords.
3. Inserts 24 products across three categories (Women, Men, Accessories).

---

## Demo logins

| Role | Email | Password |
|---|---|---|
| Admin | admin@navia.com | Admin@1234 |
| Customer | harish@demo.com | Customer@123 |

---

## Environment variables

All variables live in `server/.env`. The file is already present in the repository.

| Variable | Default value | Purpose |
|---|---|---|
| `PORT` | `5000` | Port the Express server listens on |
| `JWT_SECRET` | `navia_boutique_jwt_secret_2026_secure_key` | Secret used to sign and verify JWT tokens |
| `JWT_EXPIRES_IN` | `7d` | How long a login token stays valid (7 days) |
| `NODE_ENV` | `development` | Runtime environment |
| `LOW_STOCK_THRESHOLD` | `5` | Products at or below this stock level appear in the admin low-stock alert |
| `GMAIL_USER` | — | Gmail address used to send password reset emails |
| `GMAIL_PASS` | — | Gmail App Password (16 characters) for the sender account |
| `CLIENT_URL` | `http://localhost:5173` | Frontend URL used to build the password reset link in emails |

---

## Run the app

```powershell
# Backend (Terminal 1)
cd navia-boutique\server
npm run dev

# Frontend (Terminal 2)
cd navia-boutique\client
npm run dev
```

Then open `http://localhost:5173`.

---

## Run the automated tests

The server must be running on port 5000. Run `node database\seed.js` in the server directory before running the tests for the first time, and again any time you want a clean baseline.

```powershell
# From the project root (navia-boutique/)
powershell.exe -NoProfile -ExecutionPolicy Bypass -File test.ps1
```

Expected result: **87 PASSED | 0 FAILED**

The tests are self-cleaning. They create any data they need and delete it afterwards. Each test run registers two fresh users with random email suffixes, so the database accumulates QA accounts between runs. Re-running `node database\seed.js` clears them.

---

## Project structure

```
navia-boutique/
+-- client/                        React + Vite frontend
|   +-- index.html
|   +-- vite.config.js             Vite + proxy config
|   +-- package.json
|   +-- src/
|       +-- App.jsx                All routes and providers
|       +-- api/axios.js           Axios instance with JWT interceptor
|       +-- context/
|       |   +-- AuthContext.jsx    Login / logout / user state
|       |   +-- CartContext.jsx    Server-side cart state
|       |   +-- WishlistContext.jsx  Wishlist state + O(1) heart checks
|       +-- components/
|       |   +-- Navbar.jsx         Top nav, cart badge, wishlist badge
|       |   +-- Footer.jsx
|       |   +-- ProductCard.jsx    Reusable product tile
|       |   +-- Preloader.jsx      First-visit animation
|       |   +-- ProtectedRoute.jsx ProtectedRoute / AdminRoute / GuestRoute
|       +-- pages/
|       |   +-- Home.jsx
|       |   +-- Dashboard.jsx      Customer stats
|       |   +-- Profile.jsx        Edit profile + change password
|       |   +-- auth/              Login, Register, ForgotPassword, ResetPassword
|       |   +-- shop/              Shop, ProductDetail, Cart, Checkout,
|       |   |                      OrderConfirmation, Orders, OrderDetail, Wishlist
|       |   +-- admin/             AdminDashboard, AdminProducts, AdminProductForm,
|       |                          AdminOrders, AdminOrderDetail, AdminUsers
|       +-- utils/format.js        formatPrice() -> INR
|
+-- server/                        Node.js + Express backend
|   +-- index.js                   Server entry point
|   +-- package.json
|   +-- .env                       Environment variables
|   +-- database/
|   |   +-- db.js                  Schema (auto-creates all tables on startup)
|   |   +-- seed.js                Seeds users and products
|   |   +-- navia.db               SQLite database file (auto-created)
|   +-- middleware/auth.js         JWT verify + admin role check
|   +-- routes/
|   |   +-- auth.js                Register, login, profile, password reset
|   |   +-- products.js            Catalogue CRUD + image upload
|   |   +-- cart.js                Cart operations
|   |   +-- orders.js              Checkout, order history, cancel, status
|   |   +-- dashboard.js           Customer and admin stats
|   |   +-- wishlist.js            Wishlist operations
|   +-- uploads/                   Uploaded product images
|
+-- docs/                          Assessment documents
+-- test.ps1                       PowerShell API test suite -- 87 checks
+-- .gitignore
```

---

## Documentation index

| Document | What it contains |
|---|---|
| `README.md` | Setup, run instructions, project overview (this file) |
| `docs/REQUIREMENTS.md` | Feature tables, validations, in/out-of-scope list |
| `docs/BUSINESS_RULES.md` | All business rules (BR-01 to BR-16) with enforcement locations |
| `docs/ASSUMPTIONS.md` | 13 ambiguous requirements (A1 to A13) with decisions and rationale |
| `docs/TEST_CASES.md` | Test cases: functional, negative, edge, wishlist -- automated vs manual |
| `docs/AI_PROMPTS.md` | All prompts used in AI-assisted development |
| `docs/AI_REVIEW.md` | Per-component AI output review |
| `docs/KNOWN_ISSUES.md` | Known limits, security notes, future roadmap |

---

## Known limitations

- No real payment processing. Orders are placed directly on form submission.
- Password reset emails are sent via Nodemailer (Gmail). The reset token is not returned in the API response.
- SQLite is not suitable for concurrent production traffic. Use PostgreSQL for a real deployment.
- JWT tokens stored in `localStorage` are readable by JavaScript. Use `httpOnly` cookies in production.
- No rate limiting on auth endpoints.
- Issued JWTs survive a password reset (no token invalidation across devices).

Full details: `docs/KNOWN_ISSUES.md`

---

## AI usage note

This project was built with AI assistance (Kiro / Claude). The AI generated the initial code scaffold. The developer reviewed every output, identified gaps, corrected errors, and directed all architecture decisions. All AI prompts are documented in `docs/AI_PROMPTS.md`. A per-component review of what was correct, what was wrong, and what was changed is in `docs/AI_REVIEW.md`.
