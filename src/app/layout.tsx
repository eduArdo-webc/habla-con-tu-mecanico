import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SafetyBanner } from "@/components/layout/SafetyBanner";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "Habla con tu Mecánico | Entiende tu carro y evita cobros de más",
  description:
    "Plataforma gratuita en español de México para principiantes: aprende las partes básicas de tu carro, revisa cotizaciones de taller y practica cómo hablar con tu mecánico.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1d4ed8",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-MX" data-scroll-behavior="smooth">
      <body className={`${jakarta.className} flex min-h-screen flex-col`}>
        <Navbar />
        <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
          {children}
        </main>
        <SafetyBanner />
        <MobileBottomNav />
      </body>
    </html>
  );
}
