"use client";

import { SaunaForm } from "@/components/sauna-form";
import { Card, ErrorMessage, Loading, PageHeader } from "@/components/ui";
import type { Sauna } from "@/lib/api";
import { useApi } from "@/lib/use-api";
import { useIdParam } from "@/lib/use-id-param";

export function EditSauna() {
  const id = useIdParam();
  const { data, error, reload } = useApi<Sauna>(`/api/saunas/${id}`);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!data) return <Loading />;

  return (
    <>
      <PageHeader title="施設を編集" description={data.name} />
      <Card>
        {/* 取得したデータを初期値にしてフォームを表示 */}
        <SaunaForm sauna={data} />
      </Card>
    </>
  );
}
