// 画面表示用のラベルや整形処理です。

import type { WishlistStatus } from "./api";

export const WISHLIST_STATUS_LABEL: Record<WishlistStatus, string> = {
  NEXT: "次に行く",
  WANT: "行きたい",
  VISITED: "行った",
};

export const WISHLIST_STATUSES: WishlistStatus[] = ["NEXT", "WANT", "VISITED"];

export const PRIORITY_LABEL: Record<number, string> = {
  3: "高",
  2: "中",
  1: "低",
};

export const CROWD_LABEL: Record<number, string> = {
  1: "空いている",
  2: "やや空き",
  3: "ふつう",
  4: "やや混雑",
  5: "混雑",
};

/** 訪問記録の 5 項目の評価 */
export const RATING_ITEMS = [
  { key: "ratingSauna", label: "サウナ室" },
  { key: "ratingWater", label: "水風呂" },
  { key: "ratingRest", label: "休憩・外気浴" },
  { key: "ratingFacility", label: "施設・清潔感" },
  { key: "ratingTotonoi", label: "ととのい度" },
] as const;

export const PREFECTURES = [
  "北海道", "青森県", "岩手県", "宮城県", "秋田県", "山形県", "福島県",
  "茨城県", "栃木県", "群馬県", "埼玉県", "千葉県", "東京都", "神奈川県",
  "新潟県", "富山県", "石川県", "福井県", "山梨県", "長野県", "岐阜県",
  "静岡県", "愛知県", "三重県", "滋賀県", "京都府", "大阪府", "兵庫県",
  "奈良県", "和歌山県", "鳥取県", "島根県", "岡山県", "広島県", "山口県",
  "徳島県", "香川県", "愛媛県", "高知県", "福岡県", "佐賀県", "長崎県",
  "熊本県", "大分県", "宮崎県", "鹿児島県", "沖縄県",
];

/** "2026-11-28" → "2026/11/28"。Date を使わず文字列のまま整形します */
export function formatDate(date: string | null | undefined): string {
  if (!date) return "—";
  return date.slice(0, 10).replaceAll("-", "/");
}

/** 都道府県とエリアをつなげて表示 */
export function formatPlace(prefecture: string | null, area: string | null) {
  return [prefecture, area].filter(Boolean).join(" ") || "場所未登録";
}

/** ブラウザの現在日付を "YYYY-MM-DD" で返す(<input type="date"> 用) */
export function todayString(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}
