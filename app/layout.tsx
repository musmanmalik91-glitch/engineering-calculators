import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import { PreferencesProvider } from "@/lib/context/PreferencesContext";
import { PreferencesToggle } from "@/components/PreferencesToggle";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Replace with the real deployed domain before production — used to
// resolve absolute OpenGraph/Twitter image URLs.
const siteUrl = "https://example.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Engineering Calculators",
    template: "%s | Engineering Calculators",
  },
  description: "Electrical and engineering calculators for NEC/IEC, metric/imperial.",
  openGraph: {
    siteName: "Engineering Calculators",
    type: "website",
  },
  twitter: {
    card: "summary",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <PreferencesProvider>
          <header className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/" className="font-semibold">
                Engineering Calculators
              </Link>
              <nav className="flex gap-3 text-sm text-slate-600 dark:text-slate-400">
                <Link href="/calculators" className="hover:text-slate-900 dark:hover:text-slate-100">
                  Calculators
                </Link>
                <Link
                  href="/standards/nec"
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  NEC
                </Link>
                <Link
                  href="/standards/iec"
                  className="hover:text-slate-900 dark:hover:text-slate-100"
                >
                  IEC
                </Link>
              </nav>
            </div>
            <PreferencesToggle />
          </header>
          <main className="flex-1 px-6 py-8">{children}</main>
        </PreferencesProvider>
      </body>
    </html>
  );
}
