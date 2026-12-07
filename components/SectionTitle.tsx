// 大標題：左邊深綠直間（Muse 託管版設計）。
export default function SectionTitle({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-2">
      <h2 className="flex items-center gap-2 text-base font-extrabold text-ink">
        <span className="inline-block h-5 w-1 rounded bg-primary" aria-hidden />
        {children}
      </h2>
      {right}
    </div>
  );
}
