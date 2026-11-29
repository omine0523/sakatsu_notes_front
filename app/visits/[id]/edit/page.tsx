// 「/visits/[id]/edit」サ活記録の編集ページ
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { EditVisit } from "./edit-visit";

export default function EditVisitPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EditVisit />
    </Suspense>
  );
}
