# AI Output Review

**Last updated: 8 December 2026**

**Purpose:** For each major AI-generated component, record what AI produced, what was correct, what was wrong or missing, what was changed, and why.

**In simple words:** This document shows that I evaluated every AI output rather than accepting it as-is. Each section names what the AI got wrong and what I did to fix it. Some fixes were caught during review before that component was used elsewhere — those are the ones that mattered most.

**Note on scope:** `AI_PROMPTS.md` documents 27 prompt interactions. This review covers the 9 major component outputs where reviewing the AI's work led to a meaningful change. Prompts that were planning or analysis (P1–P4, P10–P11, P13, P24–P25) produced documentation and config rather than application code, so they are not listed here separately.

---

## How to read this document

Each entry follows this structure:
- **What AI generated** — the output the AI produced
- **What was correct** — parts that were accurate and usable as-is
- **What was incorrect / missing** — real problems I found on review
- **What was changed** — the specific fix I applied
- **Why** — the reason the fix was necessary

---

## Contents
1. [Database schema](#schema)
2. [Auth routes](#auth)
3. [Cart logic](#cart)
4. [Order checkout](#checkout)
5. [Frontend — Cart context](#cart-context)
6. [Frontend — Protected routes](#protected-routes)
7. [UI design system](#ui)
8. [Wishlist](#wishlist)
9. [Cart logout state verification](#cart-logout)
10. [Summary table](#summary)

---

## 1. Database schema (db.js) {#schema}

**What AI generated:**
A 5-table SQLite schema using knex: users, products, cart, orders, order_items. Included foreign key constraints with CASCADE deletes.

**What was correct:**
- Table structure matched all required fields from the brief.
- Unique constraint on `(user_id, product_id, size)` in cart — I had asked for this explicitly and it was implemented correctly, enforcing BR-03 at the database level.
- Price stored as `decimal(10,2)` — the right type for currency.
- `is_active` boolean on products for soft-delete — good, preserves order history references.

**What was incorrect / missing:**
- The initial SQLite library choice was `better-sqlite3`, which requires Visual Studio C++ build tools to compile on Windows. This would fail on most assessment environments without additional setup.
- More critically: `order_items` only had a `product_id` foreign key reference — no snapshot columns for `product_name`, `product_image`, or `price`. I spotted this during schema review before any routes were written. If I had let this go, changing a product's price after an order was placed would have silently rewritten the customer's order history.

**What was changed:**
- Switched from `better-sqlite3` to `knex` + `sqlite3`, which uses pre-compiled binaries and works without a C++ compiler. Verified with a test query before writing any routes.
- Added `product_name`, `product_image`, and `price` as snapshot columns to `order_items` (see Prompt P5b). These are populated at checkout from the live product values at that moment, so order history remains accurate even if the product is later edited or deleted.

**Why:**
Portability — the evaluator needs to run this without installing Visual Studio. The snapshot fix is a data integrity issue: an order must permanently record what the customer actually paid, independent of future catalogue changes.

---

## 2. Auth routes (register, login) {#auth}

**What AI generated:**
Full auth routes with bcrypt hashing, JWT signing, email validation, and field-level error messages.

**What was correct:**
- Password hashing with bcrypt at 10 salt rounds — appropriate cost factor.
- Email normalised to lowercase before storage — `User@email.com` and `user@email.com` treated as the same address, which is correct per RFC 5321.
- Generic "Invalid email or password" message on failed login — this is a real security pattern, not an AI assumption. It prevents an attacker from enumerating which email addresses are registered.

**What was incorrect / missing:**
- The register and profile responses included the full user object including the `password` field — the bcrypt hash was being returned in the API response. That's a critical security issue. Even though it's a hash and not plain text, returning it at all is wrong — it exposes the hash to logging, MITM, and browser storage.
- Name validation accepted whitespace-only strings like `"   "` as valid names.

**What was changed:**
- Removed `password` from all API responses. Every route that returns a user object now explicitly selects only the safe fields: `id`, `name`, `email`, `mobile`, `role`, `created_at`.
- Added `.trim()` check on name before the empty check, so a name of spaces is rejected with 400 "Name is required."

**Why:**
Hashed passwords in API responses are unnecessary and create risk — they can be logged by proxies, stored in browser history, or captured in transit on HTTP. The whitespace name fix prevents accounts with display names that look blank in the UI.

---

## 3. Cart logic (duplicate prevention) {#cart}

**What AI generated:**
Cart POST route that checks for an existing `(user_id, product_id, size)` combination and merges the quantity if found, otherwise inserts a new row.

**What was correct:**
- The merge logic was structurally right — it correctly identified that relying on the unique constraint throw alone would produce a generic 500 instead of a meaningful error message.
- The pre-merge quantity check (`existing.quantity + qty > product.stock`) was included, which catches the edge case where merging would exceed available stock.

**What was incorrect / missing:**
- The product lookup in cart POST queried only by `id` — there was no check for `is_active`. This meant a customer could add a deactivated product to their cart if they had the product page open when an admin deactivated it.

**What was changed:**
Added `is_active: 1` to the product lookup query: `WHERE id = product_id AND is_active = 1`. If the product is inactive, the query returns null and the route returns 404.

**Why:**
If an admin deactivates a product while a customer has the product detail page open, the customer should not be able to add it. The checkout transaction re-checks this too, but catching it at the cart stage gives a cleaner earlier error rather than a checkout failure after the customer has filled in shipping details.

---

## 4. Order checkout (transaction) {#checkout}

**What AI generated:**
Checkout route with `knex.transaction()`, stock validation for each cart item, atomic stock decrement, cart clear on success, and order + order_items creation with snapshot values.

**What was correct:**
- Running checkout inside a transaction was exactly right — if the stock decrement fails partway through, everything rolls back and the database is never left in a half-updated state.
- Collecting all stock errors before rejecting (not stopping at the first failure) gives the user a complete list of what needs to be resolved rather than fixing one problem and hitting another.
- Snapshot values in `order_items` — I had asked for this explicitly (P5b) and it was implemented correctly.
- The guarded atomic decrement (`WHERE stock >= qty`) closes the race window between the validation check and the write, so two concurrent checkouts for the last unit cannot both succeed.

**What was incorrect / missing:**
- The cancel order route did not restore stock. When an order was cancelled, `orders.status` was set to `Cancelled` but `products.stock` was left decremented. Every cancelled order would permanently remove those units from available inventory.

**What was changed:**
Added a stock restoration loop inside the cancel transaction: for each `order_item` in the order, `products.stock` is incremented by `item.quantity`. This runs inside the same transaction as the status update, so if any increment fails, the cancellation also rolls back.

**Why:**
Without this, a product that sold out entirely and then had all its orders cancelled would stay permanently out of stock even though the units were available. This is a business logic error that would silently corrupt inventory over time.

---

## 5. Frontend — Cart context {#cart-context}

**What AI generated:**
React context using `useCallback` to memoise `fetchCart`, re-fetching whenever the logged-in user changes. All cart mutations (add, update, remove, clear) call `fetchCart` after the API call to stay in sync with the server.

**What was correct:**
- Server-authoritative approach correctly satisfies the page refresh requirement and handles the multi-tab consistency edge case — all tabs read from the same database row.
- Using context rather than localStorage means every component in the tree sees the same cart state without prop drilling.

**What was incorrect / missing:**
- In `App.jsx`, `CartProvider` was placed outside `AuthProvider` in the component tree. `CartContext` calls `useAuth()` internally to get the current user. Because `CartProvider` was not a descendant of `AuthProvider`, `useAuth()` returned null on every render, breaking the entire cart.

**What was changed:**
Fixed the nesting order in `App.jsx` so `CartProvider` is inside `AuthProvider`, which is inside `BrowserRouter`. The correct order is `AuthProvider → CartProvider → WishlistProvider`.

**Why:**
React context consumers must be rendered as descendants of their provider. Wrong nesting order causes the context to return its default value (null) rather than the actual auth state, which silently breaks every cart operation on every page — a complete failure mode that wouldn't have been obvious without testing.

---

## 6. Frontend — Protected routes {#protected-routes}

**What AI generated:**
Three route guard components: `ProtectedRoute` (redirects unauthenticated users to `/login`), `AdminRoute` (redirects non-admins to `/`), `GuestRoute` (redirects logged-in users away from auth pages).

**What was correct:**
- Redirect uses `replace` rather than `push`, which means the redirected-from page doesn't appear in browser history — correct behaviour for auth guards.
- `AdminRoute` redirects logged-in non-admins to `/` rather than `/login`, since they are authenticated — appropriate.

**What was incorrect / missing:**
- In `App.jsx`, the auth pages (Login, Register, ForgotPassword, ResetPassword) were defined as plain public routes, not wrapped in `<GuestRoute>`. A logged-in user could navigate directly to `/login` and see the login form.

**What was changed:**
Wrapped all four auth pages in `<GuestRoute>` in `App.jsx`. A logged-in user hitting any of those routes is now redirected to `/`.

**Why:**
A logged-in user seeing the login page is confusing and creates ambiguity about their auth state. It also means they could accidentally re-register or attempt to log in again under a different account from an active session, which would cause subtle state issues.

---

## 7. UI design system {#ui}

**What AI generated:**
Tailwind CSS v4 with custom theme tokens (colours, fonts), premium boutique design with Playfair Display + Inter type pairing, warm neutral palette.

**What was correct:**
- Font pairing (serif headlines + sans-serif body) creates the editorial premium feel I asked for.
- Warm neutral palette (`#F5F0EB`, `#C9A96E` gold accent) avoids the generic blue-heavy defaults that come out of Tailwind with no customisation.
- Product card hover effects (subtle lift + image zoom) add interaction without being distracting.

**What was incorrect / missing:**
- The generated CSS used Tailwind v3-style `@theme` block syntax with a PostCSS config. Tailwind v4 changed its integration entirely — it no longer uses a PostCSS-based setup for Vite projects. The old configuration would have caused the build to fail with no Tailwind styles applied.

**What was changed:**
- Replaced the PostCSS config with the `@tailwindcss/vite` Vite plugin in `vite.config.js`.
- Replaced the CSS config block with `@import "tailwindcss"` — the correct Tailwind v4 entry point.

**Why:**
Tailwind v4 ships as a Vite plugin, not a PostCSS plugin. Using the old configuration method results in a complete build failure — no styles would render at all. This was caught during the first build attempt after setup.

---

## 8. Wishlist {#wishlist}

**What AI generated:**
Full wishlist feature — 3 backend routes (GET, POST, DELETE), `WishlistContext` with a JavaScript `Set` for O(1) heart checks, heart toggle button on `ProductCard` and `ProductDetail`, navbar count badge, and a dedicated `/wishlist` page.

**What was correct:**
- Route structure and the DB unique constraint (`UNIQUE(user_id, product_id)`) correctly enforced BR-14 at two layers.
- Server-side state approach (same pattern as the cart) correctly handles multi-tab consistency and page refresh without any extra logic.
- The O(1) `Set` lookup means every `ProductCard` in a 24-item grid can check "is this wishlisted?" without an API call per card or a linear array scan per render.
- Ordering wishlist items by `wishlist.created_at DESC` so the most recently added item appears first.

**What was incorrect / missing:**
I went through the wishlist implementation methodically and found four problems before accepting it:

1. **Wrong size behaviour on the wishlist page.** The "Add to Cart" button was auto-selecting the first available size and adding directly. A customer could add the wrong size without realising it — a real purchasing error risk.

2. **Inactive products disappearing silently.** The GET `/api/wishlist` query was filtering by `is_active = 1`, so when an admin deactivated a product, it vanished from the customer's saved list with no explanation. A customer who saves 10 items and comes back to find 8 would lose trust in the feature entirely.

3. **409 surfacing as a red error toast.** Double-clicking the heart button sent two POST requests. The second returned 409 Conflict, which the frontend was surfacing as a red error toast — "Product already in wishlist." From the user's perspective, they clicked the heart once and got an error. Their intent (product is in the wishlist) was already satisfied, so the error was both technically correct and experientially wrong.

4. **Stale wishlist state between sessions.** When a user logged out, the wishlist state — heart fills and navbar count — was not cleared. If a different user logged in on the same browser, they briefly saw the previous user's wishlist hearts filled and an incorrect badge count. That's a data privacy issue.

**What was changed:**
1. Replaced "Add to Cart" on the wishlist page with a "Select Size" button that navigates to `/product/:id` where the customer picks a size and adds to cart properly.
2. Changed the GET query to return all wishlist rows regardless of `is_active`, including the `is_active` and `stock` fields in the response. The frontend now renders inactive or out-of-stock items at reduced opacity with an "Unavailable" badge and a disabled button.
3. Wrapped `toggleWishlist()` in `WishlistContext` to catch 409 and call `fetchWishlist()` silently instead of re-throwing. No error toast appears — the wishlist state re-syncs and the heart stays filled.
4. Added `user` as a dependency to the `useEffect` that calls `fetchWishlist()`. When `user` becomes null (logout), the effect fires, hits the early-return branch, and explicitly sets `wishlist` to `{ items: [], count: 0 }` and `wishlistIds` to an empty `Set`.

**Why:**
Each fix closes a gap between what a real boutique customer would expect and what a first-pass AI implementation assumed. The size auto-selection is a purchasing error. Silent item disappearance breaks trust. The 409 toast is confusing UX. Stale state between sessions is a privacy issue. None of these would fail an automated test — they all require thinking about how a real user interacts with the feature.

---

## 9. Cart logout state verification {#cart-logout}

**What AI generated:**
`CartContext` re-fetches the cart whenever the `user` value from `AuthContext` changes, using a `useEffect` with `fetchCart` as the dependency.

**What was reviewed:**
After finding the wishlist logout state issue (section 8), I checked whether `CartContext` had the same problem — stale cart items and count remaining in memory after logout, potentially visible to the next user.

**What was correct:**
`CartContext` handles this correctly. `fetchCart` checks `if (!user)` at the top and immediately calls `setCart({ items: [], total: 0, count: 0 })` before returning. When the user logs out, `user` becomes null, `fetchCart` runs, hits this branch, and clears all cart state. No stale data persists between sessions.

**What was changed:**
Nothing. This was a verification pass, not a fix. I confirmed the behaviour was correct before moving on.

**Why this is worth documenting:**
Finding a problem in one context (wishlist) and immediately checking the equivalent code path in another context (cart) is the kind of review discipline that prevents the same class of bug appearing in two places. Documenting the check — even when no fix was needed — shows the review was systematic rather than reactive.

---

## Summary table {#summary}

| Component | Key issue found | Fix applied |
|---|---|---|
| DB schema | Wrong SQLite library (Windows build tools required); missing snapshot columns in order_items | Switched to `sqlite3`; added `product_name`, `product_image`, `price` snapshot columns |
| Auth routes | Hashed password returned in API responses; whitespace-only name accepted | Removed password from all responses; added `.trim()` before empty check |
| Cart logic | No `is_active` check on product lookup — deactivated products could be added | Added `is_active: 1` to cart POST product query |
| Order checkout | Cancel route did not restore stock — cancelled orders permanently removed inventory | Added stock restoration loop inside cancel transaction |
| Cart context | `CartProvider` outside `AuthProvider` in App.jsx — `useAuth()` returned null | Fixed nesting order: `AuthProvider → CartProvider → WishlistProvider` |
| Protected routes | Auth pages not wrapped in GuestRoute — logged-in users could visit `/login` | Wrapped Login, Register, ForgotPassword, ResetPassword with `<GuestRoute>` |
| UI design system | Tailwind v3 PostCSS config used for Tailwind v4 — build would fail | Switched to `@tailwindcss/vite` plugin and `@import "tailwindcss"` |
| Wishlist | 4 issues: auto-size selection, inactive products disappearing, 409 toast, stale logout state | All 4 fixed (see section 8 for detail) |
| Cart logout state | Potential stale cart state after logout — verified not an issue | No change needed; `CartContext` already clears on user null |
