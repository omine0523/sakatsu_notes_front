"use client";

// 画面上部のナビゲーション。今いるページのリンクを強調表示します。

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "ホーム" },
  { href: "/saunas", label: "施設" },
  { href: "/visits", label: "サ活記録" },
  { href: "/wishlist", label: "行きたいリスト" },
];

export function SiteNav() {
  const pathname = usePathname();
  return <NavLinks pathname={pathname} />;
}

/** usePathname が使えない間(読み込み中)に表示するナビ */
export function NavLinks({ pathname }: { pathname?: string }) {
  return (
    <nav className="flex gap-1 overflow-x-auto text-sm">
      {LINKS.map(({ href, label }) => {
        const active =
          pathname !== undefined && (href === "/" ? pathname === "/" : pathname.startsWith(href));
        return (
          <Link
            key={href}
            href={href}
            className={`whitespace-nowrap rounded-lg px-3 py-1.5 ${
              active ? "bg-orange-100 font-semibold text-orange-700" : "text-stone-600 hover:bg-stone-100"
            }`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
