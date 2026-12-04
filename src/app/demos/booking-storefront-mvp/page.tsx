import type { Metadata } from "next";
import { OG_IMAGE } from "@/lib/site";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import BookingDemo from "@/components/booking-demo/BookingDemo";
import type { BlueprintFile } from "@/components/ops-demo/BlueprintsTab";

export const metadata: Metadata = {
  title: "Booking & Multi-Branch Storefront MVP — Interactive POC (Demo Data)",
  description: "Interactive proof of concept: studio PT booking with automated reminders, a multi-branch storefront with cart, a mock CMS, and starter n8n / Make / Supabase blueprints (review before import). Synthetic data only.",
  alternates: { canonical: "/demos/booking-storefront-mvp" },
  openGraph: { title: "Booking & Multi-Branch Storefront MVP — Interactive POC (Demo Data)", description: "Interactive proof of concept: studio PT booking with automated reminders, a multi-branch storefront with cart, a mock CMS, and starter n8n / Make / Supabase blueprints (review before import). Synthetic data only.", url: "/demos/booking-storefront-mvp", images: [OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [OG_IMAGE], title: "Booking & Multi-Branch Storefront MVP — Interactive POC (Demo Data)", description: "Interactive proof of concept: studio PT booking with automated reminders, a multi-branch storefront with cart, a mock CMS, and starter n8n / Make / Supabase blueprints (review before import). Synthetic data only." },
};

const NOTE = "Not import-tested: structurally valid and integrity-checked offline, but not yet imported into a live";
const META: Omit<BlueprintFile, "content" | "bytes">[] = [
  {
    filename: "booking-reminders-n8n.json",
    title: "n8n workflow — booking reminders + low-stock alert",
    description: "Webhook on new booking → compute 24 h email / 2 h SMS / post-session follow-up times → wait until each send time → send via email or SMS gateway → log. Hourly schedule checks branch stock at or below the threshold and alerts Slack.",
    mime: "application/json",
    note: `${NOTE} n8n instance.`,
  },
  {
    filename: "booking-reminders-make.json",
    title: "Make.com scenario blueprint — booking + stock router",
    description: "One webhook with a router: booking-created (confirmation email + three reminder records queued in a data store) and stock-updated (Slack alert when quantity is at or below the threshold). A companion scheduled scenario sends queued reminders.",
    mime: "application/json",
    note: `${NOTE} Make account; module IDs and versions may need adjusting.`,
  },
  {
    filename: "booking-storefront-schema.sql",
    title: "Supabase-ready PostgreSQL schema + Row Level Security",
    description: "Multi-tenant tables for services, trainers, bookings, reminders, branches, products, per-branch stock, orders, content (plans, banner) and activity, with public read of published storefront data, staff-only writes, and a privacy-preserving taken-slots function.",
    mime: "application/sql",
    note: "Not import-tested: syntax-checked with a PostgreSQL parser only; not executed against any database.",
  },
];

export default function Page() {
  const files: BlueprintFile[] = META.map((m) => {
    const content = readFileSync(join(process.cwd(), "public", "blueprints", m.filename), "utf8");
    return { ...m, content, bytes: Buffer.byteLength(content, "utf8") };
  });
  return <BookingDemo files={files} />;
}
