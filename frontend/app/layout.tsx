import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import "./globals.css";
import { Providers } from "./Providers";
import { ConditionalLayout } from "@/components/layout/ConditionalLayout";
import { Toaster } from "sonner";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin"], variable: "--font-manrope" });

export const metadata: Metadata = {
  title: "SupplyIntel — AI-Powered Supply Chain Risk Intelligence",
  description: "Autonomously monitor your supplier network 24/7, detect pricing anomalies, and execute procurement actions before disruptions hit.",
  keywords: "supply chain, risk intelligence, procurement automation, supplier monitoring, AI",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${manrope.variable} antialiased dark`}>
      <body className={inter.className}>
        <Providers>
          <ConditionalLayout>
            {children}
          </ConditionalLayout>
          <Toaster 
            theme="dark" 
            position="top-right" 
            toastOptions={{ 
              className: "bg-surface-elevated border-white/[0.05] text-white font-medium" 
            }} 
          />
        </Providers>
      </body>
    </html>
  );
}
