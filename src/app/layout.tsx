import type { Metadata, Viewport } from "next";
import { Geist, Sora } from "next/font/google";
import { AppShell } from "@/components/shell/app-shell";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
});

// Sora is only used for big figures, in Light.
const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: "300",
});

// Lets the phone button bar keep clear of a home bar.
export const viewport: Viewport = { viewportFit: "cover" };

// Share images need a full address. On Vercel it is the live site; here, the dev server.
const site = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3200";

export const metadata: Metadata = {
  metadataBase: new URL(site),
  title: "Wealth dashboard concept by Promise James",
  description:
    "A family office dashboard concept: what do we own, and can I trust this number? The family and all figures are invented.",
  robots: { index: false, follow: false },
  // X uses the share image (opengraph-image.tsx) when the card is large.
  twitter: { card: "summary_large_image" },
};

// Runs before the first paint. The server cannot see the saved choices, so
// when they differ from the start, or the empty or loading view is asked for, the page
// stays hidden until the app has drawn the right figures. It shows by itself
// after 2.5 seconds in any case, so a failure never leaves a blank page.
const waitForStory = `try{var s=sessionStorage.getItem("wealth-concept-story");if((s&&s!=='{"harbour":"open","statement":"none"}')||/[?&]view=(empty|loading)/.test(location.search)){var d=document.documentElement;d.classList.add("story-wait");setTimeout(function(){d.classList.remove("story-wait")},2500)}}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${geist.variable} ${sora.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: waitForStory }} />
      </head>
      <body className="min-h-dvh">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
