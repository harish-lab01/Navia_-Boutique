# NAVIA Boutique — Complete Project Overview

**What we built, how it works, the full workflow, and the technical roadmap.**

---

## 1. What Is This Project?

NAVIA Boutique is a full-stack e-commerce web application for an online clothing store. It was built as a technical assessment for the Executive Project Coordinator role at Navia Markets Limited.

The application allows:
- **Customers** to browse clothing products, add items to a cart, place orders, and track delivery status.
- **Admins** to manage the product catalog, monitor all orders, and view business analytics.

It is not a mockup or prototype. It is a fully working web application with a real database, real authentication, real business logic, and a premium user interface.

---

## 2. Technology Stack

```
┌─────────────────────────────────────────────────────┐
│                    BROWSER                          │
│         React (Vite) + Tailwind CSS                 │
│  Pages, components, routing, cart state             │
└──────────────────────┬──────────────────────────────┘
                       │  HTTP (Axios)
                       │  GET / POST / PUT / DELETE
┌──────────────────────▼──────────────────────────────┐
│                   BACKEND                           │
│            Node.js + Express.js                     │
│  REST API — auth, products, cart, orders, dashboard │
└──────────────────────┬──────────────────────────────┘
                       │  SQL queries (knex ORM)
┌──────────────────────▼──────────────────────────────┐
│                  DATABASE                           │
│           SQLite (navia.db file)                    │
│  users, products, cart, orders, order_items         │
└─────────────────────────────────────────────────────┘
```

| Layer | Technology | Why |
|---|---|---|
| Frontend | React 18 + Vite | Fast, component-based, easy to maintain |
| Styling | Tailwind CSS v4 | Utility-first, custom design tokens, no bloat |
| Fonts | Playfair Display + Inter | Premium editorial look (serif headlines, clean body) |
| Backend | Node.js + Express | Same language as frontend, fast to build APIs |
| Database | SQLite via knex ORM | No server setup needed, single file, easy to inspect |
| Auth | JWT + bcrypt | Industry standard, stateless, secure password hashing |
| File Upload | Multer | Simple local image storage for product photos |
| HTTP Client | Axios | Cleaner than fetch, interceptors for JWT auto-attach |
| Toast Notifications | react-hot-toast | Minimal, clean UI feedback |
| Icons | lucide-react | Lightweight, consistent icon set |

---

## 3. Project Structure

```
navia-boutique/
│
├── client/                        FRONTEND (React)
│   └── src/
│       ├── api/
│       │   └── axios.js           Axios instance with JWT interceptor
│       ├── context/
│       │   ├── AuthContext.jsx    Global user state (login/logout)
│       │   └── CartContext.jsx    Global cart state (fetched from server)
│       ├── components/
│       │   ├── Navbar.jsx         Top navigation bar
│       │   ├── Footer.jsx         Bottom footer
│       │   ├── ProductCard.jsx    Reusable product tile
│       │   └── ProtectedRoute.jsx Route guards (auth, admin, guest)
│       └── pages/
│           ├── Home.jsx           Landing page with hero + featured products
│           ├── Dashboard.jsx      Customer stats + recent orders
│           ├── Profile.jsx        Edit profile + change password
│           ├── auth/
│           │   ├── Login.jsx
│           │   ├── Register.jsx
│           │   ├── ForgotPassword.jsx
│           │   └── ResetPassword.jsx
│           ├── shop/
│           │   ├── Shop.jsx            Product catalog
│           │   ├── ProductDetail.jsx   Single product page
│           │   ├── Cart.jsx            Shopping bag
│           │   ├── Checkout.jsx        Shipping + place order
│           │   ├── OrderConfirmation.jsx
│           │   ├── Orders.jsx          Order history list
│           │   └── OrderDetail.jsx     Single order detail + status tracker
│           └── admin/
│               ├── AdminDashboard.jsx   Stats + low stock + recent orders
│               ├── AdminProducts.jsx    Product table with search
│               ├── AdminProductForm.jsx Add / Edit product form
│               ├── AdminOrders.jsx      All orders table
│               ├── AdminOrderDetail.jsx View order + update status
│               └── AdminUsers.jsx       All registered users
│
├── server/                        BACKEND (Node.js)
│   ├── database/
│   │   ├── db.js                  knex setup + table creation on startup
│   │   ├── seed.js                Seeds admin, demo customer, 12 products
│   │   └── navia.db               SQLite database file (auto-created)
│   ├── middleware/
│   │   └── auth.js                JWT verification + admin role check
│   ├── routes/
│   │   ├── auth.js                Register, login, profile, password reset
│   │   ├── products.js            CRUD + search + filter + pagination
│   │   ├── cart.js                Add, update, remove, clear cart
│   │   ├── orders.js              Checkout, history, cancel, status update
│   │   └── dashboard.js           Customer stats, admin stats, user list
│   ├── uploads/                   Uploaded product images stored here
│   └── index.js                   Express server entry point
│
└── docs/                          ASSESSMENT DOCUMENTATION
    ├── PROJECT_OVERVIEW.md        This file
    ├── REQUIREMENTS.md            Full requirement analysis
    ├── ASSUMPTIONS.md             10 ambiguous requirements resolved
    ├── BUSINESS_RULES.md          All validation and business logic rules
    ├── TEST_CASES.md              38 functional, negative, edge case tests
    ├── AI_PROMPTS.md              Every AI prompt used
    ├── AI_REVIEW.md               AI output review — what was fixed and why
    └── KNOWN_ISSUES.md            Limitations and future improvements
```

---

## 4. Database Design

Five tables in `navia.db`:

```
┌──────────────┐       ┌───────────────┐
│    users     │       │   products    │
│──────────────│       │───────────────│
│ id (PK)      │       │ id (PK)       │
│ name         │       │ name          │
│ email        │       │ image         │
│ password     │       │ price         │
│ mobile       │       │ category      │
│ address      │       │ sizes (JSON)  │
│ city         │       │ stock         │
│ pincode      │       │ description   │
│ role         │       │ is_active     │
│ reset_token  │       └───────┬───────┘
│ created_at   │               │
└──────┬───────┘               │
       │                       │
       │  ┌────────────────────┘
       │  │
┌──────▼──▼────┐     ┌──────────────────┐
│     cart     │     │     orders       │
│──────────────│     │──────────────────│
│ id (PK)      │     │ id (PK)          │
│ user_id (FK) │     │ user_id (FK)     │
│ product_id   │     │ status           │
│ size         │     │ total            │
│ quantity     │     │ shipping_name    │
└──────────────┘     │ shipping_phone   │
                     │ shipping_address │
                     │ shipping_city    │
                     │ shipping_pincode │
                     └────────┬─────────┘
                              │
                   ┌──────────▼──────────┐
                   │    order_items      │
                   │─────────────────────│
                   │ id (PK)             │
                   │ order_id (FK)       │
                   │ product_id (FK)     │
                   │ product_name        │ ← snapshot
                   │ product_image       │ ← snapshot
                   │ size                │
                   │ quantity            │
                   │ price               │ ← snapshot
                   └─────────────────────┘
```

**Why snapshots in order_items?**
When an order is placed, the product name and price at that moment are saved directly in `order_items`. If the admin later changes the price or deletes the product, old orders still show the correct original data.

---

## 5. How Authentication Works

```
REGISTER
─────────────────────────────────────────────────
1. User fills form → POST /api/auth/register
2. Backend validates: email unique, format, password 8+
3. Password → bcrypt.hash(password, 10) → stored as hash
4. New row inserted into users table
5. JWT token generated → returned to browser
6. Browser stores token in localStorage
7. User is immediately logged in

LOGIN
─────────────────────────────────────────────────
1. User fills form → POST /api/auth/login
2. Backend finds user by email
3. bcrypt.compare(inputPassword, storedHash)
4. If match → JWT token generated and returned
5. Browser stores token

EVERY API REQUEST (after login)
─────────────────────────────────────────────────
1. Axios interceptor reads token from localStorage
2. Adds header: Authorization: Bearer <token>
3. Backend middleware verifies token with JWT_SECRET
4. Decoded payload: { id, name, email, role }
5. req.user is set → route handler uses it

JWT TOKEN PAYLOAD
─────────────────────────────────────────────────
{
  id: "a3f9c1d2-...",
  name: "Harish",
  email: "harish@demo.com",
  role: "customer",
  iat: 1733574000,   ← issued at
  exp: 1734178800    ← expires in 7 days
}
```

---

## 6. How the Cart Works

The cart is **stored server-side** in the `cart` table, linked to the user's ID. This means:

- Page refresh → cart is re-fetched from server → data is preserved ✅
- Multiple browser tabs → both tabs read from the same server → consistent ✅
- Different devices → same cart ✅

```
ADD TO CART
─────────────────────────────────────────────────
1. Customer selects size, sets quantity, clicks "Add to Cart"
2. POST /api/cart { product_id, size, quantity }
3. Backend checks:
   - Product exists and is active?
   - Product stock > 0?
   - Quantity ≥ 1?
   - Quantity ≤ stock?
4. Same product + size already in cart?
   YES → UPDATE quantity (merge)
   NO  → INSERT new cart row
5. Frontend re-fetches cart → cart count in navbar updates

REMOVE / UPDATE
─────────────────────────────────────────────────
DELETE /api/cart/:id  → removes single item
PUT    /api/cart/:id  → updates quantity
DELETE /api/cart      → clears entire cart
```

---

## 7. How Checkout Works

Checkout runs inside a **database transaction**. If anything fails midway, the entire operation is rolled back — no partial orders, no incorrect stock.

```
CHECKOUT FLOW
─────────────────────────────────────────────────
1. Customer fills shipping form → POST /api/orders
2. Backend opens a DB transaction

3. VALIDATION:
   - Cart is not empty?
   - Every item: product active? stock > 0? qty ≤ stock?
   - If any check fails → transaction ROLLED BACK → error returned

4. IF ALL VALID:
   - Create order row (status: Pending)
   - For each cart item:
       → Create order_item row (snapshot: name, price, size, qty)
       → Decrement product.stock by qty
   - Delete all cart rows for this user
   - Transaction COMMITTED

5. Response: { orderId, orderNumber }
6. Frontend navigates to Order Confirmation page
```

---

## 8. Order Status Workflow

```
         CUSTOMER PLACES ORDER
                  │
                  ▼
             [ Pending ]
                  │
            Admin confirms
                  │
                  ▼
           [ Confirmed ]
                  │
            Admin ships
                  │
                  ▼
             [ Shipped ]  ◄── Customer CANNOT cancel from here
                  │
            Admin delivers
                  │
                  ▼
           [ Delivered ]  ◄── NOBODY can cancel or change
```

**Cancellation rules:**
- Customer: can cancel **Pending** or **Confirmed** only
- Admin: can cancel any status **except Delivered**
- When cancelled → stock is **restored** for every item in that order

---

## 9. Page-by-Page Workflow

### Customer Journey

```
1. VISIT HOME PAGE
   └─ See hero banner + featured products + category tiles

2. BROWSE SHOP
   └─ Search by keyword OR filter by category (Women / Men / Accessories)
   └─ Paginated product grid

3. VIEW PRODUCT
   └─ Large image, description, price, stock indicator
   └─ Select size (pill buttons)
   └─ Set quantity (+ / − control)
   └─ Click "Add to Cart"
   └─ Toast: "Added to cart ✓" — cart count in navbar updates

4. VIEW CART
   └─ See all items with thumbnails
   └─ Adjust quantities inline
   └─ Remove items
   └─ See running total
   └─ Click "Checkout"

5. CHECKOUT
   └─ Fill shipping: name, phone, address, city, pincode
   └─ See order summary on right
   └─ Click "Place Order"
   └─ If stock error → shown immediately with product name
   └─ If success → navigated to Order Confirmation

6. ORDER CONFIRMATION
   └─ Success icon + Order ID
   └─ Full order summary
   └─ Links: "View Order" or "Continue Shopping"

7. ORDER HISTORY
   └─ List of all past orders (most recent first)
   └─ Each shows: ID, date, items, total, status badge

8. ORDER DETAIL
   └─ Visual status progress bar (Pending → Confirmed → Shipped → Delivered)
   └─ All items ordered
   └─ Shipping address
   └─ Cancel button (if Pending or Confirmed)

9. DASHBOARD
   └─ Stats: Total Orders, Total Spent, Pending, Delivered
   └─ Recent purchases with thumbnails

10. PROFILE
    └─ Tab 1: Edit name, mobile, address, city, pincode
    └─ Tab 2: Change password
```

### Admin Journey

```
1. LOGIN as admin@navia.com
   └─ Automatically redirected to /admin

2. ADMIN DASHBOARD
   └─ Stats: Total Users, Products, Orders, Revenue
   └─ Low Stock Alert panel (products ≤ 5 units)
   └─ Recent Orders table

3. PRODUCTS PAGE
   └─ Full product table with search + category filter
   └─ Stock shown in green (healthy) / gold (low) / red (zero)
   └─ Edit button → goes to edit form
   └─ Delete button → soft-deletes (hides from catalog)
   └─ "Add Product" → goes to add form

4. ADD / EDIT PRODUCT FORM
   └─ Image upload (drag/click)
   └─ Name, price, stock, category, sizes (toggle pills), description
   └─ Save → product appears in catalog immediately

5. ORDERS PAGE
   └─ All orders from all customers
   └─ Filter by status (All / Pending / Confirmed / Shipped / Delivered / Cancelled)
   └─ Inline status dropdown to update each order

6. ORDER DETAIL (admin)
   └─ Full order info
   └─ Status update buttons at top
   └─ Shipping address

7. USERS PAGE
   └─ Table of all registered users
   └─ Name, email, mobile, role, joined date
```

---

## 10. API Reference Summary

```
AUTH
  POST   /api/auth/register          Register new account
  POST   /api/auth/login             Login
  GET    /api/auth/profile           Get current user profile
  PUT    /api/auth/profile           Update profile
  POST   /api/auth/forgot-password   Request password reset token
  POST   /api/auth/reset-password    Set new password with token
  PUT    /api/auth/change-password   Change password while logged in

PRODUCTS
  GET    /api/products               List (search, filter, paginate)
  GET    /api/products/categories    All unique categories
  GET    /api/products/:id           Single product detail
  POST   /api/products               Add product [Admin only]
  PUT    /api/products/:id           Edit product [Admin only]
  DELETE /api/products/:id           Remove product [Admin only]

CART
  GET    /api/cart                   Get current user's cart
  POST   /api/cart                   Add item (or merge if duplicate)
  PUT    /api/cart/:id               Update item quantity
  DELETE /api/cart/:id               Remove single item
  DELETE /api/cart                   Clear entire cart

ORDERS
  POST   /api/orders                 Checkout (place order)
  GET    /api/orders                 Order list (own for customer, all for admin)
  GET    /api/orders/:id             Order detail
  PUT    /api/orders/:id/cancel      Cancel order
  PUT    /api/orders/:id/status      Update status [Admin only]

DASHBOARD
  GET    /api/dashboard/customer     Customer stats
  GET    /api/dashboard/admin        Admin stats + low stock [Admin only]
  GET    /api/dashboard/admin/users  All users [Admin only]
```

---

## 11. Security Measures

| Concern | How it's handled |
|---|---|
| Passwords | bcrypt hash (10 salt rounds) — never stored plain |
| Authentication | JWT token, 7-day expiry, verified on every request |
| Authorization | `requireAdmin` middleware on all admin routes |
| Data ownership | Customer order queries always filter by `user_id` |
| Input validation | All fields validated on backend before DB touch |
| SQL injection | knex ORM uses parameterized queries — no raw string interpolation |
| Login error messages | Returns "Invalid email or password" — doesn't reveal which field failed |
| Token expiry | 401 response auto-redirects to login page via Axios interceptor |

---

## 12. Design System

The UI was designed to feel like a premium fashion boutique — not a generic e-commerce template.

```
TYPOGRAPHY
  Playfair Display (serif) → headings, hero text, page titles
  Inter (sans-serif)       → body text, labels, buttons, navigation

COLOUR PALETTE
  #FFFFFF / #FAFAF9   warm white backgrounds
  #F5F0EB             cream — section backgrounds, cards
  #1A1A1A             near-black — headings, primary buttons
  #C9A96E             warm gold — accent, prices, active states, badges
  #3D3D3D             body text
  #9A9A9A             muted text, placeholders, labels
  #E8E2DA             warm light grey — borders, dividers
  #4CAF7D             success (in-stock, success toasts)
  #E05252             error (out-of-stock, validation errors)

DESIGN PRINCIPLES
  - Generous white space — nothing cramped
  - Subtle shadows (0 2px 12px rgba(0,0,0,0.06)) — not heavy
  - Cards lift 4px on hover with shadow
  - Product images zoom gently on hover (scale 1.04)
  - Gold accent used sparingly — buttons on hover, active nav, prices
  - No dark theme
  - No default Tailwind blue anywhere
  - No emoji in UI
```

---

## 13. How to Run the Project

### Step 1 — Backend setup
```bash
cd navia-boutique/server
npm install
npm run seed        # creates DB + 12 products + 2 users
npm run dev         # starts API on http://localhost:5000
```

### Step 2 — Frontend setup (new terminal)
```bash
cd navia-boutique/client
npm install
npm run dev         # starts UI on http://localhost:5173
```

### Step 3 — Open browser
```
http://localhost:5173
```

### Login credentials
| Role | Email | Password |
|---|---|---|
| Admin | admin@navia.com | Admin@1234 |
| Customer | harish@demo.com | Customer@123 |

### Where data is stored
```
navia-boutique/server/database/navia.db    ← entire database (SQLite file)
navia-boutique/server/uploads/             ← uploaded product images
```

### Environment variables (server/.env)
```
PORT=5000
JWT_SECRET=navia_boutique_jwt_secret_2026_secure_key
JWT_EXPIRES_IN=7d
LOW_STOCK_THRESHOLD=5
```

---

## 14. What Was Built — Feature Checklist

| Feature | Status |
|---|---|
| User registration with validation | ✅ |
| User login with JWT auth | ✅ |
| Profile view and edit | ✅ |
| Password reset (token-based) | ✅ |
| Change password | ✅ |
| Product catalog with pagination | ✅ |
| Product search | ✅ |
| Category filter | ✅ |
| Product detail page | ✅ |
| Default image fallback | ✅ |
| Out-of-stock display | ✅ |
| Add to cart with size selection | ✅ |
| Duplicate product merging | ✅ |
| Update cart quantity | ✅ |
| Remove from cart | ✅ |
| Cart total calculation | ✅ |
| Cart persistence (server-side) | ✅ |
| Checkout with shipping form | ✅ |
| Transactional stock decrement | ✅ |
| Order confirmation page | ✅ |
| Order history | ✅ |
| Order detail with status tracker | ✅ |
| Order cancellation | ✅ |
| Stock restoration on cancel | ✅ |
| Customer dashboard | ✅ |
| Admin dashboard | ✅ |
| Low stock alerts | ✅ |
| Admin: add product | ✅ |
| Admin: edit product | ✅ |
| Admin: remove product (soft delete) | ✅ |
| Admin: image upload | ✅ |
| Admin: view all orders | ✅ |
| Admin: update order status | ✅ |
| Admin: view all users | ✅ |
| Protected routes (customer) | ✅ |
| Protected routes (admin) | ✅ |
| Guest-only routes (login/register) | ✅ |
| 404 page | ✅ |
| All business rules BR-01 to BR-10 | ✅ |
| All edge cases handled | ✅ |
| 38/38 automated API tests passing | ✅ |
| 7 assessment documents written | ✅ |
| Git repository with clean commits | ✅ |
