/* ============================================
   二十四节气·八段锦 VR - 数据定义
   ============================================ */

// ---- 二十四节气数据 ----
const SOLAR_TERMS = [
  { name: "立春", season: "spring", color: "#90C290", light: "#FFE4E1", fog: "#F5E6D3", particle: "petal",   particleColor: "#FFB6C1", desc: "万物复苏，春气始至", envHint: "暖风初拂，柳枝抽芽" },
  { name: "雨水", season: "spring", color: "#A8C8A8", light: "#F0FFF0", fog: "#E8F0E8", particle: "rain",    particleColor: "#B0D0FF", desc: "天降甘霖，润泽万物", envHint: "细雨如丝，润物无声" },
  { name: "惊蛰", season: "spring", color: "#98D898", light: "#F5FFFA", fog: "#E8F5E8", particle: "petal",   particleColor: "#FFC0CB", desc: "春雷初响，万物萌动", envHint: "雷动百虫，生机勃发" },
  { name: "春分", season: "spring", color: "#88C888", light: "#F0FFFF", fog: "#E0F0E0", particle: "petal",   particleColor: "#FFB6C1", desc: "昼夜平分，春意正浓", envHint: "春和景明，花开满园" },
  { name: "清明", season: "spring", color: "#B8D8B8", light: "#F5F5DC", fog: "#F0F0E0", particle: "petal",   particleColor: "#FFA0B0", desc: "天清地明，气清景明", envHint: "清明时节，烟雨蒙蒙" },
  { name: "谷雨", season: "spring", color: "#A8C8A8", light: "#FAFAD2", fog: "#F0F0D8", particle: "rain",    particleColor: "#A0C8FF", desc: "雨生百谷，春将尽",   envHint: "雨润百谷，新茶吐翠" },
  { name: "立夏", season: "summer", color: "#D4A574", light: "#FFD700", fog: "#FFF8E0", particle: "dust",    particleColor: "#FFD700", desc: "夏始至也，万物盛长", envHint: "夏日初临，绿荫渐浓" },
  { name: "小满", season: "summer", color: "#DAA520", light: "#FFA500", fog: "#FFF0D0", particle: "dust",    particleColor: "#FFCC44", desc: "麦穗渐满，未熟也",   envHint: "麦穗初齐，夏意渐浓" },
  { name: "芒种", season: "summer", color: "#CD853F", light: "#FFB347", fog: "#FFE8C0", particle: "dust",    particleColor: "#FFBB33", desc: "芒种夏至，仲夏至",   envHint: "梅黄雨细，暑气渐盛" },
  { name: "夏至", season: "summer", color: "#FFD700", light: "#FFEC8B", fog: "#FFFFD0", particle: "dust",    particleColor: "#FFD700", desc: "日长至极，阳气最盛", envHint: "骄阳似火，蝉鸣声声" },
  { name: "小暑", season: "summer", color: "#FFA500", light: "#FFA07A", fog: "#FFE0D0", particle: "dust",    particleColor: "#FF9933", desc: "暑气渐盛，未至极",   envHint: "温风至，蟋蟀居壁" },
  { name: "大暑", season: "summer", color: "#FF4500", light: "#FF6347", fog: "#FFD0C0", particle: "dust",    particleColor: "#FF6633", desc: "酷暑炎热，一年最热", envHint: "烈日炎炎，腐草为萤" },
  { name: "立秋", season: "autumn", color: "#D2691E", light: "#DEB887", fog: "#F0E0D0", particle: "leaf",    particleColor: "#DAA520", desc: "秋始至也，暑去凉来", envHint: "凉风至，白露生" },
  { name: "处暑", season: "autumn", color: "#CD853F", light: "#D2B48C", fog: "#EDE5D8", particle: "leaf",    particleColor: "#CD853F", desc: "暑气止矣，秋意渐浓", envHint: "暑气消退，秋高气爽" },
  { name: "白露", season: "autumn", color: "#F5F5DC", light: "#FFFAF0", fog: "#F5F0E8", particle: "leaf",    particleColor: "#DDB88B", desc: "露凝而白，秋气渐深", envHint: "白露横江，水光接天" },
  { name: "秋分", season: "autumn", color: "#DAA520", light: "#FFF8DC", fog: "#F0E8D5", particle: "leaf",    particleColor: "#D4A520", desc: "昼夜平分，秋意正浓", envHint: "秋色平分，桂花飘香" },
  { name: "寒露", season: "autumn", color: "#8B4513", light: "#D2B48C", fog: "#E0D8CC", particle: "leaf",    particleColor: "#A0522D", desc: "露气寒冷，将凝结也", envHint: "寒露洁秋，层林尽染" },
  { name: "霜降", season: "autumn", color: "#A0522D", light: "#BC8F8F", fog: "#D8D0CC", particle: "leaf",    particleColor: "#B8693D", desc: "气肃而凝，露结为霜", envHint: "霜染红叶，秋将尽" },
  { name: "立冬", season: "winter", color: "#708090", light: "#B0C4DE", fog: "#D0D8E0", particle: "snow",    particleColor: "#FFFFFF", desc: "冬始至也，万物收藏", envHint: "水始冰，地始冻" },
  { name: "小雪", season: "winter", color: "#B0C4DE", light: "#E6E6FA", fog: "#C8D0D8", particle: "snow",    particleColor: "#F0F8FF", desc: "天降小雪，寒气渐至", envHint: "虹藏不见，闭塞成冬" },
  { name: "大雪", season: "winter", color: "#FFFFFF", light: "#F0F8FF", fog: "#C0C8D0", particle: "snow",    particleColor: "#FFFFFF", desc: "雪盛也，万物伏藏",   envHint: "大雪纷飞，万山铺银" },
  { name: "冬至", season: "winter", color: "#4682B4", light: "#B0E0E6", fog: "#B8C8D0", particle: "snow",    particleColor: "#E0F0FF", desc: "日短至极，阴极阳生", envHint: "数九寒天，一阳初生" },
  { name: "小寒", season: "winter", color: "#5F9EA0", light: "#AFEEEE", fog: "#B0C0C8", particle: "snow",    particleColor: "#D0E8F0", desc: "寒气尚小，未至极",   envHint: "雁北乡，鹊始巢" },
  { name: "大寒", season: "winter", color: "#2F4F4F", light: "#7FFFD4", fog: "#A0B0B8", particle: "snow",    particleColor: "#C0D8E0", desc: "寒气逆极，一年最冷", envHint: "冰天雪地，岁末大寒" },
];

// ---- 八段锦动作数据 ----
const BADUANJIN_MOVEMENTS = [
  {
    id: 1,
    name: "两手托天理三焦",
    shortName: "托天",
    description: "双手交叉上托，缓缓举过头顶，如托天之状，调理三焦经气运行",
    duration: 36,
    breathPattern: "上托吸气，下落呼气",
    girlAnim: { scale: [1, 1.15, 1], yOffset: 0.3, rotation: 0 },
    effect: "调理三焦，疏通经络",
    tips: "十指交叉，缓缓上托至头顶，意念如托苍天",
  },
  {
    id: 2,
    name: "左右开弓似射雕",
    shortName: "开弓",
    description: "左右交替做拉弓射箭之势，目视远方如射雕，扩展胸廓，强健肩臂",
    duration: 36,
    breathPattern: "开弓吸气，还原呼气",
    girlAnim: { scale: [1.2, 1, 1], yOffset: 0, rotation: 15 },
    effect: "扩胸展臂，疏肝利胆",
    tips: "马步站立，左右交替拉弓，目随手动",
  },
  {
    id: 3,
    name: "调理脾胃须单举",
    shortName: "单举",
    description: "单手上举，另一手下按，如托天按地之势，调理脾胃升降功能",
    duration: 36,
    breathPattern: "上举吸气，下落呼气",
    girlAnim: { scale: [1, 1.1, 1], yOffset: 0.2, rotation: 0 },
    effect: "调理脾胃，升清降浊",
    tips: "一手上托，一手下按，力在掌根",
  },
  {
    id: 4,
    name: "五劳七伤往后瞧",
    shortName: "后瞧",
    description: "缓缓转头向后看，放松颈部肩背，缓解五劳七伤之症",
    duration: 36,
    breathPattern: "转头吸气，回正呼气",
    girlAnim: { scale: [1, 1, 1], yOffset: 0, rotation: 35 },
    effect: "放松颈肩，缓解疲劳",
    tips: "头缓缓转向后方，目视远处",
  },
  {
    id: 5,
    name: "摇头摆尾去心火",
    shortName: "摇头",
    description: "马步下蹲，摇头摆尾，去心火，安神志，调理心经",
    duration: 36,
    breathPattern: "摇头吸气，回正呼气",
    girlAnim: { scale: [1, 0.9, 1], yOffset: -0.2, rotation: 10 },
    effect: "去心火，安神志",
    tips: "马步蹲稳，头尾摇动，幅度由小到大",
  },
  {
    id: 6,
    name: "两手攀足固肾腰",
    shortName: "攀足",
    description: "双手下攀足部，固肾壮腰，强健下肢，柔韧脊柱",
    duration: 36,
    breathPattern: "上起吸气，下攀呼气",
    girlAnim: { scale: [1, 0.85, 1], yOffset: -0.4, rotation: 0 },
    effect: "固肾壮腰，强健下肢",
    tips: "双腿伸直，缓缓弯腰，双手攀足",
  },
  {
    id: 7,
    name: "攒拳怒目增气力",
    shortName: "攒拳",
    description: "马步冲拳，怒目圆睁，增强气力，振奋精神",
    duration: 36,
    breathPattern: "冲拳呼气，收拳吸气",
    girlAnim: { scale: [1.15, 1, 1], yOffset: 0, rotation: 0 },
    effect: "增气力，振精神",
    tips: "马步蹲稳，怒目圆睁，冲拳有力",
  },
  {
    id: 8,
    name: "背后七颠百病消",
    shortName: "七颠",
    description: "踮脚颠动，全身放松，百病消散，收功归元",
    duration: 36,
    breathPattern: "上提吸气，下落呼气",
    girlAnim: { scale: [1, 1.08, 1], yOffset: 0.15, rotation: 0 },
    effect: "百病消散，收功归元",
    tips: "踮脚提踵，头向上顶，下落震足",
  },
];

// ---- 节气与八段锦养生建议映射 ----
const TERM_BADUANJIN_TIPS = {
  spring: "春生之时，宜舒展肝胆，多做开弓、托天之式",
  summer: "夏长之时，宜清心降火，多做摇头摆尾、背后七颠",
  autumn: "秋收之时，宜润肺养收，多做往后瞧、两手攀足",
  winter: "冬藏之时，宜固肾养藏，多做攒拳、攀足固肾",
};

// 导出到浏览器全局，供节气 Agent 与 A-Frame 组件读取。
if (typeof window !== 'undefined') {
  window.SOLAR_TERMS = SOLAR_TERMS;
  window.BADUANJIN_MOVEMENTS = BADUANJIN_MOVEMENTS;
  window.TERM_BADUANJIN_TIPS = TERM_BADUANJIN_TIPS;
}

// 导出（支持 Node.js）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { SOLAR_TERMS, BADUANJIN_MOVEMENTS, TERM_BADUANJIN_TIPS };
}
