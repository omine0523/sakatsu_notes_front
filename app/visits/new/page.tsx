// 「/visits/new」サ活の記録ページ。/visits/new?saunaId=3 のように施設を指定して開くこともできます。
import type { Metadata } from "next";
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { NewVisit } from "./new-visit";

export const metadata: Metadata = { title: "サ活を記録" };

export default function NewVisitPage() {
  return (
    // useSearchParams(?saunaId=)を使うので Suspense で囲みます
    <Suspense fallback={<Loading />}>
      <NewVisit />
    </Suspense>
  );
}
