import { Instagram, MapPin, Phone } from "lucide-react";
import { WHATSAPP_NUMBER, MPESA_TILL, waLink } from "@/lib/whatsapp";

export function SiteFooter() {
  return (
    <footer
      className="mt-24 border-t"
      style={{ backgroundColor: "color-mix(in oklab, var(--brown-beige) 30%, var(--nude))" }}
    >
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div>
          <div className="font-display text-3xl text-primary">ENCORE</div>
          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.18em] text-foreground/70">
            Fitness Studio
          </p>
          <p className="mt-4 max-w-xs text-sm text-foreground/70">
            Your Fitness &amp; Lifestyle Club. Buruburu, Nairobi. Since 2022.
          </p>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground/60">
            Explore
          </h4>
          <ul className="space-y-2 text-sm">
            <li><a href="#schedule" className="hover:text-primary">Schedule</a></li>
            <li><a href="#membership" className="hover:text-primary">Membership</a></li>
            <li><a href="/shop" className="hover:text-primary">Nutrition Shop</a></li>
            <li><a href="#coaches" className="hover:text-primary">Coaches</a></li>
            <li><a href="#events" className="hover:text-primary">Community</a></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground/60">
            Contact
          </h4>
          <ul className="space-y-2 text-sm">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>2nd Floor, Quickmart Building, Mumias Rd, Buruburu, Nairobi</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-accent" />
              <a href="tel:+254757840844">0757 840 844</a> ·{" "}
              <a href="tel:+254780840844">0780 840 844</a>
            </li>
            <li className="flex items-center gap-2">
              <Instagram className="h-4 w-4 text-accent" />
              <a
                href="https://instagram.com/encorefitnessburu_kenya"
                target="_blank"
                rel="noopener noreferrer"
              >
                @encorefitnessburu_kenya
              </a>
            </li>
            <li>
              <a
                href={waLink("Hi Encore!")}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary font-semibold hover:underline"
              >
                WhatsApp us
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-foreground/60">
            Pay via M-Pesa
          </h4>
          <div className="rounded-2xl border border-border bg-background/60 p-4">
            <p className="text-xs uppercase tracking-wider text-foreground/60">Till Number</p>
            <p className="font-display text-3xl text-primary">{MPESA_TILL}</p>
            <p className="mt-2 text-xs text-foreground/70">
              WhatsApp {WHATSAPP_NUMBER.replace("254", "+254 ")} after paying.
            </p>
          </div>
        </div>
      </div>

      <div className="border-t border-brown-beige/40">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-xs text-foreground/60 sm:flex-row">
          <p>© {new Date().getFullYear()} Encore Fitness Studio. All rights reserved.</p>
          <p>
            Website by <span className="font-semibold text-foreground/80">Twylah</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
