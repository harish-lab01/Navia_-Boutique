# Known Issues & Limitations

**Last updated: 8 December 2026**

**Purpose:** List every known gap, limitation, or security concern so that evaluators and future developers understand what is by design, what is a technical compromise, and what would change in a production version.

**In simple words:** This app is a working demo. It does not process real payments, send real emails, or protect against production-level security threats. Each item below explains what a user would notice, and how it would be fixed in a real product.

---

## Contents
1. [By design — demo scope](#by-design)
2. [Technical limits](#technical-limits)
3. [UX limitations](#ux-limitations)
4. [Wishlist limitations](#wishlist-limitations)
5. [Security notes](#security-notes)
6. [What I would build next](#what-next)

---

## By design — demo scope {#by-design}

These are intentional simplifications, not bugs.

| Item | What a user would notice | How to fix it in a real product |
|---|---|---|
| No real payment gateway | The checkout form has no payment fields. Orders are placed on submit with no charge. | Integrate Stripe or Razorpay. Add a payment step before order confirmation. |
| No real email sending | After requesting a password reset, the token appears on screen instead of arriving in an inbox. | Integrate SendGrid or Nodemailer. Remove the token from the API response. |
| No SMS or OTP verification | The mobile number field on the profile page accepts any value. | Integrate Twilio or MSG91. Verify the number with an OTP before saving. |
| Product images are placeholders | Most products show a grey placeholder image. The fallback works correctly. | Add real product photography. Store images in AWS S3 or Cloudinary. |
| Single currency (₹ INR) | All prices are in Indian Rupees only. | Add a currency selector. Store prices in a base currency and convert at display time. |

---

## Technical limits {#technical-limits}

| Item | What a user would notice | How to fix it in a real product |
|---|---|---|
| SQLite concurrency | Under heavy simultaneous load, writes queue behind a file lock. For the demo (one or two users), this is invisible. | Migrate to PostgreSQL or MySQL for a production deployment. |
| No rate limiting | A script can call `/api/auth/login` or `/api/auth/forgot-password` thousands of times per second. | Add `express-rate-limit` to auth endpoints. |
| No HTTPS | The app runs on plain HTTP locally. Tokens in transit are not encrypted. | Deploy behind HTTPS with a TLS certificate (Let's Encrypt is free). |
| JWT stored in localStorage | The token is accessible to any JavaScript running on the page (XSS risk). | Move to `httpOnly` cookies so JavaScript cannot read the token. |
| Issued JWTs survive a password reset | Changing or resetting a password does not invalidate existing sessions on other devices. | Add a `token_version` integer column on the `users` table. Increment it on password change. Verify the version in `authenticate()`. |
| No search indexing | Product search uses SQL `LIKE` queries, which scan every row. Slow on large catalogues. | Use Elasticsearch, Algolia, or PostgreSQL full-text search. |
| No image CDN | Uploaded images are stored on the server's local filesystem in `/server/uploads/`. | Use AWS S3 for storage and CloudFront for delivery. |

---

## UX limitations {#ux-limitations}

| Item | What a user would notice | How to fix it in a real product |
|---|---|---|
| No real-time cart sync across tabs | If the user adds an item in Tab A, Tab B shows the old count until the user clicks something in Tab B. | Add a WebSocket or Server-Sent Events channel to push cart updates to all open tabs. |
| No cart merge on login | If a user browsed without logging in and then logged in, there is no cart to merge (guest checkout is not supported). | Allow anonymous carts stored in localStorage, then merge them into the server cart on login. |
| No order email notification | Users receive no email after placing, updating, or cancelling an order. | Send transactional emails via SendGrid on status changes. |
| Order history pagination is static | Order history shows 10 per page with numbered page buttons. No infinite scroll. | Add infinite scroll or cursor-based pagination for a smoother experience. |

---

## Wishlist limitations {#wishlist-limitations}

| Item | What a user would notice | How to fix it in a real product |
|---|---|---|
| No wishlist sharing | The wishlist is private. There is no way to share it via a link or with another user. | Add a `shared_wishlists` table with share tokens and permission levels. |
| No price-drop alerts | The wishlist does not monitor product prices. Users receive no notification when a wishlisted item goes on sale. | Add a background job that checks prices daily and sends email alerts via SendGrid. |
| No cross-device push indicator | Wishlist state is server-side (consistent across devices) but there is no visual notification when it changes on another device. | Use WebSockets or push notifications to alert open tabs. |
| Inactive products require manual cleanup | A product deactivated by an admin stays in the wishlist greyed out. The user must remove it manually. | Add a cleanup button on the wishlist page ("Remove all unavailable items"). |

---

## Security notes {#security-notes}

| Item | Detail |
|---|---|
| Reset token stored as SHA-256 hash | The raw token is never stored. Only its SHA-256 hash is written to `users.reset_token`. The raw token is returned in the API response (demo only) but the database exposure is minimal. The token is single-use — both fields are cleared after the first successful reset. |
| Reset token returned in API response | Because no mail service is available in the demo, the forgot-password endpoint returns the raw token in its JSON response. This means anyone who knows a registered email can reset that account's password in the demo. This must be removed before any production deployment. |
| JWT survives password reset | Changing a user's password does not invalidate previously issued JWTs. Active sessions on other devices remain valid until the token expires (7 days, set by `JWT_EXPIRES_IN=7d` in `server/.env`). Fix: add `token_version` column, check on each request. |
| No rate limiting on reset endpoints | `/forgot-password` and `/reset-password` can be called in rapid succession. Fix: add `express-rate-limit` with a limit of 5 requests per hour per IP. |
| SQL injection protection | All database queries use knex's parameterised query builder. No string interpolation is used in queries. |
| Input validation | All user input is validated server-side before any database operation. Client-side validation is a UX convenience only. |

---

## Concurrency

| Item | Detail |
|---|---|
| Checkout stock reservation | Stock decrement uses a guarded `UPDATE products SET stock = stock - qty WHERE id = ? AND stock >= qty` inside a transaction. Two concurrent checkouts for the last unit cannot both succeed -- one gets a 400 naming the product. This is not tested simultaneously; E01 covers the sequential case (buy last unit, then verify re-add fails) and the guarded UPDATE closes the race window between validation and write. |
| Cart add race | Two simultaneous add-to-cart calls for the same product + size are protected by the `UNIQUE(user_id, product_id, size)` constraint on the `cart` table. A duplicate insert fails the constraint. The merge-then-insert logic prevents this in normal use. |

---

## What I would build next {#what-next}

| Feature | Why it matters |
|---|---|
| Email notifications | Order confirmation and shipping updates are expected by real users. |
| Coupon / discount codes | Listed as optional bonus in the brief. |
| Product reviews | Listed as optional bonus in the brief. |
| Recently viewed products | Listed as optional bonus in the brief. |
| Better image handling | Real product images + AWS S3 storage would make the app presentable as a real store. |
| Search autocomplete | Better UX for product discovery on large catalogues. |
| Order tracking timeline | More granular status updates with timestamps per status change. |
| Admin analytics charts | Revenue over time, top products, conversion rate. |
| Proper automated test suite | Jest + React Testing Library for unit and integration tests covering the frontend. |
| Rate limiting and HTTPS | Required before any public deployment. |
