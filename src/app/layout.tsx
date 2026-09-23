import type { Metadata } from "next";
import "./globals.css";
import { SignalDockPageView } from "../components/SignalDockPageView";

export const metadata: Metadata = {
  title: "Vector Search Revisited | A retrieval decision guide",
  description: "A small, reproducible benchmark for choosing keyword, semantic, or hybrid retrieval.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body><SignalDockPageView />{children}</body>
    </html>
  );
}
