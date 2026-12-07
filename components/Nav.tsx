import Link from 'next/link';
import SearchBox from '@/components/SearchBox';
export default function Nav() {
  const items = [['首頁', '/'], ['即時', '/live'], ['聯賽', '/leagues'], ['球隊', '/teams'], ['球員', '/players'], ['新聞', '/news']];
  return (
    <header className="sticky top-0 z-10 bg-primary text-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href="/" className="shrink-0 text-xl font-bold">⚽ 球神</Link>
        <nav className="hidden gap-4 text-sm md:flex">{items.map(([t, h]) => <Link key={h} href={h}>{t}</Link>)}</nav>
        <div className="flex items-center gap-3">
          <SearchBox />
          <Link href="/auth" className="shrink-0 rounded bg-white px-3 py-1 text-sm font-bold text-primary">登入 / 註冊</Link>
        </div>
      </div>
    </header>
  );
}
