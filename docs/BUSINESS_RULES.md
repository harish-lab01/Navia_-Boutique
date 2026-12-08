# Business Rules & Validations

**Last updated: 8 December 2026**

**Purpose:** List every rule the application enforces, explain why each rule exists, and point to exactly where in the code it is enforced.

**In simple words:** Rules stop the system from reaching a bad state — negative stock, duplicate orders, customers seeing each other's data. Each rule below names the file and function that checks it. If you change the code in that file, that rule may break.

---

## Contents
1. [Core business rules (BR-01–BR-16)](#core-business-rules)
2. [User management validations](#user-management-validations)
3. [Product management validations](#product-management-validations)
4. [Shopping cart validations](#shopping-cart-validations)
5. [Order management validations](#order-management-validations)
6. [Wishlist validations](#wishlist-validations)
7. [HTTP status codes](#http-status-codes)

---

## Core business rules {#core-business-rules}

| ID | Rule | Why it exists | Where it is enforced |
|---|---|---|---|
| BR-01 | Only available (in-stock, active) products can be purchased | Prevents selling products that do not exist or have no stock | `server/routes/cart.js` POST `/` — checks `is_active = 1` and `stock > 0`; `server/routes/orders.js` POST `/` — rechecks both inside the checkout transaction |
| BR-02 | A product becomes unavailable when stock reaches zero | Stops customers from ordering items that cannot be shipped | `server/routes/cart.js` POST `/` — `if (stock <= 0) return 400`; also enforced by the guarded decrement in checkout |
| BR-03 | A cart cannot contain duplicate product + size combinations | Prevents confusing duplicates and double-counting of totals | `server/database/db.js` — `UNIQUE(user_id, product_id, size)` constraint on the `cart` table; `server/routes/cart.js` POST `/` — detects existing row and updates quantity instead of inserting |
| BR-04 | An order cannot be placed with an empty cart | Prevents creating a zero-item order with no total | `server/routes/orders.js` POST `/` — `if (!cartItems.length) return 400` |
| BR-05 | Customers can only view their own orders | Prevents data leakage between accounts | `server/routes/orders.js` GET `/:id` — adds `.where({ user_id: req.user.id })` when `req.user.role !== 'admin'`; same filter on GET `/` |
| BR-06 | Only administrators can add or edit products | Prevents customers from changing the catalogue | `server/middleware/auth.js` `requireAdmin()` — applied to all POST, PUT, DELETE routes in `server/routes/products.js` |
| BR-07 | Admin accounts are seeded — no self-registration for the admin role | Prevents any user from granting themselves admin access | `server/routes/auth.js` POST `/register` — hardcodes `role: 'customer'`; no route sets `role = 'admin'` |
| BR-08 | Customers can only cancel Pending or Confirmed orders | Once an order is shipped it is physically in transit — cancellation is impractical | `server/routes/orders.js` PUT `/:id/cancel` — `if (req.user.role !== 'admin' && !['Pending','Confirmed'].includes(order.status)) return 400` |
| BR-09 | Admins can cancel any order except Delivered | Delivered orders have been received — cancellation makes no sense | `server/routes/orders.js` PUT `/:id/cancel` — `if (order.status === 'Delivered') return 400`; same check in PUT `/:id/status` |
| BR-10 | Low stock threshold is 5 units (configurable) | Gives admin advance warning before products sell out | `server/routes/dashboard.js` GET `/admin` — `WHERE stock <= LOW_STOCK_THRESHOLD`; threshold read from `process.env.LOW_STOCK_THRESHOLD` |
| BR-11 | Stock is tracked per product, not per size | Keeps the data model simple for a boutique at this scope | `server/database/db.js` — single `stock` column on the `products` table; size is a selection attribute only |
| BR-12 | Password reset tokens expire after 1 hour and are single-use | Limits the window for a stolen token to be used | `server/routes/auth.js` POST `/forgot-password` — sets `reset_token_expiry = Date.now() + 3600000`; POST `/reset-password` — clears `reset_token` and `reset_token_expiry` after one successful use |
| BR-13 | Each user has one private wishlist visible only to them | Protects personal shopping intent from other users | `server/routes/wishlist.js` GET `/` — `WHERE wishlist.user_id = req.user.id` |
| BR-14 | A wishlist cannot contain duplicate entries for the same product | Prevents the same item being listed twice | `server/database/db.js` — `UNIQUE(user_id, product_id)` on the `wishlist` table; `server/routes/wishlist.js` POST `/` — returns 409 if row already exists |
| BR-15 | Only active products can be added to a wishlist | Prevents wishlisting something that is no longer sold | `server/routes/wishlist.js` POST `/` — `WHERE id = product_id AND is_active = 1`; returns 404 if not found |
| BR-16 | Unavailable wishlist items (inactive or stock = 0) remain visible but cannot be added to the cart | Keeps the user's saved list intact while preventing purchase of unavailable items | `client/src/pages/shop/Wishlist.jsx` — `isUnavailable = isInactive || isOutOfStock`; button disabled and shows "Unavailable" when true; GET `/api/wishlist` joins inactive products so they still appear |

---

## User management validations {#user-management-validations}

| Rule | Enforcement |
|---|---|
| Email must be unique | Unique constraint on `users.email` column; API checks before insert and returns 409 |
| Email must be a valid format | Regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` in `server/routes/auth.js` on register and login |
| Password minimum 8 characters | `isValidPassword()` helper in `server/routes/auth.js` checked before hashing |
| Required fields cannot be empty | Backend returns 400 with a specific field message |
| Passwords are never stored in plain text | `bcrypt.hash(password, 10)` in `server/routes/auth.js` register and change-password routes |
| Login errors do not reveal which field is wrong | Returns "Invalid email or password" for both wrong email and wrong password |
| Email is stored lowercase | `email.trim().toLowerCase()` before every insert and lookup |

---

## Product management validations {#product-management-validations}

| Rule | Enforcement |
|---|---|
| Price cannot be negative | `parseFloat(price) < 0` check in POST and PUT routes — returns 400 |
| Stock cannot be negative | `parseInt(stock) < 0` check in POST and PUT routes — returns 400 |
| Missing image shows default | Frontend `onError` on every `<img>` falls back to `/placeholder.svg` |
| Out-of-stock products cannot be purchased | Stock check in cart POST and in checkout transaction |
| Only admins can add, edit, or remove products (BR-06) | `requireAdmin` middleware applied to POST, PUT, DELETE in `server/routes/products.js` |

---

## Shopping cart validations {#shopping-cart-validations}

| Rule | Enforcement |
|---|---|
| Quantity must be at least 1 | `if (qty < 1) return 400` in cart POST and PUT routes |
| Quantity cannot exceed stock | Checked against live product stock on add and on update |
| Duplicate product + size in cart → update quantity | Unique constraint + merge logic in cart POST |
| Cart persists across sessions | Stored server-side in `cart` table linked to `user_id` |

---

## Order management validations {#order-management-validations}

| Rule | Enforcement |
|---|---|
| Cannot order with an empty cart | Cart length checked before creating an order |
| Cannot order out-of-stock items | Each cart item's stock re-verified at checkout inside the transaction |
| Delivered orders cannot be cancelled | Status checked before cancel in both cancel and status-update routes |
| Customers can only cancel Pending/Confirmed | Role-based cancel permission check in cancel route |
| Stock decrements on order placement | Done inside a database transaction using a guarded atomic decrement |
| Stock restores on order cancellation | `products.stock` incremented for each `order_item` inside the cancel transaction |
| Checkout uses a database transaction | Prevents partial orders if any step fails |

---

## Wishlist validations {#wishlist-validations}

| Rule | Enforcement |
|---|---|
| Wishlist requires authentication | `authenticate` middleware on all three wishlist routes |
| Product must exist and be active to wishlist | `WHERE id = product_id AND is_active = 1` — returns 404 if not found |
| Cannot add the same product twice | DB `UNIQUE(user_id, product_id)` + explicit check returning 409 Conflict |
| Remove a product not in the wishlist | Returns 404 — `del()` returns 0 rows |
| Inactive products still returned in GET | JOIN returns all wishlist rows; frontend reads `is_active` to decide rendering |

---

## HTTP status codes {#http-status-codes}

| Code | Meaning | Example use |
|---|---|---|
| 200 | Success | GET requests that return data |
| 201 | Resource created | Successful register, add to cart, place order |
| 400 | Validation error (bad request) | Missing field, out of stock, empty cart |
| 401 | Not authenticated | Missing or invalid JWT |
| 403 | Authenticated but not authorised | Customer trying to access admin routes |
| 404 | Resource not found | Order not found, or customer accessing another user's order |
| 409 | Conflict — resource already exists | Duplicate email on register, duplicate wishlist add |
| 500 | Server error | Unexpected exception |
