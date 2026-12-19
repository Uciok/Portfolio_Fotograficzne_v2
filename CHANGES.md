# CHANGES — Site Review & Recommendations

Full review of the Ucio Media portfolio (Vue 3 + Vite + Tailwind + Firebase + Stripe).
Items are grouped by priority. Each one has the location, the problem and the fix.

> **Note:** Stock photos (Unsplash), testimonials, stats and the phone number are **placeholders** for now. They will be replaced with real data later. They're listed under P2 as content to swap, not as bugs.

---

## P0 — Critical (security / money)

### 1. Stripe webhook doesn't verify signatures
- **Where:** `functions/index.js:89-90`
- **Problem:** `event = req.body` is used, and `stripe.webhooks.constructEvent(...)` is commented out. Anyone can POST a fake `checkout.session.completed` event and get any product for free.
- **Fix:** Restore `stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret.value())` and declare the secret: `onRequest({ secrets: [webhookSecret] }, ...)`.

### 2. Prices are trusted from the client
- **Where:** `src/views/Checkout.vue:180`, `src/composables/useStripe.js:31-36`, `functions/index.js:48-58`
- **Problem:** The cart is read from `localStorage`, and its `price`, `name` and `image` are sent as-is to the function, which passes them to Stripe. Anyone can edit localStorage and pay 0.01 zł.
- **Fix:** Send only product IDs. Keep the catalog (price, name, image, file path) on the server, either in a Firestore `products` collection or a constant inside `functions/`, and build `line_items` from that. Also reject duplicates and unknown IDs.

### 3. Download links are public and permanent
- **Where:** `functions/index.js:18-28`
- **Problem:** Hardcoded `?alt=media` Storage URLs are saved to `purchases.downloadUrl`. If Storage rules allow public reads, anyone with the link can download the files, and the links can be shared freely.
- **Fix:** Store only the Storage path. Add a callable `getDownloadUrl(productId)` that checks the user owns a purchase and returns a short-lived signed URL. Lock Storage rules down so the client gets no direct reads of product files.

### 4. No Firestore/Storage security rules in the repo + personal data exposed
- **Where:** `firebase.json` (no `firestore` / `storage` / `hosting` sections), no `firestore.rules` / `storage.rules` files; `src/views/Booking.vue:662`; `src/views/Gallery.vue:141`
- **Problem:**
  - The rules aren't versioned or deployable from the repo, even though commit `d4a2d97` mentions "rules".
  - Booking reads **the entire `bookings` collection** on the client to find taken slots. Those documents hold names, emails, phones and locations. If the rules allow that read, every client's personal data is public (GDPR/RODO).
  - Gallery ownership is checked only in the browser (`data.clientId !== user.value.uid`).
- **Fix:**
  - Add `firestore.rules` + `storage.rules` and reference them in `firebase.json`.
  - Keep availability in a separate public collection, e.g. `bookedSlots/{date_time}`, holding only date and time. Alternatively, expose it through a callable.
  - `bookings`, `messages`: `create` only, with field/type/length validation, and no client reads (admin only).
  - `purchases`: readable by owner, writable by server only.
  - `galleries`: `read` only if `resource.data.clientId == request.auth.uid`.
  - `users/{uid}`: owner only.

### 5. Runtime crash in the custom toast
- **Where:** `src/composables/useToast.js:14`
- **Problem:** The stray `Ō;` line throws a `ReferenceError` every time `success()` / `error()` / `info()` runs. That breaks the Profile save flow (the error handler also throws) and MyPurchases.
- **Fix:** Delete the line. Better: remove the custom toast entirely (`useToast.js` + the toast markup in `App.vue`) and use `vue-toastification` everywhere. Right now there are two parallel toast systems.

---

## P1 — Functional bugs

### 6. Auth race condition on page refresh
- **Where:** `src/composables/useAuth.js`, `Dashboard.vue`, `Profile.vue`, `MyPurchases.vue`, `Gallery.vue`, `MyGalleries.vue`, `src/router/index.js`
- **Problem:** `user` is `null` until `onAuthStateChanged` fires, so a hard refresh on any account page redirects to `/login`. Some views also poll with `setTimeout(fn, 100)`, which loops forever when the user is logged out. `meta.requiresAuth` is set on two routes but nothing reads it.
- **Fix:** Expose an `authReady` promise from `useAuth.js`. Add a global `router.beforeEach` that awaits it and redirects to `/login?redirect=<path>` for `requiresAuth` routes. Mark all account routes `requiresAuth`, and remove the per-view redirect and polling code.

### 7. Login redirect
- **Where:** `src/views/Login.vue:106`
- **Problem:** Only MyGalleries passes `?redirect=`. Checkout sends users to `/login` without it, so they lose their place.
- **Fix:** Set `redirect` everywhere (this comes for free with the guard in #6), and only accept internal paths (starts with `/` and not `//`).

### 8. Cloud Functions robustness
- **Where:** `functions/index.js`
- **Problems / fixes:**
  - `throw new Error(...)` in `onCall`: the client receives only `INTERNAL`. Use `HttpsError('unauthenticated' | 'invalid-argument', ...)`.
  - `STRIPE_SECRET_KEY` is a `defineString`. Make it `defineSecret` (Secret Manager).
  - The webhook catches Firestore errors and still returns 200, so Stripe never retries. Return 500 on failure.
  - Make the writes idempotent: use doc ID `${session.id}_${item.id}` instead of `add()` plus a query.
  - Remove the debug logs that print `request.auth` and the full request data.
  - `payment_method_types` with `blik`/`p24` requires PLN and those methods enabled in Stripe. Consider `automatic_payment_methods`.

### 9. Booking flow
- **Where:** `src/views/Booking.vue`
- **Problems / fixes:**
  - Checking a slot and then calling `addDoc` isn't atomic, so two people can book the same slot. Use a transaction or a deterministic doc ID (`date_time`) with a `create`-only rule.
  - Session length is ignored: a 4h Premium blocks one 1h slot. Block `duration` consecutive slots.
  - Nobody is notified. Add a Firestore-triggered function that emails the client a confirmation and notifies the owner (do the same for `messages` from Contact). The Firebase "Trigger Email" extension or Resend/SendGrid are options.
  - The deposit (30%) is only displayed. Either collect it via Stripe or state clearly how to pay it.
  - "Regulamin" / "polityka prywatności" links are `href="#"` (`Booking.vue:348`).

### 10. Cart and wishlist are lost on navigation
- **Where:** `src/views/Shop.vue` (`data.cart`, `data.wishlist`)
- **Problem:** Leaving `/shop` empties the cart. It's only written to localStorage when "checkout" is clicked.
- **Fix:** Move it into a `useCart()` composable (or Pinia) persisted to localStorage, and show a cart badge in the Navbar. Clear the cart on `/payment/success` only after the session status is confirmed.

### 11. Missing legal pages
- **Where:** Footer links to `/privacy` and `/terms`, as does `Checkout.vue:92-93`. Both hit the 404 page.
- **Fix:** Add a privacy policy (GDPR: controller, purposes, processors such as Firebase and Stripe, retention, rights) and terms (seller details, digital content withdrawal rules, complaints, booking/cancellation rules). A shop that takes payments needs these.

### 12. README promises an admin panel that doesn't exist
- **Fix:** Either build a minimal `/admin` (list bookings and messages, change booking status, create a gallery and upload photos) guarded by a custom claim `admin: true` in rules and in the router, or remove it from the README.

### 13. Account features
- No password reset (`sendPasswordResetEmail`) and no email verification. Profile can't change email or password, and accounts can't be deleted (GDPR).

---

## P2 — Content & consistency

### 14. Placeholders to replace with real data (later)
- Unsplash images: Home slider (`Home.vue:316-330`), Portfolio (`Portfolio.vue`), Shop products.
- Testimonials and download/review counts (`Shop.vue`).
- Stats 200 sessions / 3 years / 200 clients / 30k photos (Home, Portfolio, About).
- Phone `+48 512 345 678` (Footer, Contact).
- Fake names on portrait items ("Anna", "Kasia" …) attached to stock models.
- **Before going live:** don't publish fake reviews or invented "old prices". EU Omnibus rules require reviews to be genuine and a crossed-out price to be the lowest price from the last 30 days.

### 15. Prices and packages don't match across pages
- Home: "Complete Collection — 149 zł, 20 presetów". Shop: **199 zł, 50 presetów**.
- Packages are duplicated in Home, Services (cards + comparison table), Booking and the functions.
- **Fix:** One source of truth, `src/data/packages.js` + `src/data/products.js`, imported everywhere. The functions should use the same catalog (see #2).

### 16. Copy issues
- "od lat zajmuję się…" contradicts "3 lata doświadczenia".
- The FAQ says "Full HD (gotowe do druku)". Full HD (~2 MP) isn't print quality, so give the real resolution.
- "Lifetime updates" / "linki bezterminowe" / "30-day money-back, no questions" must match the terms and what the backend actually does.
- The Services FAQ says "galeria ze wszystkimi zdjęciami (nieobrobionymi)". Decide whether you really want to promise that.
- Footer `© 2025`: use `new Date().getFullYear()`.
- The Home slider `alt="Slide 1"` should describe the photo.

### 17. Portfolio "Załaduj więcej" never appears
- `visibleCount` starts at 20 and each category has 10 items. Either remove the button or start at e.g. 9 and paginate.

---

## P3 — Performance, SEO, accessibility, code quality

### 18. Images
- `public/images/ja-gero.JPG` is **4.2 MB** and `sony.jpg` is **1.9 MB**. Export WebP/AVIF at real display sizes (~1200px) and keep JPG as a fallback.
- Add `loading="lazy"`, `decoding="async"`, `width`/`height` (prevents layout shift) and `srcset`/`sizes`.
- The Home slider renders all 5 full-size images at once. Load only the current and next slide.

### 19. Bundle size
- Remove the unused dependencies `gsap`, `locomotive-scroll`, `vanilla-tilt` and `@fullcalendar/*` (zero imports in `src/`).
- Lazy-load all routes (`() => import(...)`); only 2 of 16 are lazy today. Import `jszip` dynamically inside `downloadAll`, and load Stripe only on checkout.
- Load Google Fonts via `<link rel="preconnect">` + `<link>` in `index.html` instead of a CSS `@import` (render-blocking).
- `src/style.css`: ~200 lines of unused classes (custom cursor, glitch, neon, particles, loading screen, magnetic button, tilt). Delete them.

### 20. SEO
- `index.html`: `lang="en"` → `lang="pl"`. The title is generic, there's no meta description and no Open Graph/Twitter tags, and the favicon is still `vite.svg`.
- Set per-route titles and descriptions with `meta.title` in `router.afterEach`, or use `@unhead/vue`.
- Add `robots.txt`, `sitemap.xml` and `LocalBusiness`/`Photographer` JSON-LD.
- Consider pre-rendering (`vite-ssg`) so crawlers and social previews see real content.

### 21. Hosting config
- `firebase.json` has no `hosting` section. Add `public: "dist"`, an SPA rewrite `** → /index.html` (otherwise deep links like `/shop` 404 on refresh) and long cache headers for `/assets/**`.

### 22. Accessibility
- The slider and testimonial arrows and dots need `aria-label`s; the dots are empty buttons.
- `<label>`s aren't linked to inputs (`for`/`id`) in Booking, Checkout, Contact, Login and Profile.
- Autoplay should pause on hover/focus and respect `prefers-reduced-motion`. AOS should be disabled for reduced motion.
- Remove `* { scroll-behavior: smooth }` and the global `a, button { transition: all … }` (expensive and janky).
- Navbar `z-index: 9999999` should follow a sane z-index scale.
- Check contrast: `text-gray-500/600` on black is often below WCAG AA.
- The mobile menu button should set `aria-expanded`.

### 23. Code quality
- There's a mix of Options API and `setup()`. Standardise on `<script setup>`.
- Split the huge views: `Shop.vue` (984 lines) into ProductCard, CartDrawer, QuickViewModal, Testimonials, FaqList; `Booking.vue` (915 lines) into one component per step.
- The FAQ accordion is duplicated in Services and Shop. Extract a `<FaqList>`.
- Remove the debug `console.log`s (MyPurchases, MyGalleries, useStripe).
- Replace `alert()` / `confirm()` (Shop, Gallery) with toasts or modals.
- `About.vue`: replace the scroll listener + `querySelector` with `IntersectionObserver`. The parallax listener should be passive / use rAF.
- `Gallery.vue`: use ZIP `STORE` instead of `DEFLATE` (JPGs don't compress). For large galleries, generate the ZIP server-side.
- Shared helpers (`formatDate`, email/phone regex, validation) are duplicated. Move them to `src/utils/`.
- Delete unused files: `src/assets/vue.svg`, `public/vite.svg` (after adding a real favicon).
- `.vscode/extensions.json` is fine; `src/main.js` exports `app` unnecessarily.

### 24. Tooling
- Add ESLint (`eslint-plugin-vue`) + Prettier and a `lint` script.
- Add a `.env.example` with `VITE_STRIPE_PUBLISHABLE_KEY` (and the functions params documented in the README).
- Add Vitest for validation helpers, deposit calculation and cart logic. Use the Firebase emulator for rules tests.
- The Firebase web config in `src/firebase/config.js` is public by design. Still, enable **App Check** and restrict the API key to your domains to limit abuse of the open `create` endpoints (bookings, messages).
- The version is `0.0.0`. Tag releases if this goes live.

---

## Suggested order of work

1. [ ] P0 #1–#5: webhook signature, server-side prices, signed downloads, security rules, toast crash
2. [ ] P1 #6: auth guard (fixes several pages at once)
3. [ ] P1 #9 + #11: booking integrity and notifications, legal pages
4. [ ] P2 #15: shared packages/products data (also simplifies #2)
5. [ ] P1 #8, #10, #12, #13
6. [ ] P3: images and bundle, then SEO/hosting, then a11y and refactors
7. [ ] P2 #14: swap placeholders for real photos, stats and contact data
