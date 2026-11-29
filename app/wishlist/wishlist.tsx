"use client";

// GET /api/wishlist(ステータス → 優先度 → 予定日の順)の結果を表示します。
// ステータスの切り替え・編集・削除・追加ができます。

import Link from "next/link";
import { useState } from "react";
import { WishlistForm } from "@/components/wishlist-form";
import {
  buttonStyles,
  Card,
  Empty,
  ErrorMessage,
  JsonView,
  Loading,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { api, ApiError, toApiError, type Sauna, type WishlistItem, type WishlistStatus } from "@/lib/api";
import { formatDate, formatPlace, PRIORITY_LABEL, WISHLIST_STATUS_LABEL, WISHLIST_STATUSES } from "@/lib/format";
import { useApi } from "@/lib/use-api";

export function Wishlist() {
  const [filter, setFilter] = useState<WishlistStatus | "">("");
  const path = filter ? `/api/wishlist?status=${filter}` : "/api/wishlist";
  const list = useApi<WishlistItem[]>(path);
  const saunas = useApi<Sauna[]>("/api/saunas");
  const [adding, setAdding] = useState(false);

  // まだ行きたいリストに入っていない施設だけを追加候補にする(1 施設 1 件)
  const candidates = saunas.data?.filter((s) => s.wishlistStatus === null) ?? [];

  function refresh() {
    list.reload();
    saunas.reload();
  }

  return (
    <>
      <PageHeader
        title="行きたいリスト"
        description="サ活を記録すると、その施設は自動で「行った」になります"
        actions={
          !adding && (
            <button onClick={() => setAdding(true)} className={buttonStyles.primary}>
              ＋ 追加
            </button>
          )
        }
      />

      {adding && (
        <Card className="mb-6">
          {candidates.length === 0 && saunas.data ? (
            <p className="text-sm text-stone-600">
              追加できる施設がありません。
              <Link href="/saunas/new" className="underline">
                施設を登録
              </Link>
              してください。
            </p>
          ) : (
            <WishlistForm
              saunas={candidates}
              onSaved={() => {
                setAdding(false);
                refresh();
              }}
              onCancel={() => setAdding(false)}
            />
          )}
        </Card>
      )}

      <div className="mb-4 flex flex-wrap gap-2" role="tablist">
        {(["", ...WISHLIST_STATUSES] as const).map((s) => (
          <button
            key={s || "ALL"}
            role="tab"
            aria-selected={filter === s}
            onClick={() => setFilter(s)}
            className={`rounded-full px-4 py-1.5 text-sm ${
              filter === s ? "bg-stone-800 text-white" : "bg-white text-stone-600 ring-1 ring-stone-200 hover:bg-stone-100"
            }`}
          >
            {s ? WISHLIST_STATUS_LABEL[s] : "すべて"}
          </button>
        ))}
      </div>

      {list.error ? (
        <ErrorMessage error={list.error} onRetry={list.reload} />
      ) : !list.data ? (
        <Loading />
      ) : list.data.length === 0 ? (
        <Empty>該当するサウナはありません。</Empty>
      ) : (
        <>
          <ul className="space-y-3">
            {list.data.map((item) => (
              <WishlistRow key={item.id} item={item} onChanged={refresh} />
            ))}
          </ul>
          <JsonView label={`GET ${path}`} data={list.data} />
        </>
      )}
    </>
  );
}

function WishlistRow({ item, onChanged }: { item: WishlistItem; onChanged: () => void }) {
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try {
      await action();
      onChanged();
    } catch (e) {
      setError(toApiError(e));
    } finally {
      setBusy(false);
    }
  }

  // PUT は全項目を送る必要があるので、今の値にステータスだけ上書きして送る
  const changeStatus = (status: WishlistStatus) =>
    run(() =>
      api.updateWishlist(item.id, {
        saunaId: item.saunaId,
        status,
        priority: item.priority,
        plannedOn: item.plannedOn,
        reason: item.reason,
      }),
    );

  const remove = () => {
    if (confirm(`「${item.saunaName}」を行きたいリストから外しますか?`)) {
      run(() => api.deleteWishlist(item.id));
    }
  };

  return (
    <li>
      <Card>
        {editing ? (
          <>
            <p className="mb-4 font-semibold">{item.saunaName}</p>
            <WishlistForm
              item={item}
              onSaved={() => {
                setEditing(false);
                onChanged();
              }}
              onCancel={() => setEditing(false)}
            />
          </>
        ) : (
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={item.status} />
                <Link href={`/saunas/${item.saunaId}`} className="font-semibold hover:underline">
                  {item.saunaName}
                </Link>
              </div>
              <p className="mt-1 text-sm text-stone-500">
                {formatPlace(item.prefecture, item.area)} ・ 優先度 {PRIORITY_LABEL[item.priority]}
                {item.plannedOn && ` ・ 予定 ${formatDate(item.plannedOn)}`}
              </p>
              {item.reason && <p className="mt-2 whitespace-pre-wrap text-sm text-stone-700">{item.reason}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={item.status}
                disabled={busy}
                onChange={(e) => changeStatus(e.target.value as WishlistStatus)}
                aria-label="ステータスを変更"
                className="rounded-lg border border-stone-300 bg-white px-2 py-1.5 text-sm"
              >
                {WISHLIST_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {WISHLIST_STATUS_LABEL[s]}
                  </option>
                ))}
              </select>
              <button onClick={() => setEditing(true)} disabled={busy} className={buttonStyles.secondary}>
                編集
              </button>
              <button onClick={remove} disabled={busy} className={buttonStyles.danger}>
                削除
              </button>
            </div>
          </div>
        )}
        {error && (
          <div className="mt-3">
            <ErrorMessage error={error} />
          </div>
        )}
      </Card>
    </li>
  );
}
