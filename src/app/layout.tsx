import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#10b981",
};

export const metadata: Metadata = {
  title: "HRIS - PT Cyber Blitz Nusantara",
  description: "Sistem SDM Terintegrasi - Rancang Bangun SDM Terintegrasi PT Cyber Blitz Nusantara",
  keywords: ["HRIS", "KPI", "Absensi", "SDM", "PT Cyber Blitz Nusantara", "Project Management"],
  authors: [{ name: "PT Cyber Blitz Nusantara" }],
  manifest: "/manifest.json",
  icons: {
    icon: "/logo-cbn.png",
    apple: "/logo-cbn.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "CB HRIS",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <link rel="apple-touch-icon" href="/logo-cbn.png" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-background text-foreground`}
      >
        {children}
        <Toaster />
      </body>
    </html>
  );
}
