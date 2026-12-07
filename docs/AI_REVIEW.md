# AI Output Review

For each major AI-generated output, this document explains what AI produced, what was correct, what was incorrect or missing, what was changed, and why.

---

## 1. Database Schema (db.js)

**What AI generated:**
A 5-table SQLite schema using knex: users, products, cart, orders, order_items. Included foreign key constraints with CASCADE deletes.

**What was correct:**
- Table structure matched all required fields from the brief
- Unique constraint on `(user_id, product_id, size)` in cart correctly enforces BR-03
- Price stored as `decimal(10,2)` — appropriate for currency
- `is_active` soft-delete flag on products — good practice

**What was incorrect / missing:**
- Initial AI suggestion used `better-sqlite3` which requires Visual Studio C++ build tools on Windows. This would fail on most assessment environments.

**What was changed:**
Switched to `knex` + `sqlite3` which uses pre-compiled binaries and works without a C++ compiler. Verified with a test query before proceeding.

**Why:**
Portability. The assessment evaluator needs to run this without installing Visual Studio.

---

## 2. Auth Routes (register, login)

**What AI generated:**
Full auth routes with bcrypt hashing, JWT signing, email validation, field-level error messages.

**What was correct:**
- Password hashing with bcrypt (10 salt rounds) is appropriate
- Email normalized to lowercase before storage — prevents "User@email.com" and "user@email.com" being treated as different users
- Generic "Invalid email or password" message on login (does not reveal which field failed) — security best practice

**What was incorrect / missing:**
- Original draft returned the user's hashed password in some responses — a critical security issue
- No validation that name is not just whitespace

**What was changed:**
- Removed `password` field from all API responses
- Added `.trim()` check on name before validation

**Why:**
Hashed passwords in API responses would expose them to theft via MITM or logging. Whitespace-only names would create confusing account display.

---

## 3. Cart Logic (duplicate prevention)

**What AI generated:**
Cart POST route that checks for existing `(user_id, product_id, size)` and merges quantity if found.

**What was correct:**
- Correctly identified that the unique constraint alone would throw a DB error without the merge logic
- Pre-merge quantity addition checked against stock (`existing.quantity + qty > product.stock`) — catches the edge case

**What was incorrect / missing:**
- Did not check `is_active` on the product when adding to cart (a deactivated product could be added)

**What was changed:**
Added `is_active: 1` to the product lookup query in cart POST.

**Why:**
If an admin deactivates a product while a customer is browsing, the customer should not be able to add it to their cart.

---

## 4. Order Checkout (transaction)

**What AI generated:**
Checkout route with `knex.transaction()`, stock validation for each cart item, stock decrement, cart clear, order and order_items creation.

**What was correct:**
- Using a transaction is exactly right for checkout — if stock decrement fails halfway through, the whole operation rolls back
- Collecting all stock errors before rejecting (not stopping at the first error) gives the user a complete list of problems
- Saving `product_name` and `price` as snapshots in `order_items` — correct, so order history is unaffected by future product edits

**What was incorrect / missing:**
- Did not restore stock when an order is cancelled in the initial draft

**What was changed:**
Added stock restoration loop in the cancel order route: for each `order_item`, increment `products.stock` by `item.quantity`.

**Why:**
Without this, cancelled orders would permanently remove stock from inventory — a major business logic error.

---

## 5. Frontend — Cart Context

**What AI generated:**
React context using `useCallback` to memoize `fetchCart`, re-fetching on user change. All cart mutations call `fetchCart` after the API call to stay in sync.

**What was correct:**
- Server-authoritative approach correctly satisfies the page refresh and multi-tab edge cases
- Using context (not localStorage) for cart state means all components see the same data

**What was incorrect / missing:**
- Cart context was initially inside `AuthProvider` but `CartProvider` was placed outside it in App.jsx — `useAuth()` inside CartContext would have returned null

**What was changed:**
Ensured `CartProvider` is nested inside `AuthProvider` in App.jsx, so `useAuth()` works correctly inside `CartContext`.

**Why:**
React context consumers must be children of their provider. Wrong nesting order causes the context to return its default (null) value.

---

## 6. Protected Routes

**What AI generated:**
Three route guard components: `ProtectedRoute` (requires login), `AdminRoute` (requires admin role), `GuestRoute` (redirects logged-in users away from auth pages).

**What was correct:**
- Redirect to `/login` with `replace` preserves browser history correctly
- Admin non-users redirected to `/` not `/login` — appropriate since they are logged in

**What was incorrect / missing:**
- GuestRoute was initially not wrapping the auth pages in App.jsx, so logged-in users could navigate to /login directly

**What was changed:**
Wrapped Login, Register, ForgotPassword, ResetPassword with `<GuestRoute>` in App.jsx.

**Why:**
A logged-in user seeing the login page is a poor UX and could create confusion around auth state.

---

## 7. UI Design System

**What AI generated:**
Tailwind CSS v4 with custom theme tokens (colors, fonts), premium boutique design with Playfair Display + Inter, warm palette.

**What was correct:**
- Font pairing (serif headlines + sans body) creates the editorial premium feel requested
- Warm neutral palette (#F5F0EB, #C9A96E) avoids the generic blue-heavy look of default Tailwind
- Product card hover effects (lift + image zoom) add interaction without being distracting

**What was incorrect / missing:**
- Tailwind v4 `@theme` syntax was used but `@tailwindcss/vite` plugin was needed instead of the old PostCSS setup

**What was changed:**
Used `@tailwindcss/vite` plugin in `vite.config.js` and `@import "tailwindcss"` in CSS — correct approach for Tailwind v4.

**Why:**
Tailwind v4 changed its integration method. The old PostCSS configuration does not work with v4.

---

## Summary Table

| Component | AI Accuracy | Key Fix Made |
|---|---|---|
| DB Schema | High | Switched SQLite library for Windows compatibility |
| Auth routes | High | Removed password from responses, added whitespace trim |
| Cart logic | High | Added `is_active` check on product lookup |
| Checkout | High | Added stock restoration on order cancellation |
| Cart context | High | Fixed provider nesting order in App.jsx |
| Protected routes | Medium | Wrapped auth pages in GuestRoute |
| UI Design | High | Corrected Tailwind v4 configuration |
