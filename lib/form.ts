"use client";

// フォーム送信の共通処理です。
// 送信中フラグ・全体エラー・項目ごとのエラー(バックエンドの errors)を管理します。

import { useState, type FormEvent } from "react";
import { ApiError, toApiError } from "./api";

export function useFormSubmit(onSubmit: (fd: FormData) => Promise<void>) {
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<ApiError | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault(); // ブラウザ標準のページ遷移を止める
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(new FormData(e.currentTarget));
    } catch (err) {
      setError(toApiError(err));
    } finally {
      setSubmitting(false);
    }
  }

  return {
    submitting,
    error,
    fieldErrors: error?.fieldErrors ?? {},
    handleSubmit,
  };
}

/** 文字列項目。空なら null(バックエンドには null で送る) */
export function str(fd: FormData, name: string): string | null {
  const v = String(fd.get(name) ?? "").trim();
  return v === "" ? null : v;
}

/** 数値項目。空なら null */
export function num(fd: FormData, name: string): number | null {
  const v = str(fd, name);
  return v === null ? null : Number(v);
}
