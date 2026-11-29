"use client";

// トップページ。施設数・記録数などのまとめと、最近の記録・次に行くサウナを表示します。

import Link from "next/link";
import { VisitCard } from "@/components/cards";
import { Card, Empty, ErrorMessage, JsonView, LinkButton, Loading, PageHeader } from "@/components/ui";
import type { Sauna, Visit, WishlistItem } from "@/lib/api";
import { formatDate, formatPlace } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export function Dashboard() {
  const saunas = useApi<Sauna[]>("/api/saunas");
  const visits = useApi<Visit[]>("/api/visits");
  const next = useApi<WishlistItem[]>("/api/wishlist?status=NEXT");

  const error = saunas.error ?? visits.error ?? next.error;
  if (error) {
    return (
      <ErrorMessage
        error={error}
        onRetry={() => {
          saunas.reload();
          visits.reload();
          next.reload();
        }}
      />
    );
  }
  if (!saunas.data || !visits.data || !next.data) return <Loading />;

  const recent = visits.data.slice(0, 5); // 訪問日の新しい順で返ってくる

  return (
    <>
      <PageHeader
        title="サ活ノート"
        description="行ったサウナの感想と、次に行きたいサウナを記録しよう"
        actions={<LinkButton href="/visits/new">＋ サ活を記録</LinkButton>}
      />

      <div className="mb-8 grid grid-cols-3 gap-3">
        <Summary label="登録施設" value={saunas.data.length} unit="施設" href="/saunas" />
        <Summary label="サ活記録" value={visits.data.length} unit="回" href="/visits" />
        <Summary label="次に行く" value={next.data.length} unit="施設" href="/wishlist" />
      </div>

      <div className="grid gap-8 md:grid-cols-[3fr_2fr]">
        <section>
          <h2 className="mb-3 font-semibold">最近のサ活</h2>
          {recent.length === 0 ? (
            <Empty>まだ記録がありません。</Empty>
          ) : (
            <div className="space-y-3">
              {recent.map((v) => (
                <VisitCard key={v.id} visit={v} />
              ))}
            </div>
          )}
        </section>

        <section>
          <h2 className="mb-3 font-semibold">次に行くサウナ</h2>
          {next.data.length === 0 ? (
            <Empty>
              <Link href="/wishlist" className="underline">
                行きたいリスト
              </Link>
              で「次に行く」にすると表示されます。
            </Empty>
          ) : (
            <ul className="space-y-2">
              {next.data.map((w) => (
                <li key={w.id}>
                  <Link
                    href={`/saunas/${w.saunaId}`}
                    className="block rounded-lg border border-orange-200 bg-orange-50 px-4 py-3 hover:bg-orange-100"
                  >
                    <p className="font-medium">{w.saunaName}</p>
                    <p className="text-xs text-stone-500">
                      {formatPlace(w.prefecture, w.area)}
                      {w.plannedOn && ` ・ 予定 ${formatDate(w.plannedOn)}`}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <JsonView label="GET /api/visits" data={visits.data} />
    </>
  );
}

function Summary({ label, value, unit, href }: { label: string; value: number; unit: string; href: string }) {
  return (
    <Link href={href}>
      <Card className="text-center transition hover:border-orange-300">
        <p className="text-xs text-stone-500">{label}</p>
        <p className="mt-1 text-2xl font-bold">
          {value}
          <span className="ml-1 text-sm font-normal text-stone-500">{unit}</span>
        </p>
      </Card>
    </Link>
  );
}
