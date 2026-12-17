import type { Metadata } from "next";
import { Archivo, Geist } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/CartProvider.tsx";
import { CartDrawer } from "@/components/cart/CartDrawer.tsx";
import { Header } from "@/components/nav/Header.tsx";
import { Footer } from "@/components/nav/Footer.tsx";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

// Display face. The width axis is opt-in: next/font only ships weight unless
// asked, and the extended cut is the point of using Archivo at all.
const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  title: "Hard Hat Trading — Motorcycle Helmets in Nepal",
  description:
    "Full face, modular, half face and off-road helmets from LS2, AGV, HJC, Axor and Shark. Delivered across Nepal.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${archivo.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col bg-background text-foreground">
        <CartProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}
