import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useState, useMemo } from "react";
import { toast } from "sonner";
import {
  LayoutDashboard, CalendarCheck, Dumbbell, ShoppingBag, Package,
  Users, PartyPopper, ImageIcon, Star, Mail, LogOut, Loader2, Plus, Trash2, Check, X as XIcon,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import {
  meRoleQuery, adminBookingsQuery, adminClassesQuery, adminOrdersQuery,
  adminProductsQuery, adminMembersQuery, adminEventsQuery, adminGalleryQuery,
  adminReviewsQuery, adminMessagesQuery,
} from "@/lib/admin-data";
import { waLink } from "@/lib/whatsapp";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TABS = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "bookings", label: "Bookings", icon: CalendarCheck },
  { id: "classes", label: "Classes", icon: Dumbbell },
  { id: "orders", label: "Orders", icon: ShoppingBag },
  { id: "products", label: "Products", icon: Package },
  { id: "members", label: "Members", icon: Users },
  { id: "events", label: "Events", icon: PartyPopper },
  { id: "gallery", label: "Gallery", icon: ImageIcon },
  { id: "reviews", label: "Reviews", icon: Star },
  { id: "messages", label: "Messages", icon: Mail },
] as const;
type TabId = (typeof TABS)[number]["id"];

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({ meta: [{ title: "Admin — Encore Fitness" }, { name: "robots", content: "noindex" }] }),
  loader: ({ context }) => {
    context.queryClient.ensureQueryData(meRoleQuery);
  },
  component: AdminShell,
});

function AdminShell() {
  const { data: me } = useSuspenseQuery(meRoleQuery);
  const navigate = useNavigate();
  const [tab, setTab] = useState<TabId>("dashboard");

  const isAdmin = me.roles.includes("admin");

  async function signOut() {
    await supabase.auth.signOut();
    navigate({ to: "/auth" });
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="max-w-md rounded-2xl border border-border bg-card p-8 text-center shadow-card">
          <h1 className="font-display text-3xl uppercase">Not authorized</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You're signed in as <strong>{me.user?.email}</strong>, but you don't have admin access.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link to="/" className="btn-teal-outline">Back to site</Link>
            <button onClick={signOut} className="btn-magenta">Sign out</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="hidden w-60 shrink-0 flex-col border-r border-border bg-card md:flex">
        <div className="border-b border-border px-5 py-5">
          <Link to="/" className="flex items-baseline gap-2">
            <span className="font-display text-2xl text-primary">ENCORE</span>
            <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Admin</span>
          </Link>
        </div>
        <nav className="flex-1 space-y-1 p-3">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium transition ${
                  active ? "bg-accent/15 text-accent-foreground" : "text-foreground/75 hover:bg-secondary"
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </nav>
        <div className="border-t border-border p-3">
          <div className="mb-2 truncate px-2 text-xs text-muted-foreground">{me.user?.email}</div>
          <button onClick={signOut} className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-foreground/75 hover:bg-secondary">
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <div className="flex-1">
        <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
          <div className="flex items-center justify-between px-6 py-4">
            <h1 className="font-display text-2xl uppercase tracking-tight">
              {TABS.find((t) => t.id === tab)?.label}
            </h1>
            <div className="md:hidden">
              <select
                value={tab}
                onChange={(e) => setTab(e.target.value as TabId)}
                className="rounded-md border border-border bg-background px-3 py-1.5 text-sm"
              >
                {TABS.map((t) => (
                  <option key={t.id} value={t.id}>{t.label}</option>
                ))}
              </select>
            </div>
          </div>
        </header>
        <main className="p-6">
          {tab === "dashboard" && <Dashboard />}
          {tab === "bookings" && <BookingsPanel />}
          {tab === "classes" && <ClassesPanel />}
          {tab === "orders" && <OrdersPanel />}
          {tab === "products" && <ProductsPanel />}
          {tab === "members" && <MembersPanel />}
          {tab === "events" && <EventsPanel />}
          {tab === "gallery" && <GalleryPanel />}
          {tab === "reviews" && <ReviewsPanel />}
          {tab === "messages" && <MessagesPanel />}
        </main>
      </div>
    </div>
  );
}

/* ---------- Dashboard ---------- */
function Dashboard() {
  const bookings = useQuery(adminBookingsQuery);
  const orders = useQuery(adminOrdersQuery);
  const products = useQuery(adminProductsQuery);
  const reviews = useQuery(adminReviewsQuery);
  const members = useQuery(adminMembersQuery);

  const today = new Date().toISOString().slice(0, 10);
  const todaysBookings = (bookings.data ?? []).filter((b) => b.session_date === today).length;
  const pendingOrders = (orders.data ?? []).filter((o) => o.status === "new").length;
  const pendingReviews = (reviews.data ?? []).filter((r) => !r.approved).length;
  const lowStock = (products.data ?? []).filter((p) => p.stock > 0 && p.stock <= 3).length;

  const tiles = [
    { label: "Bookings today", value: todaysBookings, tone: "magenta" as const },
    { label: "Pending orders", value: pendingOrders, tone: "teal" as const },
    { label: "Reviews to moderate", value: pendingReviews, tone: "sand" as const },
    { label: "Low stock", value: lowStock, tone: "brown" as const },
    { label: "Total members", value: members.data?.length ?? 0, tone: "teal" as const },
    { label: "Total bookings", value: bookings.data?.length ?? 0, tone: "magenta" as const },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {tiles.map((t) => (
        <div key={t.label} className="rounded-xl border border-border bg-card p-5 shadow-card">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{t.label}</div>
          <div className={`mt-2 font-display text-5xl ${
            t.tone === "magenta" ? "text-primary" :
            t.tone === "teal" ? "text-accent" :
            "text-foreground"
          }`}>
            {t.value}
          </div>
        </div>
      ))}
    </div>
  );
}

/* ---------- Bookings ---------- */
function BookingsPanel() {
  const q = useQuery(adminBookingsQuery);
  const qc = useQueryClient();
  const [filter, setFilter] = useState<"upcoming" | "past" | "all">("upcoming");

  const rows = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    const data = q.data ?? [];
    if (filter === "upcoming") return data.filter((r) => r.session_date >= today);
    if (filter === "past") return data.filter((r) => r.session_date < today);
    return data;
  }, [q.data, filter]);

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("bookings").update({ status: status as "upcoming" | "attended" | "no_show" | "cancelled" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "bookings"] });
      toast.success("Booking updated");
    },
    onError: (e) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("bookings").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "bookings"] });
      toast.success("Booking removed");
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {(["upcoming", "past", "all"] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium capitalize transition ${
              filter === f ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground/75 hover:bg-secondary/80"
            }`}
          >
            {f}
          </button>
        ))}
        <div className="ml-auto text-xs text-muted-foreground">{rows.length} bookings</div>
      </div>

      {q.isLoading ? <LoadingRow /> : (
        <AdminTable
          headers={["Date", "Class", "Member", "Phone", "Status", ""]}
          rows={rows.map((r) => {
            const c = r.classes as { name?: string; coach?: string | null; start_time?: string } | null;
            const p = r.profiles as { name?: string; phone?: string } | null;
            return [
              <span key="d" className="whitespace-nowrap text-sm">{r.session_date}</span>,
              <span key="c" className="text-sm">
                {c?.name ?? "—"} <span className="text-muted-foreground">{c?.start_time?.slice(0, 5)}</span>
                {c?.coach && <div className="text-xs text-muted-foreground">{c.coach}</div>}
              </span>,
              <span key="m" className="text-sm">{p?.name ?? "—"}</span>,
              <span key="p" className="text-sm">
                {p?.phone ? (
                  <a href={waLink(`Hi ${p.name ?? "member"}!`, p.phone)} target="_blank" rel="noopener" className="text-accent hover:underline">
                    {p.phone}
                  </a>
                ) : "—"}
              </span>,
              <StatusPill key="s" value={r.status} options={["upcoming", "attended", "no_show", "cancelled"]}
                onChange={(v) => updateStatus.mutate({ id: r.id, status: v })} />,
              <RowActions key="a" onDelete={() => del.mutate(r.id)} />,
            ];
          })}
        />
      )}
    </div>
  );
}

/* ---------- Classes ---------- */
function ClassesPanel() {
  const q = useQuery(adminClassesQuery);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<null | Partial<ClassRow>>(null);

  const upsert = useMutation({
    mutationFn: async (row: Partial<ClassRow>) => {
      const payload = {
        name: row.name ?? "",
        day_of_week: Number(row.day_of_week ?? 1),
        start_time: row.start_time ?? "06:00",
        end_time: row.end_time ?? "07:00",
        coach: row.coach ?? null,
        capacity: Number(row.capacity ?? 20),
        active: row.active ?? true,
        sort_order: Number(row.sort_order ?? 0),
      };
      if (row.id) {
        const { error } = await supabase.from("classes").update(payload).eq("id", row.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("classes").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "classes"] });
      qc.invalidateQueries({ queryKey: ["classes"] });
      toast.success("Class saved");
      setEditing(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("classes").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "classes"] });
      toast.success("Class removed");
    },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setEditing({})} className="btn-magenta inline-flex items-center gap-1">
          <Plus className="h-4 w-4" /> New class
        </button>
      </div>

      {editing && <ClassEditor initial={editing} onCancel={() => setEditing(null)} onSave={(v) => upsert.mutate(v)} busy={upsert.isPending} />}

      {q.isLoading ? <LoadingRow /> : (
        <AdminTable
          headers={["Day", "Time", "Class", "Coach", "Capacity", "Active", ""]}
          rows={(q.data ?? []).map((c) => [
            <span key="d">{DAYS[c.day_of_week]}</span>,
            <span key="t">{c.start_time?.slice(0, 5)}–{c.end_time?.slice(0, 5)}</span>,
            <span key="n" className="font-medium">{c.name}</span>,
            <span key="co">{c.coach ?? "—"}</span>,
            <span key="ca">{c.capacity}</span>,
            <ToggleActive key="a" value={c.active} onChange={(v) => upsert.mutate({ ...c, active: v })} />,
            <RowActions key="x" onEdit={() => setEditing(c)} onDelete={() => del.mutate(c.id)} />,
          ])}
        />
      )}
    </div>
  );
}

type ClassRow = {
  id?: string; name: string; day_of_week: number; start_time: string; end_time: string;
  coach: string | null; capacity: number; active: boolean; sort_order: number;
};

function ClassEditor({
  initial, onCancel, onSave, busy,
}: { initial: Partial<ClassRow>; onCancel: () => void; onSave: (v: Partial<ClassRow>) => void; busy: boolean }) {
  const [v, setV] = useState<Partial<ClassRow>>(initial);
  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSave(v); }}
      className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4"
    >
      <FormField label="Name"><input required className={inp} value={v.name ?? ""} onChange={(e) => setV({ ...v, name: e.target.value })} /></FormField>
      <FormField label="Day">
        <select className={inp} value={v.day_of_week ?? 1} onChange={(e) => setV({ ...v, day_of_week: Number(e.target.value) })}>
          {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
        </select>
      </FormField>
      <FormField label="Start"><input type="time" className={inp} value={v.start_time ?? "06:00"} onChange={(e) => setV({ ...v, start_time: e.target.value })} /></FormField>
      <FormField label="End"><input type="time" className={inp} value={v.end_time ?? "07:00"} onChange={(e) => setV({ ...v, end_time: e.target.value })} /></FormField>
      <FormField label="Coach"><input className={inp} value={v.coach ?? ""} onChange={(e) => setV({ ...v, coach: e.target.value })} /></FormField>
      <FormField label="Capacity"><input type="number" className={inp} value={v.capacity ?? 20} onChange={(e) => setV({ ...v, capacity: Number(e.target.value) })} /></FormField>
      <FormField label="Sort"><input type="number" className={inp} value={v.sort_order ?? 0} onChange={(e) => setV({ ...v, sort_order: Number(e.target.value) })} /></FormField>
      <FormField label="Active">
        <select className={inp} value={String(v.active ?? true)} onChange={(e) => setV({ ...v, active: e.target.value === "true" })}>
          <option value="true">Active</option><option value="false">Hidden</option>
        </select>
      </FormField>
      <div className="col-span-full flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-teal-outline">Cancel</button>
        <button type="submit" disabled={busy} className="btn-magenta">{busy ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}

/* ---------- Orders ---------- */
function OrdersPanel() {
  const q = useQuery(adminOrdersQuery);
  const qc = useQueryClient();

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("orders").update({ status: status as "new" | "confirmed" | "delivered" | "cancelled" }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "orders"] }); toast.success("Order updated"); },
    onError: (e) => toast.error(e.message),
  });

  return q.isLoading ? <LoadingRow /> : (
    <AdminTable
      headers={["Date", "Customer", "Items", "Total", "Status", ""]}
      rows={(q.data ?? []).map((o) => {
        const items = Array.isArray(o.items) ? (o.items as Array<{ name?: string; qty?: number }>) : [];
        return [
          <span key="d" className="whitespace-nowrap text-xs">{new Date(o.created_at as string).toLocaleString()}</span>,
          <span key="c" className="text-sm">
            <div className="font-medium">{o.customer_name}</div>
            <a href={waLink(`Hi ${o.customer_name}, about your Encore order…`, o.phone)} target="_blank" rel="noopener"
              className="text-xs text-accent hover:underline">{o.phone}</a>
          </span>,
          <span key="i" className="text-xs text-foreground/80">
            {items.map((it, idx) => <div key={idx}>{it.qty}× {it.name}</div>)}
          </span>,
          <span key="t" className="whitespace-nowrap font-medium">KES {Number(o.total).toLocaleString()}</span>,
          <StatusPill key="s" value={o.status} options={["new", "confirmed", "delivered", "cancelled"]}
            onChange={(v) => updateStatus.mutate({ id: o.id, status: v })} />,
          <span key="n" className="text-xs text-muted-foreground">{o.notes ?? ""}</span>,
        ];
      })}
    />
  );
}

/* ---------- Products ---------- */
function ProductsPanel() {
  const q = useQuery(adminProductsQuery);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<null | Partial<ProductRow>>(null);

  const upsert = useMutation({
    mutationFn: async (row: Partial<ProductRow>) => {
      const payload = {
        name: row.name ?? "",
        description: row.description ?? null,
        benefit: row.benefit ?? null,
        price: row.price ? Number(row.price) : null,
        image_url: row.image_url ?? null,
        stock: Number(row.stock ?? 0),
        visible: row.visible ?? true,
        sort_order: Number(row.sort_order ?? 0),
      };
      if (row.id) {
        const { error } = await supabase.from("products").update(payload).eq("id", row.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("products").insert(payload);
        if (error) throw error;
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "products"] });
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Product saved");
      setEditing(null);
    },
    onError: (e) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("products").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "products"] }); toast.success("Removed"); },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setEditing({})} className="btn-magenta inline-flex items-center gap-1"><Plus className="h-4 w-4" /> New product</button>
      </div>
      {editing && <ProductEditor initial={editing} onCancel={() => setEditing(null)} onSave={(v) => upsert.mutate(v)} busy={upsert.isPending} />}
      {q.isLoading ? <LoadingRow /> : (
        <AdminTable
          headers={["Product", "Price", "Stock", "Visible", ""]}
          rows={(q.data ?? []).map((p) => [
            <div key="n" className="flex items-center gap-3">
              {p.image_url ? <img src={p.image_url} alt="" className="h-10 w-10 rounded-md object-cover" /> : <div className="h-10 w-10 rounded-md bg-secondary" />}
              <div>
                <div className="font-medium">{p.name}</div>
                <div className="text-xs text-muted-foreground">{p.benefit}</div>
              </div>
            </div>,
            <span key="pr">{p.price ? `KES ${Number(p.price).toLocaleString()}` : <span className="text-muted-foreground">On request</span>}</span>,
            <span key="s">{p.stock}</span>,
            <ToggleActive key="v" value={p.visible} onChange={(v) => upsert.mutate({ ...p, visible: v })} />,
            <RowActions key="a" onEdit={() => setEditing(p)} onDelete={() => del.mutate(p.id)} />,
          ])}
        />
      )}
    </div>
  );
}

type ProductRow = {
  id?: string; name: string; description: string | null; benefit: string | null;
  price: number | null; image_url: string | null; stock: number; visible: boolean; sort_order: number;
};

function ProductEditor({ initial, onCancel, onSave, busy }: { initial: Partial<ProductRow>; onCancel: () => void; onSave: (v: Partial<ProductRow>) => void; busy: boolean }) {
  const [v, setV] = useState<Partial<ProductRow>>(initial);
  return (
    <form onSubmit={(e) => { e.preventDefault(); onSave(v); }} className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
      <FormField label="Name"><input required className={inp} value={v.name ?? ""} onChange={(e) => setV({ ...v, name: e.target.value })} /></FormField>
      <FormField label="Benefit / tagline"><input className={inp} value={v.benefit ?? ""} onChange={(e) => setV({ ...v, benefit: e.target.value })} /></FormField>
      <FormField label="Price (KES, leave empty = on request)"><input type="number" step="1" className={inp} value={v.price ?? ""} onChange={(e) => setV({ ...v, price: e.target.value ? Number(e.target.value) : null })} /></FormField>
      <FormField label="Stock"><input type="number" className={inp} value={v.stock ?? 0} onChange={(e) => setV({ ...v, stock: Number(e.target.value) })} /></FormField>
      <FormField label="Image URL"><input className={inp} value={v.image_url ?? ""} onChange={(e) => setV({ ...v, image_url: e.target.value })} /></FormField>
      <FormField label="Sort"><input type="number" className={inp} value={v.sort_order ?? 0} onChange={(e) => setV({ ...v, sort_order: Number(e.target.value) })} /></FormField>
      <FormField label="Description" className="sm:col-span-2"><textarea rows={2} className={inp} value={v.description ?? ""} onChange={(e) => setV({ ...v, description: e.target.value })} /></FormField>
      <FormField label="Visible">
        <select className={inp} value={String(v.visible ?? true)} onChange={(e) => setV({ ...v, visible: e.target.value === "true" })}>
          <option value="true">Visible</option><option value="false">Hidden</option>
        </select>
      </FormField>
      <div className="col-span-full flex justify-end gap-2">
        <button type="button" onClick={onCancel} className="btn-teal-outline">Cancel</button>
        <button type="submit" disabled={busy} className="btn-magenta">{busy ? "Saving…" : "Save"}</button>
      </div>
    </form>
  );
}

/* ---------- Members ---------- */
function MembersPanel() {
  const q = useQuery(adminMembersQuery);
  const qc = useQueryClient();

  const updateProfile = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => {
      const { error } = await supabase.from("profiles").update(patch as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "members"] }); toast.success("Member updated"); },
    onError: (e) => toast.error(e.message),
  });

  const toggleAdmin = useMutation({
    mutationFn: async ({ id, makeAdmin }: { id: string; makeAdmin: boolean }) => {
      if (makeAdmin) {
        const { error } = await supabase.from("user_roles").insert({ user_id: id, role: "admin" });
        if (error && !String(error.message).includes("duplicate")) throw error;
      } else {
        const { error } = await supabase.from("user_roles").delete().eq("user_id", id).eq("role", "admin");
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "members"] }); toast.success("Role updated"); },
    onError: (e) => toast.error(e.message),
  });

  return q.isLoading ? <LoadingRow /> : (
    <AdminTable
      headers={["Name", "Phone", "Tier", "Expiry", "Admin"]}
      rows={(q.data ?? []).map((m) => {
        const roles = (((m as { user_roles?: Array<{ role: string }> }).user_roles ?? []) as Array<{ role: string }>).map((r) => r.role);
        const isAdmin = roles.includes("admin");
        return [
          <span key="n" className="font-medium">{m.name || "—"}</span>,
          <a key="p" href={m.phone ? waLink(`Hi ${m.name ?? "member"}!`, m.phone) : "#"} className="text-sm text-accent hover:underline">{m.phone ?? "—"}</a>,
          <select key="t" className={inp} value={m.membership_tier ?? "none"}
            onChange={(e) => updateProfile.mutate({ id: m.id, patch: { membership_tier: e.target.value } })}>
            <option value="none">None</option>
            <option value="drop_in">Drop-in</option>
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
          </select>,
          <input key="e" type="date" className={inp} defaultValue={m.membership_expiry ?? ""}
            onBlur={(e) => updateProfile.mutate({ id: m.id, patch: { membership_expiry: e.target.value || null } })} />,
          <ToggleActive key="a" value={isAdmin} onChange={(v) => toggleAdmin.mutate({ id: m.id, makeAdmin: v })} />,
        ];
      })}
    />
  );
}

/* ---------- Events ---------- */
function EventsPanel() {
  const q = useQuery(adminEventsQuery);
  const qc = useQueryClient();
  const [editing, setEditing] = useState<null | Record<string, unknown>>(null);

  const upsert = useMutation({
    mutationFn: async (row: Record<string, unknown>) => {
      const payload = {
        title: row.title ?? "",
        event_date: row.event_date || null,
        recurring: row.recurring || null,
        description: row.description ?? null,
        image_url: row.image_url ?? null,
        location: row.location ?? null,
        active: row.active ?? true,
      };
      if (row.id) {
        const { error } = await supabase.from("events").update(payload as never).eq("id", row.id as string);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("events").insert(payload as never);
        if (error) throw error;
      }
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "events"] }); toast.success("Event saved"); setEditing(null); },
    onError: (e) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("events").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "events"] }); toast.success("Removed"); },
  });

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <button onClick={() => setEditing({})} className="btn-magenta inline-flex items-center gap-1"><Plus className="h-4 w-4" /> New event</button>
      </div>
      {editing && (
        <form onSubmit={(e) => { e.preventDefault(); upsert.mutate(editing); }}
          className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
          <FormField label="Title"><input required className={inp} value={(editing.title as string) ?? ""} onChange={(e) => setEditing({ ...editing, title: e.target.value })} /></FormField>
          <FormField label="Date"><input type="date" className={inp} value={(editing.event_date as string) ?? ""} onChange={(e) => setEditing({ ...editing, event_date: e.target.value })} /></FormField>
          <FormField label="Recurring (e.g. Every Sat)"><input className={inp} value={(editing.recurring as string) ?? ""} onChange={(e) => setEditing({ ...editing, recurring: e.target.value })} /></FormField>
          <FormField label="Location"><input className={inp} value={(editing.location as string) ?? ""} onChange={(e) => setEditing({ ...editing, location: e.target.value })} /></FormField>
          <FormField label="Image URL" className="sm:col-span-2"><input className={inp} value={(editing.image_url as string) ?? ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} /></FormField>
          <FormField label="Description" className="sm:col-span-2"><textarea rows={2} className={inp} value={(editing.description as string) ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} /></FormField>
          <div className="col-span-full flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="btn-teal-outline">Cancel</button>
            <button type="submit" className="btn-magenta">Save</button>
          </div>
        </form>
      )}
      {q.isLoading ? <LoadingRow /> : (
        <AdminTable
          headers={["Title", "Date / Recurring", "Location", "Active", ""]}
          rows={(q.data ?? []).map((ev) => [
            <span key="t" className="font-medium">{ev.title}</span>,
            <span key="d" className="text-sm">{ev.event_date ?? ev.recurring ?? "—"}</span>,
            <span key="l" className="text-sm">{ev.location ?? "—"}</span>,
            <ToggleActive key="a" value={ev.active} onChange={(v) => upsert.mutate({ ...ev, active: v })} />,
            <RowActions key="x" onEdit={() => setEditing(ev)} onDelete={() => del.mutate(ev.id)} />,
          ])}
        />
      )}
    </div>
  );
}

/* ---------- Gallery ---------- */
function GalleryPanel() {
  const q = useQuery(adminGalleryQuery);
  const qc = useQueryClient();
  const [form, setForm] = useState({ image_url: "", category: "action", caption: "", sort_order: 0 });

  const add = useMutation({
    mutationFn: async () => {
      if (!form.image_url) throw new Error("Image URL required");
      const { error } = await supabase.from("gallery").insert(form);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "gallery"] }); setForm({ image_url: "", category: "action", caption: "", sort_order: 0 }); toast.success("Added"); },
    onError: (e) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("gallery").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "gallery"] }); toast.success("Removed"); },
  });

  return (
    <div className="space-y-4">
      <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-5">
        <FormField label="Image URL" className="sm:col-span-2"><input required className={inp} value={form.image_url} onChange={(e) => setForm({ ...form, image_url: e.target.value })} /></FormField>
        <FormField label="Category">
          <select className={inp} value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="action">Action</option><option value="coaches">Coaches</option>
            <option value="events">Events</option><option value="space">Space</option>
          </select>
        </FormField>
        <FormField label="Caption"><input className={inp} value={form.caption} onChange={(e) => setForm({ ...form, caption: e.target.value })} /></FormField>
        <div className="flex items-end"><button type="submit" className="btn-magenta w-full">Add photo</button></div>
      </form>

      {q.isLoading ? <LoadingRow /> : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {(q.data ?? []).map((g) => (
            <div key={g.id} className="group relative overflow-hidden rounded-lg border border-border bg-card">
              <img src={g.image_url} alt={g.caption ?? ""} className="aspect-square w-full object-cover" />
              <div className="p-2 text-xs">
                <div className="font-semibold uppercase tracking-wider text-muted-foreground">{g.category}</div>
                <div className="truncate">{g.caption}</div>
              </div>
              <button onClick={() => del.mutate(g.id)}
                className="absolute right-2 top-2 rounded-full bg-background/90 p-1 text-destructive opacity-0 shadow transition group-hover:opacity-100">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Reviews ---------- */
function ReviewsPanel() {
  const q = useQuery(adminReviewsQuery);
  const qc = useQueryClient();

  const setApproved = useMutation({
    mutationFn: async ({ id, approved }: { id: string; approved: boolean }) => {
      const { error } = await supabase.from("reviews").update({ approved }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "reviews"] }); qc.invalidateQueries({ queryKey: ["reviews"] }); },
    onError: (e) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("reviews").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["admin", "reviews"] }); toast.success("Removed"); },
  });

  return q.isLoading ? <LoadingRow /> : (
    <div className="grid gap-3 md:grid-cols-2">
      {(q.data ?? []).map((r) => (
        <div key={r.id} className={`rounded-xl border p-4 ${r.approved ? "border-border bg-card" : "border-primary/40 bg-primary/5"}`}>
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="font-medium">{r.name}</div>
              <div className="text-xs text-muted-foreground">{"★".repeat(r.rating ?? 0)}{"☆".repeat(5 - (r.rating ?? 0))}</div>
            </div>
            <div className="flex gap-1">
              {!r.approved && (
                <button onClick={() => setApproved.mutate({ id: r.id, approved: true })}
                  className="rounded-md bg-success p-1.5 text-white" title="Approve"><Check className="h-4 w-4" /></button>
              )}
              {r.approved && (
                <button onClick={() => setApproved.mutate({ id: r.id, approved: false })}
                  className="rounded-md bg-secondary p-1.5" title="Unapprove"><XIcon className="h-4 w-4" /></button>
              )}
              <button onClick={() => del.mutate(r.id)}
                className="rounded-md bg-destructive/10 p-1.5 text-destructive" title="Delete"><Trash2 className="h-4 w-4" /></button>
            </div>
          </div>
          <p className="text-sm text-foreground/80">{r.text}</p>
        </div>
      ))}
      {(q.data ?? []).length === 0 && <div className="text-sm text-muted-foreground">No reviews yet.</div>}
    </div>
  );
}

/* ---------- Messages ---------- */
function MessagesPanel() {
  const q = useQuery(adminMessagesQuery);
  const qc = useQueryClient();
  const toggle = useMutation({
    mutationFn: async ({ id, handled }: { id: string; handled: boolean }) => {
      const { error } = await supabase.from("contact_messages").update({ handled }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "messages"] }),
  });

  return q.isLoading ? <LoadingRow /> : (
    <AdminTable
      headers={["When", "From", "Message", "Handled"]}
      rows={(q.data ?? []).map((m) => [
        <span key="w" className="whitespace-nowrap text-xs">{new Date(m.created_at as string).toLocaleString()}</span>,
        <span key="f" className="text-sm">
          <div className="font-medium">{m.name}</div>
          {m.phone && <a href={waLink(`Hi ${m.name},`, m.phone)} target="_blank" rel="noopener" className="text-xs text-accent hover:underline">{m.phone}</a>}
          {m.email && <div className="text-xs text-muted-foreground">{m.email}</div>}
        </span>,
        <span key="m" className="text-sm text-foreground/80">{m.message}</span>,
        <ToggleActive key="h" value={m.handled} onChange={(v) => toggle.mutate({ id: m.id, handled: v })} />,
      ])}
    />
  );
}

/* ---------- Shared bits ---------- */
const inp = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm outline-none focus:border-accent focus:ring-2 focus:ring-accent/30";

function FormField({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function AdminTable({ headers, rows }: { headers: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-secondary/60 text-left">
            {headers.map((h) => <th key={h} className="px-3 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={headers.length} className="px-3 py-8 text-center text-sm text-muted-foreground">Nothing here yet.</td></tr>
          ) : rows.map((r, i) => (
            <tr key={i} className="border-b border-border/60 last:border-b-0 hover:bg-secondary/30">
              {r.map((cell, j) => <td key={j} className="px-3 py-3 align-top">{cell}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function StatusPill({ value, options, onChange }: { value: string; options: string[]; onChange: (v: string) => void }) {
  const color =
    value === "attended" || value === "delivered" || value === "confirmed" ? "bg-success/15 text-success" :
    value === "cancelled" || value === "no_show" ? "bg-destructive/10 text-destructive" :
    value === "new" || value === "upcoming" ? "bg-accent/15 text-accent-foreground" :
    "bg-secondary text-foreground/70";
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className={`rounded-full border-none px-3 py-1 text-xs font-semibold capitalize outline-none ${color}`}>
      {options.map((o) => <option key={o} value={o}>{o.replace("_", " ")}</option>)}
    </select>
  );
}

function ToggleActive({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" onClick={() => onChange(!value)}
      className={`relative h-6 w-11 rounded-full transition ${value ? "bg-accent" : "bg-secondary"}`}>
      <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${value ? "translate-x-5" : "translate-x-0.5"}`} />
    </button>
  );
}

function RowActions({ onEdit, onDelete }: { onEdit?: () => void; onDelete?: () => void }) {
  return (
    <div className="flex justify-end gap-1">
      {onEdit && <button onClick={onEdit} className="rounded-md bg-secondary px-2 py-1 text-xs">Edit</button>}
      {onDelete && (
        <button onClick={() => { if (confirm("Delete this item?")) onDelete(); }}
          className="rounded-md bg-destructive/10 p-1.5 text-destructive"><Trash2 className="h-4 w-4" /></button>
      )}
    </div>
  );
}

function LoadingRow() {
  return <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</div>;
}
