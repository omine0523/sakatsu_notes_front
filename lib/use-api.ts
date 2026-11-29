"use client";

// GET の API を呼んで、結果(data)・エラー(error)・読み込み中(loading)を返すフックです。
// reload() を呼ぶと同じ API をもう一度呼び直します(登録・削除のあとに一覧を更新するときなど)。

import { useCallback, useEffect, useState } from "react";
import { apiGet, ApiError, toApiError } from "./api";

type Result<T> = { path: string; key: string; data?: T; error?: ApiError };

export function useApi<T>(path: string | null) {
  const [version, setVersion] = useState(0);
  const [result, setResult] = useState<Result<T> | null>(null);
  const key = `${path}#${version}`;

  useEffect(() => {
    if (path === null) return;
    let ignore = false; // 画面を離れた・別の path に変わったあとの結果は捨てる
    apiGet<T>(path).then(
      (data) => !ignore && setResult({ path, key, data }),
      (e) => !ignore && setResult({ path, key, error: toApiError(e) }),
    );
    return () => {
      ignore = true;
    };
  }, [path, key]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  // 再読み込み中は前のデータを表示したままにする(同じ path のときだけ)
  const samePath = result?.path === path;
  return {
    data: samePath ? result?.data : undefined,
    error: result?.key === key ? result.error : undefined,
    loading: path !== null && result?.key !== key,
    reload,
  };
}
