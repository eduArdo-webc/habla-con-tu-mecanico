import type { Metadata, Viewport } from "next";
import { Asap, Lilita_One } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/layout/Navbar";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";
import { SafetyBanner } from "@/components/layout/SafetyBanner";

const rotulo = Lilita_One({
  subsets: ["latin"],
  display: "swap",
  weight: "400",
  variable: "--font-rotulo",
});

const texto = Asap({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-texto",
});

export const metadata: Metadata = {
  title: "Habla con tu Mecánico | Entiende tu carro y evita cobros de más",
  description:
    "Plataforma gratuita en español de México para principiantes: aprende las partes básicas de tu carro, revisa cotizaciones de taller y practica cómo hablar con tu mecánico.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es-MX"
      data-scroll-behavior="smooth"
      className={`${rotulo.variable} ${texto.variable}`}
    >
      <body className="flex min-h-screen flex-col overflow-x-clip">
        <Navbar />
        <main className="mx-auto w-full max-w-[65rem] flex-1 px-4 py-6 md:px-8 md:py-8">
          {children}
        </main>
        <SafetyBanner />
        <MobileBottomNav />
      </body>
    </html>
  );
}
