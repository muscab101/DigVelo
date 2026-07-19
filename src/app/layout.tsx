import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "sonner";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://digivelo.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "DigiVelo — Instant Digital Marketplace & Verification",
    template: "%s · DigiVelo",
  },
  description:
    "DigiVelo is a modern digital marketplace for instant delivery of accounts, keys and verified digital products — powered by a secure wallet and lightning-fast checkout.",
  keywords: [
    "digital marketplace",
    "instant delivery",
    "account verification",
    "digital products",
    "wallet",
  ],
  openGraph: {
    title: "DigiVelo — Instant Digital Marketplace",
    description:
      "Buy verified digital products with instant delivery. Fund your wallet, checkout in one tap.",
    url: siteUrl,
    siteName: "DigiVelo",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "DigiVelo — Instant Digital Marketplace",
    description: "Verified digital products, instant delivery, secure wallet.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-background">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-center"
            toastOptions={{
              classNames: {
                toast:
                  "glass !rounded-xl !border-border !text-foreground",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
