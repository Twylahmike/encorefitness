import { Link } from "@tanstack/react-router";
import { Menu, ShoppingBag, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useCart, cartCount } from "@/lib/cart-store";
import { waLink } from "@/lib/whatsapp";

const nav = [
  { to: "/", label: "Home", hash: "" },
  { to: "/", label: "Schedule", hash: "#schedule" },
  { to: "/", label: "Membership", hash: "#membership" },
  { to: "/", label: "Shop", hash: "", route: "/shop" as const },
  { to: "/", label: "Coaches", hash: "#coaches" },
  { to: "/", label: "Contact", hash: "#contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const cart = useCart();
  const count = cartCount(cart);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        scrolled ? "bg-background/95 backdrop-blur-md" : "bg-background/80 backdrop-blur"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="font-display text-2xl leading-none text-primary">ENCORE</span>
          <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-muted-foreground sm:inline">
            Fitness Studio
          </span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {nav.map((n) =>
            n.route ? (
              <Link
                key={n.label}
                to={n.route}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
                activeProps={{ className: "bg-accent/15 text-accent-foreground" }}
              >
                {n.label}
              </Link>
            ) : (
              <a
                key={n.label}
                href={n.hash || "/"}
                className="rounded-full px-3 py-1.5 text-sm font-medium text-foreground/80 transition-colors hover:bg-secondary hover:text-foreground"
              >
                {n.label}
              </a>
            ),
          )}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/shop"
            aria-label="Cart"
            className="relative rounded-full border border-border p-2 text-foreground/80 transition-colors hover:bg-secondary"
          >
            <ShoppingBag className="h-4 w-4" />
            {count > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                {count}
              </span>
            )}
          </Link>
          <a
            href={waLink("Hi Encore! I'd like to book a class.")}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden btn-magenta sm:inline-flex"
          >
            Book a Class
          </a>
          <button
            className="rounded-full border border-border p-2 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Menu"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t bg-background md:hidden">
          <nav className="container-x flex flex-col gap-1 py-3">
            {nav.map((n) =>
              n.route ? (
                <Link
                  key={n.label}
                  to={n.route}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
                >
                  {n.label}
                </Link>
              ) : (
                <a
                  key={n.label}
                  href={n.hash || "/"}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-2 text-sm font-medium hover:bg-secondary"
                >
                  {n.label}
                </a>
              ),
            )}
            <a
              href={waLink("Hi Encore! I'd like to book a class.")}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 btn-magenta w-full"
            >
              Book a Class
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
