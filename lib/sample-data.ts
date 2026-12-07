// ⚠️ 以下全部是「示範資料」，只在未設定 API 金鑰 / API 額度用完時顯示，
// 介面會明確標示「示範資料」。切勿當作真實賽果。
// channel：頭條 / 轉會 / 深度（首頁頻道篩選用）。
export const SAMPLE_NEWS = [
  { id: 'n1', title: '港超聯：傑志主場迎戰理文，爭奪榜首位置', source: '示範新聞', time: '2 小時前', tag: '港超聯', channel: '頭條' },
  { id: 'n2', title: '英超：阿仙奴作客曼城，天王山之戰一觸即發', source: '示範新聞', time: '4 小時前', tag: '英超', channel: '頭條' },
  { id: 'n3', title: '歐聯：皇家馬德里晉級十六強，賓斯馬梅開二度', source: '示範新聞', time: '6 小時前', tag: '歐聯', channel: '頭條' },
  { id: 'n4', title: '轉會：夏蘭特續約談判有進展，曼城望留人至 2030 年', source: '示範新聞', time: '1 小時前', tag: '轉會', channel: '轉會' },
  { id: 'n5', title: '轉會：巴塞隆拿留意年輕中堅，冬窗或補強防線', source: '示範新聞', time: '3 小時前', tag: '轉會', channel: '轉會' },
  { id: 'n6', title: '轉會：祖雲達斯有意回收外借前鋒，經理人已接觸', source: '示範新聞', time: '5 小時前', tag: '轉會', channel: '轉會' },
  { id: 'n7', title: '深度：點解阿仙奴今季防線咁穩？拆解阿迪達嘅壓迫體系', source: '示範新聞', time: '7 小時前', tag: '深度', channel: '深度' },
  { id: 'n8', title: '深度：耶馬嘅突破點解咁難防？由盤帶節奏講起', source: '示範新聞', time: '9 小時前', tag: '深度', channel: '深度' },
  { id: 'n9', title: '深度：港超聯青訓路向何方？訪問三間球會青訓教練', source: '示範新聞', time: '12 小時前', tag: '深度', channel: '深度' },
];
export const SAMPLE_STANDINGS = [
  { team: '阿仙奴', played: 10, won: 8, drawn: 1, lost: 1, gf: 24, ga: 8, gd: 16, points: 25 },
  { team: '曼城', played: 10, won: 7, drawn: 2, lost: 1, gf: 26, ga: 10, gd: 16, points: 23 },
  { team: '利物浦', played: 10, won: 7, drawn: 1, lost: 2, gf: 22, ga: 11, gd: 11, points: 22 },
];

// 圈子示範帖（未開通資料庫前顯示，介面會標示「示範」）。
// 正式開通後由 Supabase circle_posts 表提供，見 supabase/circle-posts.sql。
export const SAMPLE_CIRCLE_POSTS: Record<string, { id: string; author: string; time: string; title: string; body: string; likes: number; comments: number }[]> = {
  arsenal: [
    { id: 'c1', author: '槍手阿文', time: '1 小時前', title: '今晚對曼城，薩卡可唔可以繼續交功課？', body: '上仗薩卡狀態大勇，今晚作客曼城，大家覺得阿迪達會點部署？', likes: 42, comments: 18 },
    { id: 'c2', author: '北倫敦球迷', time: '3 小時前', title: '賴斯今季 6 個助攻，係咪英超最佳中場？', body: '由攻轉守都係佢，數據同影響力都擺喺度。', likes: 35, comments: 12 },
  ],
  mancity: [
    { id: 'c3', author: '藍月亮', time: '2 小時前', title: '夏蘭特 12 球領跑射手榜，今季金靴穩唔穩？', body: '領先第二名 4 球，但賽季仲長，大家點睇？', likes: 51, comments: 23 },
  ],
  liverpool: [
    { id: 'c4', author: '晏菲路之聲', time: '4 小時前', title: '伊薩克加盟後，利物浦前線多咗咩變化？', body: '跑位同埋支點作用明顯，沙拿嘅空間大咗。', likes: 28, comments: 9 },
  ],
  realmadrid: [
    { id: 'c5', author: '白衣軍團', time: '5 小時前', title: '麥巴比 14 球，皇馬係咪已經搵到新領袖？', body: '入球效率驚人，仲要睇埋大賽表現。', likes: 47, comments: 21 },
  ],
  barcelona: [
    { id: 'c6', author: '魯營之夜', time: '2 小時前', title: '耶馬 12 球 11 助攻，雙雙上雙有幾誇張？', body: '19 歲做到呢個數據，歷史級新星。', likes: 63, comments: 30 },
  ],
  bayern: [
    { id: 'c7', author: '南部之星', time: '6 小時前', title: '簡尼 36 球嗰季之後，今季可唔可以再破紀錄？', body: '德甲神射手之爭，簡尼仍然係大熱。', likes: 22, comments: 7 },
  ],
  hkfootball: [
    { id: 'c8', author: '港足關注組', time: '1 小時前', title: '傑志對理文榜首大戰，你撐邊隊？', body: '兩隊今季都勁，今晚邊個贏就坐正榜首。', likes: 31, comments: 15 },
    { id: 'c9', author: '大埔球迷', time: '8 小時前', title: '大埔今季黑馬姿態，係咪有力爭前三？', body: '踢法進取，青年球員冒起，值得留意。', likes: 18, comments: 6 },
  ],
  premierleague: [
    { id: 'c10', author: '英超觀察', time: '30 分鐘前', title: '第 14 輪過後，爭冠形勢點睇？', body: '阿仙奴 31 分領跑，曼城利物浦緊追，邊隊後勁最強？', likes: 44, comments: 26 },
  ],
};
export const SAMPLE_HKPL_STANDINGS = [
  { team: '傑志', played: 10, won: 8, drawn: 1, lost: 1, gf: 24, ga: 8, gd: 16, points: 25 },
  { team: '理文', played: 10, won: 7, drawn: 2, lost: 1, gf: 22, ga: 9, gd: 13, points: 23 },
  { team: '東方', played: 10, won: 7, drawn: 1, lost: 2, gf: 20, ga: 11, gd: 9, points: 22 },
  { team: '大埔', played: 10, won: 6, drawn: 2, lost: 2, gf: 18, ga: 10, gd: 8, points: 20 },
  { team: '南區', played: 10, won: 5, drawn: 3, lost: 2, gf: 15, ga: 11, gd: 4, points: 18 },
  { team: '九龍城', played: 10, won: 4, drawn: 2, lost: 4, gf: 14, ga: 15, gd: -1, points: 14 },
  { team: '北區', played: 10, won: 3, drawn: 2, lost: 5, gf: 11, ga: 16, gd: -5, points: 11 },
  { team: '流浪', played: 10, won: 2, drawn: 2, lost: 6, gf: 9, ga: 18, gd: -9, points: 8 },
  { team: '港會', played: 10, won: 0, drawn: 1, lost: 9, gf: 5, ga: 28, gd: -23, points: 1 },
];
