// 「/visits」サ活記録の一覧ページ
import type { Metadata } from "next";
import { VisitList } from "./visit-list";

export const metadata: Metadata = { title: "サ活記録" };

export default function VisitsPage() {
  return <VisitList />;
}
