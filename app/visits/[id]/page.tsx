// 「/visits/[id]」サ活記録の詳細ページ
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { VisitDetail } from "./visit-detail";

export default function VisitPage() {
  return (
    <Suspense fallback={<Loading />}>
      <VisitDetail />
    </Suspense>
  );
}
