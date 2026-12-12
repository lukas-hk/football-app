// 球員位置 / 國籍中文化（香港繁體）。
// football-data.org 回傳英文位置（Goalkeeper / Defence / Midfield / Offence
// 及較仔細的 Centre-Back 等）同英文國籍名；顯示時一律轉香港中文，
// 對照表無嘅保留英文原名，絕不憑空翻譯。

const POSITION_ZH: Record<string, string> = {
  Goalkeeper: '守門員',
  Defence: '後衞',
  Midfield: '中場',
  Offence: '前鋒',
  'Centre-Back': '中堅',
  'Left-Back': '左閘',
  'Right-Back': '右閘',
  'Defensive Midfield': '防守中場',
  'Central Midfield': '中場',
  'Attacking Midfield': '進攻中場',
  'Left Midfield': '左中場',
  'Right Midfield': '右中場',
  'Left Winger': '左翼',
  'Right Winger': '右翼',
  'Centre-Forward': '中鋒',
  'Second Striker': '輔鋒',
  Striker: '前鋒',
  Defender: '後衞',
  Midfielder: '中場',
  Forward: '前鋒',
  Attacker: '前鋒',
};

export function positionZh(position?: string | null): string {
  if (!position) return '';
  return POSITION_ZH[position] ?? position;
}

// 國籍（香港慣用中文名；英倫三島分開寫，唔合併做英國）
const NATIONALITY_ZH: Record<string, string> = {
  England: '英格蘭', Scotland: '蘇格蘭', Wales: '威爾斯',
  'Northern Ireland': '北愛爾蘭', Ireland: '愛爾蘭',
  France: '法國', Germany: '德國', Spain: '西班牙', Italy: '意大利',
  Portugal: '葡萄牙', Netherlands: '荷蘭', Belgium: '比利時',
  Croatia: '克羅地亞', Serbia: '塞爾維亞', Denmark: '丹麥',
  Norway: '挪威', Sweden: '瑞典', Finland: '芬蘭', Iceland: '冰島',
  Poland: '波蘭', 'Czech Republic': '捷克', Czechia: '捷克',
  Slovakia: '斯洛伐克', Hungary: '匈牙利', Austria: '奧地利',
  Switzerland: '瑞士', Greece: '希臘', Turkey: '土耳其', Türkiye: '土耳其',
  Ukraine: '烏克蘭', Russia: '俄羅斯', Romania: '羅馬尼亞',
  Bulgaria: '保加利亞', Slovenia: '斯洛文尼亞', 'Bosnia-Herzegovina': '波斯尼亞',
  'North Macedonia': '北馬其頓', Albania: '阿爾巴尼亞', Montenegro: '黑山',
  Kosovo: '科索沃', Georgia: '格魯吉亞', Armenia: '亞美尼亞',
  Azerbaijan: '阿塞拜疆', Kazakhstan: '哈薩克', Belarus: '白俄羅斯',
  Lithuania: '立陶宛', Latvia: '拉脫維亞', Estonia: '愛沙尼亞',
  Luxembourg: '盧森堡', Malta: '馬耳他', Cyprus: '塞浦路斯',
  Brazil: '巴西', Argentina: '阿根廷', Uruguay: '烏拉圭',
  Colombia: '哥倫比亞', Chile: '智利', Peru: '秘魯', Ecuador: '厄瓜多爾',
  Paraguay: '巴拉圭', Venezuela: '委內瑞拉', Bolivia: '玻利維亞',
  Mexico: '墨西哥', USA: '美國', 'United States': '美國', Canada: '加拿大',
  'Costa Rica': '哥斯達黎加', Panama: '巴拿馬', Jamaica: '牙買加',
  Haiti: '海地', 'Dominican Republic': '多明尼加', Honduras: '洪都拉斯',
  Senegal: '塞內加爾', Nigeria: '尼日利亞', Ghana: '加納',
  Cameroon: '喀麥隆', 'Ivory Coast': '科特迪瓦', "Côte d'Ivoire": '科特迪瓦',
  Mali: '馬里', Morocco: '摩洛哥', Algeria: '阿爾及利亞', Tunisia: '突尼斯',
  Egypt: '埃及', 'South Africa': '南非', 'DR Congo': '剛果民主共和國',
  'Congo DR': '剛果民主共和國', Congo: '剛果', Angola: '安哥拉',
  Zambia: '贊比亞', Zimbabwe: '津巴布韋', Kenya: '肯雅', Uganda: '烏干達',
  Guinea: '幾內亞', 'Guinea-Bissau': '幾內亞比紹', 'Burkina Faso': '布基納法索',
  Gabon: '加蓬', Mozambique: '莫桑比克', Gambia: '岡比亞',
  'The Gambia': '岡比亞', 'Sierra Leone': '塞拉利昂', Liberia: '利比里亞',
  Togo: '多哥', Benin: '貝寧', Niger: '尼日爾', Madagascar: '馬達加斯加',
  'Cape Verde': '佛得角', 'Equatorial Guinea': '赤道幾內亞',
  Japan: '日本', 'South Korea': '南韓', 'Korea Republic': '南韓',
  China: '中國', 'Hong Kong': '香港', Australia: '澳洲',
  'New Zealand': '新西蘭', Iran: '伊朗', Iraq: '伊拉克',
  'Saudi Arabia': '沙特阿拉伯', Qatar: '卡塔爾', 'United Arab Emirates': '阿聯酋',
  Uzbekistan: '烏茲別克', Thailand: '泰國', Vietnam: '越南',
  Indonesia: '印尼', Malaysia: '馬來西亞', Philippines: '菲律賓',
  India: '印度', Israel: '以色列', Jordan: '約旦', Lebanon: '黎巴嫩',
  Palestine: '巴勒斯坦', Syria: '敘利亞', Oman: '阿曼', Bahrain: '巴林',
  Kuwait: '科威特', Afghanistan: '阿富汗',
};

export function nationalityZh(nationality?: string | null): string {
  if (!nationality) return '';
  return NATIONALITY_ZH[nationality] ?? nationality;
}
