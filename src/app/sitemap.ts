import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/`, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/demos/ops-automation-demo`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/demos/booking-storefront-mvp`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${SITE_URL}/demos/agency-workflow-showcase`, changeFrequency: "monthly", priority: 0.8 },
  ];
}
