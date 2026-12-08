# AI Prompts Used

**Last updated: 8 December 2026**

**Purpose:** Record every prompt given to the AI assistant during development, in order.

**In simple words:** This document shows how I directed the AI throughout the build — what I asked, why I asked it, and what decisions I made before each prompt. The AI generated code and documentation; I reviewed, corrected, and approved every output. The review of what was correct and what I had to fix is in `AI_REVIEW.md`.

---

## How to read this document

Each entry has:
- **Prompt** — exactly or close to what I sent to the AI
- **Purpose** — the decision I had made before sending it, and what I expected from the output

---

## Contents
1. [Prompt 1 — Requirements analysis](#p1)
2. [Prompt 2 — Stack decision](#p2)
3. [Prompt 3 — Project roadmap](#p3)
4. [Prompt 4 — Begin development](#p4)
5. [Prompt 5 — Database schema and seed data](#p5)
6. [Prompt 5b — Schema review follow-up](#p5b)
7. [Prompt 6 — Authentication backend](#p6)
8. [Prompt 7 — Product management backend](#p7)
9. [Prompt 8 — Shopping cart backend](#p8)
10. [Prompt 9 — Order management backend](#p9)
11. [Prompt 10 — Dashboard endpoints](#p10)
12. [Prompt 11 — Auth middleware](#p11)
13. [Prompt 12 — Frontend project setup](#p12)
14. [Prompt 13 — UI design direction](#p13)
15. [Prompt 14 — Auth pages](#p14)
16. [Prompt 15 — Shop and product detail pages](#p15)
17. [Prompt 16 — Cart page](#p16)
18. [Prompt 17 — Checkout and order pages](#p17)
19. [Prompt 18 — Customer dashboard and profile](#p18)
20. [Prompt 19 — Admin dashboard and product management](#p19)
21. [Prompt 20 — Admin orders and users pages](#p20)
22. [Prompt 21 — Navbar, footer, and product card](#p21)
23. [Prompt 22 — Wishlist feature](#p22)
24. [Prompt 23 — Wishlist review and gap fix](#p23)
25. [Prompt 23b — Wishlist state on logout](#p23b)
26. [Prompt 24 — Automated test suite](#p24)
27. [Prompt 25 — Final audit and document consistency](#p25)
28. [Summary](#summary)

---

## Prompt 1 — Requirements analysis {#p1}

> "I've just received a technical assessment for a boutique e-commerce web application. Before I write a single line of code I want to make sure I actually understand what's being asked. I'm going to paste in the full brief — read it carefully and then give me three things: a complete list of every feature I need to build, every place where the brief is ambiguous or leaves something open for me to decide, and any edge cases that could cause real problems if I don't think about them now. Don't write any code yet — I just want the analysis."

**Purpose:** I read the brief myself first and already had a few questions forming — the cart persistence requirement was vague, the cancellation rules weren't fully specified, and I wasn't sure whether stock should decrement at add-to-cart or at checkout. I used this prompt to get a structured breakdown so I could cross-check my own reading against the AI's interpretation. The output formed the starting point for `ASSUMPTIONS.md` and `REQUIREMENTS.md`. I didn't just accept what it listed — I added several gaps it missed, particularly around order cancellation rules and wishlist edge cases.

---

## Prompt 2 — Stack decision {#p2}

> "Right, I've made the technology decisions already. Backend will be Node.js and Express, database will be SQLite — I specifically want SQLite because whoever evaluates this should be able to run it without installing anything extra. Frontend is React with Vite. I don't need convincing on this, but I do want you to confirm that stack handles everything the brief requires and give me a complete list of all the packages we'll need — auth, file upload, query building, the works. I want to make sure I haven't missed something before we start."

**Purpose:** The stack choice was mine, made before this prompt. SQLite was a deliberate call — the evaluator needs to clone and run this in minutes, not spend time setting up PostgreSQL. I used the AI here purely to pressure-test the dependency list so I didn't discover a missing package halfway through a route. I reviewed what it returned and cross-checked it against the brief's features before moving forward.

---

## Prompt 3 — Project roadmap {#p3}

> "Before any code gets written, I want a complete picture of what we're building. Give me every page in the application — who can access it, what it does, and what data it needs. Then walk me through the full user journeys: a customer going from the home page all the way through to placing an order, and an admin logging in and managing products and orders. I need to review and agree on this structure before a single component gets created."

**Purpose:** I'd seen too many projects where the page structure changes halfway through because nobody mapped it out first. I reviewed the AI's proposed roadmap carefully, made adjustments to the admin navigation (I decided admins should not see a Shop link since they can't place orders), and confirmed the full route list. This became the blueprint I referenced throughout the build whenever a new page was started.

---

## Prompt 4 — Begin development {#p4}

> "Okay, let's start building. As we go, I want you to tell me what you're about to do before you do it — not in exhaustive detail, but enough that I can follow along and push back if something doesn't match what I agreed to. Don't make assumptions about what I want; if you're about to make a significant decision, ask me first."

**Purpose:** I wanted to stay in control of the build rather than let the AI run ahead and produce a pile of code I'd have to untangle. By asking it to narrate before writing, I could catch deviations early. This turned out to matter — several times it was about to take a shortcut I would have had to undo later.

---

## Prompt 5 — Database schema and seed data {#p5}

> "Let's start with the database — I want the schema locked down before we touch any routes. I've been thinking about the cart table specifically. The brief mentions cart persistence and duplicate-item handling, and I think the safest approach is a unique constraint at the database level on user + product + size, so even if the application logic has a bug, the DB will catch it. Can you create the full SQLite schema using knex — users, products, cart, orders, order_items, and wishlist — with that constraint in the cart table, cascade deletes on the foreign keys so a deleted user cleans up their cart rows automatically, UUID primary keys throughout, and a seed script with one admin account, one demo customer, and 24 products spread across Women, Men, and Accessories?"

**Purpose:** The schema is load-bearing — every route is built on top of it. I specified the unique cart constraint myself because I had already identified duplicate cart entries as a key edge case from the brief. I also made the call to put the wishlist table in from the beginning rather than bolt it on later, since retroactively adding a table with foreign key constraints in SQLite is awkward. The cascade deletes were my own requirement — I didn't want orphaned cart rows if a user account was ever removed.

---

## Prompt 5b — Schema review follow-up {#p5b}

> "One thing I want to check — in the order_items table, are you snapshotting the product name, price, and image at the time of insert, or just storing a foreign key reference back to the products table? I need them snapshotted. If an admin changes the price of a product after an order is placed, the customer's order history needs to show what they actually paid, not the new price."

**Purpose:** I spotted this gap myself while reviewing the generated schema. The AI had used a plain foreign key on `product_id` without any snapshot columns, which would have broken order history the moment any product was edited. I caught this before any route code was written — fixing it at the schema stage was trivial; fixing it after the order routes were built would have been a bigger job.

---

## Prompt 6 — Authentication backend {#p6}

> "Now auth. I need seven routes: register, login, get profile, update profile, forgot password, reset password, and change password. A few things I'm firm on before you start. Passwords get hashed with bcrypt, 10 salt rounds — I don't want to see plain text stored anywhere or returned in any response. JWT for sessions. On register, the email must be unique and valid format, name can't be empty, password needs to be at least 8 characters. On login, I want a single generic error message regardless of whether the email doesn't exist or the password is wrong — 'Invalid email or password' for both cases. That's a security requirement, not a UX choice. For the password reset flow: generate a random token, store only its SHA-256 hash in the database, give it a one-hour expiry. We don't have a mail server for the demo so return the raw token in the response so it can be tested — but I want that clearly marked as demo-only behaviour, not something that would go to production."

**Purpose:** Auth is where security mistakes are most costly. Every requirement in this prompt was something I decided before writing it. The generic login error is a real security pattern — telling a user whether their email or password was wrong leaks information about which accounts exist. The SHA-256 hashed token storage means even if someone read the database, they couldn't use the stored value directly. I also called out the demo behaviour explicitly so the AI would add a comment in the code — I wanted it documented at the source, not just in this document.

---

## Prompt 7 — Product management backend {#p7}

> "Product routes next. Public endpoints: list products with search across name, description, and category, filter by category, paginate at 12 per page. Single product detail. Admin-only endpoints: add, edit, and soft-delete. I want to be specific about soft-delete — set is_active to false, never hard-delete the row. The reason is that order_items references products by ID; if I hard-delete a product, old orders lose their item data. The row has to stay. Add image upload with multer, 5MB limit, JPG/PNG/WebP only. Validate that price and stock can't go negative. Lock the add, edit, and delete endpoints behind the admin middleware we'll build separately."

**Purpose:** The soft-delete decision was something I worked out before this prompt by thinking through the foreign key problem. If a product is hard-deleted and order_items has a reference to it, the order history is broken. I specified this explicitly rather than leaving it to the AI to decide, because it's a data integrity decision with long-term consequences.

---

## Prompt 8 — Shopping cart backend {#p8}

> "Cart routes. The merge-on-duplicate logic is the most important thing here, so let me be precise: when a customer adds a product to their cart, check the product is active and in stock first. Then check if that exact product + size combination already exists in their cart. If it does, add the new quantity to the existing quantity — don't create a second row. Also check that the merged quantity doesn't exceed available stock before saving. The unique constraint on the cart table is a safety net, not the primary mechanism — the application code should handle this cleanly before the DB ever needs to enforce it. Beyond that: reject quantity below 1, reject quantity above stock, standard get/update/remove/clear endpoints."

**Purpose:** The merge behaviour was the design decision I'd already made when I specified the unique constraint in the schema. I was explicit about the two-layer approach — application logic first, DB constraint as a fallback — because I didn't want the AI to rely on the constraint throw as the user-facing error, which would produce a generic 500 instead of a meaningful message.

---

## Prompt 9 — Order management backend {#p9}

> "This is the most critical route in the application so I want to be very precise. The checkout endpoint must run inside a database transaction — if anything fails partway through, everything rolls back. Inside that transaction: check the cart isn't empty, check every item is still active and in stock at the moment of checkout (not when it was added to cart), create the order, create order_items with snapshots of the name, price, and image, then decrement stock. For the stock decrement I want an atomic guarded update: UPDATE products SET stock = stock - qty WHERE id = ? AND stock >= qty. If that returns zero rows affected, it means another user took the last unit between our validation check and the write — roll back and return a named error. Then clear the cart. Order history: customers see only their own orders — enforce this in the SQL query, not in application logic. Cancel order: customers can cancel Pending or Confirmed only, Shipped and Delivered cannot be cancelled by customers. When any order is cancelled — by anyone — stock must be restored for every item. Admin status update: Delivered is a terminal state, nothing can change it."

**Purpose:** Checkout is where money changes hands and inventory is updated. I specified the guarded atomic decrement myself after thinking through the race condition — two users buying the last item at exactly the same moment is a real scenario, and the only way to handle it correctly is at the database level. The stock restoration on cancel was something I added explicitly because it's easy to forget — without it, every cancelled order permanently removes stock from inventory. I also specified the SQL-level ownership filter for order history rather than trusting application-level filtering, because a bug in application logic could leak one customer's orders to another.

---

## Prompt 10 — Dashboard endpoints {#p10}

> "Dashboard API. Customer dashboard: total orders, total spent calculated only on non-cancelled orders, count of pending orders, count of delivered orders, and the last 5 orders with item previews. Admin dashboard: total registered users, total active products, total orders, revenue as the sum of non-cancelled order totals, all products with stock at or below a threshold — but I don't want that threshold hardcoded. Put it in an environment variable called LOW_STOCK_THRESHOLD with a default of 5, so it can be changed without touching code. Last 10 orders with customer names and emails. Order count breakdown by status. And a separate paginated endpoint for the full user list."

**Purpose:** The configurable threshold was a small decision I made deliberately. Hardcoding 5 works for a demo but signals that the developer didn't think about maintenance. Using an environment variable costs nothing and shows the evaluator the code was written to be operated, not just demonstrated.

---

## Prompt 11 — Auth middleware {#p11}

> "Before we do the frontend, I want the auth middleware written as a standalone reusable module. Two functions: authenticate() extracts the Bearer token, calls jwt.verify(), attaches the decoded payload to req.user, and returns 401 for anything invalid. requireAdmin() checks that req.user.role is 'admin' and returns 403 if not. These get imported into multiple route files, so they need to be clean and importable — no inline copies."

**Purpose:** Putting this in its own module rather than repeating the logic inside each route file was an architecture decision I made for maintainability. One place to change auth logic means one place to test it. The separation of `authenticate` and `requireAdmin` as two distinct functions also gives flexibility — some routes need authentication without requiring admin, like the customer order routes.

---

## Prompt 12 — Frontend project setup {#p12}

> "Frontend setup. React with Vite, Tailwind CSS v4. Configure the Vite dev proxy so /api, /uploads, and /images all forward to localhost:5000 — I don't want CORS to be an issue during development. Three context providers: AuthContext manages the logged-in user and the JWT token in localStorage. CartContext holds the server-side cart — I want it to re-fetch on window focus so if the user has two tabs open and adds something in one, switching back to the other tab updates the count. WishlistContext holds wishlist state, and I want the 'is this product wishlisted' check to be O(1) — use a JavaScript Set keyed on product_id, because that check runs on every product card in a 24-item grid and an array find for each one is wasteful. Three route guards: ProtectedRoute redirects to /login if not logged in, AdminRoute redirects non-admins to /, GuestRoute redirects logged-in users away from auth pages. Axios instance with an interceptor to attach the token on every request and redirect to /login on any 401 that isn't from an auth endpoint."

**Purpose:** Several decisions here were mine before this prompt was written. Server-side cart — not localStorage — was deliberate because localStorage is per-browser and wouldn't survive the multi-tab scenario the brief specifically asks about. The O(1) Set for wishlist lookups was my own optimisation call — I'd already thought through what 24 product cards each doing an array search on every render would look like. The 401 interceptor carve-out for auth endpoints was something I added specifically because a failed login also returns 401, and redirecting to /login from the login page itself would be absurd.

---

## Prompt 13 — UI design direction {#p13}

> "Before we build any pages, I want the design language locked down so it's consistent from the start. Premium boutique aesthetic — think editorial fashion magazine, not generic SaaS template. Serif typeface for headings and product names, clean sans-serif for body and UI elements. Warm neutral colour palette — creams, off-whites, a single gold accent. No default Tailwind blue anywhere in the app. Generous whitespace, everything feeling considered rather than dense. The goal is for this to look like a real clothing store product, not a student project. Define the tokens now — colours, fonts, spacing — so every page that gets built after this uses the same system."

**Purpose:** I gave this prompt deliberately after the backend was complete and before any page was started. Design direction needs to come first otherwise each page ends up with its own interpretation. By establishing the design tokens upfront, the AI had a system to work within rather than making fresh styling decisions on every component.

---

## Prompt 14 — Auth pages {#p14}

> "Auth pages — Login, Register, Forgot Password, Reset Password. Register form needs a password strength bar that updates as the user types. Forgot Password: since we have no email server in the demo, show the reset token directly on screen after the API responds — make it obvious this is for testing purposes, not what would happen in production. Reset Password reads the token from the URL query string. Important: if someone navigates to /reset-password with no token in the URL, don't show them a half-broken form — show an 'Invalid Link' screen with a button to request a new one. Wrap all four pages in GuestRoute so a logged-in user hitting /login gets redirected home."

**Purpose:** The Invalid Link screen was my own addition — I thought through what happens when someone shares the URL without the token, or types it in manually, and decided a broken form is worse UX than a helpful error screen. The GuestRoute wrapper was something I had to actively specify — the AI's initial roadmap had the auth pages as fully public, which would let a logged-in user see the login page, which is confusing.

---

## Prompt 15 — Shop and product detail pages {#p15}

> "Shop page: search and category filter must drive the URL query parameters — not component state. The reason is the browser back button: if a user searches for 'blazer', clicks a product, then hits back, they should land back on the blazer search results, not a blank shop. That only works if the filter state lives in the URL. Paginate at 12 per page. Product Detail: size selector must be required before add-to-cart — no default size, the customer has to actively choose. Quantity stepper capped at available stock. Add to Cart and wishlist buttons should be hidden for admin users since admins can't shop. Out of stock overlay on the image when stock is zero. onError on every product image falling back to placeholder.svg."

**Purpose:** URL-driven filters were a deliberate choice driven by the browser-back edge case. I'd seen the brief mention multi-tab consistency and thought through the navigation flow — using component state for filters would have broken the back button behaviour, which is a real usability issue. The mandatory size selection was a purchasing safety decision: auto-selecting the first size risks a customer ordering the wrong size without realising it.

---

## Prompt 16 — Cart page {#p16}

> "Cart page. Each item shows the image, name, selected size, plus/minus quantity controls, the item subtotal, and a remove button. The minus button floors at 1 — if the customer wants to remove the item they use the remove button, not by decrementing to zero. Every quantity change must call the update API immediately and re-fetch the full cart — I don't want to calculate totals in the browser because the server is the source of truth for stock and pricing. Grand total at the bottom. If the cart is empty, friendly empty state with a link to the shop."

**Purpose:** The re-fetch-on-every-change approach was a consistency decision. If I calculated the total client-side, it could drift from what the server would actually charge at checkout if something changed between add-to-cart and viewing the cart. Keeping the server as the total source of truth costs one extra API call per quantity change, which is acceptable.

---

## Prompt 17 — Checkout and order pages {#p17}

> "Checkout page: shipping form with name, phone, address, city, pincode — all required. Order summary on the side. On success, navigate to an Order Confirmation page showing the order number, item list, total, and shipping details. Orders list: paginated, most recent first, colour-coded status badges. Order Detail: visual progress bar across Pending → Confirmed → Shipped → Delivered. Cancel Order button on the detail page — but only show it when the status is Pending or Confirmed. Don't show it for Shipped or Delivered."

**Purpose:** The conditional Cancel button was a direct translation of BR-08. I specified the exact conditions rather than leaving it to the AI because getting this wrong would let customers cancel orders that are already physically in transit — a real operational problem. The progress bar was also a UX decision I made to make the status flow visible and intuitive rather than just a text label.

---

## Prompt 18 — Customer dashboard and profile {#p18}

> "Customer Dashboard: four stat cards — Total Orders, Total Spent, Pending Orders, Delivered Orders. Recent Purchases section below showing the last 5 orders with item image thumbnails, date, total, and status badge. Profile page: I want two separate tabs. First tab is editing name, mobile, address, city, pincode. Second tab is changing password — and to change the password, the customer must supply their current password first. Don't put these on the same form; they're different operations and mixing them invites accidental overwrites."

**Purpose:** The two-tab separation was a UX decision I made to prevent accidental form submission. If profile details and password change are on the same page with one save button, a user updating their address could accidentally submit a blank new password field. Separating them removes that risk. The current-password requirement on the password change tab is standard security practice.

---

## Prompt 19 — Admin dashboard and product management {#p19}

> "Admin Dashboard: stat cards for total users, active products, total orders, revenue excluding cancelled orders. Low Stock Alert panel below — list every product at or below the threshold, ordered by stock ascending so the most critical ones are at the top. Recent Orders table with customer names. Admin Products: table with search and category filter. Stock column colour-coded — red for zero, gold for low stock, green for healthy. Edit and soft-delete buttons per row. Admin Product Form needs to serve both add and edit — when editing, pre-fill everything from the existing product. Image upload. Size selection as toggle pills so the admin can click to select which sizes are available. Standard validation on price and stock."

**Purpose:** The dual-use add/edit form was a code reuse decision I made to avoid maintaining two near-identical components. The stock colour-coding thresholds matched the same LOW_STOCK_THRESHOLD logic used in the backend — I wanted those two things to be visually consistent so an admin looking at the product table sees the same signals as the low-stock alert panel.

---

## Prompt 20 — Admin orders and users pages {#p20}

> "Admin Orders: show all orders from all customers, tabs to filter by status. Inline status update on each row — but I want to be explicit: Delivered is a terminal state, once an order is Delivered the status should not be changeable. Enforce this in the UI, not just the API. Admin Order Detail: full order info, status update buttons, same terminal state rule applies. Admin Users: read-only table — name, email, mobile, role badge, join date. No editing from this page."

**Purpose:** Enforcing the terminal state in the UI as well as the API was a deliberate layered approach. The API will reject the change with a 400 regardless, but showing a disabled button is better UX than letting the admin try and getting an error. Defence in depth: check at both layers.

---

## Prompt 21 — Navbar, footer, and product card {#p21}

> "Navbar: fixed top bar. Navigation links change based on who is logged in. Customers see Home, Shop, Dashboard, My Orders. Admins see Home and their admin dashboard only — no Shop link, because admins can't place orders and showing it would be confusing. Cart badge and wishlist badge for customers only — admins shouldn't see those. User dropdown with the user's name, links to their pages, and a logout button. ProductCard: wishlist heart appears on hover for logged-in customers only — not for admins, not for guests. Out-of-stock overlay. Low-stock badge for products with stock at or below 5. Hover overlay saying View Details. Footer — standard boutique footer."

**Purpose:** The role-based navigation was something I had decided in the roadmap review stage and I made sure to carry it through here explicitly. An admin seeing a Shop link that leads nowhere useful is a poor experience. The hover-only heart on ProductCard was a design decision to keep the grid clean — showing hearts on every card permanently clutters the layout.

---

## Prompt 22 — Wishlist feature {#p22}

> "Wishlist — I'll implement this as the bonus feature. Backend: three routes under /api/wishlist. GET returns all saved items with full product data joined in — and I want inactive products included in the response, not filtered out. The reason: if an admin deactivates a product while a customer has it wishlisted, it should stay in their list as unavailable rather than disappearing silently. POST adds a product — 404 if the product doesn't exist or is inactive, 409 if it's already in the wishlist. DELETE removes by product ID. Unique constraint in the DB on user + product. Frontend: WishlistContext using a JavaScript Set for O(1) product lookups. Heart toggle on ProductCard and ProductDetail. Dedicated /wishlist page. Navbar badge showing count."

**Purpose:** The decision to include inactive products in the GET response was something I thought through before writing this prompt. Silently removing items from a saved list when a product is deactivated breaks the customer's trust — they saved it for a reason. Keeping it visible but marking it unavailable is the correct UX. The O(1) Set was a performance decision I'd already made in the frontend setup stage and I carried it through here.

---

## Prompt 23 — Wishlist review and gap fix {#p23}

> "I've gone through the wishlist implementation and I have four problems with it that need fixing before I'll accept it.
>
> First — the wishlist page has an Add to Cart button that auto-picks the first available size and adds it. That's not acceptable. A customer could add the wrong size without realising it. Replace it with a Select Size button that takes them to the product detail page where they choose properly.
>
> Second — the GET wishlist endpoint is filtering out inactive products even though I specifically asked for them to be included. When an admin deactivates a product, it should stay in the wishlist greyed out with an Unavailable badge, not vanish. Fix the query and update the frontend to render inactive items at reduced opacity with that badge and the button disabled.
>
> Third — if a customer double-clicks the heart button, the second POST comes back as 409 Conflict and the UI surfaces a red error toast. That's wrong UX. The 409 means the item is already in the wishlist — the customer's intent is satisfied. Catch that 409 in the context, re-sync the wishlist state silently, and don't show any error.
>
> Fourth — when a customer logs out, the wishlist state isn't being cleared. If someone else logs into the same browser session, they briefly see the previous user's hearts filled and the navbar badge showing the wrong count. That's a data privacy issue. Clear everything on logout.
>
> Fix all four, then update REQUIREMENTS.md, BUSINESS_RULES.md, ASSUMPTIONS.md, KNOWN_ISSUES.md, and TEST_CASES.md to reflect the final wishlist behaviour."

**Purpose:** I found every one of these issues myself by going through the implementation methodically before writing this prompt. They're not minor nitpicks — the auto-size selection is a purchasing error risk, the silent item disappearance breaks trust in the saved list, the 409 toast confuses users who are doing nothing wrong, and stale state between sessions is a privacy issue. I did not accept the first version of the wishlist. I reviewed it, identified the problems, wrote them up with specific reasons, and directed the fixes precisely.

---

## Prompt 23b — Wishlist state on logout {#p23b}

> "Actually, while we're on the subject of state clearing — the cart context also needs to be verified. When a user logs out, what happens to the cart state? If CartContext is holding items in memory from the previous session and a new user logs in, do they briefly see the old cart count? Check this and fix it if needed."

**Purpose:** After catching the wishlist logout issue I immediately thought about whether the same problem existed in CartContext. It turned out the cart already cleared on user change because CartContext re-fetches when `user` changes to null, but I wanted to verify rather than assume. This kind of cross-check is exactly the sort of review that prevents subtle bugs.

---

## Prompt 24 — Automated test suite {#p24}

> "Now write the test suite. PowerShell script, test.ps1, hitting the live API on localhost:5000. I want complete coverage across every feature area. Let me be specific about what I need tested: products — list, search, category filter, single detail. Auth — register with valid data, duplicate email (should get 409), invalid email format, short password, missing name, correct login, wrong password, unknown email, tampered JWT. Password reset — request token, use it to reset, verify it's single-use, verify login works with the new password. Cart — add item, add same product and size again to verify the merge, update quantity, reject zero quantity, reject negative quantity, reject quantity over stock, reject adding an out-of-stock product. Checkout — place a full order, verify the cart is cleared afterwards, verify stock decremented by the right amount. Block an empty cart checkout. Block missing shipping fields. Orders — list history, view single order, cancel a pending order, verify that cancelling a Delivered order is blocked, admin status update, verify stock is restored when an order is cancelled. Cross-user ownership: register two separate accounts, place an order on account one, then verify account two cannot view it — I want this tested with real registered accounts, not mocked IDs, because the only way to actually verify the SQL filter is working is to try it with a real second user. Admin operations — add product, edit it, verify the edit shows up in a subsequent GET, reject negative price, reject negative stock, verify a customer token gets 403. Dashboards — customer stats, admin stats, low stock products, admin user list, verify a customer is blocked from the admin dashboard. Wishlist — the full set: empty list on fresh account, add a product, duplicate rejection, list with product data joined, ordering (most recent first), remove, remove something not in the list, unauthenticated requests, invalid product ID, inactive product, verify a user can't see another user's wishlist items, and verify a deactivated product still appears in the GET response. Each assertion prints PASS or FAIL with a label."

**Purpose:** I specified every test case by name rather than asking for general coverage. The cross-user ownership test was the most important one to get right — it needed two real registered accounts going through the actual API, not mocked data, because mocking would only test the application logic, not whether the SQL WHERE clause was actually filtering correctly. The deactivated-product-in-GET wishlist test was something I added specifically to verify the fix from P23 was working end to end.

---

## Prompt 25 — Final audit and document consistency {#p25}

> "Before I submit this I want a full audit. Check that every feature in the brief has been implemented and that the documentation accurately reflects what was actually built. Rewrite the README from scratch — a new evaluator should be able to clone this, install dependencies, seed the database, start both servers, and have the app running in about five minutes. All the counts in TEST_CASES.md need to match the actual number of assertions in test.ps1 — they diverged somewhere. Add a MANUAL_TEST_CHECKLIST.md with step-by-step browser tests for the cases that can't be automated. Add Assumption A13 to ASSUMPTIONS.md — I noticed we never formally documented the case-insensitive email decision even though it's implemented. Run test.ps1 against the live server and report the full result. Then do a consistency pass: every document should reference the same IDs, counts, and file paths. If anything disagrees between documents, fix it."

**Purpose:** This was my final quality gate before submission. I'd been accumulating small documentation drift throughout the build — counts added here, a new assumption there — and wanted everything reconciled before anyone read it. The README rewrite was important because the first version assumed too much knowledge of the project structure. An evaluator picking this up cold should be able to run it in one sitting without needing to interpret anything.

---

## Summary {#summary}

| Prompt | Feature area | What AI generated |
|---|---|---|
| P1 | Requirements | Feature list, ambiguity log, edge case inventory |
| P2 | Stack | Package list, architecture confirmation |
| P3 | Roadmap | Complete page map and user journey flows |
| P4 | Build kickoff | Step-by-step build plan, confirmed by developer before proceeding |
| P5 | Database | 6-table schema with constraints, seed script, 24 products |
| P5b | Schema review | Snapshot columns added to order_items after developer review |
| P6 | Auth backend | 7 auth routes — bcrypt hashing, JWT, SHA-256 reset token |
| P7 | Products backend | 6 product routes — search, filter, pagination, multer upload, soft delete |
| P8 | Cart backend | 5 cart routes — merge logic, stock validation, duplicate prevention |
| P9 | Orders backend | 5 order routes — transactional checkout, atomic decrement, stock restore |
| P10 | Dashboards backend | 3 dashboard endpoints — revenue, low-stock threshold, user list |
| P11 | Middleware | authenticate() and requireAdmin() as a reusable module |
| P12 | Frontend setup | Vite + Tailwind v4, 3 contexts, Axios interceptors, route guards |
| P13 | UI design | Design system — palette, fonts, spacing, component style guide |
| P14 | Auth pages | Login, Register with strength bar, Forgot Password, Reset Password |
| P15 | Shop pages | Shop with URL-driven filters, ProductDetail with admin restrictions |
| P16 | Cart page | Cart with quantity controls, re-fetch on change, empty state |
| P17 | Order pages | Checkout, Order Confirmation, Orders list, Order Detail with progress bar |
| P18 | Customer pages | Customer Dashboard stats, Profile with tabbed password change |
| P19 | Admin catalogue | Admin Dashboard, Products table, dual-use Product Form |
| P20 | Admin operations | Admin Orders with status update, Admin Order Detail, Admin Users |
| P21 | Shared components | Navbar with role-based links, ProductCard, Footer |
| P22 | Wishlist | 3 API routes, WishlistContext with O(1) Set, heart button, wishlist page |
| P23 | Wishlist fixes | 4 developer-identified gaps fixed — size UX, inactive items, 409 handling, logout clear |
| P23b | Cart state check | Verified CartContext clears correctly on logout — no fix needed |
| P24 | Test suite | 87-assertion PowerShell test script covering all feature areas |
| P25 | Final audit | README rewrite, additional tests, full document consistency pass |
