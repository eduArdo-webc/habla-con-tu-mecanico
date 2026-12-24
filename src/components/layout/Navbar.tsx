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
    <header className="sticky top-0 z-40 border-b border-borde bg-superficie md:barra-fija">
      <div className="mx-auto flex min-h-[60px] max-w-[65rem] items-center justify-between gap-3 px-4 md:min-h-[68px] md:px-8 md:py-1">
        <Link href="/" className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-campo">
          <LogoMark className="h-[40px] w-[40px] shrink-0 md:h-[44px] md:w-[44px]" />
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <span className="block font-rotulo text-marca text-principal-fuerte">
              Habla con tu Mecánico
            </span>
            <span className="block text-nota text-tinta-suave">
              Guía clara para tu carro en México
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden flex-wrap items-center gap-0.5 md:flex lg:gap-1"
        >
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-campo px-2.5 text-[1rem] font-semibold transition-colors duration-200 lg:gap-2 lg:px-3.5 lg:text-cuerpo ${
                  isActive
                    ? "bg-principal-fuerte text-white"
                    : "text-tinta hover:bg-suave active:bg-suave"
                }`}
              >
                <Icon
                  className={`h-[1.125rem] w-[1.125rem] shrink-0 lg:h-5 lg:w-5 ${isActive ? "text-acento" : ""}`}
                  aria-hidden="true"
                />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
