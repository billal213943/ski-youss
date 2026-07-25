import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { CartProvider } from "@/components/cart/cart-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Ski Discount France — L’équipement montagne au juste prix",
    template: "%s | Ski Discount France",
  },
  description:
    "Skis, snowboards, chaussures et équipement montagne sélectionnés, contrôlés et expédiés rapidement depuis la France.",
  applicationName: "Ski Discount France",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_FR",
    siteName: "Ski Discount France",
    title: "La montagne vous attend.",
    description: "L’équipement premium. Le prix juste. Le conseil en plus.",
    images: [{ url: "/hero-landing.png", width: 1536, height: 1024, alt: "Skieur sur une piste de montagne" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ski Discount France",
    description: "La montagne vous attend.",
    images: ["/hero-landing.png"],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f7f9fb" },
    { media: "(prefers-color-scheme: dark)", color: "#05121c" },
  ],
  colorScheme: "light dark",
};

const themeScript = `
  try {
    const saved = document.cookie.match(/(?:^|; )theme=([^;]+)/)?.[1];
    const theme = saved || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
    document.documentElement.dataset.theme = theme;
  } catch {}
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <CartProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
          <Toaster richColors position="bottom-right" />
        </CartProvider>
      </body>
    </html>
  );
}
