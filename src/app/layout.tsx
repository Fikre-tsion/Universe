import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Noto_Sans_Ethiopic } from "next/font/google";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const ethiopic = Noto_Sans_Ethiopic({
  variable: "--font-ethiopic",
  subsets: ["ethiopic"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Universe (prototype)",
  description: "Campus opportunities and offers. Prototype with sample data.",
};

export const viewport: Viewport = {
  themeColor: "#0F4C4C",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${ethiopic.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col bg-cream text-ink selection:bg-brand-tint selection:text-brand">
        <Header />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 pt-4 pb-8 sm:py-8">
          {children}
        </main>
        <Footer />
      </body>
    </html>
  );
}
