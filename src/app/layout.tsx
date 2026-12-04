import type { Metadata, Viewport } from "next";
import { OG_IMAGE, SITE_URL } from "@/lib/site";
import "./globals.css";

const TITLE = "Mark Herson F. Huelgas — Tech VA & Automation Specialist";
const DESCRIPTION =
  "Tech VA & Automation Specialist based in Manila (UTC+8) serving APAC, AU & EMEA direct clients. Live civic web apps plus interactive automation demos (synthetic data).";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_PH",
    url: "/",
    siteName: "Mark Herson F. Huelgas — Tech VA & Automation",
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
      <body className="flex min-h-full flex-col bg-slate-50 text-slate-900">{children}</body>
    </html>
  );
}
