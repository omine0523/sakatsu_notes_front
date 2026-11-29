// 「/saunas/[id]」施設の詳細ページ。フォルダ名の [id] が URL の値(例: /saunas/3 の 3)になります。
import { Suspense } from "react";
import { Loading } from "@/components/ui";
import { SaunaDetail } from "./sauna-detail";

export default function SaunaPage() {
  return (
    <Suspense fallback={<Loading />}>
      <SaunaDetail />
    </Suspense>
  );
}
