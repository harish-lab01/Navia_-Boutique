# Known Issues & Limitations

## Scope Limitations (by design)

| Item | Detail |
|---|---|
| No real payment gateway | Orders are placed directly on form submit. No Stripe, Razorpay, or similar. This is a demo app. |
| No real email sending | Password reset tokens are returned in the API response instead of being emailed. In production, integrate SendGrid or Nodemailer. |
| No SMS/OTP verification | Mobile is an optional field. No verification flow implemented. |
| Product images are placeholder | The 12 seeded products reference `/images/product-X.jpg` paths. Real product images are not included. The frontend gracefully falls back to `placeholder.svg`. |
| Single-currency (USD) | No multi-currency support. Prices are displayed as USD. |

---

## Technical Limitations

| Item | Detail |
|---|---|
| SQLite concurrency | SQLite is file-based and handles concurrent writes with a lock. For production traffic, migrate to PostgreSQL or MySQL. |
| No rate limiting | The API has no rate limiting on auth endpoints. In production, add `express-rate-limit` to prevent brute-force attacks. |
| No HTTPS | Running on HTTP locally. In production, use HTTPS with SSL certificates. |
| JWT stored in localStorage | For production, httpOnly cookies are more secure against XSS. localStorage was chosen here for simplicity. |
| No image CDN | Uploaded images are stored on the server's local filesystem. In production, use AWS S3 or Cloudinary. |
| No search indexing | Product search uses SQL `LIKE` queries. For large catalogs, a proper search engine (Elasticsearch, Algolia) would be faster. |

---

## UX Limitations

| Item | Detail |
|---|---|
| No real-time cart sync across tabs | Tabs re-sync on user action. If two tabs are open and one adds to cart, the other tab will not update until the user interacts with it. |
| No cart merge on login | If a user browsed without logging in and then logged in, there is no cart to merge (guest checkout not supported). |
| No order email notification | Users receive no email confirmation after placing an order. |
| Pagination on orders | Order history shows 10 per page. No infinite scroll. |

---

## What Would Be Built With More Time

| Feature | Why |
|---|---|
| Email notifications | Order confirmation, shipping updates — expected by real users |
| Wishlist | Listed as optional bonus |
| Coupon/discount codes | Listed as optional bonus |
| Product reviews | Listed as optional bonus |
| Recently viewed products | Listed as optional bonus |
| Better image handling | Real product images + AWS S3 storage |
| Search autocomplete | Better UX for product discovery |
| Order tracking timeline | More granular status updates with timestamps |
| Admin analytics charts | Revenue over time, top products, etc. |
| Proper test suite | Jest + React Testing Library for unit and integration tests |
