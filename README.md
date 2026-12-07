# NAVIA Boutique — E-commerce Web Application

A full-stack boutique e-commerce application built as part of the Navia Markets Limited Executive Project Coordinator assessment.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite + Tailwind CSS v4 |
| Backend | Node.js + Express |
| Database | SQLite (via knex ORM) |
| Auth | JWT + bcryptjs |
| Icons | lucide-react |
| HTTP client | axios |

---

## Project Structure

```
navia-boutique/
├── client/                  # React frontend
│   └── src/
│       ├── api/             # Axios instance
│       ├── components/      # Navbar, Footer, ProductCard, ProtectedRoute
│       ├── context/         # AuthContext, CartContext
│       └── pages/
│           ├── auth/        # Login, Register, ForgotPassword, ResetPassword
│           ├── shop/        # Shop, ProductDetail, Cart, Checkout, Orders, OrderDetail
│           ├── admin/       # AdminDashboard, AdminProducts, AdminOrders, AdminUsers
│           └── Dashboard, Profile, Home
├── server/                  # Express backend
│   ├── database/            # db.js (schema), seed.js
│   ├── middleware/          # auth.js (JWT)
│   ├── routes/              # auth, products, cart, orders, dashboard
│   └── index.js
├── docs/                    # All assessment documents
└── README.md
```

---

## Prerequisites

- Node.js v18 or higher
- npm

---

## Setup Instructions

### 1. Clone / download the project

```bash
cd navia-boutique
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

### 3. Seed the database

```bash
npm run seed
```

This creates:
- All database tables
- 1 admin account
- 1 demo customer account
- 12 sample products

### 4. Start the backend

```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

### 5. Install frontend dependencies (new terminal)

```bash
cd ../client
npm install
```

### 6. Start the frontend

```bash
npm run dev
```

Frontend runs on: `http://localhost:5173`

---

## Login Credentials

| Role | Email | Password |
|---|---|---|
| Admin | admin@navia.com | Admin@1234 |
| Customer | harish@demo.com | Customer@123 |

---

## API Endpoints

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Register user |
| POST | /api/auth/login | Public | Login |
| GET | /api/auth/profile | Customer | Get profile |
| PUT | /api/auth/profile | Customer | Update profile |
| POST | /api/auth/forgot-password | Public | Request reset |
| POST | /api/auth/reset-password | Public | Reset password |
| PUT | /api/auth/change-password | Customer | Change password |
| GET | /api/products | Public | List products (search, filter, paginate) |
| GET | /api/products/:id | Public | Product detail |
| POST | /api/products | Admin | Add product |
| PUT | /api/products/:id | Admin | Edit product |
| DELETE | /api/products/:id | Admin | Remove product |
| GET | /api/cart | Customer | Get cart |
| POST | /api/cart | Customer | Add to cart |
| PUT | /api/cart/:id | Customer | Update quantity |
| DELETE | /api/cart/:id | Customer | Remove item |
| DELETE | /api/cart | Customer | Clear cart |
| POST | /api/orders | Customer | Place order (checkout) |
| GET | /api/orders | Customer/Admin | Order list |
| GET | /api/orders/:id | Customer/Admin | Order detail |
| PUT | /api/orders/:id/cancel | Customer/Admin | Cancel order |
| PUT | /api/orders/:id/status | Admin | Update order status |
| GET | /api/dashboard/customer | Customer | Customer stats |
| GET | /api/dashboard/admin | Admin | Admin stats |
| GET | /api/dashboard/admin/users | Admin | All users |

---

## Environment Variables (server/.env)

```
PORT=5000
JWT_SECRET=navia_boutique_jwt_secret_2026_secure_key
JWT_EXPIRES_IN=7d
NODE_ENV=development
LOW_STOCK_THRESHOLD=5
```

---

## Features Implemented

- ✅ User registration, login, profile, password reset
- ✅ Product catalog with search and category filter
- ✅ Product detail page with size selection
- ✅ Shopping cart (add, remove, update quantity, persistent server-side)
- ✅ Checkout with shipping address
- ✅ Order placement with stock decrement (transactional)
- ✅ Order history and status tracking
- ✅ Order cancellation (Pending/Confirmed only)
- ✅ Customer dashboard (stats + recent orders)
- ✅ Admin dashboard (stats + low stock + recent orders)
- ✅ Admin: add/edit/delete products with image upload
- ✅ Admin: view and update all order statuses
- ✅ Admin: view all users
- ✅ All business rules (BR-01 to BR-06)
- ✅ All edge cases handled
- ✅ Premium UI design (Playfair Display + Inter, warm palette)
