/* =========================================================
   节序·生息 | 24 Solar Terms Experience Orchestrator
   - date-based term estimate (manual override remains available)
   - curated movement library selection
   - local fallback plan when AI service is offline
   ========================================================= */
(function (global) {
  'use strict';

  const TERM_STARTS = [
    { name: '小寒', month: 1, day: 6 }, { name: '大寒', month: 1, day: 20 },
    { name: '立春', month: 2, day: 4 }, { name: '雨水', month: 2, day: 19 },
    { name: '惊蛰', month: 3, day: 6 }, { name: '春分', month: 3, day: 21 },
    { name: '清明', month: 4, day: 5 }, { name: '谷雨', month: 4, day: 20 },
    { name: '立夏', month: 5, day: 6 }, { name: '小满', month: 5, day: 21 },
    { name: '芒种', month: 6, day: 6 }, { name: '夏至', month: 6, day: 21 },
    { name: '小暑', month: 7, day: 7 }, { name: '大暑', month: 7, day: 23 },
    { name: '立秋', month: 8, day: 8 }, { name: '处暑', month: 8, day: 23 },
    { name: '白露', month: 9, day: 8 }, { name: '秋分', month: 9, day: 23 },
    { name: '寒露', month: 10, day: 8 }, { name: '霜降', month: 10, day: 23 },
    { name: '立冬', month: 11, day: 7 }, { name: '小雪', month: 11, day: 22 },
    { name: '大雪', month: 12, day: 7 }, { name: '冬至', month: 12, day: 22 }
  ];

  const TERM_SCENES = {
    '立春': { mood:'春水初生', motif:'新芽、桃枝、晨雾', weather:'微风与花瓣', accent:'#d98d9d', particle:'petal', cue:'舒展、轻柔、渐次打开' },
    '雨水': { mood:'烟雨润物', motif:'细雨、青苔、溪流', weather:'轻雨与水雾', accent:'#8bb9bd', particle:'rain', cue:'绵长、柔和、连贯' },
    '惊蛰': { mood:'春雷启蛰', motif:'新叶、远雷、苏醒的草木', weather:'微风与轻震光纹', accent:'#9abf82', particle:'petal', cue:'唤醒、伸展、舒展胸背' },
    '春分': { mood:'昼夜均衡', motif:'柳色、双燕、平静水面', weather:'柔风与花瓣', accent:'#a8c99a', particle:'petal', cue:'左右平衡、呼吸匀长' },
    '清明': { mood:'清朗澄澈', motif:'薄雾、远山、嫩柳', weather:'薄雾与微风', accent:'#b9c8a3', particle:'petal', cue:'轻缓、稳定、松沉' },
    '谷雨': { mood:'百谷新生', motif:'新茶、春雨、田畴', weather:'细雨与新叶', accent:'#8eae8a', particle:'rain', cue:'舒展后回收、节奏平稳' },
    '立夏': { mood:'绿荫初成', motif:'浓荫、初荷、暖阳', weather:'暖风与浮尘光点', accent:'#c8a46c', particle:'dust', cue:'舒展而不过度用力' },
    '小满': { mood:'将满未满', motif:'青麦、田埂、初熟麦穗', weather:'暖风与金色光尘', accent:'#c6a65e', particle:'dust', cue:'缓慢蓄势、留有余地' },
    '芒种': { mood:'忙而有序', motif:'麦芒、稻田、夏云', weather:'夏风与细雨', accent:'#c99a58', particle:'dust', cue:'动作连贯、呼吸配合' },
    '夏至': { mood:'日影至长', motif:'荷叶、蝉鸣、强日光', weather:'明亮日光与微尘', accent:'#d3b35d', particle:'dust', cue:'放慢速度、避免憋气' },
    '小暑': { mood:'暑气渐起', motif:'荷塘、竹影、午后光斑', weather:'暖风与光尘', accent:'#d79a63', particle:'dust', cue:'松肩、缓动、匀息' },
    '大暑': { mood:'盛夏流光', motif:'浓荫、荷花、晚霞', weather:'柔和热雾与光点', accent:'#c97d55', particle:'dust', cue:'轻柔练习、适当休息' },
    '立秋': { mood:'凉风初至', motif:'梧桐、初黄叶、远山', weather:'清风与落叶', accent:'#c58a58', particle:'leaf', cue:'舒展后收敛、动作从容' },
    '处暑': { mood:'暑退天清', motif:'晚风、稻浪、流云', weather:'清风与少量落叶', accent:'#bd9566', particle:'leaf', cue:'呼吸平稳、动作连贯' },
    '白露': { mood:'露白秋凉', motif:'芦苇、露珠、浅雾', weather:'晨雾与露光', accent:'#b7b7a1', particle:'leaf', cue:'细腻、柔和、放松肩颈' },
    '秋分': { mood:'秋色平分', motif:'桂花、金叶、澄澈湖面', weather:'微风与金叶', accent:'#c5a15d', particle:'leaf', cue:'左右协调、节奏均衡' },
    '寒露': { mood:'寒意渐深', motif:'红枫、薄霜、山径', weather:'冷雾与缓落叶片', accent:'#a77b56', particle:'leaf', cue:'动作幅度适中、注意舒适' },
    '霜降': { mood:'层林染霜', motif:'红叶、石阶、晨霜', weather:'清冷薄雾与红叶', accent:'#a86b4d', particle:'leaf', cue:'缓慢收势、稳定重心' },
    '立冬': { mood:'万物收藏', motif:'松枝、暖灯、静水', weather:'冷雾与稀疏雪粒', accent:'#8299a3', particle:'snow', cue:'舒缓、沉静、稳固站姿' },
    '小雪': { mood:'初雪轻落', motif:'梅枝、薄雪、窗灯', weather:'轻雪与薄雾', accent:'#a5b8c4', particle:'snow', cue:'轻柔、缓慢、注意平衡' },
    '大雪': { mood:'雪落山庭', motif:'积雪、松枝、暖色灯笼', weather:'细雪与冷雾', accent:'#9eafbd', particle:'snow', cue:'放慢节奏、动作舒缓、保持舒适' },
    '冬至': { mood:'一阳初生', motif:'冬梅、暖窗、日光回转', weather:'微雪与暖光', accent:'#809eae', particle:'snow', cue:'缓慢起势、平稳呼吸' },
    '小寒': { mood:'寒意未极', motif:'冰纹、松针、晨光', weather:'稀疏雪粒与冷雾', accent:'#89a9ad', particle:'snow', cue:'小幅度、慢节奏、稳重心' },
    '大寒': { mood:'岁末藏养', motif:'寒梅、雪径、暖炉光', weather:'细雪与柔和暖光', accent:'#81969a', particle:'snow', cue:'舒缓收束、避免过度用力' }
  };

  const MOVEMENT_MAP = {
    spring: [1, 2, 3],
    summer: [1, 5, 8],
    autumn: [2, 4, 6],
    winter: [6, 7, 8]
  };

  const GAMES = {
    spring: { title:'寻春·节气观察', question:'春季节气常见的自然变化意象是什么？', options:['草木萌发、雨水渐多','河面结冰、万物伏藏','暑热达到一年最高'], answerIndex:0, explanation:'春季节气强调生发、萌动与雨水滋养。' },
    summer: { title:'观夏·时序辨识', question:'小满的名称更接近哪一种含义？', options:['麦粒渐满但未成熟','一年中白昼最短','秋霜开始凝结'], answerIndex:0, explanation:'小满强调作物籽粒渐趋饱满、尚未完全成熟。' },
    autumn: { title:'拾秋·物候寻踪', question:'白露这一节气名称，主要来自什么自然现象？', options:['露水凝结，晨间可见','江河开始封冻','雷声惊醒蛰虫'], answerIndex:0, explanation:'白露指气温转凉后，水汽凝结形成露珠的物候意象。' },
    winter: { title:'藏冬·物候辨识', question:'冬季节气的整体时序意象更接近哪一项？', options:['收藏、静养与寒意渐深','万物快速抽芽','麦穗进入成熟收割'], answerIndex:0, explanation:'冬季节气呈现寒冷渐深、万物收藏的季节节律。' }
  };

  function approxIndex(date) {
    const d = date || new Date();
    const year = d.getFullYear();
    const current = new Date(year, d.getMonth(), d.getDate());
    let latest = null;
    for (const t of TERM_STARTS) {
      const start = new Date(year, t.month - 1, t.day);
      if (start <= current && (!latest || start > latest.date)) latest = { name:t.name, date:start };
    }
    if (!latest) latest = { name:'冬至', date:new Date(year - 1, 11, 22) };
    return (global.SOLAR_TERMS || []).findIndex(t => t.name === latest.name);
  }

  function getTermByName(name) {
    const list = global.SOLAR_TERMS || [];
    return list.find(t => t.name === name) || list[0] || {name:'立春',season:'spring',desc:'万物复苏'};
  }

  function getMovementById(id) {
    const list = global.BADUANJIN_MOVEMENTS || [];
    return list.find(m => Number(m.id) === Number(id));
  }

  function buildLocalPlan(termName, level) {
    const term = getTermByName(termName);
    const season = term.season || 'spring';
    const scene = TERM_SCENES[term.name] || TERM_SCENES['立春'];
    const baseIds = MOVEMENT_MAP[season] || MOVEMENT_MAP.spring;
    const movementIds = level === 'gentle'
      ? [1, 3, 4]
      : level === 'beginner'
        ? baseIds.slice(0, 2).concat(baseIds.slice(-1))
        : baseIds.slice();
    const movementList = movementIds.map(id => {
      const m = getMovementById(id) || {id, name:`第${id}式`,shortName:'动作',description:'舒缓练习',tips:'保持自然呼吸'};
      return { id:m.id, name:m.name, shortName:m.shortName, description:m.description, tips:m.tips, breathPattern:m.breathPattern, duration: level === 'gentle' ? 42 : level === 'beginner' ? 36 : 30 };
    });
    return {
      termName: term.name,
      season,
      level: level || 'standard',
      title: `${term.name} · ${scene.mood}`,
      narrative: `${term.desc}。以「${scene.motif}」为场景线索，把节气的自然节律转化为舒缓、可跟随的身体练习。`,
      sceneMood: `${scene.mood}｜${scene.weather}｜${scene.motif}`,
      coachScript: `欢迎来到${term.name}。今天以${scene.mood}为主题，请先自然站立，放松肩颈。跟随小仙的示范，动作幅度以舒适为准，不屏息、不勉强。`,
      breathCue: scene.cue,
      sceneAccent: scene.accent,
      particle: scene.particle,
      movementIds,
      movements: movementList,
      game: Object.assign({ ...GAMES[season] }, {
        reward:`获得「${term.name}节气印记」`,
        mission:`在园林中观察「${scene.motif}」，找到与${term.name}相呼应的物候线索，再完成节气辨识挑战。`
      }),
      source: 'local-curated'
    };
  }

  global.SolarTermAgent = {
    TERM_STARTS, TERM_SCENES, MOVEMENT_MAP, GAMES,
    approxIndex, getTermByName, buildLocalPlan
  };
})(window);
