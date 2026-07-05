const STORAGE_KEY = "taluo:lastDraw:v2";

const POSITIONS = [
  { key: "past", label: "过去" },
  { key: "present", label: "现在" },
  { key: "future", label: "未来" },
];

function getDeck() {
  const major = Array.isArray(window.MAJOR_ARCANA) ? window.MAJOR_ARCANA : [];
  const minor = Array.isArray(window.MINOR_ARCANA) ? window.MINOR_ARCANA : [];
  return [...major, ...minor];
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function orientation50() {
  return Math.random() < 0.5 ? "upright" : "reversed";
}

function formatTime(ts) {
  try {
    return new Date(ts).toLocaleString("zh-CN", {
      hour12: false,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

function safeJsonParse(str) {
  try {
    return JSON.parse(str);
  } catch {
    return null;
  }
}

function getCardById(id) {
  return getDeck().find((c) => c.id === id) ?? null;
}

function getCardTypeLabel(card) {
  const id = String(card?.id ?? "");
  if (id.startsWith("wands-")) return "小阿尔卡纳 · 权杖";
  if (id.startsWith("cups-")) return "小阿尔卡纳 · 圣杯";
  if (id.startsWith("swords-")) return "小阿尔卡纳 · 宝剑";
  if (id.startsWith("pentacles-")) return "小阿尔卡纳 · 钱币";
  return "大阿尔卡纳";
}

const MAJOR_MOTIFS = {
  "0-fool": { light: ["晨风", "白路", "铃声"], shadow: ["雾崖", "冲动", "回避代价"], deity: "赫尔墨斯", nature: "野花与风", object: "轻装" },
  "1-magician": { light: ["火种", "器皿", "指尖光"], shadow: ["烟雾", "空承诺", "错配"], deity: "阿波罗", nature: "清晨的光", object: "祭坛" },
  "2-high-priestess": { light: ["月井", "静水", "密语"], shadow: ["自疑", "信息雾", "沉默过久"], deity: "赫卡忒", nature: "银月与潮汐", object: "帷幕" },
  "3-empress": { light: ["果实", "花园", "温床"], shadow: ["匮乏感", "失衡付出", "忽略自己"], deity: "得墨忒耳", nature: "麦田与玫瑰", object: "丰饶之杯" },
  "4-emperor": { light: ["石阶", "王座", "秩序"], shadow: ["僵硬", "控制欲", "失序"], deity: "宙斯", nature: "山脊与雷", object: "戒律之环" },
  "5-hierophant": { light: ["圣歌", "火炬", "传承"], shadow: ["空规则", "反叛", "失去根"], deity: "雅典娜", nature: "古树年轮", object: "书卷" },
  "6-lovers": { light: ["玫瑰与盐", "镜子", "誓言"], shadow: ["摇摆", "隐瞒", "裂缝"], deity: "阿佛洛狄忒", nature: "春风与花", object: "金线" },
  "7-chariot": { light: ["缰绳", "旗帜", "大道"], shadow: ["失控", "内耗", "方向漂移"], deity: "阿瑞斯", nature: "疾风与尘", object: "车轮" },
  "8-strength": { light: ["狮与花", "温柔坚定", "慢火"], shadow: ["自卑", "压抑爆发", "失去信心"], deity: "阿尔忒弥斯", nature: "森林与鹿", object: "呼吸" },
  "9-hermit": { light: ["灯", "雪路", "回声"], shadow: ["孤立", "逃避", "迷路"], deity: "赫斯提亚", nature: "冬夜与火", object: "灯盏" },
  "10-wheel-of-fortune": { light: ["转机", "潮汐", "窗口"], shadow: ["阻滞", "旧循环", "抗拒变化"], deity: "命运三女神", nature: "海与风", object: "轮" },
  "11-justice": { light: ["天平", "白羽", "契约"], shadow: ["偏差", "借口", "失衡"], deity: "雅典娜", nature: "清风", object: "秤" },
  "12-hanged-man": { light: ["倒影", "停泊", "换角度"], shadow: ["拖延", "无谓牺牲", "卡住"], deity: "奥丁", nature: "静水", object: "结" },
  "13-death": { light: ["告别", "换季", "新芽"], shadow: ["不放手", "停滞", "慢性消耗"], deity: "珀耳塞福涅", nature: "枯叶与春", object: "门" },
  "14-temperance": { light: ["调和", "桥", "慢火"], shadow: ["失衡", "过度", "耗竭"], deity: "伊里斯", nature: "清泉", object: "杯与杯" },
  "15-devil": { light: ["觉醒", "松绑", "选择权"], shadow: ["执念", "诱惑", "束缚"], deity: "潘神", nature: "洞穴与火", object: "锁链" },
  "16-tower": { light: ["真相", "重建", "清空"], shadow: ["暗雷", "迟延崩塌", "害怕改变"], deity: "宙斯", nature: "雷雨", object: "塔" },
  "17-star": { light: ["清泉", "星图", "航标"], shadow: ["薄云", "空愿", "疲惫"], deity: "阿斯特赖亚", nature: "夜与水", object: "星" },
  "18-moon": { light: ["直觉", "雾桥", "梦"], shadow: ["焦虑", "幻象", "误会"], deity: "塞勒涅", nature: "潮汐", object: "月" },
  "19-sun": { light: ["金光", "麦田", "坦诚"], shadow: ["薄云", "延迟", "自疑"], deity: "赫利俄斯", nature: "正午", object: "太阳" },
  "20-judgement": { light: ["觉醒", "召唤", "复盘"], shadow: ["自责", "不敢行动", "旧事缠绕"], deity: "赫尔墨斯", nature: "晨钟", object: "号角" },
  "21-world": { light: ["花环", "归来", "整合"], shadow: ["临门一脚", "分散", "拖延收尾"], deity: "盖娅", nature: "四季", object: "环" },
};

function parseMinorId(id) {
  const s = String(id ?? "");
  const m = s.match(/^(wands|cups|swords|pentacles)-(ace|[2-9]|10|page|knight|queen|king)$/);
  if (!m) return null;
  return { suit: m[1], rank: m[2] };
}

function minorSuitMeta(suit) {
  switch (suit) {
    case "wands":
      return { suitZh: "权杖", deity: "阿波罗", nature: "旷野与黎明", core: ["火种", "旗帜", "远征"], elementLine: "让你的火成为灯塔，而不是野火。" };
    case "cups":
      return { suitZh: "圣杯", deity: "阿佛洛狄忒", nature: "海与月光", core: ["清泉", "潮汐", "港湾"], elementLine: "让你的水成为港湾，而不是漩涡。" };
    case "swords":
      return { suitZh: "宝剑", deity: "雅典娜", nature: "风与高处", core: ["清晰", "边界", "誓言"], elementLine: "让你的风带来清晰，而不是割裂。" };
    case "pentacles":
      return { suitZh: "钱币", deity: "得墨忒耳", nature: "麦田与土壤", core: ["种子", "石阶", "果实"], elementLine: "让你的土壤承载生长，而不是束缚。" };
    default:
      return { suitZh: "小阿尔卡纳", deity: "命运", nature: "天地", core: ["道路", "呼吸", "光"], elementLine: "让你的步伐有节奏，让你的心有方向。" };
  }
}

function minorRankTheme(rank) {
  switch (rank) {
    case "ace":
      return { light: ["种子", "开端", "许可"], shadow: ["未落地", "拖延", "错过时机"] };
    case "2":
      return { light: ["选择", "平衡", "对齐"], shadow: ["摇摆", "僵持", "不敢决定"] };
    case "3":
      return { light: ["扩展", "协作", "起航"], shadow: ["配合差", "延迟", "方向偏"] };
    case "4":
      return { light: ["稳定", "休整", "基石"], shadow: ["僵化", "不安", "难以放松"] };
    case "5":
      return { light: ["磨合", "挑战", "练习"], shadow: ["内耗", "争胜", "回避冲突"] };
    case "6":
      return { light: ["修复", "进展", "归途"], shadow: ["不公平", "迟滞", "难以离开"] };
    case "7":
      return { light: ["坚持", "评估", "守护"], shadow: ["泄气", "防御过度", "退缩"] };
    case "8":
      return { light: ["加速", "专注", "熟练"], shadow: ["分心", "延误", "节奏乱"] };
    case "9":
      return { light: ["收获前夜", "韧性", "独立"], shadow: ["疲惫", "焦虑放大", "不信任"] };
    case "10":
      return { light: ["阶段完成", "整合", "归位"], shadow: ["负担过重", "燃尽", "需要放下"] };
    case "page":
      return { light: ["好奇", "学习", "新消息"], shadow: ["不成熟", "分散", "嘴快"] };
    case "knight":
      return { light: ["推进", "勇气", "旅途"], shadow: ["冲动", "失控", "虎头蛇尾"] };
    case "queen":
      return { light: ["滋养", "稳定魅力", "温柔边界"], shadow: ["比较", "情绪化", "过度付出"] };
    case "king":
      return { light: ["王冠", "秩序之光", "号召"], shadow: ["控制欲", "急于证明", "野火"] };
    default:
      return { light: ["道路", "呼吸", "光"], shadow: ["雾", "停滞", "摇摆"] };
  }
}

function buildPoeticDetail({ card, orientation }) {
  const isRev = orientation === "reversed";
  const id = String(card?.id ?? "");
  const minor = parseMinorId(id);

  if (!minor) {
    const m = MAJOR_MOTIFS[id] ?? { light: ["光", "路", "心"], shadow: ["雾", "拖延", "自疑"], deity: "群星", nature: "风与水", object: "门槛" };
    const kws = isRev ? m.shadow : m.light;
    const deityLine = m.deity ? `${m.deity}` : "古老的神祇";
    const mood = isRev
      ? `你也许把${m.object}握得太紧，反而让自己疲惫。`
      : `你把${m.object}握在掌心，却不再被它刺痛。`;
    const meaning = [
      `你在${m.nature}里听见${kws[0]}的回声。`,
      `${deityLine}不替你决定，只把真相举到你眼前。`,
      mood,
      isRev
        ? `把远处的愿望缩回到可触的今天，你会重新看见微光。`
        : `你不需要立刻抵达，你只需要持续发亮。`,
    ].join("\n");
    const advice = isRev
      ? `把冲动换成步骤，把解释换成交付。\n先稳住节奏，再谈更远的航程。\n你仍在路上，光也仍在。`
      : `把愿景写成路线图，把热情拆成里程碑。\n少许诺、多交付；少控制、多授权。\n让你的光成为灯塔，而不是烟火。`;
    return { keywords: kws, meaning, advice };
  }

  const suitMeta = minorSuitMeta(minor.suit);
  const theme = minorRankTheme(minor.rank);
  const kws = isRev ? theme.shadow : theme.light;
  const suitWord = suitMeta.suitZh;
  const deity = suitMeta.deity;
  const core = suitMeta.core;

  const meaningLines = [
    `你在${suitMeta.nature}里拾起一截${core[0]}，它指向${kws[0]}。`,
    `${deity}不把答案塞进你口袋，只把方向放在你眼前。`,
    isRev
      ? `你可能在${kws[1]}里消耗自己：想得很多，落地太少。`
      : `你正在让${kws[1]}变得可触：一步一印，慢慢成形。`,
    isRev
      ? `把“更远的愿望”收回到今天的动作，你会重新拥有力量。`
      : `当你愿意承担代价，世界就愿意把果实交给你。`,
  ];

  const adviceLines = isRev
    ? [
        `把${suitWord}的能量收进灯罩：定节奏、定边界、定优先级。`,
        `先完成一个小结果，再打开新的门。`,
        `你不缺天赋，你缺持续。`,
      ]
    : [
        `把${suitWord}的选择落到日程里，让它每天向前一点。`,
        `少说，多做；少焦虑，多记录。`,
        suitMeta.elementLine,
        `让你今天的那一步，为明天铺路。`,
      ];

  return { keywords: kws, meaning: meaningLines.join("\n"), advice: adviceLines.join("\n") };
}

function buildCopyText({ card, orientation, detail, drawnAt, prefix }) {
  const orientationLabel = orientation === "upright" ? "正位" : "逆位";
  const header = `【${prefix ? `${prefix}：` : ""}${card.name}｜${orientationLabel}】`;
  const keywords = `关键词：${detail.keywords.join("、")}`;
  const meaning = `含义：${detail.meaning}`;
  const advice = `建议：${detail.advice}`;
  const time = drawnAt ? `抽取时间：${formatTime(drawnAt)}` : "";
  return [header, keywords, meaning, advice, time].filter(Boolean).join("\n");
}

const el = {
  drawBtn: document.getElementById("drawBtn"),
  drawThreeBtn: document.getElementById("drawThreeBtn"),
  resetBtn: document.getElementById("resetBtn"),
  copyBtn: document.getElementById("copyBtn"),
  hintText: document.getElementById("hintText"),
  starfield: document.getElementById("starfield"),
  deckView: document.getElementById("deckView"),
  cardView: document.getElementById("cardView"),
  cardName: document.getElementById("cardName"),
  cardMeta: document.getElementById("cardMeta"),
  spreadView: document.getElementById("spreadView"),
  cardViewPast: document.getElementById("cardViewPast"),
  cardViewPresent: document.getElementById("cardViewPresent"),
  cardViewFuture: document.getElementById("cardViewFuture"),
  readingView: document.getElementById("readingView"),
  keywordChips: document.getElementById("keywordChips"),
  meaningText: document.getElementById("meaningText"),
  adviceText: document.getElementById("adviceText"),
  readingFooter: document.getElementById("readingFooter"),
};

/** @type {null | { mode: "single", cardId: string, orientation: "upright" | "reversed", drawnAt: number } | { mode: "three", draws: Array<{ position: "past"|"present"|"future", cardId: string, orientation: "upright"|"reversed" }>, drawnAt: number }} */
let state = null;

let audioCtx = null;
function playPaperSound() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    if (!audioCtx) audioCtx = new Ctx();
    if (audioCtx.state === "suspended") audioCtx.resume();

    const now = audioCtx.currentTime;
    const dur = 0.14;
    const sampleRate = audioCtx.sampleRate;
    const buffer = audioCtx.createBuffer(1, Math.floor(sampleRate * dur), sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i += 1) {
      const t = i / data.length;
      // shaped noise: more energy at start, fading quickly
      const env = Math.pow(1 - t, 3);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = audioCtx.createBufferSource();
    src.buffer = buffer;

    const hp = audioCtx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.setValueAtTime(550, now);

    const bp = audioCtx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.setValueAtTime(1400, now);
    bp.Q.setValueAtTime(0.9, now);

    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.22, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(hp);
    hp.connect(bp);
    bp.connect(gain);
    gain.connect(audioCtx.destination);
    src.start(now);
  } catch {
    // ignore
  }
}

function triggerRitualAnimation() {
  el.deckView?.classList.remove("deck--draw");
  // force reflow
  void el.deckView?.offsetWidth;
  el.deckView?.classList.add("deck--draw");
}

function reveal(elm) {
  if (!elm) return;
  elm.classList.remove("reveal");
  void elm.offsetWidth;
  elm.classList.add("reveal");
}

function initStarfield() {
  const canvas = el.starfield;
  if (!canvas) return () => {};
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;

  let raf = 0;
  let w = 0;
  let h = 0;
  let dpr = 1;

  const farStars = Array.from({ length: 220 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.3 + Math.random() * 1.1,
    a: 0.22 + Math.random() * 0.55,
    tw: 0.003 + Math.random() * 0.012,
    sp: 0.00005 + Math.random() * 0.00018,
  }));
  const nearStars = Array.from({ length: 120 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 0.6 + Math.random() * 1.9,
    a: 0.25 + Math.random() * 0.7,
    tw: 0.006 + Math.random() * 0.02,
    sp: 0.0001 + Math.random() * 0.00033,
  }));

  const nebulas = Array.from({ length: 14 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: 180 + Math.random() * 520,
    a: 0.012 + Math.random() * 0.03,
    hue: 195 + Math.random() * 115, // cyan → violet
  }));

  const meteors = [];
  function maybeSpawnMeteor() {
    if (reduceMotion) return;
    if (Math.random() > 0.0025) return;
    const startX = Math.random() * w * 1.1 - w * 0.05;
    const startY = Math.random() * h * 0.35;
    const len = 120 + Math.random() * 260;
    const speed = 10 + Math.random() * 18;
    const angle = (Math.PI / 180) * (20 + Math.random() * 25); // down-right
    meteors.push({
      x: startX,
      y: startY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      len,
      life: 0,
      maxLife: 18 + Math.floor(Math.random() * 14),
      a: 0.9,
    });
  }

  function resize() {
    dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
    w = Math.floor(window.innerWidth);
    h = Math.floor(window.innerHeight);
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = `${w}px`;
    canvas.style.height = `${h}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function drawNebula() {
    for (const n of nebulas) {
      const x = n.x * w;
      const y = n.y * h;
      const r = n.r;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `hsla(${n.hue}, 78%, 62%, ${n.a})`);
      g.addColorStop(0.55, `hsla(${n.hue + 10}, 78%, 52%, ${n.a * 0.62})`);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawStars(stars, color) {
    for (const s of stars) {
      if (!reduceMotion) {
        s.y += s.sp;
        if (s.y > 1.02) {
          s.y = -0.02;
          s.x = Math.random();
        }
        s.a += (Math.random() - 0.5) * s.tw;
        s.a = Math.max(0.08, Math.min(0.98, s.a));
      }

      const x = s.x * w;
      const y = s.y * h;
      ctx.beginPath();
      ctx.fillStyle = `rgba(${color},${s.a})`;
      ctx.arc(x, y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMeteors() {
    if (!meteors.length) return;
    for (let i = meteors.length - 1; i >= 0; i -= 1) {
      const m = meteors[i];
      m.life += 1;
      m.x += m.vx;
      m.y += m.vy;
      const t = m.life / m.maxLife;
      const alpha = (1 - t) * 0.85;

      const tx = m.x - m.vx * (m.len / 20);
      const ty = m.y - m.vy * (m.len / 20);
      const lg = ctx.createLinearGradient(m.x, m.y, tx, ty);
      lg.addColorStop(0, `rgba(255,255,255,${alpha})`);
      lg.addColorStop(0.25, `rgba(180,220,255,${alpha * 0.55})`);
      lg.addColorStop(1, "rgba(255,255,255,0)");

      ctx.strokeStyle = lg;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tx, ty);
      ctx.stroke();

      if (m.life >= m.maxLife || m.x > w * 1.2 || m.y > h * 1.2) {
        meteors.splice(i, 1);
      }
    }
  }

  function drawOnce() {
    ctx.clearRect(0, 0, w, h);

    // deep base
    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "rgba(10,10,26,0.42)");
    bg.addColorStop(1, "rgba(6,6,20,0.42)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // mysterious nebulas
    drawNebula();

    // stars (far then near)
    drawStars(farStars, "220,230,255");
    drawStars(nearStars, "255,255,255");

    maybeSpawnMeteor();
    drawMeteors();
  }

  function frame() {
    drawOnce();
    raf = requestAnimationFrame(frame);
  }

  resize();
  window.addEventListener("resize", resize, { passive: true });
  if (reduceMotion) {
    drawOnce();
  } else {
    raf = requestAnimationFrame(frame);
  }

  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener("resize", resize);
  };
}

function saveState(next) {
  state = next;
  if (!next) {
    localStorage.removeItem(STORAGE_KEY);
    return;
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}

function loadState() {
  const raw = localStorage.getItem(STORAGE_KEY);
  const parsed = raw ? safeJsonParse(raw) : null;
  if (!parsed || typeof parsed !== "object") return null;
  if (typeof parsed.drawnAt !== "number") return null;

  // Backward compatibility with v1 (single card).
  if (typeof parsed.cardId === "string") {
    if (parsed.orientation !== "upright" && parsed.orientation !== "reversed") return null;
    if (!getCardById(parsed.cardId)) return null;
    return { mode: "single", cardId: parsed.cardId, orientation: parsed.orientation, drawnAt: parsed.drawnAt };
  }

  if (parsed.mode === "single") {
    if (typeof parsed.cardId !== "string") return null;
    if (parsed.orientation !== "upright" && parsed.orientation !== "reversed") return null;
    if (!getCardById(parsed.cardId)) return null;
    return parsed;
  }

  if (parsed.mode === "three") {
    if (!Array.isArray(parsed.draws) || parsed.draws.length !== 3) return null;
    for (const d of parsed.draws) {
      if (!d || typeof d !== "object") return null;
      if (d.position !== "past" && d.position !== "present" && d.position !== "future") return null;
      if (typeof d.cardId !== "string") return null;
      if (d.orientation !== "upright" && d.orientation !== "reversed") return null;
      if (!getCardById(d.cardId)) return null;
    }
    return parsed;
  }

  return null;
}

function setButtonsFor(hasDrawn) {
  el.resetBtn.disabled = !hasDrawn;
  el.copyBtn.disabled = !hasDrawn;
}

function setBusy(isBusy) {
  el.drawBtn.disabled = isBusy;
  el.drawThreeBtn.disabled = isBusy;
  el.resetBtn.disabled = isBusy || !state;
  el.copyBtn.disabled = isBusy || !state;
}

function setModeView(mode) {
  const isDeck = mode === "deck";
  const isSingle = mode === "single";
  const isThree = mode === "three";

  el.deckView.hidden = !isDeck;
  el.cardView.hidden = !isSingle;
  el.spreadView.hidden = !isThree;
}

function renderCardInto(cardEl, { name, meta, reversed }) {
  cardEl.classList.toggle("tarotCard--reversed", reversed);
  cardEl.classList.remove("tarotCard--empty");
  const nameEl = cardEl.querySelector(".tarotCard__name");
  const metaEl = cardEl.querySelector(".tarotCard__meta");
  if (nameEl) nameEl.textContent = name;
  if (metaEl) metaEl.textContent = meta;
}

function renderSpreadEmpty() {
  for (const cardEl of [el.cardViewPast, el.cardViewPresent, el.cardViewFuture]) {
    cardEl.classList.remove("tarotCard--reversed");
    cardEl.classList.add("tarotCard--empty");
    const nameEl = cardEl.querySelector(".tarotCard__name");
    const metaEl = cardEl.querySelector(".tarotCard__meta");
    if (nameEl) nameEl.textContent = "尚未抽牌";
    if (metaEl) metaEl.textContent = "—";
  }
}

function renderEmpty() {
  setModeView("deck");
  el.cardView.classList.remove("tarotCard--reversed");
  el.cardView.classList.add("tarotCard--empty");
  el.cardName.textContent = "尚未抽牌";
  el.cardMeta.textContent = "点击“抽一张牌”开始";
  el.readingView.hidden = true;
  el.keywordChips.innerHTML = "";
  el.meaningText.textContent = "";
  el.adviceText.textContent = "";
  el.readingFooter.textContent = "";
  el.hintText.textContent = "先在心里默念一个问题，然后点击下方按钮抽一张牌。";
  setButtonsFor(false);
}

function renderDraw({ cardId, orientation, drawnAt }) {
  setModeView("single");
  const card = getCardById(cardId);
  if (!card) {
    renderEmpty();
    return;
  }

  const orientationLabel = orientation === "upright" ? "正位" : "逆位";
  const detail = buildPoeticDetail({ card, orientation });

  el.cardView.classList.remove("tarotCard--empty");
  el.cardView.classList.toggle("tarotCard--reversed", orientation === "reversed");
  el.cardName.textContent = card.name;
  el.cardMeta.textContent = `抽到：${orientationLabel} · ${getCardTypeLabel(card)}`;

  el.keywordChips.innerHTML = "";
  for (const kw of detail.keywords) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = kw;
    el.keywordChips.appendChild(chip);
  }

  el.meaningText.textContent = detail.meaning;
  el.adviceText.textContent = detail.advice;
  el.readingFooter.textContent = drawnAt ? `抽取时间：${formatTime(drawnAt)}` : "";
  el.readingView.hidden = false;
  el.hintText.textContent = "你可以结合你的问题来对照关键词与建议；如果想换一次手气，点击“重新抽卡”。";
  setButtonsFor(true);
  reveal(el.cardView);
  reveal(el.readingView);

  return { card, orientation, detail, drawnAt };
}

function drawOnce() {
  const card = pickRandom(getDeck());
  const next = {
    mode: "single",
    cardId: card.id,
    orientation: orientation50(),
    drawnAt: Date.now(),
  };
  saveState(next);
  renderDraw(next);
}

function drawThree() {
  const deck = [...getDeck()];
  // Fisher–Yates shuffle (partial is fine but full is small).
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }

  const drawnAt = Date.now();
  const draws = POSITIONS.map((p, idx) => ({
    position: p.key,
    cardId: deck[idx].id,
    orientation: orientation50(),
  }));

  const next = { mode: "three", draws, drawnAt };
  saveState(next);
  renderThree(next);
}

function renderThree({ draws, drawnAt }) {
  setModeView("three");
  renderSpreadEmpty();

  const byPos = new Map(draws.map((d) => [d.position, d]));
  const mapping = [
    ["past", el.cardViewPast],
    ["present", el.cardViewPresent],
    ["future", el.cardViewFuture],
  ];

  /** @type {Array<{ positionLabel: string, card: any, orientation: "upright"|"reversed", detail: any }>} */
  const details = [];

  for (const [pos, cardEl] of mapping) {
    const d = byPos.get(pos);
    if (!d) continue;
    const card = getCardById(d.cardId);
    if (!card) continue;
    const orientationLabel = d.orientation === "upright" ? "正位" : "逆位";
    const detail = buildPoeticDetail({ card, orientation: d.orientation });
    const posLabel = POSITIONS.find((p) => p.key === pos)?.label ?? pos;

    renderCardInto(cardEl, {
      name: card.name,
      meta: `${orientationLabel} · ${getCardTypeLabel(card)}`,
      reversed: d.orientation === "reversed",
    });

    details.push({ positionLabel: posLabel, card, orientation: d.orientation, detail });
  }

  el.keywordChips.innerHTML = "";
  for (const item of details) {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.textContent = `${item.positionLabel}：${item.detail.keywords.slice(0, 3).join("、")}`;
    el.keywordChips.appendChild(chip);
  }

  el.meaningText.textContent = details
    .map((item) => {
      const o = item.orientation === "upright" ? "正位" : "逆位";
      return `${item.positionLabel}（${item.card.name}｜${o}）\n${item.detail.meaning}`;
    })
    .join("\n\n");

  el.adviceText.textContent = details
    .map((item) => {
      const o = item.orientation === "upright" ? "正位" : "逆位";
      return `${item.positionLabel}（${item.card.name}｜${o}）\n${item.detail.advice}`;
    })
    .join("\n\n");

  el.readingFooter.textContent = drawnAt ? `抽取时间：${formatTime(drawnAt)}` : "";
  el.readingView.hidden = false;
  el.hintText.textContent = "三张牌分别对应过去、现在与未来；你可以对照它们的关键词与建议，串起时间线的变化。";
  setButtonsFor(true);
  reveal(el.spreadView);
  reveal(el.readingView);
}

async function copyReading() {
  if (!state) return;
  let text = "";
  if (state.mode === "three") {
    const drawnAt = state.drawnAt;
    const lines = [];
    for (const pos of POSITIONS) {
      const d = state.draws.find((x) => x.position === pos.key);
      if (!d) continue;
      const card = getCardById(d.cardId);
      if (!card) continue;
      const detail = buildPoeticDetail({ card, orientation: d.orientation });
      lines.push(
        buildCopyText({
          prefix: pos.label,
          card,
          orientation: d.orientation,
          detail,
          drawnAt: null,
        })
      );
    }
    if (drawnAt) lines.push(`抽取时间：${formatTime(drawnAt)}`);
    text = lines.join("\n\n");
  } else {
    const card = getCardById(state.cardId);
    if (!card) return;
    const detail = buildPoeticDetail({ card, orientation: state.orientation });
    text = buildCopyText({
      card,
      orientation: state.orientation,
      detail,
      drawnAt: state.drawnAt,
    });
  }

  // Prefer clipboard API; fallback to prompt.
  setBusy(true);
  try {
    await navigator.clipboard.writeText(text);
    el.readingFooter.textContent = `已复制到剪贴板 · ${formatTime(Date.now())}`;
  } catch {
    window.prompt("复制下面的文本：", text);
  } finally {
    setBusy(false);
  }
}

function reset() {
  saveState(null);
  renderEmpty();
}

function init() {
  const cleanupStarfield = initStarfield();
  window.addEventListener("beforeunload", cleanupStarfield, { once: true });

  const loaded = loadState();
  if (loaded) {
    saveState(loaded);
    if (loaded.mode === "three") {
      renderThree(loaded);
    } else {
      renderDraw(loaded);
    }
  } else {
    renderEmpty();
  }

  el.drawBtn.addEventListener("click", () => {
    setBusy(true);
    try {
      playPaperSound();
      triggerRitualAnimation();
      drawOnce();
    } finally {
      setBusy(false);
    }
  });
  el.drawThreeBtn.addEventListener("click", () => {
    setBusy(true);
    try {
      playPaperSound();
      triggerRitualAnimation();
      drawThree();
    } finally {
      setBusy(false);
    }
  });
  el.resetBtn.addEventListener("click", () => reset());
  el.copyBtn.addEventListener("click", () => copyReading());
}

init();

