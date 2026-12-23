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
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-principal bg-superficie px-1 pb-[env(safe-area-inset-bottom)] md:hidden"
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
                className={`flex min-h-[60px] flex-col items-center justify-center gap-0.5 rounded-lg py-1.5 text-xs transition-colors ${
                  isActive
                    ? "font-bold text-principal-fuerte"
                    : "font-medium text-tinta-suave hover:text-tinta"
                }`}
              >
                <span
                  className={`flex h-7 w-12 items-center justify-center rounded-md transition-colors ${isActive ? "bg-acento" : ""}`}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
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
