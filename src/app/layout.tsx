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

export const metadata: Metadata = {
  title: "Wealth dashboard concept by Promise James",
  description:
    "A family office dashboard concept: what do we own, and can I trust this number? The family and all figures are invented.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-GB" className={`${geist.variable} ${sora.variable}`}>
      <body className="min-h-dvh">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
