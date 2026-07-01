"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
  { href: "/", label: "儀表板" },
  { href: "/sectors", label: "族群管理" },
  { href: "/positions", label: "持股與批次" },
  { href: "/alerts", label: "警示中心" },
  { href: "/settings", label: "設定" },
];

export function NavLinks() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active =
          item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`rounded-md px-3 py-2 text-sm transition-colors ${
              active
                ? "bg-accent text-white"
                : "text-foreground hover:bg-accent-soft"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
