# Requirements

**Last updated: 8 December 2026**

**Purpose:** Describe every feature this application implements and what was left out of scope.

**In simple words:** NAVIA Boutique is a clothing shop where customers can browse, add items to a cart, and buy them. Admins manage the product catalogue and orders. This document lists every feature, what it does, and whether it was built. Features not built are listed at the end.

---


## Contents
1. [App summary](#app-summary)
2. [Stakeholders](#stakeholders)
3. [User management](#user-management)
4. [Product management](#product-management)
5. [Shopping cart](#shopping-cart)
6. [Order management](#order-management)
7. [Dashboards](#dashboards)
8. [Business rules](#business-rules)
9. [Edge cases handled](#edge-cases-handled)
10. [Bonus features implemented](#bonus-features-implemented)
11. [Out of scope](#out-of-scope)
12. [Technology decisions](#technology-decisions)
13. [Assumptions summary](#assumptions-summary)

---

## App summary {#app-summary}

NAVIA Boutique is a full-stack e-commerce web application for an online clothing store. Customers browse a catalogue of 24 products across three categories (Women, Men, Accessories). They register an account, add products to a server-side cart, and place orders with a shipping address. Each order moves through five statuses: Pending → Confirmed → Shipped → Delivered, or Cancelled. Admins manage the catalogue, monitor orders, and see business analytics. A wishlist bonus feature lets customers save products to view later.

---

## Stakeholders {#stakeholders}

| Role | Description |
|---|---|
| Customer | A registered user who browses, purchases, and tracks orders |
| Admin | A staff member who manages products, monitors orders, and views analytics |

---

## User management {#user-management}

| Feature | Description | Built |
|---|---|---|
| Registration | New users create an account with name, email, and password. Mobile number is optional. | ✅ |
| Login | Existing users authenticate and receive a JWT (signed login token). | ✅ |
| Profile | View and update personal details: name, mobile, address, city, pincode. | ✅ |
| Change password | Update password while logged in by supplying the current password. | ✅ |
| Password reset | Request a reset link by email. Enter a new password using the token from the link. Token expires in 1 hour and is single-use. Reset link is sent via Nodemailer (Gmail). | ✅ |

**Validations:**

| Rule | Enforcement |
|---|---|
| Email must be unique across all accounts | 409 returned if email already exists |
| Email must be a valid format (`x@x.x`) | Regex check on backend before insert |
| Password minimum 8 characters | Checked before hashing |
| Name, email, and password cannot be empty | 400 returned with field-level message |
| Passwords are never stored in plain text | bcrypt with 10 salt rounds |
| Login errors do not reveal which field failed | "Invalid email or password" for both cases |

---

## Product management {#product-management}

| Feature | Description | Built |
|---|---|---|
| Product catalogue | Paginated grid of all active products (12 per page) | ✅ |
| Search | Filter products by name, description, or category keyword | ✅ |
| Category filter | Filter by Women / Men / Accessories | ✅ |
| Product detail | Full product page with image, sizes, stock level, and description | ✅ |
| Admin: add product | Create a product with all fields plus an optional image upload | ✅ |
| Admin: edit product | Update any product field | ✅ |
| Admin: remove product | Soft-delete a product (hides from catalogue; preserves order history) | ✅ |

**Product data model:**

| Field | Type | Rules |
|---|---|---|
| Name | String | Required |
| Image | File/URL | Optional — frontend shows `placeholder.svg` if missing or broken |
| Price | Decimal | Required; cannot be negative |
| Category | Enum | Required (Women, Men, Accessories) |
| Sizes | Array | Required; at least one size |
| Stock | Integer | Required; cannot be negative |
| Description | Text | Optional |
| is_active | Boolean | Defaults to true; set to false on soft-delete |

---

## Shopping cart {#shopping-cart}

| Feature | Description | Built |
|---|---|---|
| Add to cart | Add a product with a selected size and quantity | ✅ |
| Remove from cart | Delete a specific cart item | ✅ |
| Update quantity | Increase or decrease the quantity of a cart item | ✅ |
| View cart | See all items, individual subtotals, and grand total | ✅ |
| Cart persistence | Cart is stored server-side, linked to the user account. It survives page refreshes, session changes, and multiple browser tabs. | ✅ |

**Validations:**

| Rule | Enforcement |
|---|---|
| Quantity must be ≥ 1 | 400 if qty < 1 |
| Quantity cannot exceed available stock | Checked on add and on update |
| Adding the same product + same size merges quantity | Unique constraint on `(user_id, product_id, size)` + merge logic in cart POST |

---

## Order management {#order-management}

| Feature | Description | Built |
|---|---|---|
| Checkout | Submit the cart with a shipping address to place an order | ✅ |
| Order confirmation | Success page with order ID, item summary, and shipping address | ✅ |
| Order history | Customer sees their own past orders, paginated, most recent first | ✅ |
| Order detail | Full order view: items, prices, shipping address, status progress bar | ✅ |
| Cancel order | Customer cancels Pending or Confirmed orders | ✅ |
| Admin: update status | Admin moves an order through Pending → Confirmed → Shipped → Delivered | ✅ |

**Order statuses:**

```
Pending → Confirmed → Shipped → Delivered
                    ↘ Cancelled  (Pending or Confirmed only)
```

**Validations:**

| Rule | Enforcement |
|---|---|
| Cannot checkout with an empty cart | 400 "Your cart is empty." |
| Cannot checkout if any item is out of stock | 400 naming the specific product |
| Delivered orders cannot be cancelled | 400 from both customer and admin cancel routes |
| Shipped orders cannot be cancelled by the customer | Only Pending/Confirmed allowed for customers |
| Stock decrements at order placement | Done inside a database transaction |
| Stock restores when any order is cancelled | Loop over `order_items`, increment `products.stock` per item |
| Checkout uses a database transaction | Prevents partial orders and race conditions |

---

## Dashboards {#dashboards}

**Customer dashboard (`/dashboard`):**

| Metric | Description |
|---|---|
| Total orders | Count of all orders placed by this customer |
| Total spent | Sum of non-cancelled order totals |
| Pending orders | Count of orders with status = Pending |
| Delivered orders | Count of orders with status = Delivered |
| Recent purchases | Last 5 orders with item thumbnails, date, total, and status |

**Admin dashboard (`/admin`):**

| Metric | Description |
|---|---|
| Total users | Count of all registered accounts |
| Total products | Count of active products in the catalogue |
| Total orders | Count of all orders across all customers |
| Revenue | Sum of non-cancelled order totals |
| Low stock products | All products with stock ≤ 5 (threshold set by `LOW_STOCK_THRESHOLD` env variable) |
| Recent orders | Last 10 orders with customer name, total, and status |

---

## Business rules {#business-rules}

| ID | Rule |
|---|---|
| BR-01 | Only available (in-stock, active) products can be purchased |
| BR-02 | A product becomes unavailable when stock reaches zero |
| BR-03 | A cart cannot contain duplicate product + size combinations |
| BR-04 | An order cannot be placed with an empty cart |
| BR-05 | Customers can only view their own orders |
| BR-06 | Only administrators can add or edit products |
| BR-07 | Admin accounts are seeded — no self-registration for the admin role |
| BR-08 | Customers can only cancel Pending or Confirmed orders |
| BR-09 | Admins can cancel any order except Delivered |
| BR-10 | Low stock threshold is 5 units (configurable via `LOW_STOCK_THRESHOLD`) |

Full enforcement details with file locations: `docs/BUSINESS_RULES.md`.

---

## Edge cases handled {#edge-cases-handled}

| Scenario | How it is handled |
|---|---|
| Stock hits zero during checkout | 400 error naming the specific product; cart is preserved |
| Two users buy the last unit simultaneously | Atomic guarded decrement (`WHERE stock >= qty` inside transaction) — one succeeds, one gets 400 |
| Page refresh during checkout | Cart re-fetched from server on mount; data intact |
| Same product added to cart twice (same size) | Quantity merged — no duplicate row |
| Same product added twice (different sizes) | Two separate cart rows created |
| Negative quantity entered | Rejected with 400 |
| Multiple browser tabs open | Server is source of truth — tabs re-sync on next user action |
| Product deactivated while in customer's cart | Checkout flags it as unavailable with the product name |
| Order cancelled — stock must restore | Each `order_item` quantity is incremented back to `products.stock` |
| Product image broken or missing | Frontend `onError` falls back to `/placeholder.svg` |
| `/reset-password` visited without a token | Shows "Invalid Link" screen with a link to request a new one |
| Admin tries to change a Delivered order | 400 — Delivered is a terminal state |

---

## Bonus features implemented {#bonus-features-implemented}

| Feature | Description |
|---|---|
| **Wishlist** | Customers save products to a personal wishlist. The heart icon on every product card and the product detail page toggles the item in and out of the wishlist. The navbar shows a count badge. The `/wishlist` page lists all saved items. Items that are inactive or out of stock remain visible but are greyed out with an "Unavailable" badge and cannot be added to the cart — the customer must go to the product page to select a size. |

**Wishlist rules:**
- BR-13: Each user has one private wishlist visible only to them
- BR-14: No duplicate entries — the database enforces `UNIQUE(user_id, product_id)`; a duplicate POST returns 409
- BR-15: Only active products can be added — inactive products return 404 on POST
- BR-16: Unavailable items (inactive or stock = 0) remain visible but cannot be added to the cart

---

## Out of scope {#out-of-scope}

| Feature | Reason |
|---|---|
| Guest checkout | Login is required for order history (see `ASSUMPTIONS.md` A1) |
| SMS/OTP verification | Out of scope for a demo; mobile is an optional profile field |
| Real payment gateway | Demo app — no Stripe or Razorpay integration |
| Real email sending | Reset token is returned in the API response for testability |
| Coupon / discount codes | Optional bonus — not attempted |
| Product reviews | Optional bonus — not attempted |
| Recently viewed products | Optional bonus — not attempted; no recently-viewed logic exists in the code |
| AI recommendations | Optional bonus — not attempted |

---

## Technology decisions {#technology-decisions}

| Decision | Choice | Rationale |
|---|---|---|
| Backend | Node.js + Express | Same JavaScript stack as the frontend; fast to build REST APIs |
| Database | SQLite via knex ORM | No server setup needed; single file; easy for evaluators to run |
| Auth | JWT + bcrypt | Industry standard; stateless; secure |
| Frontend | React + Vite | Fast HMR, component-based, wide ecosystem |
| Styling | Tailwind CSS v4 | Utility-first; custom design tokens; no stylesheet bloat |
| Image upload | Multer (server-side) | Simple local file handling for demo scope |

---

## Assumptions summary {#assumptions-summary}

Thirteen ambiguous requirements were identified and resolved. Full decisions and rationale: `docs/ASSUMPTIONS.md`.

| ID | Topic | Decision (5 words) |
|---|---|---|
| A1 | Guest checkout | Login required for all orders |
| A2 | Mobile verification | Optional field, no SMS |
| A3 | Password reset mechanism | Email token, 1-hour expiry |
| A4 | Order cancellation window | Pending/Confirmed only for customers |
| A5 | Stock deduction timing | At order placement only |
| A6 | Stock per size | Per product, not per size |
| A7 | Admin account creation | Seeded in database only |
| A8 | Cart persistence scope | Server-side, all sessions |
| A9 | Low stock threshold | 5 units, configurable |
| A10 | Multi-tab consistency | Server authoritative, resync on action |
| A11 | Wishlist duplicate add | 409 absorbed silently by UI |
| A12 | Wishlist sharing | Personal, not shareable |
| A13 | Email case on register | Case-insensitive, stored lowercase |
