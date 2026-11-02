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
export const viewport: Viewport = { viewportFit: "cover", themeColor: "#DCDEDF" };

const themeInitScript = `
(function() {
  try {
    var params = new URLSearchParams(window.location.search);
    var urlTheme = params.get('theme');
    var valid = ['kashi', 'lacquer', 'foundry', 'rams'];
    var theme = 'rams';
    if (urlTheme && valid.indexOf(urlTheme) !== -1) {
      theme = urlTheme;
    } else {
      var stored = localStorage.getItem('am-theme');
      if (stored && valid.indexOf(stored) !== -1) {
        theme = stored;
      }
    }
    document.documentElement.setAttribute('data-theme', theme);
    var metaColors = {
      kashi: '#080C1C',
      lacquer: '#16080D',
      foundry: '#07140F',
      rams: '#DCDEDF'
    };
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', metaColors[theme] || '#DCDEDF');
  } catch(e) {}
})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${mono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        {children}
        <CursorTrail />
      </body>
    </html>
  );
}
