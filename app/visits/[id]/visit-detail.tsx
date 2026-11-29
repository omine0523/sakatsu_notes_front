"use client";

// GET /api/visits/{id} の結果を表示します。

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  buttonStyles,
  Card,
  ErrorMessage,
  JsonView,
  LinkButton,
  Loading,
  PageHeader,
  Stars,
  Stat,
} from "@/components/ui";
import { api, ApiError, toApiError, type Visit } from "@/lib/api";
import { CROWD_LABEL, formatDate, RATING_ITEMS } from "@/lib/format";
import { useApi } from "@/lib/use-api";
import { useIdParam } from "@/lib/use-id-param";

export function VisitDetail() {
  const id = useIdParam();
  const router = useRouter();
  const { data: v, error, reload } = useApi<Visit>(`/api/visits/${id}`);
  const [deleteError, setDeleteError] = useState<ApiError | null>(null);
  const [deleting, setDeleting] = useState(false);

  if (error) return <ErrorMessage error={error} onRetry={reload} />;
  if (!v) return <Loading />;

  async function handleDelete() {
    if (!v || !confirm("この記録を削除しますか?")) return;
    setDeleting(true);
    try {
      await api.deleteVisit(v.id);
      router.push("/visits");
    } catch (e) {
      setDeleteError(toApiError(e));
      setDeleting(false);
    }
  }

  return (
    <>
      <PageHeader
        title={v.saunaName}
        description={`${formatDate(v.visitedOn)} のサ活`}
        actions={
          <>
            <LinkButton href={`/visits/${v.id}/edit`} variant="secondary">
              編集
            </LinkButton>
            <button onClick={handleDelete} disabled={deleting} className={buttonStyles.danger}>
              削除
            </button>
          </>
        }
      />

      {deleteError && (
        <div className="mb-4">
          <ErrorMessage error={deleteError} />
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <p className="text-xs text-stone-500">総合評価</p>
          <p className="mt-1 text-3xl">
            <Stars value={v.overall} />
          </p>
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            <Stat label="サウナ室" value={v.saunaTemp} unit="℃" />
            <Stat label="水風呂" value={v.waterTemp} unit="℃" />
            <Stat label="セット数" value={v.setCount} unit="セット" />
            <Stat label="混雑度" value={v.crowdLevel ? CROWD_LABEL[v.crowdLevel] : null} />
          </div>
        </Card>

        <Card>
          <p className="mb-3 text-xs text-stone-500">項目別の評価</p>
          <dl className="space-y-2">
            {RATING_ITEMS.map(({ key, label }) => (
              <div key={key} className="flex items-center gap-3 text-sm">
                <dt className="w-24 shrink-0 text-stone-600">{label}</dt>
                <dd className="flex flex-1 items-center gap-2">
                  <div className="h-2 flex-1 overflow-hidden rounded-full bg-stone-100">
                    <div className="h-full rounded-full bg-orange-500" style={{ width: `${(v[key] / 5) * 100}%` }} />
                  </div>
                  <span className="w-4 text-right font-semibold">{v[key]}</span>
                </dd>
              </div>
            ))}
          </dl>
        </Card>
      </div>

      {v.comment && (
        <Card className="mt-4">
          <p className="mb-2 text-xs text-stone-500">感想</p>
          <p className="whitespace-pre-wrap leading-relaxed">{v.comment}</p>
        </Card>
      )}

      <p className="mt-6 text-sm">
        <Link href={`/saunas/${v.saunaId}`} className="text-orange-700 underline">
          {v.saunaName} の施設ページへ
        </Link>
      </p>

      <JsonView label={`GET /api/visits/${v.id}`} data={v} />
    </>
  );
}
