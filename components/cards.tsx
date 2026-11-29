// 一覧で使うカード(施設・訪問記録)です。

import Link from "next/link";
import type { Sauna, Visit } from "@/lib/api";
import { formatDate, formatPlace } from "@/lib/format";
import { Stars, StatusBadge } from "./ui";

export function SaunaCard({ sauna }: { sauna: Sauna }) {
  return (
    <Link
      href={`/saunas/${sauna.id}`}
      className="block rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-orange-300 hover:shadow"
    >
      <div className="flex items-start justify-between gap-2">
        <h2 className="font-semibold">{sauna.name}</h2>
        {sauna.wishlistStatus && <StatusBadge status={sauna.wishlistStatus} />}
      </div>
      <p className="mt-1 text-sm text-stone-500">{formatPlace(sauna.prefecture, sauna.area)}</p>
      <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt className="text-xs text-stone-500">訪問</dt>
          <dd className="font-semibold">{sauna.visitCount} 回</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">平均評価</dt>
          <dd className="font-semibold">{sauna.averageOverall ?? "—"}</dd>
        </div>
        <div>
          <dt className="text-xs text-stone-500">最終訪問</dt>
          <dd className="font-semibold">{formatDate(sauna.lastVisitedOn)}</dd>
        </div>
      </dl>
    </Link>
  );
}

export function VisitCard({ visit, showSauna = true }: { visit: Visit; showSauna?: boolean }) {
  return (
    <Link
      href={`/visits/${visit.id}`}
      className="block rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-orange-300 hover:shadow"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-baseline gap-3">
          <span className="text-sm text-stone-500">{formatDate(visit.visitedOn)}</span>
          {showSauna && <span className="font-semibold">{visit.saunaName}</span>}
        </div>
        <Stars value={visit.overall} />
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 text-sm text-stone-600">
        <span>🔥 {visit.saunaTemp ?? "—"}℃</span>
        <span>💧 {visit.waterTemp ?? "—"}℃</span>
        <span>{visit.setCount ?? "—"} セット</span>
      </p>
      {visit.comment && (
        <p className="mt-2 line-clamp-2 text-sm text-stone-700">{visit.comment}</p>
      )}
    </Link>
  );
}
