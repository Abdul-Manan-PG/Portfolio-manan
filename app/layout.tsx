import type { Metadata, Viewport } from "next";
import { Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import CursorTrail from "@/components/CursorTrail";

const sans = Space_Grotesk({ subsets: ["latin"], variable: "--font-sans", weight: ["400", "500", "700"] });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", weight: ["500"] });

export const metadata: Metadata = {
  title: "Abdul Manan — AI Software Engineer & System Architect",
  description: "Portfolio of Abdul Manan: high-performance systems, full-stack products and system architecture.",
};
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#080C1C" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable}`}>
      <body>
        {children}
        <CursorTrail />
      </body>
    </html>
  );
}
