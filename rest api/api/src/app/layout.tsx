import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "API Mastery — PATCH 10",
  description: "Next.js 14 REST API with GET, POST, PUT, PATCH, DELETE",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}