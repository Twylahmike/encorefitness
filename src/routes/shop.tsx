import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2, ArrowLeft } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { ProductCard } from "@/components/site/sections";
import supplementsImg from "@/assets/supplements.jpg";
import { productsQuery } from "@/lib/site-data";
import {
  cartTotal,
  clearCart,
  removeFromCart,
  setQty,
  useCart,
} from "@/lib/cart-store";
import { supabase } from "@/integrations/supabase/client";
import { waLink } from "@/lib/whatsapp";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Encore Nutrition Shop — Supplements in Buruburu, Nairobi" },
      {
        name: "description",
        content:
          "Creatine, ashwagandha, digestive enzymes, marine collagen and more. Members get 10% off. Order via WhatsApp or in-studio pickup.",
      },
      { property: "og:title", content: "Encore Nutrition Shop" },
      {
        property: "og:description",
        content: "Premium supplements at Encore Fitness Studio, Buruburu.",
      },
    ],
  }),
  loader: ({ context }) => context.queryClient.ensureQueryData(productsQuery),
  component: ShopPage,
  errorComponent: ({ error }) => (
    <div className="container-x py-24 text-center text-sm text-muted-foreground">
      {error.message}
    </div>
  ),
  notFoundComponent: () => <div className="container-x py-24">Not found.</div>,
});

function ShopPage() {
  const { data: products } = useSuspenseQuery(productsQuery);
  const cart = useCart();

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="container-x py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm text-foreground/60 hover:text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to home
        </Link>
        <div className="mt-6 grid gap-3">
          <span className="pill border-primary/30 bg-primary/10 text-primary">Nutrition Shop</span>
          <h1 className="font-display text-5xl md:text-7xl">Fuel Your Training</h1>
          <p className="max-w-xl text-foreground/70">
            Hand-picked supplements stocked at the studio. Members get{" "}
            <span className="font-semibold text-primary">10% off</span> — sign in at checkout to
            apply automatically.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_360px]">
          <div className="grid gap-6 sm:grid-cols-2">
            {products.map((p) => (
              <ProductCard key={p.id} p={p} defaultImage={supplementsImg} />
            ))}
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-3xl border border-border bg-card p-5 shadow-[var(--shadow-card)]">
              <h2 className="font-display text-2xl">Your Cart</h2>
              {cart.length === 0 ? (
                <p className="mt-3 text-sm text-foreground/60">
                  Your cart is empty. Tap "Order" on a product to add it.
                </p>
              ) : (
                <>
                  <ul className="mt-4 flex flex-col divide-y divide-border">
                    {cart.map((i) => (
                      <li key={i.id} className="flex items-center gap-3 py-3">
                        <div className="flex-1">
                          <div className="text-sm font-semibold">{i.name}</div>
                          <div className="text-xs text-foreground/60">
                            KES {i.price.toLocaleString()} each
                          </div>
                        </div>
                        <div className="flex items-center gap-1 rounded-full border border-border">
                          <button
                            className="p-1.5"
                            aria-label="Decrease"
                            onClick={() => setQty(i.id, i.qty - 1)}
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                          <button
                            className="p-1.5"
                            aria-label="Increase"
                            onClick={() => setQty(i.id, i.qty + 1)}
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                        <button
                          aria-label="Remove"
                          className="rounded-full p-1.5 text-foreground/50 hover:text-destructive"
                          onClick={() => removeFromCart(i.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-foreground/60">
                      Total
                    </span>
                    <span className="price-tag text-2xl">
                      KES {cartTotal(cart).toLocaleString()}
                    </span>
                  </div>
                  <Checkout />
                </>
              )}
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Checkout() {
  const cart = useCart();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (!name.trim() || !phone.trim()) {
      toast.error("Please enter your name and phone.");
      return;
    }
    setBusy(true);
    const total = cartTotal(cart);
    const items = cart.map((i) => ({
      id: i.id,
      name: i.name,
      qty: i.qty,
      price: i.price,
      line_total: i.price * i.qty,
    }));

    const { error } = await supabase.from("orders").insert({
      customer_name: name.trim(),
      phone: phone.trim(),
      items,
      total,
      status: "new",
    });
    setBusy(false);
    if (error) {
      toast.error("Order didn't save. Please WhatsApp us directly.");
    } else {
      toast.success("Order placed! Opening WhatsApp to confirm...");
      clearCart();
    }

    const lines = cart.map((i) => `• ${i.name} × ${i.qty} — KES ${(i.price * i.qty).toLocaleString()}`);
    const msg = `Hi Encore! New order:\n\nName: ${name}\nPhone: ${phone}\n\n${lines.join("\n")}\n\nTotal: KES ${total.toLocaleString()}`;
    window.open(waLink(msg), "_blank");
  };

  return (
    <form onSubmit={submit} className="mt-4 flex flex-col gap-2">
      <input
        required maxLength={80} placeholder="Your name" value={name}
        onChange={(e) => setName(e.target.value)}
        className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
      />
      <input
        required type="tel" maxLength={20} placeholder="Phone number"
        value={phone} onChange={(e) => setPhone(e.target.value)}
        className="rounded-xl border border-border bg-background px-4 py-2.5 text-sm"
      />
      <button disabled={busy} className="btn-magenta w-full disabled:opacity-60">
        {busy ? "Placing…" : "Checkout via WhatsApp"}
      </button>
      <p className="text-xs text-foreground/50">
        We'll confirm your order and delivery/pickup on WhatsApp.
      </p>
    </form>
  );
}
