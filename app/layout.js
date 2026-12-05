import Script from "next/script";
import { Analytics } from "@vercel/analytics/next";

// Umami website IDs are public (they appear in the page source), so a default here is fine.
const UMAMI_ID = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || "4b5a0891-f9d3-466a-bdb8-377a58b2d19f";
const UMAMI_SRC = process.env.NEXT_PUBLIC_UMAMI_SRC || "https://cloud.umami.is/script.js";

export const metadata = {
  title: "Wandr — find your spot",
  description: "Tell us the vibe, we'll find the place.",
  applicationName: "Wandr",
  // iOS "Add to Home Screen": open full screen (no Safari bar), name the icon "Wandr".
  appleWebApp: { capable: true, title: "Wandr", statusBarStyle: "black" },
  formatDetection: { telephone: false },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0a0a0f",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="true" />
        <link href="https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500&display=swap" rel="stylesheet" />
      </head>
      <body style={{ margin: 0, background: "#0a0a0f" }}>
        {children}
        <Analytics />
        {UMAMI_ID && <Script src={UMAMI_SRC} data-website-id={UMAMI_ID} strategy="afterInteractive" />}
      </body>
    </html>
  );
}
