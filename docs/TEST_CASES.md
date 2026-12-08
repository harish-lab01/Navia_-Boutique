# Test Cases

**Last updated: 8 December 2026**

**Purpose:** List every test case, how it is tested, and its current result.

**In simple words:** There are 79 test cases total. 67 run automatically via `test.ps1` against the live API. 12 require a human in a browser — these are marked Manual in the tables below. Every automated test passed on 8 December 2026.

---

## Summary

| Category | Total cases | Automated | Manual |
|---|---|---|---|
| Functional (F) | 25 | 23 | 2 |
| Negative (N) | 21 | 21 | 0 |
| Edge case (E) | 12 | 10 | 2 |
| Wishlist (W) | 21 | 13 | 8 |
| **Total** | **79** | **67** | **12** |

**Note on assertion count:** `test.ps1` contains 87 individual `TC()` assertions. The difference between 87 assertions and 67 automated test cases is because some cases produce multiple assertions (for example, E01 produces two: "buy last unit succeeds" and "re-add blocked"; E09 is a cleanup assertion for E01). The 87 assertion count is the authoritative pass/fail number. The 67 case count reflects distinct test scenarios.

**Last automated run:** 8 December 2026
**Result:** 87 PASSED | 0 FAILED (run twice consecutively on a fresh seed -- both identical)

Manual tests: see [MANUAL_TEST_CHECKLIST.md](./MANUAL_TEST_CHECKLIST.md) -- not yet run by developer.

---

## How to read this table

- **How tested:** `Automated` means the check runs in `test.ps1`. `Manual` means it requires a browser and human verification.
- **Result:** `Pass` = executed and passed. `Not yet run` = manual test, requires a browser session to execute.

---

## 1. Functional test cases

| ID | What is tested | Steps / input | Expected result | How tested | Result |
|---|---|---|---|---|---|
| F01 | Register with valid data | name, valid email, 8+ char password | Account created, JWT returned, role = customer | Automated | Pass |
| F02 | Email is stored lowercase | Email: "QA.F02.UPPER@Test.COM" | Stored as "qa.f02.upper@test.com" | Automated | Pass |
| F03 | Login with correct credentials | Valid email + password | JWT issued, user object returned | Automated | Pass |
| F04 | Admin login routes to admin dashboard | admin@navia.com credentials | role = "admin" in response | Automated | Pass |
| F05 | Update profile fields | Valid name, mobile, address | Profile updated successfully | Manual (MT14) | Not yet run |
| F06 | Request password reset | Registered email | Reset token returned (demo mode) | Automated | Pass |
| F07 | Reset with valid token | Valid token + new password | Password changed, login works | Automated | Pass |
| F08 | Load product catalogue | GET /api/products | Returns >= 24 products | Automated | Pass |
| F09 | Search by name | search=blazer | Returns matching products | Automated | Pass |
| F10 | Filter by category | category=Women | Returns Women products only | Automated | Pass |
| F11 | View product detail | Valid product ID | Full product data returned | Automated | Pass |
| F12 | Add product to cart | Valid product_id, size, qty=1 | Item added, cart count updates | Automated | Pass |
| F13 | Add same product + size again | Same product_id + size | Quantity incremented, no duplicate row | Automated | Pass |
| F14 | Update cart quantity | Valid cart item ID, qty=1 | Quantity updated | Automated | Pass |
| F15 | Remove item from cart | Valid cart item ID | Item removed | Manual (MT14) | Not yet run |
| F16 | Place order with valid cart | Filled shipping form | Order created, cart cleared, stock decremented | Automated | Pass |
| F17 | View order history | GET /api/orders | Returns user's own orders only | Automated | Pass |
| F18 | View order detail | Valid order ID | Full order with items and shipping | Automated | Pass |
| F19 | Cancel pending order | Pending order ID | Status = Cancelled, stock restored | Automated | Pass |
| F20 | Customer dashboard stats | GET /api/dashboard/customer | Returns total_orders, total_spent, recent_orders | Automated | Pass |
| F21 | Admin adds new product | Valid product data as JSON | Product created, appears in catalogue | Automated | Pass |
| F22 | Admin edits existing product | Updated stock and price values | Product updated, reflected in GET | Automated | Pass |
| F23 | Admin updates order status | Order ID + new status "Delivered" | Status change confirmed by subsequent GET | Automated | Pass |
| F24 | Admin views all users | GET /api/dashboard/admin/users | All registered users returned (>= 2) | Automated | Pass |
| F25 | Admin dashboard shows low stock | Products with stock <= 5 | Each such product appears in low_stock_products | Automated | Pass |

---

## 2. Negative test cases

| ID | What is tested | Steps / input | Expected result | How tested | Result |
|---|---|---|---|---|---|
| N01 | Duplicate email | Register with existing email | 409: "Email is already registered." | Automated | Pass |
| N02 | Invalid email format | Register with "notanemail" | 400: "Invalid email format." | Automated | Pass |
| N03 | Short password | Register with password="abc" | 400: "Password must be at least 8 characters." | Automated | Pass |
| N04 | Empty name | Register with name="" | 400: "Name is required." | Automated | Pass |
| N05 | Wrong password | Correct email + wrong password | 401: "Invalid email or password." | Automated | Pass |
| N06 | Non-existent email | unknown@email.com login | 401: "Invalid email or password." (does not reveal existence) | Automated | Pass |
| N07 | Add zero quantity | qty=0 to cart | 400: "Quantity must be at least 1." | Automated | Pass |
| N08 | Add negative quantity | qty=-1 to cart | 400: "Quantity must be at least 1." | Automated | Pass |
| N09 | Quantity exceeds stock | qty=99 on a stock=1 product | 400: "Only X units available." | Automated | Pass |
| N10 | Add out-of-stock product | Product with stock=0 | 400: "Product is out of stock." | Automated | Pass |
| N11 | Checkout with empty cart | POST /api/orders, no cart items | 400: "Your cart is empty." | Automated | Pass |
| N12 | Missing shipping field | No shipping_pincode | 400: "All shipping fields are required." | Automated | Pass |
| N13 | Cancel a Delivered order | Delivered order ID | 400: "Delivered orders cannot be cancelled." | Automated | Pass |
| N14 | Customer views another user's order | Second registered user tries first user's order ID | 404: "Order not found." (real ownership check with two live accounts) | Automated | Pass |
| N15 | Negative price | price=-10 on admin product create | 400: "Price cannot be negative." | Automated | Pass |
| N16 | Negative stock | stock=-5 on admin product create | 400: "Stock cannot be negative." | Automated | Pass |
| N17 | Non-admin adds product | Customer JWT token | 403: "Access denied. Admins only." | Automated | Pass |
| N18 | No JWT on protected route | No Authorization header | 401: "Access denied. No token provided." | Automated | Pass |
| N19 | Tampered JWT | Structurally invalid token | 401: "Invalid or expired token." | Automated | Pass |
| N20 | Expired reset token | Used or old reset token | 400: "Invalid or expired reset token." | Automated | Pass |
| N21 | Same email different capitalisation | Register "User@Email.COM" after "user@email.com" exists | 409: "Email is already registered." (see Assumption A13) | Automated | Pass |

---

## 3. Edge case test cases

| ID | Scenario | Expected behaviour | How tested | Result |
|---|---|---|---|---|
| E01 | Stock hits zero during checkout | 400 error naming the product; subsequent re-add also blocked | Automated (2 assertions) | Pass |
| E02 | Two users buy last unit simultaneously | Atomic `WHERE stock >= qty` decrement means one succeeds and one gets 400 and rolls back. Not tested simultaneously; E01 covers the sequential case and the guarded UPDATE closes the race window. | Manual note only | N/A |
| E03 | User refreshes page during checkout | Cart re-fetched from server on mount; data intact | Manual (MT14) | Not yet run |
| E04 | Add same product with different sizes | Two separate cart entries created | Automated | Pass |
| E05 | Add same product + size twice | Quantity merged into one entry; no duplicate row | Automated | Pass |
| E06 | Multiple browser tabs open | All tabs share server-side cart; re-sync on tab focus (window focus listener in CartContext) | Manual (MT02) | Not yet run |
| E07 | Product deactivated while in cart | Checkout flags it as unavailable with product name; 400 returned | Automated | Pass |
| E08 | Cart quantity update exceeds stock | 400: "Only X units available." | Automated | Pass |
| E09 | Cancel order and check stock restored | Stock incremented by item quantity for each order_item | Automated | Pass |
| E10 | Order history pagination | Returns correct page of results with correct total | Automated | Pass |
| E11 | Product image missing | Frontend fallback to /placeholder.svg via onError handler | Manual (MT03) | Not yet run |
| E12 | Admin tries to change Delivered order status | 400: "Delivered orders cannot be changed." | Automated | Pass |

---

## 4. Wishlist test cases (bonus feature)

### Functional

| ID | What is tested | Steps / input | Expected result | How tested | Result |
|---|---|---|---|---|---|
| W01 | Wishlist empty on fresh account | GET /api/wishlist | count = 0, items = [] | Automated | Pass |
| W02 | Add product to wishlist | POST /api/wishlist { product_id } | 201, success = true | Automated | Pass |
| W03 | List wishlist with full product data | GET /api/wishlist after add | Item has name, price, sizes array, product_id | Automated | Pass |
| W04 | Most recently added item appears first | Add two items | items[0].product_id = last added | Automated | Pass |
| W05 | Remove product from wishlist | DELETE /api/wishlist/:productId | success = true, count decrements | Automated | Pass |
| W06 | Heart icon on ProductCard toggles | Click heart on Shop page | Toast feedback, heart fills/unfills | Manual (MT06) | Not yet run |
| W07 | Wishlist button on ProductDetail | Click on product detail page | Toggles with "Wishlisted" / "Wishlist" label | Manual (MT06) | Not yet run |
| W08 | "Select Size" navigates to product page | Click "Select Size" on wishlist item | Browser navigates to /product/:id | Manual (MT14) | Not yet run |
| W09 | Wishlist count badge in Navbar | Add items to wishlist | Gold badge with count appears on Heart icon | Manual (MT14) | Not yet run |
| W10 | Wishlist link in user dropdown | Open user menu | "Wishlist" link with item count shown | Manual (MT14) | Not yet run |

### Negative

| ID | What is tested | Steps / input | Expected result | How tested | Result |
|---|---|---|---|---|---|
| W11 | Duplicate add rejected | POST same product_id twice | 409 Conflict | Automated | Pass |
| W12 | Remove non-existent item | DELETE product not in wishlist | 404 Not Found | Automated | Pass |
| W13 | Unauthenticated GET rejected | No Authorization header | 401 Unauthorized | Automated | Pass |
| W14 | Unauthenticated POST rejected | No Authorization header | 401 Unauthorized | Automated | Pass |
| W15 | Invalid product_id | POST with nonexistent product_id | 404 Not Found | Automated | Pass |
| W16 | Missing product_id | POST with empty body | 400 Bad Request | Automated | Pass |
| W17 | Out-of-stock item -- button blocked | Wishlist item with stock = 0 | Button disabled, "Unavailable" badge shown | Manual (MT10) | Not yet run |
| W18 | Guest sees no heart on ProductCard; Wishlist button on ProductDetail redirects | Unauthenticated user on product card (no heart shown) and product detail page (button visible, click redirects) | No heart on card; redirected to /login from detail page | Manual (MT07) | Not yet run |
| W19 | Inactive product rejected on POST | POST with inactive product_id | 404 Not Found | Automated | Pass |

### Edge cases

| ID | Scenario | Expected behaviour | How tested | Result |
|---|---|---|---|---|
| W20-API | Product deactivated while already in wishlist -- API layer | GET /api/wishlist returns the item with is_active=false | Automated | Pass |
| W20-UI | Product deactivated while already in wishlist -- UI layer | Item renders greyed out with "Unavailable" badge; button disabled | Manual (MT10) | Not yet run |
