// バックエンド API(sakatsu_notes_backend)を呼び出すための関数と型をまとめたファイルです。
// ブラウザから直接呼び出します(バックエンド側で CORS を許可済み)。

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

// ---- 型(バックエンドの *Response / *Request に対応) ----

/** 行きたいリストのステータス: NEXT 次に行く / WANT 行きたい / VISITED 行った */
export type WishlistStatus = "NEXT" | "WANT" | "VISITED";

/** GET /api/saunas のレスポンス(SaunaResponse) */
export type Sauna = {
  id: number;
  name: string;
  prefecture: string | null;
  area: string | null;
  url: string | null;
  memo: string | null;
  visitCount: number;
  averageOverall: number | null;
  lastVisitedOn: string | null; // "2026-11-28"
  wishlistStatus: WishlistStatus | null;
  createdAt: string; // "2026-11-28T17:45:34"
};

export type SaunaInput = {
  name: string;
  prefecture: string | null;
  area: string | null;
  url: string | null;
  memo: string | null;
};

/** GET /api/visits のレスポンス(VisitResponse) */
export type Visit = {
  id: number;
  saunaId: number;
  saunaName: string;
  visitedOn: string;
  saunaTemp: number | null;
  waterTemp: number | null;
  setCount: number | null;
  ratingSauna: number;
  ratingWater: number;
  ratingRest: number;
  ratingFacility: number;
  ratingTotonoi: number;
  crowdLevel: number | null;
  overall: number;
  comment: string | null;
  createdAt: string;
};

export type VisitInput = Omit<Visit, "id" | "saunaName" | "createdAt">;

/** GET /api/wishlist のレスポンス(WishlistResponse) */
export type WishlistItem = {
  id: number;
  saunaId: number;
  saunaName: string;
  prefecture: string | null;
  area: string | null;
  status: WishlistStatus;
  priority: number; // 1〜3(3 が高い)
  plannedOn: string | null;
  reason: string | null;
  createdAt: string;
};

export type WishlistInput = {
  saunaId: number;
  status: WishlistStatus;
  priority: number;
  plannedOn: string | null;
  reason: string | null;
};

// ---- エラー ----

/**
 * API のエラー。バックエンドは RFC 9457 Problem Details 形式で返すので、
 * `detail`(メッセージ)と `errors`(項目ごとの入力エラー)を取り出して持たせます。
 */
export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public fieldErrors: Record<string, string> = {},
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function toApiError(e: unknown): ApiError {
  if (e instanceof ApiError) return e;
  return new ApiError(0, e instanceof Error ? e.message : String(e));
}

// ---- 共通の呼び出し処理 ----

async function request<T>(
  path: string,
  init?: { method?: string; body?: unknown },
): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, {
      method: init?.method ?? "GET",
      headers: {
        Accept: "application/json",
        ...(init?.body !== undefined && { "Content-Type": "application/json" }),
      },
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    // サーバーが起動していない・CORS で拒否された、などの場合はここに来ます
    throw new ApiError(
      0,
      `バックエンド API(${API_BASE_URL})に接続できませんでした。起動しているか確認してください。`,
    );
  }

  if (!res.ok) {
    const problem = (await res.json().catch(() => null)) as {
      detail?: string;
      errors?: Record<string, string>;
    } | null;
    throw new ApiError(
      res.status,
      problem?.detail ?? `エラーが発生しました(${res.status})`,
      problem?.errors ?? {},
    );
  }

  // 削除(204 No Content)は本文がありません
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

/** GET 用。useApi フックからも使います */
export function apiGet<T>(path: string): Promise<T> {
  return request<T>(path);
}

// ---- 各 API ----

export const api = {
  // 施設
  listSaunas: () => request<Sauna[]>("/api/saunas"),
  getSauna: (id: number) => request<Sauna>(`/api/saunas/${id}`),
  createSauna: (input: SaunaInput) =>
    request<Sauna>("/api/saunas", { method: "POST", body: input }),
  updateSauna: (id: number, input: SaunaInput) =>
    request<Sauna>(`/api/saunas/${id}`, { method: "PUT", body: input }),
  deleteSauna: (id: number) =>
    request<void>(`/api/saunas/${id}`, { method: "DELETE" }),

  // 訪問記録
  createVisit: (input: VisitInput) =>
    request<Visit>("/api/visits", { method: "POST", body: input }),
  updateVisit: (id: number, input: VisitInput) =>
    request<Visit>(`/api/visits/${id}`, { method: "PUT", body: input }),
  deleteVisit: (id: number) =>
    request<void>(`/api/visits/${id}`, { method: "DELETE" }),

  // 行きたいリスト
  createWishlist: (input: WishlistInput) =>
    request<WishlistItem>("/api/wishlist", { method: "POST", body: input }),
  updateWishlist: (id: number, input: WishlistInput) =>
    request<WishlistItem>(`/api/wishlist/${id}`, { method: "PUT", body: input }),
  deleteWishlist: (id: number) =>
    request<void>(`/api/wishlist/${id}`, { method: "DELETE" }),
};
