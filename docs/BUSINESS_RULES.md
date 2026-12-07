# Business Rules & Validations

## User Management Validations

| Rule | Implementation |
|---|---|
| Email must be unique | Unique constraint on `users.email` column + API check before insert |
| Email must be valid format | Regex validation `/^[^\s@]+@[^\s@]+\.[^\s@]+$/` on backend |
| Password minimum 8 characters | Validated before hashing |
| Required fields cannot be empty | Backend returns 400 with specific field message |
| Passwords are never stored in plain text | bcrypt with 10 salt rounds |
| Login errors do not reveal which field is wrong | Returns "Invalid email or password" for both |

---

## Product Management Validations

| Rule | Implementation |
|---|---|
| Price cannot be negative | `parseFloat(price) < 0` check → reject |
| Stock cannot be negative | `parseInt(stock) < 0` check → reject |
| Missing image shows default | Frontend `onError` fallback to `/placeholder.svg` |
| Out-of-stock products cannot be purchased | Stock === 0 blocks add-to-cart and checkout |
| Only admins can add or edit products (BR-06) | `requireAdmin` middleware on POST/PUT/DELETE product routes |

---

## Shopping Cart Validations

| Rule | Implementation |
|---|---|
| Quantity must be at least 1 | Rejected with 400 if qty < 1 |
| Quantity cannot exceed stock | Checked against live product stock on add and update |
| Duplicate product+size in cart → update qty | Unique constraint on `(user_id, product_id, size)` + merge logic |
| Cart persists across sessions | Stored server-side in `cart` table linked to `user_id` |

---

## Order Management Validations

| Rule | Implementation |
|---|---|
| Cannot order with empty cart | Cart length checked before creating order |
| Cannot order out-of-stock items | Each cart item's stock re-verified at checkout |
| Delivered orders cannot be cancelled | Status check before cancel |
| Customers can only cancel Pending/Confirmed | Role-based cancel permission check |
| Stock decrements on order placement | Done inside a database transaction |
| Stock restores on order cancellation | Incremented for each item when order is cancelled |
| Checkout uses a database transaction | Prevents partial orders if stock update fails |

---

## Business Rules (BR-01 to BR-06)

| ID | Rule | Where Enforced |
|---|---|---|
| BR-01 | A user can purchase only available products | Add-to-cart + checkout validates `is_active = 1` and `stock > 0` |
| BR-02 | A product becomes unavailable when stock reaches zero | Stock check on every cart add and checkout |
| BR-03 | A cart cannot contain duplicate products | Unique DB constraint + merge logic in cart POST route |
| BR-04 | An order cannot be placed with an empty cart | Cart length check at checkout |
| BR-05 | Users can only view their own orders | `WHERE user_id = req.user.id` applied to all customer order queries |
| BR-06 | Only administrators can add or edit products | `requireAdmin` middleware on all product mutation routes |

---

## Additional Rules (derived from ambiguous requirements)

| ID | Rule |
|---|---|
| BR-07 | Admin accounts are seeded only — no self-registration for admin role |
| BR-08 | Shipped and Delivered orders cannot be cancelled by customers |
| BR-09 | Admins can cancel any order except Delivered |
| BR-10 | Low stock threshold is 5 units (configurable via env) |
| BR-11 | Stock is tracked per product, not per size |
| BR-12 | Password reset tokens expire after 1 hour |

---

## HTTP Status Codes Used

| Status | Meaning |
|---|---|
| 200 | Success |
| 201 | Resource created |
| 400 | Validation error (bad request) |
| 401 | Not authenticated |
| 403 | Authenticated but not authorized (admin only) |
| 404 | Resource not found |
| 409 | Conflict (e.g. duplicate email) |
| 500 | Server error |
