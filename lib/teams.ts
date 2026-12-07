// 熱門球隊清單（football-data.org 球隊編號）。
// 隊徽圖片來自 football-data.org 的 crest 網址：https://crests.football-data.org/<id>.png
export type PopularTeam = { id: number; name: string; nameEn: string; crest: string };

function team(id: number, name: string, nameEn: string): PopularTeam {
  return { id, name, nameEn, crest: `https://crests.football-data.org/${id}.png` };
}

export const POPULAR_TEAMS: PopularTeam[] = [
  team(57, '阿仙奴', 'Arsenal'),
  team(65, '曼城', 'Manchester City'),
  team(64, '利物浦', 'Liverpool'),
  team(61, '車路士', 'Chelsea'),
  team(66, '曼聯', 'Manchester United'),
  team(73, '熱刺', 'Tottenham Hotspur'),
  team(67, '紐卡素', 'Newcastle United'),
  team(86, '皇家馬德里', 'Real Madrid'),
  team(81, '巴塞隆拿', 'Barcelona'),
  team(78, '馬德里體育會', 'Atlético Madrid'),
  team(5, '拜仁慕尼黑', 'Bayern Munich'),
  team(16, '多蒙特', 'Borussia Dortmund'),
  team(108, '國際米蘭', 'Inter'),
  team(98, 'AC 米蘭', 'AC Milan'),
  team(109, '祖雲達斯', 'Juventus'),
  team(524, '巴黎聖日耳門', 'Paris Saint-Germain'),
  team(516, '馬賽', 'Olympique Marseille'),
];

export function popularTeamById(id: number): PopularTeam | undefined {
  return POPULAR_TEAMS.find((t) => t.id === id);
}
