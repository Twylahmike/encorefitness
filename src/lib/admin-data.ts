import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export const meRoleQuery = queryOptions({
  queryKey: ["me-role"],
  staleTime: 60_000,
  queryFn: async () => {
    const { data: userData } = await supabase.auth.getUser();
    const user = userData.user;
    if (!user) return { user: null, roles: [] as string[] };
    const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (error) throw error;
    return { user, roles: (data ?? []).map((r) => r.role as string) };
  },
});

export const adminBookingsQuery = queryOptions({
  queryKey: ["admin", "bookings"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("bookings")
      .select("id, user_id, class_id, session_date, status, created_at, classes(name, coach, start_time, day_of_week), profiles(name, phone)")
      .order("session_date", { ascending: false })
      .limit(500);
    if (error) throw error;
    return data ?? [];
  },
});

export const adminClassesQuery = queryOptions({
  queryKey: ["admin", "classes"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("classes")
      .select("*")
      .order("day_of_week")
      .order("start_time");
    if (error) throw error;
    return data ?? [];
  },
});

export const adminOrdersQuery = queryOptions({
  queryKey: ["admin", "orders"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) throw error;
    return data ?? [];
  },
});

export const adminProductsQuery = queryOptions({
  queryKey: ["admin", "products"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
});

export const adminMembersQuery = queryOptions({
  queryKey: ["admin", "members"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, phone, membership_tier, membership_expiry, created_at, user_roles(role)")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const adminEventsQuery = queryOptions({
  queryKey: ["admin", "events"],
  queryFn: async () => {
    const { data, error } = await supabase.from("events").select("*").order("event_date", { nullsFirst: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const adminGalleryQuery = queryOptions({
  queryKey: ["admin", "gallery"],
  queryFn: async () => {
    const { data, error } = await supabase.from("gallery").select("*").order("sort_order");
    if (error) throw error;
    return data ?? [];
  },
});

export const adminReviewsQuery = queryOptions({
  queryKey: ["admin", "reviews"],
  queryFn: async () => {
    const { data, error } = await supabase.from("reviews").select("*").order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const adminMessagesQuery = queryOptions({
  queryKey: ["admin", "messages"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("contact_messages")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});
