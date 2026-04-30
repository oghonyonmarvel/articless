import type { Metadata } from "next";
import { Cormorant_Garamond, Caveat } from "next/font/google";
import "./globals.css";
import { ArticlessLogo } from "@/components/brand/ArticlessLogo";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const caveat = Caveat({
  subsets: ["latin"],
  weight: ["700"],
  variable: "--font-handwritten",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s — Articless",
    default: "Articless — Written by Marv",
  },
  description: "Thoughtful writing on design, creativity, and everything in between.",
  openGraph: {
    type: "website",
    siteName: "Articless",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${cormorant.variable} ${caveat.variable}`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
        {/* Resolve theme before hydration to avoid flash of wrong theme */}
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var m=localStorage.getItem('articless-theme')||'system';var t=m==='system'?(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark'):m;document.documentElement.setAttribute('data-theme',t)}catch(e){}`,
          }}
        />
      </head>
      <body>
        {/* Real app — hidden by CSS on viewports < 1024px so the desktop
            layout never tries to render on phones/small tablets. */}
        <div className="mobile-fallback-hide">{children}</div>

        {/* Mobile fallback — only painted when the media query fires.
            No interactivity needed, just a quiet ask to switch devices.
            Type sizes follow the design system: logo + wordmark at 24px
            (matches the article-page header), body copy at 14px. */}
        <div className="mobile-fallback" role="alert" aria-live="polite">
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "var(--space-lg)",
              marginBottom: 16,
            }}
          >
            <ArticlessLogo size={24 / 197} />
            <p
              style={{
                margin: 0,
                fontFamily: "var(--font-handwritten)",
                fontWeight: 700,
                fontSize: 24,
                lineHeight: 1,
                color: "var(--color-text-white)",
              }}
            >
              Articless
            </p>
          </div>
          <p
            style={{
              margin: 0,
              maxWidth: 320,
              fontSize: 14,
              lineHeight: 1.5,
              letterSpacing: "-0.028px",
              color: "var(--color-text-primary-2)",
            }}
          >
            Sorry — for a better experience, please open Articless on a desktop.
          </p>
        </div>
      </body>
    </html>
  );
}
