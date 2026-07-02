import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, Calendar, CheckCircle2, MapPin, MessageCircle, Star } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";

import hero1 from "@/assets/hero-1.jpg";
import hero2 from "@/assets/hero-2.jpg";
import community from "@/assets/community.jpg";
import supplementsImg from "@/assets/supplements.jpg";
import coachKaris from "@/assets/coach-karis.jpg";
import coachRay from "@/assets/coach-ray.jpg";

import { supabase } from "@/integrations/supabase/client";
import {
  classesQuery,
  eventsQuery,
  productsQuery,
  reviewsQuery,
  settingsQuery,
  type ClassRow,
  type SiteSettings,
} from "@/lib/site-data";
import { DAY_FULL, DAY_NAMES, MPESA_TILL, formatTime, waLink } from "@/lib/whatsapp";
import { addToCart } from "@/lib/cart-store";
import { Link } from "@tanstack/react-router";

/* ---------------- HERO ---------------- */
export function Hero({ settings }: { settings: SiteSettings }) {
  const strip = [hero1, hero2, community, hero1, hero2, community];
  const hero = settings.hero ?? {
    headline: "Your Fitness & Lifestyle Club",
    subline:
      "Training Buruburu for 3+ years. Classes, coaching, community, and nutrition — all under one roof.",
    stats: [],
  };
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 overflow-hidden">
        <div className="marquee-track flex h-full w-[200%]">
          {strip.concat(strip).map((src, i) => (
            <img
              key={i}
              src={src}
              alt=""
              className="h-full w-1/6 shrink-0 object-cover"
              loading={i === 0 ? "eager" : "lazy"}
            />
          ))}
        </div>
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--background) 40%, transparent) 0%, color-mix(in oklab, var(--background) 78%, transparent) 55%, var(--background) 100%)",
          }}
        />
      </div>

      <div className="container-x flex flex-col items-start gap-8 py-20 md:py-28 lg:py-36">
        <span className="pill border-accent/40 bg-background/70 text-accent-foreground backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Buruburu, Nairobi · Est. 2022
        </span>
        <h1 className="max-w-4xl text-5xl leading-[0.9] text-foreground sm:text-7xl md:text-[7rem]">
          {hero.headline}
        </h1>
        <p className="max-w-xl text-base text-foreground/80 md:text-lg">{hero.subline}</p>
        <div className="flex flex-wrap items-center gap-3">
          <a
            href={waLink("Hi Encore! I'd like to book a class.")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-magenta"
          >
            Book a Class <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#schedule" className="btn-teal-outline">
            View Schedule
          </a>
        </div>

        {hero.stats?.length > 0 && (
          <div className="mt-6 grid w-full grid-cols-2 gap-4 rounded-3xl border border-border bg-background/70 p-4 backdrop-blur md:grid-cols-4">
            {hero.stats.map((s) => (
              <StatCounter key={s.label} label={s.label} value={s.value} suffix={s.suffix} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

function StatCounter({ label, value, suffix }: { label: string; value: number; suffix: string }) {
  // Initialise with correct final value so the number is never 0 even if animation fails.
  const [display, setDisplay] = useState(value);
  useEffect(() => {
    let raf = 0;
    const dur = 900;
    const start = performance.now();
    const from = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / dur);
      setDisplay(Math.round(from + (value - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setDisplay(value);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <div className="flex flex-col items-start gap-1 p-3">
      <span className="font-display text-4xl leading-none text-primary md:text-5xl">
        {display}
        <span className="text-2xl text-accent md:text-3xl">{suffix}</span>
      </span>
      <span className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
        {label}
      </span>
    </div>
  );
}

/* ---------------- ABOUT ---------------- */
export function About() {
  return (
    <section className="container-x py-20" id="about">
      <div className="grid gap-10 md:grid-cols-2 md:items-center">
        <div>
          <span className="pill border-primary/30 bg-primary/10 text-primary">About Us</span>
          <h2 className="mt-4 text-4xl text-foreground md:text-6xl">
            A Real Fitness Space in Buruburu
          </h2>
          <p className="mt-5 text-foreground/75">
            Encore is a boutique fitness studio built for the neighbourhood. Certified coaches, a
            packed weekly schedule, and a shop stocked with the supplements our members actually
            use — all under one roof at Quickmart Buruburu.
          </p>
          <ul className="mt-6 grid grid-cols-2 gap-3 text-sm">
            {[
              "Certified Coaches",
              "Real Community",
              "Nutrition Shop",
              "Direct WhatsApp Booking",
            ].map((t) => (
              <li key={t} className="flex items-center gap-2 rounded-xl bg-card px-3 py-2">
                <CheckCircle2 className="h-4 w-4 text-accent" />
                <span className="font-medium">{t}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative">
          <img
            src={hero2}
            alt="Coach leading an aerobics class"
            className="aspect-[4/5] w-full rounded-3xl object-cover shadow-[var(--shadow-lift)]"
            loading="lazy"
            width={1600}
            height={1200}
          />
          <div className="absolute -bottom-4 -left-4 rounded-2xl border border-border bg-background p-4 shadow-[var(--shadow-card)]">
            <div className="font-display text-3xl text-primary">3+</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
              Years serving Buruburu
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- SCHEDULE ---------------- */
export function Schedule() {
  const { data: classes } = useSuspenseQuery(classesQuery);
  const byDay = new Map<number, ClassRow[]>();
  classes.forEach((c) => {
    const arr = byDay.get(c.day_of_week) ?? [];
    arr.push(c);
    byDay.set(c.day_of_week, arr);
  });
  const days = [1, 2, 3, 4, 5, 6];

  return (
    <section
      id="schedule"
      className="py-20"
      style={{ backgroundColor: "color-mix(in oklab, var(--nude) 60%, var(--background))" }}
    >
      <div className="container-x">
        <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="pill border-accent/40 bg-accent/10 text-accent-foreground">
              Weekly Timetable
            </span>
            <h2 className="mt-4 text-4xl md:text-6xl">The Board</h2>
            <p className="mt-3 max-w-xl text-foreground/70">
              Tap any slot to book it on WhatsApp — we'll confirm the exact time and coach.
            </p>
          </div>
          <a
            href={waLink("Hi Encore! Can you send me this week's full schedule?")}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-teal-outline"
          >
            <MessageCircle className="h-4 w-4" /> Ask on WhatsApp
          </a>
        </div>

        <div className="mt-8 overflow-hidden rounded-3xl border-2 border-brown-beige/50 bg-background shadow-[var(--shadow-card)]">
          <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-6 md:divide-x md:divide-y-0">
            {days.map((d) => (
              <div key={d} className="flex flex-col">
                <div
                  className="px-4 py-3 text-center font-display text-lg tracking-wider text-primary-foreground"
                  style={{ backgroundColor: "var(--primary)" }}
                >
                  {DAY_NAMES[d]}
                </div>
                <div className="flex flex-1 flex-col divide-y divide-border">
                  {(byDay.get(d) ?? []).map((c) => {
                    const msg = `Hi Encore! I'd like to book ${c.name} on ${DAY_FULL[d]} at ${formatTime(c.start_time)}${c.coach ? ` with ${c.coach}` : ""}.`;
                    return (
                      <a
                        key={c.id}
                        href={waLink(msg)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col gap-1 px-4 py-4 transition-colors hover:bg-secondary/70"
                      >
                        <div className="font-display text-lg leading-tight text-foreground group-hover:text-primary">
                          {c.name}
                        </div>
                        <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                          {formatTime(c.start_time)} – {formatTime(c.end_time)}
                        </div>
                        {c.coach && (
                          <div className="text-xs text-foreground/60">{c.coach}</div>
                        )}
                      </a>
                    );
                  })}
                  {(byDay.get(d) ?? []).length === 0 && (
                    <div className="p-4 text-center text-xs text-foreground/40">Rest day</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- MEMBERSHIP ---------------- */
const TIERS = [
  { name: "Daily Drop-in", price: 400, per: "per day", popular: false },
  { name: "Monthly", price: 4000, per: "per month", popular: false },
  { name: "Quarterly", price: 10500, per: "3 months", popular: true },
  { name: "Half-Year", price: 20000, per: "6 months", popular: false },
  { name: "Annual", price: 36000, per: "12 months", popular: false },
  { name: "Couples", price: 7500, per: "per month · 2 people", popular: false },
];

export function Membership() {
  return (
    <section id="membership" className="container-x py-20">
      <div className="mb-10 flex flex-col items-start gap-3">
        <span className="pill border-primary/30 bg-primary/10 text-primary">Membership</span>
        <h2 className="text-4xl md:text-6xl">Pick Your Plan</h2>
        <p className="max-w-xl text-foreground/70">
          Pay via M-Pesa Till <span className="font-bold text-primary">{MPESA_TILL}</span>, then
          WhatsApp us to activate.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {TIERS.map((t) => (
          <div
            key={t.name}
            className={`relative flex flex-col rounded-3xl border p-6 transition-transform hover:-translate-y-1 ${
              t.popular ? "border-primary bg-card shadow-[var(--shadow-lift)]" : "border-border bg-card"
            }`}
          >
            {t.popular && (
              <span className="absolute -top-3 left-6 rounded-full bg-primary px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary-foreground">
                Most Popular
              </span>
            )}
            <div className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
              {t.name}
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <span className="price-tag text-5xl">KES {t.price.toLocaleString()}</span>
            </div>
            <div className="text-sm text-foreground/60">{t.per}</div>
            <div className="mt-6 border-t border-border pt-4 text-xs text-foreground/60">
              Pay via <span className="font-semibold text-foreground">M-Pesa Till {MPESA_TILL}</span>
            </div>
            <a
              href={waLink(
                `Hi Encore! I'd like to sign up for the ${t.name} membership (KES ${t.price.toLocaleString()}).`,
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 btn-magenta"
            >
              Confirm on WhatsApp
            </a>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- HOW BOOKING WORKS ---------------- */
export function HowItWorks() {
  const steps = [
    { n: "01", t: "Create your free account", d: "Sign up in under a minute with your name and phone." },
    { n: "02", t: "Pick your class & time", d: "Browse the live schedule and lock in your slot." },
    { n: "03", t: "Get instant confirmation", d: "Email + WhatsApp confirmation with the exact time." },
    { n: "04", t: "Show up & train", d: "Your personal calendar tracks every session, upcoming and completed." },
  ];
  return (
    <section
      className="py-20"
      style={{ backgroundColor: "color-mix(in oklab, var(--sand) 45%, var(--background))" }}
    >
      <div className="container-x">
        <span className="pill border-accent/40 bg-accent/10 text-accent-foreground">
          How Booking Works
        </span>
        <h2 className="mt-4 text-4xl md:text-6xl">From WhatsApp to Workout in 4 Steps</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-4">
          {steps.map((s) => (
            <div
              key={s.n}
              className="flex flex-col gap-3 rounded-3xl border border-border bg-background p-6"
            >
              <span className="font-display text-5xl text-accent">{s.n}</span>
              <h3 className="text-xl">{s.t}</h3>
              <p className="text-sm text-foreground/70">{s.d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- SHOP PREVIEW ---------------- */
export function ShopPreview() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const top = products.slice(0, 3);
  return (
    <section id="shop" className="container-x py-20">
      <div className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="pill border-primary/30 bg-primary/10 text-primary">Encore Nutrition</span>
          <h2 className="mt-4 text-4xl md:text-6xl">The Supplement Shop</h2>
          <p className="mt-3 max-w-xl text-foreground/70">
            Members get <span className="font-semibold text-primary">10% off</span> supplements.
          </p>
        </div>
        <Link to="/shop" className="btn-teal-outline">
          Shop all products <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {top.map((p) => (
          <ProductCard key={p.id} p={p} defaultImage={supplementsImg} />
        ))}
      </div>
    </section>
  );
}

export function ProductCard({
  p,
  defaultImage,
}: {
  p: import("@/lib/site-data").ProductRow;
  defaultImage: string;
}) {
  const stockBadge =
    p.stock === 0
      ? { label: "Sold Out", cls: "bg-destructive/15 text-destructive border-destructive/30" }
      : p.stock <= 3
        ? { label: "Low Stock", cls: "bg-primary/10 text-primary border-primary/30" }
        : { label: "In Stock", cls: "bg-success/15 text-success border-success/30" };

  return (
    <div className="flex flex-col overflow-hidden rounded-3xl border border-border bg-card transition-transform hover:-translate-y-1 hover:shadow-[var(--shadow-lift)]">
      <div className="relative aspect-square overflow-hidden bg-secondary">
        <img
          src={p.image_url || defaultImage}
          alt={p.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
        <span className={`pill absolute left-3 top-3 border ${stockBadge.cls}`}>
          {stockBadge.label}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h3 className="font-display text-xl">{p.name}</h3>
          {p.benefit && <p className="mt-1 text-sm text-foreground/70">{p.benefit}</p>}
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div className="price-tag text-2xl">
            {p.price ? `KES ${Number(p.price).toLocaleString()}` : "Price on request"}
          </div>
          {p.price && p.stock > 0 ? (
            <button
              className="btn-magenta !px-4 !py-2 text-xs"
              onClick={() => {
                addToCart({ id: p.id, name: p.name, price: Number(p.price) });
                toast.success(`Added ${p.name} to cart`);
              }}
            >
              Order
            </button>
          ) : (
            <a
              href={waLink(`Hi Encore! I'd like to enquire about ${p.name}.`)}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-teal-outline !px-4 !py-2 text-xs"
            >
              Enquire
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------- COACHES ---------------- */
export function Coaches({ settings }: { settings: SiteSettings }) {
  const coaches = settings.coaches ?? [];
  const imgs: Record<string, string> = {
    "Coach Karis": coachKaris,
    "Coach Ray": coachRay,
  };
  return (
    <section
      id="coaches"
      className="py-20"
      style={{ backgroundColor: "color-mix(in oklab, var(--nude) 55%, var(--background))" }}
    >
      <div className="container-x">
        <span className="pill border-accent/40 bg-accent/10 text-accent-foreground">
          Meet Your Coaches
        </span>
        <h2 className="mt-4 text-4xl md:text-6xl">Trained. Certified. Ready.</h2>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {coaches.map((c) => (
            <div
              key={c.name}
              className="grid gap-0 overflow-hidden rounded-3xl border border-border bg-background shadow-[var(--shadow-card)] sm:grid-cols-[220px_1fr]"
            >
              <img
                src={imgs[c.name] ?? hero1}
                alt={c.name}
                className="h-full w-full object-cover"
                loading="lazy"
                width={1024}
                height={1280}
              />
              <div className="flex flex-col gap-3 p-6">
                <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                  {c.specialty}
                </div>
                <h3 className="font-display text-3xl">{c.name}</h3>
                <p className="text-sm text-foreground/70">{c.bio}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- EVENTS / COMMUNITY ---------------- */
export function Events() {
  const { data: events } = useSuspenseQuery(eventsQuery);
  return (
    <section id="events" className="container-x py-20">
      <span className="pill border-primary/30 bg-primary/10 text-primary">
        Community &amp; Events
      </span>
      <h2 className="mt-4 text-4xl md:text-6xl">Stronger Together</h2>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {events.map((e) => (
          <div
            key={e.id}
            className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6"
          >
            <Calendar className="h-6 w-6 text-primary" />
            <h3 className="font-display text-2xl">{e.title}</h3>
            {e.recurring && (
              <div className="text-xs font-semibold uppercase tracking-wider text-accent">
                {e.recurring}
              </div>
            )}
            <p className="text-sm text-foreground/70">{e.description}</p>
            {e.location && (
              <div className="mt-auto flex items-center gap-2 text-xs text-foreground/60">
                <MapPin className="h-3.5 w-3.5" />
                {e.location}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- TESTIMONIALS ---------------- */
export function Testimonials() {
  const { data: reviews } = useSuspenseQuery(reviewsQuery);
  const [name, setName] = useState("");
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !text.trim()) return;
    setBusy(true);
    const { error } = await supabase
      .from("reviews")
      .insert({ name: name.trim(), rating, text: text.trim(), approved: false });
    setBusy(false);
    if (error) {
      toast.error("Could not send review. Please try again.");
      return;
    }
    setName("");
    setText("");
    setRating(5);
    toast.success("Thanks! Your review will appear once approved.");
  };

  return (
    <section
      className="py-20"
      style={{ backgroundColor: "color-mix(in oklab, var(--sand) 40%, var(--background))" }}
    >
      <div className="container-x grid gap-10 md:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="pill border-accent/40 bg-accent/10 text-accent-foreground">
            Testimonials
          </span>
          <h2 className="mt-4 text-4xl md:text-6xl">What Our Members Say</h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {reviews.map((r) => (
              <blockquote
                key={r.id}
                className="rounded-3xl border border-border bg-background p-5"
              >
                <div className="mb-2 flex gap-0.5 text-primary">
                  {Array.from({ length: r.rating }).map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-current" />
                  ))}
                </div>
                <p className="text-sm text-foreground/85">"{r.text}"</p>
                <footer className="mt-3 text-xs font-semibold uppercase tracking-wider text-foreground/60">
                  — {r.name}
                </footer>
              </blockquote>
            ))}
            {reviews.length === 0 && (
              <p className="text-sm text-foreground/60">Be the first to leave a review!</p>
            )}
          </div>
        </div>

        <form
          onSubmit={submit}
          className="flex flex-col gap-3 rounded-3xl border border-border bg-background p-6"
        >
          <h3 className="font-display text-2xl">Leave a Review</h3>
          <input
            required
            maxLength={80}
            placeholder="Your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm"
          />
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} stars`}
              >
                <Star
                  className={`h-6 w-6 ${
                    n <= rating ? "fill-primary text-primary" : "text-foreground/30"
                  }`}
                />
              </button>
            ))}
          </div>
          <textarea
            required
            maxLength={500}
            rows={4}
            placeholder="Tell us about your experience..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm"
          />
          <button type="submit" disabled={busy} className="btn-magenta disabled:opacity-60">
            {busy ? "Sending…" : "Submit Review"}
          </button>
          <p className="text-xs text-foreground/50">
            Reviews appear once approved by the studio.
          </p>
        </form>
      </div>
    </section>
  );
}

/* ---------------- CONTACT ---------------- */
export function Contact({ settings }: { settings: SiteSettings }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const c = settings.contact;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setBusy(true);
    const { error } = await supabase.from("contact_messages").insert({
      name: name.trim(),
      phone: phone.trim() || null,
      email: email.trim() || null,
      message: message.trim(),
    });
    setBusy(false);
    if (error) {
      toast.error("Could not send. Please WhatsApp us instead.");
      return;
    }
    setName(""); setPhone(""); setEmail(""); setMessage("");
    toast.success("Thanks! We'll get back to you shortly.");
  };

  return (
    <section id="contact" className="container-x py-20">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <span className="pill border-primary/30 bg-primary/10 text-primary">Visit / Contact</span>
          <h2 className="mt-4 text-4xl md:text-6xl">Find Us in Buruburu</h2>
          <p className="mt-4 text-foreground/75">{c.address}</p>
          <ul className="mt-6 space-y-2 text-sm">
            {c.phones.map((p) => (
              <li key={p}>
                📞 <a href={`tel:${p.replace(/\s/g, "")}`} className="hover:text-primary">{p}</a>
              </li>
            ))}
            <li>
              💬{" "}
              <a
                href={waLink("Hi Encore!")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold hover:underline"
              >
                Chat on WhatsApp
              </a>
            </li>
            <li>
              📸 IG:{" "}
              <a
                href={`https://instagram.com/${c.instagram}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                @{c.instagram}
              </a>
            </li>
            <li>🎵 TikTok: @{c.tiktok}</li>
          </ul>

          <div className="mt-6 aspect-video overflow-hidden rounded-3xl border border-border">
            <iframe
              title="Encore Fitness Studio location"
              src={`https://www.google.com/maps?q=${encodeURIComponent(c.maps_query)}&output=embed`}
              className="h-full w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>

        <form
          onSubmit={submit}
          className="flex flex-col gap-3 rounded-3xl border border-border bg-card p-6"
        >
          <h3 className="font-display text-2xl">Send us a message</h3>
          <input
            required maxLength={80} placeholder="Your name"
            value={name} onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm"
          />
          <input
            type="tel" maxLength={20} placeholder="Phone (optional)"
            value={phone} onChange={(e) => setPhone(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm"
          />
          <input
            type="email" maxLength={120} placeholder="Email (optional)"
            value={email} onChange={(e) => setEmail(e.target.value)}
            className="rounded-xl border border-border bg-background px-4 py-3 text-sm"
          />
          <textarea
            required maxLength={800} rows={5} placeholder="How can we help?"
            value={message} onChange={(e) => setMessage(e.target.value)}
            className="resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm"
          />
          <button type="submit" disabled={busy} className="btn-magenta disabled:opacity-60">
            {busy ? "Sending…" : "Send message"}
          </button>
        </form>
      </div>
    </section>
  );
}
