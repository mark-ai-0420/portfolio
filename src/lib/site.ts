/** Public origin for metadataBase, canonical, Open Graph, robots and sitemap. */
function resolveSiteUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) {
    const host = vercel.replace(/^https?:\/\//, "").replace(/\/$/, "");
    return `https://${host}`;
  }
  const fallback = "http://localhost:3000";
  const isProdBuild =
    process.env.NEXT_PHASE === "phase-production-build" ||
    process.env.npm_lifecycle_event === "build";
  if (isProdBuild) {
    console.warn(
      "SITE_URL fell back to http://localhost:3000 in this production build. Set NEXT_PUBLIC_SITE_URL (or VERCEL_PROJECT_PRODUCTION_URL) so metadata, robots and the sitemap use the public origin.",
    );
  }
  return fallback;
}

export const SITE_URL = resolveSiteUrl();

export const OG_IMAGE = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Mark Herson F. Huelgas — Tech VA & Automation Specialist",
};
