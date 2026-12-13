import type { Metadata } from "next";
import { Geist } from "next/font/google";
import SiteHeader from "@/components/site-header";
import { container, label } from "@/components/ui";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Study Spots Paris",
  description:
    "A student-made guide to libraries, cafés, and coworking spaces in Paris where you can study.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={geistSans.variable}>
      <body className="flex min-h-screen flex-col antialiased">
        <SiteHeader />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-line bg-surface/85">
          <div
            className={`${container} ${label} flex flex-col gap-2 py-6 text-ink-subtle sm:flex-row sm:justify-between`}
          >
            <span>Study Spots Paris</span>
            <span>Made by students, for students in Paris</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
