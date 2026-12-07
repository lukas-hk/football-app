import Link from 'next/link';
export default function Nav() {
  const items = [['首頁', '/'], ['即時', '/live'], ['聯賽', '/leagues'], ['球隊', '/teams'], ['球員', '/players'], ['新聞', '/news']];
  return (
    <header className="sticky top-0 z-10 bg-primary text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold">⚽ 足球資訊</Link>
        <nav className="flex gap-4 text-sm">{items.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</nav>
        <Link href="/auth" className="rounded bg-white px-3 py-1 text-sm font-bold text-primary">登入 / 註冊</Link>
      </div>
    </header>
  );
}
