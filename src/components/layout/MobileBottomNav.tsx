"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, BookOpen, MessageCircleQuestion, FileSearch, Wrench } from "lucide-react";

const MOBILE_ITEMS = [
  { href: "/", label: "Inicio", icon: Home },
  { href: "/curso", label: "Curso", icon: BookOpen },
  { href: "/tutor", label: "Tutor", icon: MessageCircleQuestion },
  { href: "/revisor", label: "Revisor", icon: FileSearch },
  { href: "/simulador", label: "Taller", icon: Wrench },
];

export function MobileBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegación móvil"
      className="barra-fija fixed inset-x-0 bottom-0 z-40 border-t border-borde-fuerte pl-1 pr-[calc(0.25rem+var(--lado-sello))] pb-[calc(env(safe-area-inset-bottom)+var(--hueco-sello))] md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {MOBILE_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`group flex min-h-[60px] flex-col items-center justify-center gap-[2px] rounded-campo text-nota transition-colors duration-200 focus-visible:outline-offset-[-3px] ${
                  isActive
                    ? "font-bold text-principal-fuerte"
                    : "font-medium text-tinta-suave hover:text-tinta"
                }`}
              >
                <span
                  className={`flex h-[28px] w-[52px] items-center justify-center rounded-control transition-colors duration-200 ${isActive ? "bg-principal-fuerte text-acento" : "group-active:bg-suave"}`}
                >
                  <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                </span>
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
