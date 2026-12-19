export type Rarity = 'SSR' | 'SR' | 'R';
export type OrderFilter = '甲虫' | '鳞翅' | '蜻蜓' | '螳螂';
export type ScreenId = 'home' | 'atlas' | 'camera' | 'generate' | 'detail' | 'globe' | 'profile';

export interface InsectMove {
  icon: 'shield' | 'bolt' | 'air' | 'auto_awesome' | 'eco' | 'visibility';
  name: string;
  description: string;
  damage: number;
  tone: 'primary' | 'secondary';
}

export interface InsectSpecies {
  id: string;
  number: string; // e.g. "001"
  name: string;
  latinName: string;
  order: OrderFilter;
  orderLabel: string; // e.g. "鞘翅目"
  seriesLabel: string; // e.g. "甲虫系"
  family: string; // e.g. "金龟子科"
  rarity: Rarity;
  rarityLabel: string; // e.g. "SSR · 稀有"
  hp: number;
  power: number;
  attack: number;
  defense: number;
  speed: number;
  length: string;
  weight: string;
  imageUrl: string;
  summary: string;
  habitatDescription: string;
  predators: string;
  season: string;
  location: string;
  captureDate: string;
  captureTime: string;
  confidence: string;
  moves: [InsectMove, InsectMove];
  unlocked: boolean;
  isSpotlight?: boolean;
  isFeatured?: boolean;
  clueText?: string;
  clueBadge?: string;
  countryKey: CountryKey;
  accentHue: string;
}

export type CountryKey = 'china' | 'japan' | 'brazil' | 'australia' | 'france' | 'kenya';

export interface GlobeCountry {
  key: CountryKey;
  name: string;
  collected: number;
  total: number;
  countLabel: string;
  shortCities: string;
  citiesLabel: string;
  color: string;
  dotClass: string;
  center: { lat: number; lon: number };
  poly: Array<[number, number]>;
  dividers: Array<[[number, number], [number, number]]>;
  cities: Array<{ name: string; lat: number; lon: number }>;
  highlightSpecies: string[];
}

export interface BadgeItem {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  progressLabel?: string;
}

export interface FootprintItem {
  id: string;
  location: string;
  detail: string;
  date: string;
}

// Exact hotlinked images from the Stitch design exports
export const STITCH_IMAGES = {
  kabutomushi:
    'https://lh3.googleusercontent.com/aida/ALJJyrDvYJ3DvfLwKbeS7fN63QnPuOFLrvWsUGZELTgdIOht76JvAsNLlpav-hepPXhWj0ob6ij10oaWzOPVadNgw7Je1OvHmyisYmkaquAUus832XCmSrPYc7MLlVf7vxV4D_21--QWU3QXub08uQaWdZBx1yrGETRYIaWJ3rtFlOJJLNq9XZxRRjs2JZ08J2MxBrVyW13tVoycVZy440PqvuQCOchGJIsraAyNhUK912bsSs6whIrBH2zkrz8',
  morpho:
    'https://lh3.googleusercontent.com/aida/ALJJyrA8ciM1ReplBbNVLCnA_sK6Ms8Ky6tqhLkjbmuvvOwn_tYkvzeZMdvKl56AQoz97O91I-NSm3sU18a2K3YenDgWc1xqzG29_eHcrw__N-9z4YN8FGwBN73wJgY4swQ0AXrU-yJXYTqX21tuncHuc1JVfFkmJvdoJYvEc69jCzfvscE_dYF-JLw4sf3bfwIYMtzFAm6xG8XAhfv46c-2-5pk1q0t97EF8qqPrHEGdDPqhE_u-UA',
  mantis:
    'https://lh3.googleusercontent.com/aida/ALJJyrDPi3Vz6TJGt2BxgdCj43CFWFuP69hcdJPkYbt6co8JGfuudF_Ph2edpRubGY0uzygEUgJaJ9vqvUKyn3h6tFNkAk35G4nXaSrN74Nuthnc0FV_7Fe9yaOnTag9TXcDjRwuFk5x_C4KUToU1IwYhbttFBGuW2zXeeKdfEXyAent_J-bu48OOlNtRDzrfKB3uC-HmCkfKnNNMmqQi0QlvlWr8kmF0LwbTJROiFbC_ctvTZZ6LD33',
  dragonfly:
    'https://lh3.googleusercontent.com/aida/ALJJyrBGnRST9zsmvUo-lJ8XPbH0zzY38UVqbzyByMl043a4Z5q-LJzvAQnEYMWWMsaNUfIq3JeTvy0DyMyEJHbILkGm8esNkMupFt22QQPK6JqfikIRRYRJr80NzocOZz1ecmLtDua0BHNI5OqR9xQO3ICvX58KVVqy0aEQ5Esj88nFFOPOjiusxKBWEg-p9eonFN0BSd3eD_GGXly_pCnxpHUy7feWb35Oi36mBIcdvuXmmd3KkbguJkoY8A',
  ladybug:
    'https://lh3.googleusercontent.com/aida/ALJJyrD1Wk2FkuJWGTPvMtWysRkAkuKasYvHS_R75FQWfDhd2dQ2eppr997NGYeX_EsKzEBDF2G5lcaE2wK1EC8OQokro4sn88PdtPbXotXRuMS-9s3yFys5_KK-vQWLA5rQ6BkfdswqtA-yMYzzToGqwwsBvdWOjrEosh7YCOxGvspQU90-weyKcLDF4OJxzBi4zZQd65kk0QnCE4jypoVhyz8yRrOQtCKbYldyo7PGv4-r6hvEfiIt3g',
} as const;

export const INITIAL_SPECIES: InsectSpecies[] = [
  {
    id: 'kabutomushi',
    number: '001',
    name: '独角仙',
    latinName: 'Trypoxylus dichotomus',
    order: '甲虫',
    orderLabel: '鞘翅目',
    seriesLabel: '甲虫系',
    family: '金龟子科',
    rarity: 'SSR',
    rarityLabel: 'SSR · 稀有',
    hp: 140,
    power: 920,
    attack: 92,
    defense: 88,
    speed: 64,
    length: '42–75 mm',
    weight: '12.4 g',
    imageUrl: STITCH_IMAGES.kabutomushi,
    summary: '雄虫头部具大型双叉角突，喜食阔叶树汁液，夜间具强趋光性。',
    habitatDescription:
      '独角仙属于鞘翅目金龟子科，雄虫头部具有标志性的大型双叉角突，用于在树干渗液领地争夺中顶翻对手。成虫多在夏秋黄昏至夜间活动，喜食橡树、枫香等阔叶树汁液，具有极强的趋光性。',
    predators: '乌鸦、猫头鹰、寄生蜂',
    season: '6月 – 9月（夏秋夜间）',
    location: '杭州 · 西溪湿地林缘',
    captureDate: '2026-12-10',
    captureTime: '2026-12-10 20:14',
    confidence: '99.4%',
    moves: [
      {
        icon: 'shield',
        name: '双叉角撞',
        description: '挥动坚硬双叉头角挑起对手并击退，下回合防御提升。',
        damage: 60,
        tone: 'primary',
      },
      {
        icon: 'bolt',
        name: '夜行重甲突袭',
        description: '借助鞘翅爆发力在夜间林间高速俯冲，造成高额穿透伤害。',
        damage: 95,
        tone: 'secondary',
      },
    ],
    unlocked: true,
    isSpotlight: true,
    countryKey: 'china',
    accentHue: '#7E5700',
  },
  {
    id: 'mantis',
    number: '007',
    name: '中华大刀螳',
    latinName: 'Tenodera sinensis',
    order: '螳螂',
    orderLabel: '螳螂目',
    seriesLabel: '螳螂系',
    family: '螳螂科',
    rarity: 'SR',
    rarityLabel: 'SR · 精良',
    hp: 110,
    power: 760,
    attack: 89,
    defense: 58,
    speed: 82,
    length: '70–95 mm',
    weight: '4.6 g',
    imageUrl: STITCH_IMAGES.mantis,
    summary: '伪装在草叶间的伏击高手，前足镰刀可在 0.05 秒内精准出击。',
    habitatDescription:
      '中华大刀螳是中国最常见的大型螳螂之一，体色呈翠绿或枯褐色，能随环境草木自然隐匿。三角形头部可旋转 180 度配合复眼锁定猎物，捕食时前足如双刀瞬时弹射，捕猎成功率极高。',
    predators: '铁线虫、伯劳鸟、壁虎',
    season: '7月 – 11月（夏秋草丛）',
    location: '杭州 · 植物园百草园',
    captureDate: '2026-11-28',
    captureTime: '2026-11-28 15:42',
    confidence: '98.7%',
    moves: [
      {
        icon: 'bolt',
        name: '瞬影双镰',
        description: '双前足疾风般连斩两次，对速度低于自己的对手额外造成伤害。',
        damage: 55,
        tone: 'primary',
      },
      {
        icon: 'visibility',
        name: '翠影伏击',
        description: '融入草丛进入隐匿状态，下一回合攻击暴击率大幅提高。',
        damage: 80,
        tone: 'secondary',
      },
    ],
    unlocked: true,
    countryKey: 'china',
    accentHue: '#005A31',
  },
  {
    id: 'morpho',
    number: '012',
    name: '大蓝闪蝶',
    latinName: 'Morpho menelaus',
    order: '鳞翅',
    orderLabel: '鳞翅目',
    seriesLabel: '闪蝶系',
    family: '蛱蝶科',
    rarity: 'SSR',
    rarityLabel: 'SSR · 稀有',
    hp: 125,
    power: 890,
    attack: 74,
    defense: 66,
    speed: 96,
    length: '翅展 120–150 mm',
    weight: '0.8 g',
    imageUrl: STITCH_IMAGES.morpho,
    summary: '翅面具有结构色虹彩蓝光，阳光下极其耀眼。招式「幻彩鳞粉」可干扰对手视线。',
    habitatDescription:
      '大蓝闪蝶栖息于南美洲热带雨林，其绚丽电光蓝色并非色素，而是鳞片纳米结构对光线的干涉反射。飞行时翅背蓝光与翅腹枯叶纹交替闪烁，令捕食者难以锁定轨迹。',
    predators: '雨林雀鸟、蜥蜴、树蛙',
    season: '全年活跃（雨季高峰）',
    location: '巴西 · 玛瑙斯雨林栈道',
    captureDate: '2026-10-19',
    captureTime: '2026-10-19 10:26',
    confidence: '99.1%',
    moves: [
      {
        icon: 'auto_awesome',
        name: '幻彩鳞粉',
        description: '振翅洒下折射阳光的结构色鳞粉，令对手陷入目眩状态。',
        damage: 50,
        tone: 'primary',
      },
      {
        icon: 'air',
        name: '碧光乱流',
        description: '高速穿梭林冠产生强烈气流，蓝光残影扰乱对手防线。',
        damage: 90,
        tone: 'secondary',
      },
    ],
    unlocked: true,
    isFeatured: true,
    countryKey: 'brazil',
    accentHue: '#2A7B6F',
  },
  {
    id: 'dragonfly',
    number: '015',
    name: '碧伟蜓',
    latinName: 'Anax parthenope',
    order: '蜻蜓',
    orderLabel: '蜻蜓目',
    seriesLabel: '蜻蜓系',
    family: '蜓科',
    rarity: 'SR',
    rarityLabel: 'SR · 精良',
    hp: 95,
    power: 720,
    attack: 78,
    defense: 54,
    speed: 98,
    length: '65–76 mm',
    weight: '1.1 g',
    imageUrl: STITCH_IMAGES.dragonfly,
    summary: '湿地空域霸主，可悬停、急转甚至倒飞，拥有昆虫界顶尖的视觉追踪能力。',
    habitatDescription:
      '碧伟蜓常在池塘、湿地与缓流河道上空高速巡航，腹部基部带有标志性的钴蓝色斑纹。四片透明翅膜可独立调节角度，是自然界中飞行机动性最出色的捕食者之一。',
    predators: '燕子、翠鸟、大型食虫虻',
    season: '5月 – 10月（晴朗午后）',
    location: '杭州 · 西溪湿地林缘',
    captureDate: '2026-09-14',
    captureTime: '2026-09-14 14:05',
    confidence: '97.9%',
    moves: [
      {
        icon: 'air',
        name: '碧波急旋',
        description: '以惊人敏捷悬停折返，借水面反光连续俯冲干扰目标。',
        damage: 45,
        tone: 'primary',
      },
      {
        icon: 'bolt',
        name: '复眼狙击',
        description: '近三万只小眼精准预判飞行轨迹，发动必中突刺攻击。',
        damage: 75,
        tone: 'secondary',
      },
    ],
    unlocked: true,
    countryKey: 'china',
    accentHue: '#005A31',
  },
  {
    id: 'ladybug',
    number: '004',
    name: '七星瓢虫',
    latinName: 'Coccinella septempunctata',
    order: '甲虫',
    orderLabel: '鞘翅目',
    seriesLabel: '甲虫系',
    family: '瓢虫科',
    rarity: 'R',
    rarityLabel: 'R · 常见',
    hp: 70,
    power: 460,
    attack: 48,
    defense: 62,
    speed: 55,
    length: '5–8 mm',
    weight: '0.04 g',
    imageUrl: STITCH_IMAGES.ladybug,
    summary: '橘红鞘翅缀有七枚黑点，是农林生态中著名的益虫护卫。',
    habitatDescription:
      '七星瓢虫背部鲜艳的红底黑点属于警戒色，遇到天敌时会从足关节分泌微苦黄色体液以自卫。成虫与幼虫均以蚜虫、介壳虫为主食，被誉为“花圃小卫士”。',
    predators: '蚂蚁、蜘蛛、部分食虫鸟',
    season: '4月 – 10月（田野草坡）',
    location: '日本 · 东京代代木公园',
    captureDate: '2026-08-03',
    captureTime: '2026-08-03 09:30',
    confidence: '99.6%',
    moves: [
      {
        icon: 'eco',
        name: '护林微光',
        description: '清理周边害虫为同伴恢复体力，并提升自身 10 点防御。',
        damage: 30,
        tone: 'primary',
      },
      {
        icon: 'shield',
        name: '警戒飞扑',
        description: '展开橙红鞘翅发出警戒信号并轻盈撞击对手。',
        damage: 45,
        tone: 'secondary',
      },
    ],
    unlocked: true,
    countryKey: 'japan',
    accentHue: '#B85D3B',
  },
  {
    id: 'papilio',
    number: '018',
    name: '翠凤蝶',
    latinName: 'Papilio maackii',
    order: '鳞翅',
    orderLabel: '鳞翅目',
    seriesLabel: '凤蝶系',
    family: '凤蝶科',
    rarity: 'SR',
    rarityLabel: 'SR · 精良',
    hp: 108,
    power: 780,
    attack: 70,
    defense: 60,
    speed: 90,
    length: '翅展 90–120 mm',
    weight: '0.6 g',
    imageUrl: STITCH_IMAGES.morpho,
    summary: '翅面覆满金属翠绿色鳞粉，舞动时宛如溪畔流动的翡翠。',
    habitatDescription:
      '翠凤蝶常见于东亚山林溪畔花丛，后翅具修长尾突，在晨光照射下呈现祖母绿至靛蓝色的渐变光泽。喜群聚于湿润沙地吸食矿物质。',
    predators: '山雀、螳螂、胡蜂',
    season: '5月 – 9月（山林溪畔）',
    location: '杭州 · 九溪烟树',
    captureDate: '2026-12-18',
    captureTime: '2026-12-18 11:20',
    confidence: '98.2%',
    moves: [
      {
        icon: 'auto_awesome',
        name: '翠羽拂尘',
        description: '洒下细密金属绿鳞粉，降低对手下一回合攻击力。',
        damage: 45,
        tone: 'primary',
      },
      {
        icon: 'air',
        name: '溪风逐影',
        description: '借山涧湿润气流高速盘旋，尾突带起凌厉风刃。',
        damage: 78,
        tone: 'secondary',
      },
    ],
    unlocked: false,
    clueText: '常栖息于山林溪畔花丛，翅膀具金属翠绿鳞粉，拍摄即可生成 SR 级卡牌。',
    clueBadge: '未解锁',
    countryKey: 'china',
    accentHue: '#005A31',
  },
  {
    id: 'cheirotonus',
    number: '024',
    name: '阳彩臂金龟',
    latinName: 'Cheirotonus jambar',
    order: '甲虫',
    orderLabel: '鞘翅目',
    seriesLabel: '臂金龟系',
    family: '臂金龟科',
    rarity: 'SSR',
    rarityLabel: 'SSR · 传说',
    hp: 155,
    power: 980,
    attack: 96,
    defense: 92,
    speed: 68,
    length: '55–72 mm',
    weight: '16.2 g',
    imageUrl: STITCH_IMAGES.kabutomushi,
    summary: '前足极长且具金属铜绿光泽，是极为稀有的森林重甲王者。',
    habitatDescription:
      '阳彩臂金龟分布于南方常绿阔叶林区，雄虫前足长度超过体长，前胸背板闪烁着迷人的铜绿金属质感，是极具收藏价值的稀有甲虫。',
    predators: '大型猛禽、林栖兽类',
    season: '7月 – 9月（高山常绿林）',
    location: '中国 · 云南西双版纳',
    captureDate: '2026-12-18',
    captureTime: '2026-12-18 21:05',
    confidence: '99.1%',
    moves: [
      {
        icon: 'shield',
        name: '长臂重锁',
        description: '挥动修长前足钳制对手，令其一回合无法闪避。',
        damage: 68,
        tone: 'primary',
      },
      {
        icon: 'bolt',
        name: '曜绿铁甲崩',
        description: '金属质感鞘翅共鸣蓄力，发动震撼全场的重甲冲击。',
        damage: 105,
        tone: 'secondary',
      },
    ],
    unlocked: false,
    clueText: '分布于南方常绿阔叶林区，前足极长且具金属铜绿光泽，解锁后战力极高。',
    clueBadge: '传说线索',
    countryKey: 'china',
    accentHue: '#7E5700',
  },
];

export const GLOBE_COUNTRIES: Record<CountryKey, GlobeCountry> = {
  china: {
    key: 'china',
    name: '中国',
    collected: 12,
    total: 36,
    countLabel: '12 种',
    shortCities: '杭州 · 成都 · 版纳',
    citiesLabel: '城市：杭州 | 成都 | 版纳 | 台北',
    color: '#1A7444',
    dotClass: 'bg-light-primary',
    center: { lat: 34, lon: 105 },
    poly: [[42, 80], [49, 95], [52, 122], [41, 125], [31, 122], [22, 114], [21, 102], [28, 96], [35, 76]],
    dividers: [
      [[34, 84], [33, 120]],
      [[40, 103], [23, 106]],
      [[29, 116], [24, 121]],
    ],
    cities: [
      { name: '杭州', lat: 30.2, lon: 120.1 },
      { name: '成都', lat: 30.6, lon: 104.0 },
      { name: '版纳', lat: 22.0, lon: 100.8 },
      { name: '台北', lat: 25.0, lon: 121.5 },
    ],
    highlightSpecies: ['独角仙', '中华大刀螳', '碧伟蜓'],
  },
  japan: {
    key: 'japan',
    name: '日本',
    collected: 3,
    total: 18,
    countLabel: '3 种',
    shortCities: '东京 · 北海道',
    citiesLabel: '城市：东京 | 北海道',
    color: '#BC892B',
    dotClass: 'bg-light-secondary',
    center: { lat: 37, lon: 138 },
    poly: [[45, 141], [43, 145], [36, 141], [32, 131], [35, 133], [40, 139]],
    dividers: [[[41.5, 139], [41.5, 144]]],
    cities: [
      { name: '东京', lat: 35.6, lon: 139.7 },
      { name: '北海道', lat: 43.0, lon: 141.3 },
    ],
    highlightSpecies: ['七星瓢虫'],
  },
  brazil: {
    key: 'brazil',
    name: '巴西',
    collected: 2,
    total: 24,
    countLabel: '2 种',
    shortCities: '玛瑙斯 · 里约',
    citiesLabel: '城市：玛瑙斯 | 里约',
    color: '#2A7B6F',
    dotClass: 'bg-light-primary-container',
    center: { lat: -12, lon: -52 },
    poly: [[4, -62], [1, -49], [-8, -35], [-23, -42], [-31, -53], [-19, -58], [-8, -72]],
    dividers: [[[-12, -68], [-12, -39]]],
    cities: [
      { name: '玛瑙斯', lat: -3.1, lon: -60.0 },
      { name: '里约', lat: -22.9, lon: -43.2 },
    ],
    highlightSpecies: ['大蓝闪蝶'],
  },
  australia: {
    key: 'australia',
    name: '澳大利亚',
    collected: 1,
    total: 16,
    countLabel: '1 种',
    shortCities: '悉尼 · 凯恩斯',
    citiesLabel: '城市：悉尼 | 凯恩斯',
    color: '#B85D3B',
    dotClass: 'bg-light-tertiary',
    center: { lat: -25, lon: 134 },
    poly: [[-12, 131], [-14, 145], [-28, 153], [-38, 146], [-34, 115], [-21, 114]],
    dividers: [[[-24, 115], [-24, 151]]],
    cities: [
      { name: '悉尼', lat: -33.8, lon: 151.2 },
      { name: '凯恩斯', lat: -16.9, lon: 145.7 },
    ],
    highlightSpecies: ['天堂凤蝶（线索）'],
  },
  france: {
    key: 'france',
    name: '法国',
    collected: 0,
    total: 12,
    countLabel: '0 种',
    shortCities: '巴黎 · 普罗旺斯',
    citiesLabel: '城市：巴黎 | 普罗旺斯',
    color: '#4E5D8C',
    dotClass: 'bg-light-outline',
    center: { lat: 46, lon: 2 },
    poly: [[51, 2], [49, 8], [43, 7], [43, -1], [48, -4]],
    dividers: [[[46.5, -2], [46.5, 7]]],
    cities: [
      { name: '巴黎', lat: 48.8, lon: 2.3 },
      { name: '普罗旺斯', lat: 43.9, lon: 4.8 },
    ],
    highlightSpecies: ['待探索解锁'],
  },
  kenya: {
    key: 'kenya',
    name: '肯尼亚',
    collected: 0,
    total: 14,
    countLabel: '0 种',
    shortCities: '内罗毕 · 蒙巴萨',
    citiesLabel: '城市：内罗毕 | 蒙巴萨',
    color: '#9B7A2F',
    dotClass: 'bg-light-secondary-container',
    center: { lat: 1, lon: 38 },
    poly: [[5, 35], [4, 41], [-4, 40], [-3, 34]],
    dividers: [[[0.5, 34], [0.5, 41]]],
    cities: [
      { name: '内罗毕', lat: -1.3, lon: 36.8 },
      { name: '蒙巴萨', lat: -4.0, lon: 39.6 },
    ],
    highlightSpecies: ['待探索解锁'],
  },
};

export const INITIAL_BADGES: BadgeItem[] = [
  {
    id: 'beetle-hunter',
    title: '甲虫猎手',
    description: '收集 5 种鞘翅目昆虫卡牌',
    icon: 'bug_report',
    unlocked: true,
  },
  {
    id: 'ssr-catcher',
    title: 'SSR 捕手',
    description: '解锁至少 2 张 SSR 稀有卡',
    icon: 'stars',
    unlocked: true,
  },
  {
    id: 'wetland-explorer',
    title: '湿地寻踪',
    description: '在湿地公园完成 10 次拍摄',
    icon: 'explore',
    unlocked: true,
  },
  {
    id: 'butterfly-master',
    title: '鳞翅大师',
    description: '收集 5 种蝴蝶与蛾类卡牌',
    icon: 'flutter_dash',
    unlocked: false,
    progressLabel: '3 / 5',
  },
];

export const INITIAL_FOOTPRINTS: FootprintItem[] = [
  {
    id: 'fp-xixi',
    location: '杭州 · 西溪湿地林缘',
    detail: '捕获独角仙、碧伟蜓等 7 种',
    date: '12-10',
  },
  {
    id: 'fp-botanical',
    location: '杭州 · 植物园百草园',
    detail: '捕获中华大刀螳等 5 种',
    date: '11-28',
  },
];

export const BASE_COLLECTED_COUNT = 18;
export const TOTAL_DEX_SPECIES = 120;
export const BASE_TOTAL_POWER = 5420;
export const BASE_SSR_COUNT = 2;
export const BASE_EXP = 1420;
export const NEXT_LEVEL_EXP = 2000;
