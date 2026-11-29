"use client";

// GET /api/saunas の結果を一覧表示します。施設名・場所で絞り込みできます。

import { useState } from "react";
import { SaunaCard } from "@/components/cards";
import { Empty, ErrorMessage, inputStyles, JsonView, LinkButton, Loading, PageHeader } from "@/components/ui";
import type { Sauna } from "@/lib/api";
import { useApi } from "@/lib/use-api";

export function SaunaList() {
  const { data, error, reload } = useApi<Sauna[]>("/api/saunas");
  const [query, setQuery] = useState("");

  const filtered = (data ?? []).filter((s) =>
    [s.name, s.prefecture, s.area].some((v) => v?.includes(query.trim())),
  );

  return (
    <>
      <PageHeader
        title="施設"
        description="登録したサウナ施設の一覧です"
        actions={<LinkButton href="/saunas/new">＋ 施設を登録</LinkButton>}
      />

      {error ? (
        <ErrorMessage error={error} onRetry={reload} />
      ) : !data ? (
        <Loading />
      ) : data.length === 0 ? (
        <Empty>まだ施設が登録されていません。「施設を登録」から追加しましょう。</Empty>
      ) : (
        <>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="施設名・都道府県・エリアで絞り込み"
            className={`${inputStyles} mb-4`}
          />
          {filtered.length === 0 ? (
            <Empty>「{query}」に一致する施設はありません。</Empty>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((s) => (
                <SaunaCard key={s.id} sauna={s} />
              ))}
            </div>
          )}
          <JsonView label="GET /api/saunas" data={data} />
        </>
      )}
    </>
  );
}
