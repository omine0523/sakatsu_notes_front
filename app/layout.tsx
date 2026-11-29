import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { NavLinks, SiteNav } from "@/components/site-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "サ活ノート", template: "%s | サ活ノート" },
  description: "行ったサウナの感想と、次に行きたいサウナを管理するアプリ",
};

// app/layout.tsx はすべてのページ共通の外枠です。{children} の部分に各ページが入ります。
export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className="h-full antialiased">
      <body className="flex min-h-full flex-col bg-stone-50 text-stone-900">
        <header className="sticky top-0 z-10 border-b border-stone-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 px-4 py-3">
            <Link href="/" className="text-lg font-bold text-orange-700">
              ♨ サ活ノート
            </Link>
            {/* usePathname は動的ページで読み込みを待つことがあるため Suspense で囲みます */}
            <Suspense fallback={<NavLinks />}>
              <SiteNav />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8">{children}</main>
        <footer className="border-t border-stone-200 py-4 text-center text-xs text-stone-500">
          <Link href="/about" className="hover:underline">
            サ活ノートについて
          </Link>
        </footer>
      </body>
    </html>
  );
}
