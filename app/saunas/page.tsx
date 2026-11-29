// 「/saunas」施設一覧ページ
import type { Metadata } from "next";
import { SaunaList } from "./sauna-list";

export const metadata: Metadata = { title: "施設" };

export default function SaunasPage() {
  return <SaunaList />;
}
