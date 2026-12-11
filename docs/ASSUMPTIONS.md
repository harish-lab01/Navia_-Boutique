# Assumptions & Ambiguous Requirements

**Last updated: 8 December 2026**

**Purpose:** Document every place where the assessment brief was silent or unclear, the decision made, and why.

**In simple words:** The brief left some things open on purpose. This document records each gap, the decision made to fill it, and what that decision affects in the app. These choices shaped both the backend logic and the frontend behaviour.

---

## Summary table

| ID | Question | Decision (5 words) | What it affects |
|---|---|---|---|
| A1 | Is guest checkout allowed? | Login required for all orders | Order routes, ProtectedRoute on /checkout |
| A2 | Is mobile number verification required? | Optional field, no SMS | Register form, users table |
| A3 | How does password reset work? | Email token, 1-hour expiry | /forgot-password, /reset-password routes |
| A4 | Which order statuses can a customer cancel? | Pending/Confirmed only for customers | Cancel route, OrderDetail cancel button |
| A5 | When does stock decrement -- cart or checkout? | At order placement only | Checkout transaction, cart add logic |
| A6 | Is stock tracked per size or per product? | Per product, not per size | products table schema, stock checks |
| A7 | How is an admin account created? | Seeded in database only | Register route, seed.js |
| A8 | Does the cart persist after logout? | Server-side, persists all sessions | CartContext, cart table |
| A9 | What is the low-stock threshold? | 5 units, configurable via env | dashboard route, LOW_STOCK_THRESHOLD |
| A10 | How do two open browser tabs stay in sync? | Server authoritative, resync on action | CartContext window focus listener |
| A11 | What happens when a user double-clicks the wishlist heart? | 409 absorbed silently, no error toast | WishlistContext toggleWishlist(), ProductCard |
| A12 | Is the wishlist personal or shareable? | Personal, not shareable | wishlist routes, Wishlist page |
| A13 | Is email comparison case-sensitive on register? | Case-insensitive, stored lowercase | Register route, all auth lookups |

---

## A1 — Guest Checkout

**Gap:** The brief lists "user registration" and "order history" as features but does not explicitly say whether checkout requires a login.

**Decision:** Guest checkout is **not allowed**. Login is required to place an order.

**Why:** The brief requires order history, a customer dashboard tied to spending, and BR-05 (users see only their own orders). All of these depend on a persistent user identity. Guest checkout would make order history and dashboards meaningless. Requiring login is the simplest and most consistent approach.

**What it affects:** The `/checkout` and `/cart` routes are wrapped in `ProtectedRoute` in `client/src/App.jsx`. The orders POST route in `server/routes/orders.js` requires a valid JWT via the `authenticate` middleware.

---

## A2 — Mobile Number Verification

**Gap:** The brief asks "Should mobile number verification be mandatory?" Mobile is not part of the product data model and is not mentioned in the order flow.

**Decision:** Mobile number is an **optional profile field**. No SMS or OTP verification is implemented.

**Why:** Mandatory SMS verification adds third-party service complexity (Twilio etc.) that is out of scope for a boutique demo. Email-based password reset covers the account security requirement. Mobile is captured for future use as a shipping contact number.

**What it affects:** The `users` table has a nullable `mobile` column. The register form in `client/src/pages/auth/Register.jsx` shows mobile as "(optional)". No validation is applied to the mobile field.

---

## A3 — Password Reset Flow

**Gap:** "Password reset" is listed as a feature but the mechanism (email link, security questions, OTP) is not defined.

**Decision:** Email-based reset link with a **1-hour expiry token**. Reset link is delivered via Nodemailer (Gmail SMTP). The raw token is never returned in the API response — it is only sent to the user's registered email.

**Why:** Industry standard for web applications. The token is single-use — cleared after the first successful reset. In production, this would send an actual email and the token would only be stored as a hash. In this demo the raw token is returned in the API response so the automated tests and manual testers can use it without an email server.

**What it affects:** `server/routes/auth.js` POST `/forgot-password` generates the token and stores its SHA-256 hash. POST `/reset-password` hashes the incoming token for comparison, then clears both fields. The `users` table has `reset_token` and `reset_token_expiry` columns. `client/src/pages/auth/ForgotPassword.jsx` shows the token link in the UI for demo purposes.

---

## A4 — Order Cancellation Rules

**Gap:** The brief says "Delivered orders cannot be cancelled" but does not specify what happens for Shipped or Confirmed orders.

**Decision:**
- Customers can cancel **Pending** and **Confirmed** orders only.
- Customers **cannot** cancel Shipped or Delivered orders.
- Admins can cancel any order except **Delivered**.
- When any order is cancelled, stock is restored.

**Why:** Once an order is Shipped it is physically in transit — cancellation is impractical. Confirmed orders have not yet been dispatched so cancellation is still feasible. Delivered orders have already been received, so cancellation is impossible.

**What it affects:** `server/routes/orders.js` PUT `/:id/cancel` — the status check and the role-based logic. `client/src/pages/shop/OrderDetail.jsx` — the Cancel button is only shown when `canCancel = ['Pending','Confirmed'].includes(order.status)`.

---

## A5 -- Stock Deduction Timing

**Gap:** When does stock decrement -- when an item is added to the cart, or when the order is placed?

**Decision:** Stock decrements **at order placement (checkout)**, not when added to the cart.

**Why:** Reserving stock at add-to-cart creates abandoned-cart stock locks that inflate "out of stock" signals. The assessment explicitly lists "stock hits zero during checkout" as an edge case to handle, which confirms the expected model is cart = intent, not reservation. The checkout runs inside a database transaction to prevent race conditions.

**What it affects:** `server/routes/cart.js` POST `/` — does not decrement stock, only checks that stock > 0. `server/routes/orders.js` POST `/` — decrements stock atomically inside the transaction using `WHERE stock >= qty`.

---

## A6 — Stock Per Size vs Per Product

**Gap:** "Available sizes" is listed as a product field but no rule defines whether stock is tracked per size or per product.

**Decision:** Stock is **per product**, not per size. Size is a selection attribute only.

**Why:** Per-size stock tracking requires a separate `product_variants` table and significantly increases complexity. For a boutique demo at this scope, product-level stock is the correct trade-off. The brief lists sizes as a product attribute, not a separate dimension.

**What it affects:** `server/database/db.js` — the `products` table has a single `stock` integer column. `sizes` is stored as a JSON string. All stock checks operate on this single field.

---

## A7 — Admin Account Creation

**Gap:** The brief lists admin-only features (add/edit products) but does not define how an admin account is created.

**Decision:** Admin accounts are **seeded in the database only**. No self-registration path exists for the admin role.

**Why:** Allowing self-registration for the admin role would be a critical security vulnerability. Seeding is the standard pattern for initial privileged accounts.

**What it affects:** `server/routes/auth.js` POST `/register` — hardcodes `role: 'customer'` for all registrations. `server/database/seed.js` — inserts the admin account directly. No API route can set `role = 'admin'`.

---

## A8 — Cart Persistence Across Sessions

**Gap:** The brief says "cart data should persist" on page refresh. It does not specify whether the cart persists after logout and re-login, or across different devices.

**Decision:** Cart is stored **server-side, linked to the user account**. It persists across all sessions until the user checks out or manually clears it.

**Why:** Server-side storage satisfies the page refresh requirement automatically — the frontend re-fetches from the server on mount. It also handles the multiple-tabs edge case because all tabs read from the same server state.

**What it affects:** `client/src/context/CartContext.jsx` — calls `fetchCart()` on user change and on window focus. The `cart` table in SQLite is linked to `user_id`. No localStorage is used for cart data.

---

## A9 — Low Stock Threshold

**Gap:** The admin dashboard shows "low-stock items" but no numerical threshold is defined.

**Decision:** Low stock is defined as **stock quantity ≤ 5**.

**Why:** A threshold of 5 gives the admin enough warning time to restock before items sell out. The value is intentionally configurable via environment variable so it can be tuned without a code change.

**What it affects:** `server/routes/dashboard.js` GET `/admin` — `WHERE stock <= LOW_STOCK_THRESHOLD`. The threshold is read from `process.env.LOW_STOCK_THRESHOLD` with a default of 5. Set `LOW_STOCK_THRESHOLD=10` in `server/.env` to change it.

---

## A10 — Multiple Browser Tabs Cart Consistency

**Gap:** "User opens multiple browser tabs — cart must remain consistent." No implementation approach is specified.

**Decision:** Consistency is achieved through the **server as the single source of truth**. No real-time WebSocket sync. Each cart action (add, update, remove) triggers a fresh fetch from the server. Tabs that do not perform an action may show stale data until the user interacts, at which point data re-syncs.

**Why:** WebSocket real-time sync is over-engineering for this scope. The server-authoritative model satisfies the stated requirement. The `window.focus` event listener in `CartContext` re-fetches the cart when a tab regains focus, so switching back to a stale tab updates it immediately.

**What it affects:** `client/src/context/CartContext.jsx` — a `useEffect` registers `window.addEventListener('focus', fetchCart)` so focus events trigger a re-sync.

---

## A11 — Wishlist Duplicate Add Behaviour

**Gap:** When a user clicks the wishlist heart twice quickly, or attempts to add the same product again, should the UI show an error?

**Decision:** A duplicate POST to the wishlist endpoint returns **409 Conflict**. The frontend context absorbs the 409 silently and refreshes state. No error toast is shown — the wishlist icon updates to filled, confirming the item is already wishlisted.

**Why:** A 409 is not a true error from the user's perspective — their intent (product is in the wishlist) is already satisfied. Showing "Product already in wishlist" as a red error toast after clicking the heart is confusing UX. Silently correcting the state matches how wishlist features work in mainstream e-commerce UIs.

**What it affects:** `client/src/context/WishlistContext.jsx` `toggleWishlist()` — catches the 409 and calls `fetchWishlist()` instead of re-throwing. `client/src/components/ProductCard.jsx` and `client/src/pages/shop/ProductDetail.jsx` — both rely on `toggleWishlist` and do not need special 409 handling.

---

## A12 — Wishlist Per User or Shareable?

**Gap:** The brief lists "wishlist" as an optional bonus feature but does not define whether it is personal or shareable.

**Decision:** Each user has **one private wishlist** visible only to them. No wishlist sharing, no public wishlists.

**Why:** A personal wishlist is the simplest implementation and matches customer expectations for a boutique store. Shareable wishlists would require additional tables (`wishlist_sharing`), access control logic, and a sharing UI — out of scope for a bonus feature.

**What it affects:** `server/routes/wishlist.js` GET `/` — always filters by `WHERE wishlist.user_id = req.user.id`. There is no public wishlist endpoint.

---

## A13 -- Case-Insensitive Email on Registration

**Gap:** The brief does not state whether `User@Email.COM` and `user@email.com` should be treated as the same email address on registration.

**Decision:** Email comparison is **case-insensitive**. All emails are normalised to lowercase before they are stored or looked up. Attempting to register with an email that differs only in capitalisation from an existing account returns 409 Conflict.

**Why:** Email addresses are case-insensitive by standard (RFC 5321). Treating `User@Email.COM` and `user@email.com` as separate accounts would allow duplicate registrations for the same real inbox, breaking password reset and login consistency.

**What it affects:** `server/routes/auth.js` POST `/register` -- `email.trim().toLowerCase()` is applied before the duplicate check and the INSERT. The same normalisation is applied in POST `/login` and POST `/forgot-password`. Test N21 verifies that registering with a capitalised variant of an already-registered email returns 409.
