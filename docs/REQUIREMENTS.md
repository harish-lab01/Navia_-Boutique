# Requirement Analysis Document

## Project Overview

**Application:** NAVIA Boutique — Online Clothing Store  
**Purpose:** Allow customers to browse products, add to cart, and place orders. Provide admin tools to manage the catalog and orders.  
**Assessment:** Navia Markets Limited — Executive Project Coordinator Technical Task  
**Deadline:** 8 December 2026

---

## Stakeholders

| Role | Description |
|---|---|
| Customer | Registered user who browses, purchases, and tracks orders |
| Admin | Staff member who manages products, monitors orders, views analytics |

---

## In Scope

### 1. User Management

| Feature | Description | Priority |
|---|---|---|
| Registration | New users create an account with name, email, password | Must Have |
| Login | Existing users authenticate | Must Have |
| Profile | View and update personal details (name, mobile, address) | Must Have |
| Password Reset | Request reset link via email, set new password with token | Must Have |
| Change Password | Update password while logged in | Must Have |

**Validations:**
- Email must be unique across all accounts
- Email must match valid format (`x@x.x`)
- Password minimum 8 characters
- Name, email, password are mandatory fields — cannot be empty or whitespace

---

### 2. Product Management

| Feature | Description | Priority |
|---|---|---|
| Product Catalog | Paginated grid of all active products | Must Have |
| Search | Filter products by name, description, or category keyword | Must Have |
| Category Filter | Filter by Women / Men / Accessories | Must Have |
| Product Detail | Full product page with image, sizes, stock, description | Must Have |
| Admin: Add Product | Admin creates new product with all fields + image upload | Must Have |
| Admin: Edit Product | Admin updates any product field | Must Have |
| Admin: Remove Product | Admin soft-deletes a product (hides from catalog) | Must Have |

**Product Data Model:**

| Field | Type | Rules |
|---|---|---|
| Name | String | Required |
| Image | File/URL | Optional — defaults to placeholder if missing |
| Price | Decimal | Required, cannot be negative |
| Category | Enum | Required (Women, Men, Accessories) |
| Sizes | Array | Required, at least one size |
| Stock | Integer | Required, cannot be negative |
| Description | Text | Optional |

---

### 3. Shopping Cart

| Feature | Description | Priority |
|---|---|---|
| Add to Cart | Add a product with selected size and quantity | Must Have |
| Remove from Cart | Delete a specific item | Must Have |
| Update Quantity | Increase or decrease quantity of an item | Must Have |
| View Cart | See all items, individual subtotals, and grand total | Must Have |
| Cart Persistence | Cart survives page refresh and session changes | Must Have |

**Validations:**
- Quantity must be ≥ 1
- Quantity cannot exceed available stock
- Adding the same product + size again merges quantity, no duplicate row

---

### 4. Order Management

| Feature | Description | Priority |
|---|---|---|
| Checkout | Submit cart with shipping address to place order | Must Have |
| Order Confirmation | Success page with order ID and summary | Must Have |
| Order History | Customer sees their own past orders | Must Have |
| Order Detail | Full order view with items, shipping, status progress | Must Have |
| Cancel Order | Customer cancels Pending or Confirmed orders | Must Have |
| Admin: Update Status | Admin moves order through Pending → Confirmed → Shipped → Delivered | Must Have |

**Order Statuses:**

```
Pending → Confirmed → Shipped → Delivered
                              ↘ Cancelled (from Pending or Confirmed only)
```

**Validations:**
- Cannot checkout with an empty cart
- Cannot checkout if any item is out of stock
- Delivered orders cannot be cancelled
- Shipped orders cannot be cancelled by the customer
- Stock decrements at order placement (inside a DB transaction)
- Stock restores on cancellation

---

### 5. Dashboards

**Customer Dashboard:**
| Metric | Description |
|---|---|
| Total Orders | Count of all orders placed |
| Total Spent | Sum of non-cancelled order totals |
| Pending Orders | Count of Pending status orders |
| Delivered Orders | Count of Delivered status orders |
| Recent Purchases | Last 5 orders with item thumbnails |

**Admin Dashboard:**
| Metric | Description |
|---|---|
| Total Users | All registered accounts |
| Total Products | Active products in catalog |
| Total Orders | All orders placed |
| Revenue | Sum of non-cancelled order totals |
| Low Stock Products | Products with stock ≤ 5 |
| Recent Orders | Last 10 orders with customer name and status |

---

### 6. Business Rules

| ID | Rule |
|---|---|
| BR-01 | Only available (in-stock, active) products can be purchased |
| BR-02 | A product becomes unavailable when stock reaches zero |
| BR-03 | A cart cannot contain duplicate product+size combinations |
| BR-04 | An order cannot be placed with an empty cart |
| BR-05 | Customers can only view their own orders |
| BR-06 | Only administrators can add or edit products |
| BR-07 | Admin accounts are seeded — no self-registration for admin role |
| BR-08 | Customers can only cancel Pending or Confirmed orders |
| BR-09 | Admins can cancel any order except Delivered |
| BR-10 | Low stock threshold is 5 (configurable via environment variable) |

---

### 7. Edge Cases Handled

| Scenario | Handling |
|---|---|
| Stock hits zero during checkout | Error displayed naming the specific product |
| User refreshes checkout page | Cart re-fetched from server on mount |
| Same product added twice | Quantity merged, no duplicate row |
| Negative quantity entered | Rejected with 400 error |
| Multiple browser tabs open | Server is source of truth — tabs re-sync on action |
| Product deactivated while in cart | Flagged as unavailable during checkout |
| Order cancelled — stock restoration | Each item's quantity restored to product stock |

---

## Out of Scope (for this submission)

| Feature | Reason |
|---|---|
| Guest checkout | Requires user identity for order history (see ASSUMPTIONS.md A1) |
| SMS/OTP verification | Out of scope for demo, mobile is optional field |
| Real payment gateway | Demo app — no Stripe/Razorpay integration |
| Real email sending | Reset token returned in API response for testability |
| Wishlist | Optional bonus — not attempted due to time |
| Coupon codes | Optional bonus — not attempted |
| Product reviews | Optional bonus — not attempted |
| Recently viewed | Optional bonus — not attempted |
| AI recommendations | Optional bonus — not attempted |

---

## Technology Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Backend | Node.js + Express | Familiar JS stack, fast to scaffold |
| Database | SQLite via knex ORM | No setup overhead, file-based, easy for evaluators to run |
| Auth | JWT + bcrypt | Industry standard, stateless, secure |
| Frontend | React + Vite | Fast HMR, component-based, wide ecosystem |
| Styling | Tailwind CSS v4 | Utility-first, easy custom design tokens, no stylesheet bloat |
| Image upload | Multer (server-side) | Simple local file handling for demo scope |

---

## Assumptions Summary

Ten ambiguous requirements were identified and resolved. Full decisions with rationale are documented in `ASSUMPTIONS.md`.

| ID | Topic | Decision |
|---|---|---|
| A1 | Guest Checkout | Not allowed — login required |
| A2 | Mobile Verification | Optional field, no SMS verification |
| A3 | Password Reset Mechanism | Email token, 1-hour expiry |
| A4 | Order Cancellation Window | Pending/Confirmed only for customers |
| A5 | Stock Deduction Timing | At order placement, not add-to-cart |
| A6 | Stock Per Size | Per product, not per size |
| A7 | Admin Account Creation | Seeded in DB only |
| A8 | Cart Persistence Scope | Server-side, persists across sessions |
| A9 | Low Stock Threshold | ≤ 5 units, configurable |
| A10 | Multi-Tab Consistency | Server authoritative, re-sync on action |
