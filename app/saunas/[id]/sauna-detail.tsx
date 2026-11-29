"use client";

// GET /api/saunas/{id} と GET /api/visits?saunaId={id} の結果を表示します。

import { useRouter } from "next/navigation";
import { useState } from "react";
import { VisitCard } from "@/components/cards";
import {
  buttonStyles,
  Card,
  Empty,
  ErrorMessage,
  JsonView,
  LinkButton,
  Loading,
  PageHeader,
  Stat,
  StatusBadge,
} from "@/components/ui";
import { api, ApiError, toApiError, type Sauna, type Visit } from "@/lib/api";
import { formatDate, formatPlace } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { useIdParam } from "@/lib/use-id-param";

export function SaunaDetail() {
  const id = useIdParam();
  const router = useRouter();
  const sauna = useApi<Sauna>(`/api/saunas/${id}`);
  const visits = useApi<Visit[]>(`/api/visits?saunaId=${id}`);
  const [actionError, setActionError] = useState<ApiError | null>(null);
  const [busy, setBusy] = useState(false);

  if (sauna.error) return <ErrorMessage error={sauna.error} onRetry={sauna.reload} />;
  if (!sauna.data) return <Loading />;
  const s = sauna.data;

  async function handleDelete() {
    if (!confirm(`「${s.name}」を削除しますか?\nこの施設の記録と行きたいリストも削除されます。`)) return;
    setBusy(true);
    try {
      await api.deleteSauna(s.id);
      router.push("/saunas");
    } catch (e) {
      setActionError(toApiError(e));
      setBusy(false);
    }
  }

  async function handleAddWishlist() {
    setBusy(true);
    try {
      await api.createWishlist({ saunaId: s.id, status: "WANT", priority: 2, plannedOn: null, reason: null });
      sauna.reload();
    } catch (e) {
      setActionError(toApiError(e));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHeader
        title={s.name}
        description={formatPlace(s.prefecture, s.area)}
        actions={
          <>
            <LinkButton href={`/visits/new?saunaId=${s.id}`}>＋ 記録を書く</LinkButton>
            <LinkButton href={`/saunas/${s.id}/edit`} variant="secondary">
              編集
            </LinkButton>
            <button onClick={handleDelete} disabled={busy} className={buttonStyles.danger}>
              削除
            </button>
          </>
        }
      />

      {actionError && (
        <div className="mb-4">
          <ErrorMessage error={actionError} />
        </div>
      )}

      <Card className="mb-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Stat label="訪問回数" value={s.visitCount} unit="回" />
          <Stat label="平均の総合評価" value={s.averageOverall} unit="/ 5" />
          <Stat label="最終訪問日" value={formatDate(s.lastVisitedOn)} />
          <div>
            <p className="text-xs text-stone-500">行きたいリスト</p>
            <div className="mt-1">
              {s.wishlistStatus ? (
                <StatusBadge status={s.wishlistStatus} />
              ) : (
                <button onClick={handleAddWishlist} disabled={busy} className="text-sm text-orange-700 underline">
                  ＋ 追加する
                </button>
              )}
            </div>
          </div>
        </div>
        {(s.url || s.memo) && (
          <div className="mt-5 space-y-2 border-t border-stone-100 pt-4 text-sm">
            {s.url && (
              <p>
                <a href={s.url} target="_blank" rel="noopener noreferrer" className="break-all text-orange-700 underline">
                  {s.url}
                </a>
              </p>
            )}
            {s.memo && <p className="whitespace-pre-wrap text-stone-700">{s.memo}</p>}
          </div>
        )}
      </Card>

      <section>
        <h2 className="mb-3 font-semibold">この施設のサ活記録</h2>
        {visits.error ? (
          <ErrorMessage error={visits.error} onRetry={visits.reload} />
        ) : !visits.data ? (
          <Loading />
        ) : visits.data.length === 0 ? (
          <Empty>まだ記録がありません。</Empty>
        ) : (
          <div className="space-y-3">
            {visits.data.map((v) => (
              <VisitCard key={v.id} visit={v} showSauna={false} />
            ))}
          </div>
        )}
      </section>

      <JsonView label={`GET /api/saunas/${s.id}`} data={s} />
    </>
  );
}
