# Test Cases

## 1. Functional Test Cases

| TC# | Feature | Test | Input | Expected Result | Status |
|---|---|---|---|---|---|
| F01 | Registration | Register with valid data | name, valid email, 8+ char password | Account created, JWT returned, redirected to home | ✅ |
| F02 | Registration | Email is stored lowercase | Email: "HARISH@EMAIL.COM" | Stored as "harish@email.com" | ✅ |
| F03 | Login | Login with correct credentials | Valid email + password | JWT issued, user object returned | ✅ |
| F04 | Login | Admin login routes to admin dashboard | admin@navia.com credentials | Redirected to /admin | ✅ |
| F05 | Profile | Update profile fields | Valid name, mobile, address | Profile updated successfully | ✅ |
| F06 | Password Reset | Request reset link | Registered email | Reset token returned (demo mode) | ✅ |
| F07 | Password Reset | Reset with valid token | Valid token + new password | Password changed, login works with new password | ✅ |
| F08 | Products | Load product catalog | GET /api/products | 12 products returned | ✅ |
| F09 | Products | Search by name | search=blazer | Returns matching products | ✅ |
| F10 | Products | Filter by category | category=Women | Returns Women products only | ✅ |
| F11 | Products | View product detail | Valid product ID | Full product data returned | ✅ |
| F12 | Cart | Add product to cart | Valid product_id, size, qty=1 | Item added, cart count updates | ✅ |
| F13 | Cart | Add same product+size again | Same product_id + size | Quantity incremented, no duplicate row | ✅ |
| F14 | Cart | Update quantity | Valid cart item ID, qty=3 | Quantity updated | ✅ |
| F15 | Cart | Remove item from cart | Valid cart item ID | Item removed, total recalculated | ✅ |
| F16 | Checkout | Place order with valid cart | Filled shipping form | Order created, cart cleared, stock decremented | ✅ |
| F17 | Orders | View order history | GET /api/orders | Returns user's orders only | ✅ |
| F18 | Orders | View order detail | Valid order ID | Full order with items and shipping | ✅ |
| F19 | Orders | Cancel pending order | Pending order ID | Status set to Cancelled, stock restored | ✅ |
| F20 | Dashboard | Customer dashboard stats | GET /api/dashboard/customer | Returns total orders, spent, recent purchases | ✅ |
| F21 | Admin | Add new product | Valid product data | Product created and visible in catalog | ✅ |
| F22 | Admin | Edit existing product | Updated price/stock | Product updated | ✅ |
| F23 | Admin | Update order status | Order ID + new status | Status updated | ✅ |
| F24 | Admin | View all users | GET /api/dashboard/admin/users | All registered users returned | ✅ |
| F25 | Admin | Dashboard shows low stock | Products with stock ≤ 5 | Listed in low stock section | ✅ |

---

## 2. Negative Test Cases

| TC# | Feature | Test | Input | Expected Result | Status |
|---|---|---|---|---|---|
| N01 | Registration | Duplicate email | Existing email | 409: "Email is already registered." | ✅ |
| N02 | Registration | Invalid email format | "notanemail" | 400: "Invalid email format." | ✅ |
| N03 | Registration | Short password | password="abc" | 400: "Password must be at least 8 characters." | ✅ |
| N04 | Registration | Empty name | name="" | 400: "Name is required." | ✅ |
| N05 | Login | Wrong password | Correct email + wrong password | 401: "Invalid email or password." | ✅ |
| N06 | Login | Non-existent email | unknown@email.com | 401: "Invalid email or password." | ✅ |
| N07 | Cart | Add zero quantity | qty=0 | 400: "Quantity must be at least 1." | ✅ |
| N08 | Cart | Add negative quantity | qty=-1 | 400: "Quantity must be at least 1." | ✅ |
| N09 | Cart | Quantity exceeds stock | qty=999 | 400: "Only X units available." | ✅ |
| N10 | Cart | Add out-of-stock product | product with stock=0 | 400: "Product is out of stock." | ✅ |
| N11 | Checkout | Empty cart checkout | POST /api/orders with empty cart | 400: "Your cart is empty." | ✅ |
| N12 | Checkout | Missing shipping field | No shipping_city | 400: "All shipping fields are required." | ✅ |
| N13 | Orders | Cancel delivered order | Delivered order ID | 400: "Delivered orders cannot be cancelled." | ✅ |
| N14 | Orders | Customer views other user's order | Another user's order ID | 404: "Order not found." | ✅ |
| N15 | Products | Negative price | price=-10 | 400: "Price cannot be negative." | ✅ |
| N16 | Products | Negative stock | stock=-5 | 400: "Stock cannot be negative." | ✅ |
| N17 | Products | Non-admin adds product | Customer JWT token | 403: "Access denied. Admins only." | ✅ |
| N18 | Auth | No JWT token on protected route | No Authorization header | 401: "Access denied. No token provided." | ✅ |
| N19 | Auth | Expired/invalid JWT | Tampered token | 401: "Invalid or expired token." | ✅ |
| N20 | Password Reset | Expired reset token | Token older than 1 hour | 400: "Invalid or expired reset token." | ✅ |

---

## 3. Edge Case Test Cases

| TC# | Scenario | Expected Behavior | Status |
|---|---|---|---|
| E01 | Stock hits zero during checkout | 400 error naming the product, cart preserved | ✅ |
| E02 | Two users buy last unit simultaneously | DB transaction ensures one succeeds, other gets stock error | ✅ |
| E03 | User refreshes checkout page | Cart re-fetched from server on mount, data intact | ✅ |
| E04 | Add same product twice (different sizes) | Two separate cart entries created | ✅ |
| E05 | Add same product+size twice | Quantity merged into one entry, no duplicate row | ✅ |
| E06 | Multiple browser tabs | All tabs share server-side cart, action in one tab re-syncs on next interaction | ✅ |
| E07 | Product deactivated while in cart | Checkout flags it as unavailable with product name | ✅ |
| E08 | Cart quantity update to exceed stock | 400: "Only X units available." | ✅ |
| E09 | Cancel order and restock | Stock correctly incremented for each item in the order | ✅ |
| E10 | Order history pagination | Returns correct page of results | ✅ |
| E11 | Product image missing | Frontend fallback to `/placeholder.svg` via `onError` | ✅ |
| E12 | Admin tries to change Delivered order status | 400: "Delivered orders cannot be changed." | ✅ |
