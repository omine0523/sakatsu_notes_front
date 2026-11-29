// 「/saunas/[id]/edit」施設の編集ページ
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { EditSauna } from "./edit-sauna";

export default function EditSaunaPage() {
  return (
    <Suspense fallback={<Loading />}>
      <EditSauna />
    </Suspense>
  );
}
