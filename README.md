# ♨ サ活ノート フロントエンド

行ったサウナの感想と、次に行きたいサウナを管理する「サ活ノート」の画面です。
データの保存・取得はすべてバックエンド API(別リポジトリ `sakatsu_notes_backend`)で行います。

- Next.js 16(App Router)+ React 19 + TypeScript
- Tailwind CSS 4
- Node.js 24(Volta で固定)

## 構成

```
ブラウザ (http://localhost:3000)  ──fetch──▶  sakatsu_notes_backend (http://localhost:8080/api/*)
   Next.js (このリポジトリ)                     Spring Boot + MySQL
```

ブラウザからバックエンド API を直接呼び出します。オリジンが異なる(ポート 3000 → 8080)ため、
バックエンド側で CORS を許可しています(既定で `http://localhost:3000` を許可)。

## 起動方法

前提: Node.js 24、バックエンド(`sakatsu_notes_backend`)の起動環境(Java 21・Maven・Docker)

```bash
# 1. バックエンドを起動(別ターミナル)
cd ../sakatsu_notes_backend
docker compose up -d       # MySQL
mvn spring-boot:run        # API: http://localhost:8080

# 2. フロントを起動
cd ../sakatsu_notes_front
cp .env.example .env.local # 初回のみ
npm install
npm run dev                # http://localhost:3000
```

### 環境変数

見本の `.env.example` をコピーして `.env.local`(Git 管理外)を作り、必要に応じて値を変えます。

```bash
cp .env.example .env.local
```

| 環境変数 | 既定値 | 用途 |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | `http://localhost:8080` | バックエンド API の URL |

```bash
# .env.local
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

`NEXT_PUBLIC_` で始まる変数は `next build` 時にブラウザ向けのコードへ埋め込まれます。値を変えたらビルドし直してください。

> フロントを `3000` 以外のポートやドメインで動かす場合は、バックエンドの環境変数
> `CORS_ALLOWED_ORIGINS` にそのオリジンを追加してください(例: `http://localhost:3000,https://sakatsu.example.com`)。

## 画面

| パス | 内容 | 呼び出す API |
|---|---|---|
| `/` | ホーム(件数のまとめ・最近のサ活・次に行くサウナ) | `GET /api/saunas` `GET /api/visits` `GET /api/wishlist?status=NEXT` |
| `/saunas` | 施設一覧(絞り込み) | `GET /api/saunas` |
| `/saunas/new` | 施設の登録 | `POST /api/saunas` |
| `/saunas/[id]` | 施設の詳細・その施設の記録・削除・行きたいリストに追加 | `GET /api/saunas/{id}` `GET /api/visits?saunaId=` `DELETE` `POST /api/wishlist` |
| `/saunas/[id]/edit` | 施設の編集 | `PUT /api/saunas/{id}` |
| `/visits` | サ活記録の一覧(施設で絞り込み) | `GET /api/visits[?saunaId=]` |
| `/visits/new[?saunaId=]` | サ活の記録 | `POST /api/visits` |
| `/visits/[id]` | 記録の詳細・削除 | `GET /api/visits/{id}` `DELETE` |
| `/visits/[id]/edit` | 記録の編集 | `PUT /api/visits/{id}` |
| `/wishlist` | 行きたいリスト(ステータスで絞り込み・追加・ステータス変更・編集・削除) | `GET/POST /api/wishlist` `PUT/DELETE /api/wishlist/{id}` |
| `/about` | サ活ノートについて | — |

各ページの下にある「レスポンス JSON」を開くと、API から返ってきた JSON をそのまま確認できます。

### ファイル構成

```
lib/api.ts         API の型(Sauna / Visit / WishlistItem)と呼び出し関数、エラー(Problem Details)の処理
lib/use-api.ts     GET して data / error / loading を返すフック
lib/form.ts        フォーム送信の共通処理(入力エラーを項目ごとに表示)
components/        共通部品(カード・フォーム・ナビ など)
app/**/page.tsx    各ページ。API はブラウザから呼ぶので、中身は "use client" のコンポーネントに任せています
```

## バックエンド API

詳細はバックエンドの README を参照してください。

| メソッド | パス | 説明 |
|---|---|---|
| GET / POST | `/api/saunas` | 施設の一覧・登録 |
| GET / PUT / DELETE | `/api/saunas/{id}` | 施設の取得・更新・削除 |
| GET / POST | `/api/visits[?saunaId=]` | 訪問記録の一覧・登録 |
| GET / PUT / DELETE | `/api/visits/{id}` | 訪問記録の取得・更新・削除 |
| GET / POST | `/api/wishlist[?status=NEXT\|WANT\|VISITED]` | 行きたいリストの一覧・追加 |
| PUT / DELETE | `/api/wishlist/{id}` | 行きたいリストの更新・削除 |

エラーは [RFC 9457 Problem Details](https://www.rfc-editor.org/rfc/rfc9457) 形式で返ります。入力エラー(`400`)では項目ごとのメッセージが `errors` に入ります。

```ts
// 呼び出し例
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8080";

const res = await fetch(`${API_BASE_URL}/api/saunas`);
const saunas = await res.json();
```

## スクリプト

| コマンド | 内容 |
|---|---|
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | 本番ビルド |
| `npm run start` | 本番ビルドを起動 |
| `npm run lint` | ESLint |
