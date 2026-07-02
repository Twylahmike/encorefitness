import { createFileRoute } from "@tanstack/react-router";
import { Suspense } from "react";

import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import {
  About,
  Coaches,
  Contact,
  Events,
  Hero,
  HowItWorks,
  Membership,
  Schedule,
  ShopPreview,
  Testimonials,
} from "@/components/site/sections";
import {
  classesQuery,
  eventsQuery,
  productsQuery,
  reviewsQuery,
  settingsQuery,
} from "@/lib/site-data";
import { useSuspenseQuery } from "@tanstack/react-query";

export const Route = createFileRoute("/")({
  loader: async ({ context }) => {
    await Promise.all([
      context.queryClient.ensureQueryData(settingsQuery),
      context.queryClient.ensureQueryData(classesQuery),
      context.queryClient.ensureQueryData(productsQuery),
      context.queryClient.ensureQueryData(eventsQuery),
      context.queryClient.ensureQueryData(reviewsQuery),
    ]);
  },
  component: Home,
  errorComponent: ({ error }) => (
    <div className="container-x py-24 text-center">
      <p className="font-display text-2xl">We couldn't load the studio right now.</p>
      <p className="mt-2 text-sm text-muted-foreground">{error.message}</p>
    </div>
  ),
  notFoundComponent: () => <div className="container-x py-24">Not found.</div>,
});

function Home() {
  const { data: settings } = useSuspenseQuery(settingsQuery);
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main>
        <Hero settings={settings} />
        <About />
        <Suspense fallback={null}>
          <Schedule />
        </Suspense>
        <Membership />
        <HowItWorks />
        <Suspense fallback={null}>
          <ShopPreview />
        </Suspense>
        <Coaches settings={settings} />
        <Suspense fallback={null}>
          <Events />
        </Suspense>
        <Suspense fallback={null}>
          <Testimonials />
        </Suspense>
        <Contact settings={settings} />
      </main>
      <SiteFooter />
    </div>
  );
}
