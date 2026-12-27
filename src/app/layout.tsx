import type { Metadata, Viewport } from "next";
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import "./globals.css";

const SITE_NAME = "Mark Huelgas";
const TITLE = "Mark Huelgas — Tech VA & Automation Specialist";
const DESCRIPTION =
  "Tech VA & Automation Specialist in Manila (UTC+8) working with APAC, AU & EMEA direct clients. Two live apps and three interactive demos.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: `%s | ${SITE_NAME}` },
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "/",
    siteName: SITE_NAME,
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-white text-slate-800">
        <a href="#main" className="skip-link">
          Skip to main content
        </a>
        {children}
      </body>
    </html>
  );
}
