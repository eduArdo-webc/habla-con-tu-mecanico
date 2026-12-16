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
      className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-1 pb-safe backdrop-blur md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-5">
        {MOBILE_ITEMS.map(({ href, label, icon: Icon }) => {
          const isActive =
            href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

          return (
            <li key={href}>
              <Link
                href={href}
                className={`flex min-h-[56px] flex-col items-center justify-center gap-1 rounded-lg py-1.5 text-[11px] font-semibold transition ${
                  isActive ? "text-blue-700" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Icon
                  className={`h-5 w-5 ${isActive ? "stroke-[2.5]" : "stroke-2"}`}
                  aria-hidden="true"
                />
                <span>{label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
