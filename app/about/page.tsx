// app/about/page.tsx は「/about」に対応するページです。
// フォルダ名(about)がそのまま URL になります。
export default function AboutPage() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold">サ活ノートについて</h1>
      <p className="mt-2">行ったサウナを記録するアプリです。</p>
    </main>
  );
}
