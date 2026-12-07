// 全站載入骨架：數據頁（聯賽、球隊、球員、比賽中心）
// 在伺服器取數期間顯示，避免白屏。
export default function Loading() {
  return (
    <div className="space-y-3" aria-label="載入中">
      <div className="h-7 w-40 animate-pulse rounded bg-white" />
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="animate-pulse rounded-xl bg-white p-4 shadow-sm">
          <div className="h-3 w-24 rounded bg-gray-200" />
          <div className="mt-3 h-5 w-3/4 rounded bg-gray-200" />
        </div>
      ))}
    </div>
  );
}
