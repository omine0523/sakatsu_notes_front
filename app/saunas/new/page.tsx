// 「/saunas/new」施設の登録ページ
import type { Metadata } from "next";
import { SaunaForm } from "@/components/sauna-form";
import { Card, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "施設を登録" };

export default function NewSaunaPage() {
  return (
    <>
      <PageHeader title="施設を登録" />
      <Card>
        <SaunaForm />
      </Card>
    </>
  );
}
