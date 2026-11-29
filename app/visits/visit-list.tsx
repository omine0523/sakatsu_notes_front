"use client";

// GET /api/visits(訪問日の新しい順)の結果を一覧表示します。施設で絞り込みできます。

import { useState } from "react";
import { VisitCard } from "@/components/cards";
import { Empty, ErrorMessage, inputStyles, JsonView, LinkButton, Loading, PageHeader } from "@/components/ui";
import type { Sauna, Visit } from "@/lib/api";
import { useApi } from "@/lib/use-api";

export function VisitList() {
  const [saunaId, setSaunaId] = useState("");
  const path = saunaId ? `/api/visits?saunaId=${saunaId}` : "/api/visits";
  const visits = useApi<Visit[]>(path);
  const saunas = useApi<Sauna[]>("/api/saunas");

  return (
    <>
      <PageHeader
        title="サ活記録"
        description="訪問日の新しい順に表示しています"
        actions={<LinkButton href="/visits/new">＋ サ活を記録</LinkButton>}
      />

      <select
        value={saunaId}
        onChange={(e) => setSaunaId(e.target.value)}
        className={`${inputStyles} mb-4 sm:w-72`}
        aria-label="施設で絞り込み"
      >
        <option value="">すべての施設</option>
        {saunas.data?.map((s) => (
          <option key={s.id} value={s.id}>
            {s.name}
          </option>
        ))}
      </select>

      {visits.error ? (
        <ErrorMessage error={visits.error} onRetry={visits.reload} />
      ) : !visits.data ? (
        <Loading />
      ) : visits.data.length === 0 ? (
        <Empty>記録がありません。</Empty>
      ) : (
        <>
          <div className="space-y-3">
            {visits.data.map((v) => (
              <VisitCard key={v.id} visit={v} />
            ))}
          </div>
          <JsonView label={`GET ${path}`} data={visits.data} />
        </>
      )}
    </>
  );
}
