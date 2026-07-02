import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type ClassRow = {
  id: string;
  name: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  coach: string | null;
  capacity: number;
  active: boolean;
  sort_order: number;
};

export type ProductRow = {
  id: string;
  name: string;
  description: string | null;
  benefit: string | null;
  price: number | null;
  image_url: string | null;
  stock: number;
  visible: boolean;
  sort_order: number;
};

export type EventRow = {
  id: string;
  title: string;
  event_date: string | null;
  recurring: string | null;
  description: string | null;
  image_url: string | null;
  location: string | null;
};

export type ReviewRow = {
  id: string;
  name: string;
  rating: number;
  text: string;
  created_at: string;
};

export type SiteSettings = {
  hero: {
    headline: string;
    subline: string;
    stats: { label: string; value: number; suffix: string }[];
  };
  contact: {
    phones: string[];
    whatsapp: string;
    instagram: string;
    tiktok: string;
    mpesa_till: string;
    address: string;
    maps_query: string;
  };
  coaches: { name: string; specialty: string; bio: string }[];
};

export const classesQuery = queryOptions({
  queryKey: ["classes"],
  queryFn: async (): Promise<ClassRow[]> => {
    const { data, error } = await supabase
      .from("classes")
      .select("*")
      .eq("active", true)
      .order("sort_order");
    if (error) throw error;
    return (data ?? []) as ClassRow[];
  },
});

export const productsQuery = queryOptions({
  queryKey: ["products"],
  queryFn: async (): Promise<ProductRow[]> => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("visible", true)
      .order("sort_order");
    if (error) throw error;
    return (data ?? []) as ProductRow[];
  },
});

export const eventsQuery = queryOptions({
  queryKey: ["events"],
  queryFn: async (): Promise<EventRow[]> => {
    const { data, error } = await supabase
      .from("events")
      .select("*")
      .eq("active", true)
      .order("created_at");
    if (error) throw error;
    return (data ?? []) as EventRow[];
  },
});

export const reviewsQuery = queryOptions({
  queryKey: ["reviews"],
  queryFn: async (): Promise<ReviewRow[]> => {
    const { data, error } = await supabase
      .from("reviews")
      .select("id,name,rating,text,created_at")
      .eq("approved", true)
      .order("created_at", { ascending: false })
      .limit(6);
    if (error) throw error;
    return (data ?? []) as ReviewRow[];
  },
});

export const settingsQuery = queryOptions({
  queryKey: ["site_settings"],
  queryFn: async (): Promise<SiteSettings> => {
    const { data, error } = await supabase.from("site_settings").select("key,value");
    if (error) throw error;
    const map = Object.fromEntries((data ?? []).map((r) => [r.key, r.value]));
    return map as unknown as SiteSettings;
  },
});
