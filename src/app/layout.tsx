import type { Metadata } from "next";
import localFont from "next/font/local";
import { siteName } from "@/lib/utils";
import "./globals.css";

// Self-hosted (SIL Open Font License) so builds never depend on Google Fonts.
const bricolage = localFont({
  src: "./fonts/BricolageGrotesque.woff2",
  variable: "--font-bricolage",
  weight: "200 800",
  display: "swap",
});

const instrument = localFont({
  src: "./fonts/InstrumentSans.woff2",
  variable: "--font-instrument",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: siteName, template: `%s | ${siteName}` },
  description: "Projects built by our students. Open any one to try it or read the code.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${bricolage.variable} ${instrument.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">{children}</body>
    </html>
  );
}
