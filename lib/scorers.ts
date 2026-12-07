// 精選射手榜 / 助攻榜（人手搜集，來自公開網上數據源，非即時自動更新）。
// 來源：英超 — NBC Sports / topscorersfootball / eplnews（ESPN 數據）；
// 西甲 — 西甲官方統計（經 NBC Sports / mesgazette / VAVEL 核對）。
// 只收錄在來源中實際找到的數字；球員中文名只用已核實的香港馬會式譯音，
// 未核實者只顯示英文名。2026/27 賽季至今數據，截至 2026-12-07。

export type CuratedScorer = {
  rank: number;
  name: string;
  zh: string | null;
  team: string;
  teamEn: string;
  teamId: number | null; // 未核實編號者為 null，不顯示隊徽
  goals: number | null;
  assists: number | null;
  apps: number | null;
};

function s(
  rank: number,
  name: string,
  zh: string | null,
  team: string,
  teamEn: string,
  teamId: number | null,
  goals: number | null,
  assists: number | null,
  apps: number | null,
): CuratedScorer {
  return { rank, name, zh, team, teamEn, teamId, goals, assists, apps };
}

export const CURATED_SCORERS: Record<string, { goals: CuratedScorer[]; assists: CuratedScorer[]; asOf: string; source: string }> = {
  PL: {
    asOf: '2026-12-07',
    source: 'NBC Sports / topscorersfootball / eplnews（ESPN 數據）',
    goals: [
      s(1, 'Erling Haaland', '夏蘭特', '曼城', 'Man City', 65, 12, 1, 14),
      s(2, 'Dominic Calvert-Lewin', null, '列斯聯', 'Leeds', 341, 8, null, null),
      s(3, 'Alexander Isak', null, '利物浦', 'Liverpool', 64, 7, null, null),
      s(3, 'Thierno Barry', null, '愛華頓', 'Everton', 62, 7, null, null),
      s(5, 'Nicholas Jackson', null, '阿士東維拉', 'Aston Villa', 58, 6, null, null),
      s(5, 'Marcus Tavernier', null, '般尼茅夫', 'Bournemouth', 394, 6, null, null),
      s(5, 'Oliver McBurnie', null, '侯城', 'Hull', null, 6, null, null),
      s(5, 'Harvey Barnes', null, '紐卡素', 'Newcastle', 67, 6, null, null),
      s(9, 'João Pedro', null, '車路士', 'Chelsea', 61, 5, null, null),
      s(9, 'Morgan Rogers', null, '車路士', 'Chelsea', 61, 5, null, null),
    ],
    assists: [
      s(1, 'Declan Rice', '賴斯', '阿仙奴', 'Arsenal', 57, 0, 6, 13),
      s(2, 'Evanilson', null, '般尼茅夫', 'Bournemouth', 394, 5, 5, 14),
      s(2, 'Florian Wirtz', null, '利物浦', 'Liverpool', 64, 2, 5, 14),
      s(4, 'Pascal Groß', null, '白禮頓', 'Brighton', 397, 4, 4, 14),
      s(4, 'John McGinn', null, '阿士東維拉', 'Aston Villa', 58, 2, 4, 14),
      s(4, 'Joško Gvardiol', null, '曼城', 'Man City', 65, 1, 4, 14),
      s(4, 'Morgan Gibbs-White', null, '諾定咸森林', "Nott'm Forest", 351, null, 4, 13),
      s(4, 'Bruno Fernandes', null, '曼聯', 'Man United', 66, 5, 4, 13),
      s(4, 'Andy Robertson', null, '熱刺', 'Tottenham', 73, null, 4, 13),
      s(10, 'Cole Palmer', '彭馬', '車路士', 'Chelsea', 61, 3, 3, 13),
    ],
  },
  PD: {
    asOf: '2026-12-07',
    source: '西甲官方統計（LaLiga）',
    goals: [
      s(1, 'Raphinha', null, '巴塞隆拿', 'Barcelona', 81, 21, 3, 15),
      s(2, 'Kylian Mbappé', '麥巴比', '皇家馬德里', 'Real Madrid', 86, 14, 3, 16),
      s(3, 'Yassir Zabiri', null, '桑坦德', 'Racing', null, 12, 0, 15),
      s(3, 'Lamine Yamal', '耶馬', '巴塞隆拿', 'Barcelona', 81, 12, 11, 15),
      s(5, 'Ante Budimir', null, '奧沙辛拿', 'Osasuna', 80, 10, null, null),
      s(6, 'Fermín López', null, '巴塞隆拿', 'Barcelona', 81, 8, 6, 13),
      s(6, 'Roberto Fernández', null, '愛斯賓奴', 'Espanyol', 556, 8, null, null),
      s(8, 'Sergio Camello', null, '華歷簡奴', 'Rayo Vallecano', 546, 7, null, null),
      s(8, 'Adrián Niño', null, '馬拉加', 'Málaga', null, 7, null, null),
      s(8, 'Pierre-Emerick Aubameyang', null, '拉科魯尼亞', 'Deportivo', null, 7, null, null),
    ],
    assists: [
      s(1, 'Lamine Yamal', '耶馬', '巴塞隆拿', 'Barcelona', 81, 12, 11, 15),
      s(2, 'Javi Hernández', null, '愛斯賓奴', 'Espanyol', 556, 0, 7, 15),
      s(3, 'Alberto Moleiro', null, '維拉利爾', 'Villarreal', 95, 2, 6, 15),
      s(3, 'Arda Güler', null, '皇家馬德里', 'Real Madrid', 86, 4, 6, 16),
      s(3, 'Julián Álvarez', null, '馬德里體育會', 'Atlético', 78, 2, 6, 12),
      s(3, 'Fermín López', null, '巴塞隆拿', 'Barcelona', 81, 8, 6, 13),
    ],
  },
};
