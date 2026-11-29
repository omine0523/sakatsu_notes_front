// app/page.tsx は「/」(トップページ)に対応するファイルです。
// API の呼び出しはブラウザ側で行うので、中身は Client Component(dashboard.tsx)に任せています。
import { Dashboard } from "./dashboard";

export default function Home() {
  return <Dashboard />;
}
