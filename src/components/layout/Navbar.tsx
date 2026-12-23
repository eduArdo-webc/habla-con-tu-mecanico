"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, MessageCircleQuestion, FileSearch, Wrench } from "lucide-react";
import { LogoMark } from "@/components/layout/LogoMark";

const NAV_ITEMS = [
  { href: "/curso", label: "Curso", icon: BookOpen },
  { href: "/tutor", label: "Tutor IA", icon: MessageCircleQuestion },
  { href: "/revisor", label: "Revisor", icon: FileSearch },
  { href: "/simulador", label: "Simulador", icon: Wrench },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sobre-oscuro sticky top-0 z-40 bg-principal text-white">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 rounded-lg py-1 pr-2">
          <LogoMark className="h-11 w-11 shrink-0" />
          <div className="leading-tight">
            <span className="block font-rotulo text-lg leading-tight sm:text-xl">
              Habla con tu Mecánico
            </span>
            <span className="block text-xs text-suave">Guía clara para tu carro en México</span>
          </div>
        </Link>

        <nav aria-label="Navegación principal" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-base font-semibold transition-colors ${
                  isActive ? "bg-acento text-tinta" : "text-white hover:bg-principal-fuerte"
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
