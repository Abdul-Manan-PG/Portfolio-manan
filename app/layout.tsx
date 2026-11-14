import type { Metadata, Viewport } from "next";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import CursorTrail from "@/components/CursorTrail";
import SmoothScroll from "@/components/SmoothScroll";
import "./globals.css";

const sans = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-sans",
  weight: ["500", "600", "700"],
  display: "swap",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["400", "500"],
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  weight: ["400", "500", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Abdul Manan — Systems Architect & Full-Stack Engineer",
  description:
    "Portfolio of Abdul Manan: Systems Architect and Full-Stack Engineer. Shipped production systems, custom algorithms, and high-scale architecture.",
  keywords: [
    "Abdul Manan",
    "Systems Architect",
    "Full-Stack Engineer",
    "C++",
    "Python",
    "Distributed Systems",
    "Next.js",
    "Docker",
    "MessPro",
    "FastGo",
  ],
  authors: [{ name: "Abdul Manan" }],
  creator: "Abdul Manan",
  openGraph: {
    type: "website",
    locale: "en_US",
    title: "Abdul Manan — Systems Architect & Full-Stack Engineer",
    description:
      "Proof over adjectives: shipped systems, real numbers, and playable labs. Chronological circuit route and architecture catalog.",
    siteName: "Abdul Manan Portfolio",
  },
  twitter: {
    card: "summary_large_image",
    title: "Abdul Manan — Systems Architect & Full-Stack Engineer",
    description:
      "Proof over adjectives: shipped systems, real numbers, and playable labs.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  viewportFit: "cover",
  themeColor: "#0A0C0F",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Abdul Manan",
  jobTitle: "Systems Architect & Full-Stack Engineer",
  description:
    "Systems Architect and Full-Stack Engineer specializing in high-throughput backend architecture, low-level algorithmic engines, and distributed web platforms.",
  knowsAbout: [
    "Systems Architecture",
    "Distributed Systems",
    "High-Performance Computing",
    "C++",
    "Python",
    "Node.js",
    "React",
    "Next.js",
    "Docker",
    "Redis",
    "Nginx",
    "PostgreSQL",
  ],
  sameAs: [
    "https://github.com/AbdulManan131",
    "https://linkedin.com/in/abdul-manan-swe",
  ],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="graphite"
      className={`${sans.variable} ${body.variable} ${mono.variable}`}
    >
      <head>
        <meta name="color-scheme" content="dark" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <SmoothScroll>
          <CursorTrail />
          {children}
        </SmoothScroll>
      </body>
    </html>
  );
}
