import type { Metadata } from "next";
import { PlatformLangProvider } from "@/components/landing/PlatformLangContext";
import { ThemeProvider } from "@/components/landing/ThemeContext";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "IsoPharmacy | Multi-Tenant Pharmacy Website & SaaS Platform",
    template: "%s | IsoPharmacy",
  },
  description:
    "Launch a branded, compliant pharmacy website with separate internal stock and published public catalogue in 15–30 minutes.",
  icons: {
    icon: "/brand/isopharmacy-icon.jpg",
    apple: "/brand/isopharmacy-icon.jpg",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <ThemeProvider>
          <PlatformLangProvider>{children}</PlatformLangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
