# Encore Fitness Studio — Build Plan

A production-ready 3-layer app: warm, photography-led public site + member booking area + full admin panel, backed by Lovable Cloud (Supabase: DB, auth, storage, email).

---

## Design system (locked before building)

- **Palette (light, warm — never dark mode):**
  - Ivory `#FBF7F0` page bg, Nude `#F1E5D4` / Sand `#E8D5B7` surfaces, Brown Beige `#B8956A` borders/footer
  - Teal `#00B4C6` (from logo ring) — secondary accent, active nav, links, outlines
  - Magenta `#E5197F` (from logo wordmark) — primary CTAs, price tags, badges
  - Charcoal-brown `#2C1810` body text; soft green success; muted red error
- **Type:** Anton (display, uppercase, tight) for headers/stats/prices, Inter for body
- All defined as semantic tokens in `src/styles.css` — no hardcoded colors in components

## Phasing

Because of the size, I'll build in 3 phases in this order. Each phase ends with a working, testable slice:

### Phase 1 — Foundation + Public Site (this turn)
1. Enable Lovable Cloud
2. Design system in `src/styles.css` + shadcn variants (button hero/outline-teal, badge, card)
3. Database schema + seed data (all tables, real schedule, real products, both coaches)
4. RLS policies + `user_roles` table + `has_role()` security definer
5. Public site routes:
   - `/` — Hero (photo marquee, headline, CTAs, stat counters with correct initial values), About, Schedule (from DB, tappable → WhatsApp deep link), Pricing, How Booking Works, Coaches, Community/Events (from DB), Gallery (filterable), Testimonials + review form, Location/Contact, Footer
   - `/shop` — product grid from DB, cart, WhatsApp checkout that also writes to `orders`
6. WhatsApp deep-links everywhere with pre-filled context messages to `254757840844`
7. SEO: per-route head() metadata, sitemap.xml, robots.txt

### Phase 2 — Auth + Member Area
- Email/password signup (name + phone required) + login, `/auth` page
- `_authenticated/` layout gate
- Member dashboard: profile, my calendar (month view + mobile list), book-a-class flow with capacity + double-booking prevention, booking history, cancel ≥2h before start
- Shop checkout auto-applies 10% member discount + attaches `user_id` to order
- Email notifications via Resend edge function: booking confirm/cancel to member, new booking/order/review to admin

### Phase 3 — Admin Panel (`/admin`, role-gated)
- Dashboard tiles (today's bookings, week bookings, pending orders, pending reviews, low-stock, expired memberships)
- Bookings manager (filter/search, mark attendance, walk-in add, CSV export)
- Classes & schedule CRUD
- Shop manager: products CRUD w/ image upload to storage, orders pipeline (new→confirmed→delivered) w/ WhatsApp deep-link to customer
- Members manager: tier + expiry assignment, session count
- Content manager: events CRUD, gallery uploads w/ category, review moderation, site basics (hero text, stats, contact)
- Notifications log

## Database tables

`profiles` (id→auth.users, name, phone, membership_tier, membership_expiry) · `user_roles` (user_id, role enum: admin/member) · `classes` (name, day_of_week, start_time, end_time, coach, capacity, active) · `bookings` (user_id, class_id, date, status, created_at) · `products` (name, description, price, image_url, stock, visible) · `orders` (customer_name, phone, items jsonb, total, status, user_id nullable, created_at) · `events` (title, date, description, image_url) · `reviews` (name, rating, text, approved) · `gallery` (image_url, category) · `notifications_log` (type, recipient, status, created_at) · `site_settings` (key/value for hero text, stats, contact)

RLS: members read/write only their own bookings + profile; classes/products/events/approved-reviews public read; all admin-managed writes gated by `has_role(auth.uid(), 'admin')`.

## Seed data (Phase 1)
- Classes: Mon–Sat schedule exactly as specified with Coach Karis / Coach Ray tags
- Products: 6 supplements w/ real prices (2 "price on request" → nullable price)
- Events: Saturday Dance Club, Polar Run Club
- Coaches info in `site_settings`

## Technical details

- TanStack Start + TanStack Query loaders (`ensureQueryData` + `useSuspenseQuery`)
- Server functions for anything writing to DB; server routes only for Resend webhook if needed
- Images: I'll generate hero + section photos with the image tool (real-photography feel — gym action shots, coaches, supplements) since no real photos are provided; admin can replace via gallery later
- Google Map: iframe embed of the Buruburu Quickmart Building address

## What I need to confirm before starting

1. **Admin account:** I'll seed an admin role. After you sign up with your email on the live site, I can promote that account to admin — or you can tell me an email now and I'll pre-seed it.
2. **Real photos:** none uploaded (screenshots are IG references). OK for me to generate hero/coach/class placeholder photos in the warm boutique style, and let admin swap them via Gallery manager later?
3. **Email sending:** Resend requires an API key. OK to defer email notifications to Phase 2 and prompt for the Resend key then? Bookings/orders will still save to DB and show on admin dashboard from day one.

Once you confirm (or say "just go"), I'll start Phase 1 immediately.
