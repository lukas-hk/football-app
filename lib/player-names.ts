// 球員中文名對照：香港馬會式粵語譯音（非內地普通話譯音）。
// 只收錄有把握、經香港體育媒體 / 馬會常用譯法核實的名字；
// 不在表內的球員直接顯示英文原名，切勿憑空翻譯不確定的名字。
const ZH_NAMES: Record<string, string> = {
  'Erling Haaland': '夏蘭特',
  'Bukayo Saka': '薩卡',
  'Martin Ødegaard': '奧迪加特',
  'Declan Rice': '賴斯',
  'Mohamed Salah': '沙拿',
  'Harry Kane': '簡尼',
  'Jude Bellingham': '比寧咸',
  'Kylian Mbappé': '麥巴比',
  'Vinícius Júnior': '雲尼斯奧斯',
  'Lamine Yamal': '耶馬',
  'Jamal Musiala': '梅斯亞拉',
  'Kevin De Bruyne': '迪布尼',
  'Cole Palmer': '彭馬',
  'Phil Foden': '科頓',
  'Son Heung-min': '孫興慜',
  'Virgil van Dijk': '雲迪克',
  'Trent Alexander-Arnold': '阿諾',
  'Robert Lewandowski': '利雲度夫斯基',
  'Cristiano Ronaldo': 'C 朗拿度',
  'Lionel Messi': '美斯',
};

export function zhName(englishName: string): string | null {
  return ZH_NAMES[englishName] ?? null;
}
