// 球員頭像：football-data.org 沒有提供球員相片，
// 所以用名字首字做圓形頭像（綠底白字），不胡亂外連其他網站的相片。
export default function PlayerAvatar({ name, size = 36 }: { name: string; size?: number }) {
  const initial = (name ?? '').trim().charAt(0) || '?';
  const fontSize = Math.max(12, Math.round(size * 0.45));
  return (
    <span
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center rounded-full bg-primary font-bold text-white"
      style={{ width: size, height: size, fontSize }}
    >
      {initial}
    </span>
  );
}
