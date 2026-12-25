import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CursorEffects } from "@/components/cosmos/CursorEffects";
import { ShootingStars } from "@/components/cosmos/ShootingStars";
import { StarfieldCanvas } from "@/components/cosmos/StarfieldCanvas";
import { GITHUB_URL, LINKEDIN_URL, SITE_URL } from "@/lib/os/links";

// Falls back to the production domain (not localhost) so OG/robots/
// sitemap URLs are correct even when the env var is missing.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || SITE_URL;

const sansFont = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const monoFont = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITLE = "Chris Prempeh | Software Engineering, Sports Technology & IT";
const DESCRIPTION =
  "Dallas–Fort Worth software engineer and VAR Technical Manager. Explore Touchline, MLS video review operations and network support at the 2026 FIFA World Cup.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: siteUrl,
    siteName: "chrisprem.xyz",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Chris Prempeh",
  url: SITE_URL,
  jobTitle: "VAR Technical Manager",
  knowsAbout: ["Software engineering", "Sports technology", "IT and networking"],
  sameAs: [GITHUB_URL, LINKEDIN_URL],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${sansFont.variable} ${monoFont.variable} antialiased`}>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
        <StarfieldCanvas />
        <ShootingStars />
        <CursorEffects />
        {children}
      </body>
    </html>
  );
}
