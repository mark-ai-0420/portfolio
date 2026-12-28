/** Public origin for metadataBase, canonical, Open Graph, robots and sitemap. */
export const DEFAULT_SITE_URL = "https://mhuelgas-portfolio.vercel.app";

function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) {
    const host = vercel.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return `https://${host}`;
  }
  return DEFAULT_SITE_URL;
}

export const SITE_URL = resolveSiteUrl();

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Mark Huelgas — Technical Consultant & Automation Engineer",
};
