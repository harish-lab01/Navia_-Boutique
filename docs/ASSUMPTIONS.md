# Assumptions & Ambiguous Requirements

## How This Document Works

The assessment brief deliberately left certain requirements open-ended. Each item below names the gap, documents the decision made, and states the rationale. These decisions shaped both the backend logic and the frontend UX.

---

## A1 — Guest Checkout

**Gap:** The brief lists "user registration" and "order history" as features but does not explicitly say checkout requires a login.

**Decision:** Guest checkout is **not allowed**. Login is required to place an order.

**Rationale:** The brief requires order history, a customer dashboard tied to spending, and BR-05 (users see only their own orders). All of these depend on a persistent user identity. Allowing guest checkout would make order history and dashboards meaningless. The simplest and most consistent approach is to require registration.

---

## A2 — Mobile Number Verification

**Gap:** The brief asks "Should mobile number verification be mandatory?" Mobile is not mentioned anywhere in the product data model.

**Decision:** Mobile number is an **optional profile field**. No SMS verification is implemented.

**Rationale:** Mandatory SMS verification adds third-party service complexity (Twilio etc.) and is out of scope for a boutique demo app. Email-based password reset covers the account security requirement. Mobile is captured as optional data for future shipping/contact use.

---

## A3 — Password Reset Flow

**Gap:** "Password reset" is listed as a feature but the mechanism (email link, security questions, OTP) is not defined.

**Decision:** Email-based reset link with a **1-hour expiry token**.

**Rationale:** Industry standard for web applications. Token is stored in the users table, hashed and time-limited. In production this would send an actual email; in this demo the token is returned in the API response for testability.

---

## A4 — Order Cancellation Rules

**Gap:** The brief says "Delivered orders cannot be cancelled" but does not specify the rule for Shipped or Confirmed orders.

**Decision:**
- Customers can cancel **Pending** and **Confirmed** orders only.
- Customers cannot cancel **Shipped** or **Delivered** orders.
- Admins can cancel any order except **Delivered**.
- When an order is cancelled, stock is restored.

**Rationale:** Once an order is Shipped it is physically in transit — cancellation is impractical. Confirmed orders have not yet been dispatched so cancellation is still feasible.

---

## A5 — Stock Deduction Timing

**Gap:** When does stock decrement — when an item is added to cart, or when the order is placed?

**Decision:** Stock decrements **at order placement (checkout)**, not when added to cart.

**Rationale:** Reserving stock at add-to-cart creates abandoned cart stock locks. The assessment explicitly lists "stock hits zero during checkout" as an edge case to handle, which confirms the expected model is cart = intent, not reservation. The checkout runs inside a database transaction to prevent race conditions.

---

## A6 — Stock Per Size vs Per Product

**Gap:** "Available sizes" is listed as a product field but no rule defines whether stock is tracked per size or per product.

**Decision:** Stock is **per product**, not per size. Size is a selection attribute only.

**Rationale:** Per-size stock tracking requires a separate `product_variants` table and significantly increases complexity. For a boutique demo at this scope, product-level stock is the correct trade-off. This is consistent with how single-SKU boutiques typically operate.

---

## A7 — Admin Account Creation

**Gap:** The brief lists admin-only features (add/edit products) but does not define how an admin account is created.

**Decision:** Admin accounts are **seeded in the database**. No self-registration for the admin role. The `role` field on the users table defaults to `'customer'`. Admin role must be set directly in the database.

**Rationale:** Allowing self-registration for admin would be a critical security vulnerability. Seeding is the standard pattern for initial privileged accounts.

---

## A8 — Cart Persistence Across Sessions

**Gap:** The brief says "cart data should persist" on page refresh. It does not specify whether the cart persists after logout and re-login.

**Decision:** Cart is stored **server-side, linked to the user account**. It persists across all sessions until the user checks out or manually clears it.

**Rationale:** Server-side storage satisfies the page refresh requirement automatically (the front end re-fetches from the server on mount). It also handles the multiple-tabs edge case — all tabs read from the same server state.

---

## A9 — Low Stock Threshold

**Gap:** The admin dashboard shows "low-stock items" but no numerical threshold is defined.

**Decision:** Low stock is defined as **stock quantity ≤ 5**.

**Rationale:** A threshold of 5 gives admin enough warning time to restock before items sell out. This is configurable via the `LOW_STOCK_THRESHOLD` environment variable.

---

## A10 — Multiple Browser Tabs Cart Consistency

**Gap:** "User opens multiple browser tabs — cart must remain consistent." No implementation approach is specified.

**Decision:** Consistency is achieved through **server as the single source of truth**. No real-time WebSocket sync. Each cart action (add, update, remove) triggers a fresh fetch from the server. Tabs that do not perform an action may show stale data until the user interacts, at which point data re-syncs.

**Rationale:** WebSocket real-time sync is over-engineering for this scope. The server-authoritative model satisfies the stated requirement. If a user has two tabs open and adds an item in one, the other tab will reflect the change on next interaction.
