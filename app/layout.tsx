import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/Providers";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Abdul Manan | Software Engineer & Creative Developer",
  description:
    "Portfolio of Abdul Manan - Full-stack software engineer & creative developer crafting modern, high-performance web applications and digital experiences.",
  openGraph: {
    title: "Abdul Manan | Software Engineer & Creative Developer",
    description:
      "Portfolio of Abdul Manan - Full-stack software engineer & creative developer crafting modern, high-performance web applications and digital experiences.",
    url: "https://abdulmanan.dev",
    siteName: "Abdul Manan Portfolio",
    locale: "en_US",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${poppins.variable} h-full dark`}>
      <body className="min-h-full bg-background text-foreground font-sans antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
