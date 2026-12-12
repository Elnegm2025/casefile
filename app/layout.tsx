import type { Metadata } from "next";
import { Footer, Header } from "./brand";
import "./globals.css";
import "./v2.css";
import "./v3.css";

export const metadata: Metadata = {
  title: "CASEFILE — The daily video detective game",
  description: "Real videos. Hidden clues. Infinite mysteries. A daily detective game powered by Oriane.",
  icons: { icon: "/mark.svg" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body><Header />{children}<Footer /></body>
    </html>
  );
}
