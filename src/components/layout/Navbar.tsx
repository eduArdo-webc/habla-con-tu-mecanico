"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "@/components/layout/LogoMark";

const NAV_ITEMS = [
  { href: "/curso", label: "Curso" },
  { href: "/tutor", label: "Tutor IA" },
  { href: "/revisor", label: "Revisor" },
  { href: "/carro", label: "Tu carro" },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 border-b border-borde bg-superficie">
      <div className="mx-auto flex min-h-[60px] max-w-[65rem] items-center justify-between gap-3 px-4 md:min-h-[68px] md:px-8 md:py-1">
        <Link href="/" className="flex min-h-[44px] min-w-0 items-center gap-2.5 rounded-campo">
          <LogoMark className="h-[42px] w-[42px] shrink-0" />
          <div className="min-w-0 [overflow-wrap:anywhere]">
            <span className="block text-marca font-bold text-principal-fuerte">
              Habla con tu Mecánico
            </span>
            <span className="block text-nota text-tinta-suave">
              Guía clara para tu carro en México
            </span>
          </div>
        </Link>

        <nav aria-label="Navegación principal" className="hidden flex-wrap items-center md:flex">
          {NAV_ITEMS.map(({ href, label }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`relative flex min-h-[44px] items-center whitespace-nowrap rounded-campo px-3.5 text-cuerpo font-semibold transition-colors duration-200 hover:bg-suave active:bg-suave ${
                  isActive
                    ? "text-principal after:absolute after:inset-x-3.5 after:bottom-[2px] after:h-[3px] after:rounded-[2px] after:bg-principal after:content-['']"
                    : "text-tinta"
                }`}
              >
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
