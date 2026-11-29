"use client";

import { useParams } from "next/navigation";

/**
 * URL の [id] 部分を数値で返します(例: /saunas/3 → 3)。
 * cacheComponents が有効なため、これを使うコンポーネントは page.tsx 側で <Suspense> で囲みます。
 */
export function useIdParam(): number {
  const { id } = useParams<{ id: string }>();
  return Number(id);
}
