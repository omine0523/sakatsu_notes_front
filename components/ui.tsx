// 画面のあちこちで使う小さな部品です。

import Link from "next/link";
import type { ReactNode } from "react";
import type { ApiError, WishlistStatus } from "@/lib/api";
import { WISHLIST_STATUS_LABEL } from "@/lib/format";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold">{title}</h1>
        {description && <p className="mt-1 text-sm text-stone-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-stone-200 bg-white p-5 shadow-sm ${className}`}>
      {children}
    </div>
  );
}

const buttonBase =
  "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50";
export const buttonStyles = {
  primary: `${buttonBase} bg-orange-600 text-white hover:bg-orange-700`,
  secondary: `${buttonBase} border border-stone-300 bg-white text-stone-700 hover:bg-stone-100`,
  danger: `${buttonBase} border border-red-200 bg-white text-red-600 hover:bg-red-50`,
};

export function LinkButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: keyof typeof buttonStyles;
}) {
  return (
    <Link href={href} className={buttonStyles[variant]}>
      {children}
    </Link>
  );
}

export function Loading({ label = "読み込み中…" }: { label?: string }) {
  return <p className="py-8 text-center text-sm text-stone-500">{label}</p>;
}

export function ErrorMessage({ error, onRetry }: { error: ApiError | string; onRetry?: () => void }) {
  const message = typeof error === "string" ? error : error.message;
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <p>{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 underline">
          再読み込み
        </button>
      )}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
      {children}
    </div>
  );
}

/** ★ で 1〜5 の評価を表示 */
export function Stars({ value, max = 5 }: { value: number | null; max?: number }) {
  if (value === null) return <span className="text-stone-400">—</span>;
  const full = Math.round(value);
  return (
    <span className="whitespace-nowrap text-amber-500" aria-label={`${value} / ${max}`}>
      {"★".repeat(full)}
      <span className="text-stone-300">{"★".repeat(max - full)}</span>
    </span>
  );
}

const statusStyles: Record<WishlistStatus, string> = {
  NEXT: "bg-orange-100 text-orange-700",
  WANT: "bg-sky-100 text-sky-700",
  VISITED: "bg-stone-100 text-stone-600",
};

export function StatusBadge({ status }: { status: WishlistStatus }) {
  return (
    <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
      {WISHLIST_STATUS_LABEL[status]}
    </span>
  );
}

/** ラベル付きの数値表示(温度・セット数など) */
export function Stat({ label, value, unit }: { label: string; value: ReactNode; unit?: string }) {
  return (
    <div>
      <p className="text-xs text-stone-500">{label}</p>
      <p className="text-lg font-semibold">
        {value ?? "—"}
        {value !== null && value !== undefined && unit && (
          <span className="ml-0.5 text-sm font-normal text-stone-500">{unit}</span>
        )}
      </p>
    </div>
  );
}

/**
 * API から返ってきた JSON をそのまま表示します(学習・デバッグ用)。
 * 「レスポンス JSON」をクリックすると開きます。
 */
export function JsonView({ label, data }: { label: string; data: unknown }) {
  return (
    <details className="mt-8 rounded-lg border border-stone-200 bg-stone-900 text-stone-100">
      <summary className="cursor-pointer px-4 py-2 text-xs text-stone-300">
        レスポンス JSON: <code>{label}</code>
      </summary>
      <pre className="max-h-96 overflow-auto px-4 pb-4 text-xs leading-relaxed">
        {JSON.stringify(data, null, 2)}
      </pre>
    </details>
  );
}

// ---- フォーム部品 ----

export const inputStyles =
  "w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none focus:ring-2 focus:ring-orange-200";

export function Field({
  label,
  required,
  error,
  hint,
  group,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  /** ラジオボタンなど複数の入力をまとめる場合は true(fieldset で囲む) */
  group?: boolean;
  children: ReactNode;
}) {
  const labelText = (
    <span className="mb-1 block text-sm font-medium text-stone-700">
      {label}
      {required && <span className="ml-1 text-red-500">*</span>}
    </span>
  );
  return (
    <div>
      {group ? (
        <fieldset>
          <legend>{labelText}</legend>
          {children}
        </fieldset>
      ) : (
        <label className="block">
          {labelText}
          {children}
        </label>
      )}
      {hint && !error && <p className="mt-1 text-xs text-stone-500">{hint}</p>}
      {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
    </div>
  );
}

/** 1〜max をボタン状のラジオで選ぶ(評価・優先度など) */
export function ScalePicker({
  name,
  defaultValue,
  max = 5,
  labels,
  allowEmpty,
}: {
  name: string;
  defaultValue?: number | null;
  max?: number;
  labels?: Record<number, string>;
  allowEmpty?: boolean;
}) {
  const values = Array.from({ length: max }, (_, i) => i + 1);
  const option = (value: string, text: string) => (
    <label
      key={value}
      className="cursor-pointer rounded-lg border border-stone-300 px-3 py-1.5 text-sm text-stone-600 has-checked:border-orange-500 has-checked:bg-orange-50 has-checked:font-semibold has-checked:text-orange-700"
    >
      <input
        type="radio"
        name={name}
        value={value}
        defaultChecked={String(defaultValue ?? "") === value}
        className="sr-only"
      />
      {text}
    </label>
  );
  return (
    <div className="mt-1 flex flex-wrap gap-2 font-normal">
      {allowEmpty && option("", "未選択")}
      {values.map((v) => option(String(v), labels?.[v] ?? String(v)))}
    </div>
  );
}

export function FormError({ error }: { error: ApiError | null }) {
  if (!error) return null;
  return <ErrorMessage error={error} />;
}
