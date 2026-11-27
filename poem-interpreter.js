// 普通人也能读懂的古诗情绪与处境推演引擎
// 结合「诗人×地点生平」+「官职升降」+「时代大事件」+「题名/正文线索」+「意象情绪」，
// 还原作者此时出现在此地的原因（归乡、探友、升官、被贬、思家、病痛等），
// 解读不再含糊兜圈子：直接说清这首诗到底在说什么、妙在哪一句。

import { POET_PROFILES, CURATED_SU_SHI_READINGS } from "./poet-biographies.js";
import { analyzeHistoricalContext, detectOffice, estimatePoemEra } from "./historical-contexts.js";

export { analyzeHistoricalContext, estimatePoemEra };

const SITUATION_RULES = [
  {
    key: "exile",
    label: "被贬失意",
    tone: "exile",
    titleRe: /贬|谪|逐|迁客|流放|狱|罪|赦|量移|责授|放还|乌台|蛮|瘴/,
    bodyRe: /贬|谪|逐臣|迁客|罪|冤|狱|蛮烟|瘴|九死|天涯|弃置|途穷/,
    sceneDesc: "正经历仕途受挫、被贬远方或遭人排挤的低谷",
    feelingDesc: "心里憋着委屈、孤单和不甘，只能靠写诗把这口郁结气吐出来"
  },
  {
    key: "illness",
    label: "病痛愁老",
    tone: "health",
    titleRe: /病|卧病|疾|药|老病|衰|白发|怯寒|病起|病中|示病/,
    bodyRe: /卧病|多病|病翁|病起|药炉|医药|白发|华发|鬓如霜|鬓微霜|衰老|瘦骨|头已白|老矣|病树|怯寒/,
    sceneDesc: "身体不太舒服，或者突然感到了衰老、体力大不如前",
    feelingDesc: "人在生病和变老时最容易脆弱，平时藏着的委屈、思念和怕时间不够用的焦虑都会涌上来"
  },
  {
    key: "grief",
    label: "悼亡伤逝",
    tone: "grief",
    titleRe: /哭|挽|悼|亡|祭|墓|坟|忌日|追悼|丧|记梦/,
    bodyRe: /孤坟|生死|泉下|九泉|泪千行|肠断|亡妻|哭之|已死|化去|坟墓|涕泪|伤逝|空床/,
    sceneDesc: "刚刚失去亲友，或在旧地重游时突然被昔日的记忆刺痛",
    feelingDesc: "不是大喊大叫的悲伤，而是心里突然空了一大块、怎么也填不回来的想念与无力"
  },
  {
    key: "farewell",
    label: "送别探友",
    tone: "friend",
    titleRe: /^(送|赠|别|留别|寄|怀|访|过.*宅|遇|酬|答|和|次韵|奉和)|送.*(?:归|赴|之|还)|同游|宴|饯|赠别|见访/,
    bodyRe: /送君|别离|离别|故人|知己|挥手|孤帆|折柳|何日见|相逢|握手|樽前|同醉|寄君|劝君/,
    sceneDesc: "正要送别朋友、登门探访老友，或给远方知己写诗唱和",
    feelingDesc: "真心的朋友难得，相聚时舍不得散场，分开时嘴上说着保重，心里其实空落落的"
  },
  {
    key: "promotion",
    label: "升官赴任",
    tone: "office",
    titleRe: /赴.*任|初到|除官|拜官|诏还|召还|起复|谢恩|及第|登科|赴京|入朝|签判/,
    bodyRe: /赴任|新恩|诏书|初来|圣主|承恩|朝廷|起复|招我魂|衣锦/,
    sceneDesc: "刚接到任命、调动或起复，正赶去新岗位或开启人生下一程",
    feelingDesc: "心里既有重新被看见的振奋与干劲，也夹杂着离开熟悉地方的忐忑和奔波之苦"
  },
  {
    key: "office",
    label: "在任公务",
    tone: "office",
    titleRe: /知.*州|太守|刺史|通判|祈雨|谢雨|劝农|巡行|视事|公堂|出猎|浚|筑堤|官舍|使院/,
    bodyRe: /太守|使君|俸禄|公事|百姓|田父|农夫|赋税|捕蝗|官舍|簿书|民瘼/,
    sceneDesc: "正在当地做地方官、办差或处理繁杂公务",
    feelingDesc: "肩上扛着职责，一边操心百姓生计和公事，一边也在忙碌间隙偷一点喘气的工夫"
  },
  {
    key: "return_home",
    label: "归乡省亲",
    tone: "home",
    titleRe: /归乡|还乡|归家|归田|归来|归.*山|省亲|归省|故园|故乡|扫墓|北归|东归|归去/,
    bodyRe: /还乡|归乡|故园|故乡|家山|桑梓|田舍翁|归来|回家|北还|归去|故土/,
    sceneDesc: "正踏上回家之路、回到故土，或强烈盼着卸下担子回家过安稳日子",
    feelingDesc: "在外面奔波久了，最渴望的不过是回到熟悉的人和熟悉的烟火气里松一口气"
  },
  {
    key: "homesick",
    label: "离乡思家",
    tone: "longing",
    titleRe: /客中|旅次|旅夜|异乡|他乡|思乡|望乡|归梦|除夕|中秋|重阳|寒食|元夕|舟中|夜泊|道中|早行|羁旅/,
    bodyRe: /异乡|他乡|客里|独客|作客|远客|游子|孤馆|羁愁|望乡|乡国|归梦|家书|万里客|万里悲秋|飘零|漂泊|天涯|未归|何日归|思家|乡心|客舍/,
    sceneDesc: "独自漂泊在异乡旅途上，尤其是逢年过节或天黑住店的时候",
    feelingDesc: "白天赶路还能撑着，一到夜里静下来或过节团圆时，想家、想亲人的劲儿根本压不住"
  },
  {
    key: "frontier",
    label: "边塞从军",
    tone: "nation",
    titleRe: /塞|出塞|从军|边城|戍|轮台|天山|玉门|阳关|凉州|甘州|行军|征/,
    bodyRe: /边塞|大漠|胡沙|铁马|烽火|胡尘|戍楼|金甲|雕弓|射天狼|沙场|羌笛|关山|战骨/,
    sceneDesc: "身处边关军旅，或心系万里边防与沙场胜负",
    feelingDesc: "一边是冰天雪地、远离家乡的苦寒，一边是心里还烧着建功立业、保家卫国的热血"
  },
  {
    key: "nation",
    label: "忧国伤时",
    tone: "nation",
    titleRe: /乱|战|叹|悯农|田妇|时事|兵|寇|中原|北望|伤时|感事|国难/,
    bodyRe: /中原|苍生|百姓|饥民|干戈|战乱|烽烟|社稷|山河|故国|胡虏|涕泗|民生|卖牛|赋税/,
    sceneDesc: "正赶上战乱动荡、朝局艰难或目睹百姓受苦",
    feelingDesc: "自己都未必过得安稳，心里却放不下国家前途和普通人的冷暖，急又无力改变"
  },
  {
    key: "history",
    label: "怀古感慨",
    tone: "history",
    titleRe: /怀古|咏史|吊|故垒|废宫|古台|赤壁|乌衣|石头城|凤凰台|六朝|故都|遗址/,
    bodyRe: /千古|风流人物|兴亡|霸业|前朝|六朝|故国|英雄|旧迹|废垒|荒台|如梦|今古/,
    sceneDesc: "站在历史遗迹、古战场或旧都城楼前凭吊往事",
    feelingDesc: "表面在叹古代英雄和王朝兴衰，其实是在对照自己的人生——辉煌都会过去，何况眼前得失"
  },
  {
    key: "zen",
    label: "禅意自解",
    tone: "calm",
    titleRe: /寺|僧|禅|偈|道士|观|庵|煎茶|试茶|竹|隐|闲居|幽居|草堂|东坡|放怀/,
    bodyRe: /禅|僧|佛|钟声|清欢|闲人|忘机|自在|茶|竹|躬耕|归隐|无心|悠然|看云|烟雨任平生/,
    sceneDesc: "走进山寺、喝茶种竹或独处静坐，主动给紧绷的人生按一下暂停键",
    feelingDesc: "不是真的什么都不在乎，而是在吃过苦之后，学着把心放宽、在简单日常里安顿自己"
  },
  {
    key: "nature",
    label: "山水散心",
    tone: "nature",
    titleRe: /游|登|泛舟|山行|看花|赏月|听雨|晚景|初晴|暴雨|雪|春游|湖上|楼|阁|亭|溪|山/,
    bodyRe: /青山|江水|明月|清风|白云|春风|斜阳|花开|烟雨|水光|山色|瀑布|翠微|扁舟/,
    sceneDesc: "借着登高、泛舟、看雨或逛山水透透气",
    feelingDesc: "把心里不好明说的情绪交给眼前风景——看景看得越入神，心里那点郁闷就越容易化开"
  },
  {
    key: "season",
    label: "春暮惜时",
    tone: "longing",
    titleRe: /伤春|惜春|落花|残春|暮春|立秋|秋夜|秋思|岁暮|除夜/,
    bodyRe: /落花|残红|春归|春尽|芳草|秋风|落叶|夕阳|黄昏|年华|流年|寸阴|岁晚/,
    sceneDesc: "正值花落春尽、秋风起或一年快过完的节骨眼",
    feelingDesc: "看着季节一转眼就换了，忍不住感叹好时光留不住、人也在不知不觉中老去"
  },
  {
    key: "war",
    label: "战乱流离",
    tone: "nation",
    titleRe: /乱后|避乱|流离|兵乱|丧乱|经乱|南渡|渡江|陷|围城/,
    bodyRe: /流离|逃难|避乱|兵火|烽火连|家破|国破|丧乱|干戈|骨肉|妻儿|陷落|惊尘|丧家/,
    sceneDesc: "正被战乱追着跑，家都回不去，拖家带口在路上逃命或投奔",
    feelingDesc: "命都悬着的时候，人写诗不是抒情，是给自己留个活过、痛过的证据"
  },
  {
    key: "exam",
    label: "落第求仕",
    tone: "office",
    titleRe: /下第|落第|应举|赴举|上书|投赠|干谒|献诗|述怀|求荐/,
    bodyRe: /落第|下第|未第|不第|求仕|干谒|投诗|献赋|欲济无舟|知音少|谁复论荐|蹉跎/,
    sceneDesc: "正卡在科举落第、投诗求人举荐却四处碰壁的阶段",
    feelingDesc: "明明自认有才，却连一张入场券都拿不到，那股不服和窘迫最熬人"
  },
  {
    key: "sinecure",
    label: "闲职冷落",
    tone: "exile",
    titleRe: /司马|别驾|长史|副使|分司|宫观|闲居|挂冠|投闲|散官|员外置/,
    bodyRe: /投闲|置散|无官|闲坐|冷官|不签|清闲地|散人|置之/,
    sceneDesc: "顶着官名却无实事可做，被挂在冷板凳上消磨年华",
    feelingDesc: "最难受的不是忙，是明明有力气却没人让你使，只能看着日子一天天空过去"
  },
  {
    key: "retire",
    label: "退隐归田",
    tone: "calm",
    titleRe: /归田|归隐|退休|致仕|休官|挂冠归|卜居|田居|村居/,
    bodyRe: /归田|归隐|挂冠|致仕|解印|拂衣|躬耕|田园|柴门|桑麻|鸡黍/,
    sceneDesc: "刚交了官印或铁了心要退出官场，回乡种地过日子",
    feelingDesc: "在官场耗够了，回到柴门桑麻里反而睡得踏实，偶尔回望半生又有点说不清的怅然"
  }
];

const EMOTION_IMAGES = [
  { re: /白发|华发|鬓.*霜|老翁|病翁|衰/, gloss: "写到白发与衰老，藏着时间催人、好多事还没做完的紧迫感" },
  { re: /病|药|瘦骨|清瘦|卧病|卧床|沉疴|多疾/, gloss: "提到生病与吃药，身体不舒服时人最容易脆弱，连带着把委屈和思念都放大了" },
  { re: /孤坟|生死|哭|泪|断肠|泣/, gloss: "字句里直接透出眼泪和哽咽，说明这份难过已经压不住了" },
  { re: /明月|缺月|残月|孤月|江月|秋月|圆月|月色|月光|月明|婵娟|(?<![一二三四五六七八九十正腊岁年])月(?!日|初|中|末)/, gloss: "抬头望月，月亮越圆越亮，反而越照出夜里的孤单和对远方人的挂念" },
  { re: /雨|夜雨|寒雨|秋雨|风雨|萧瑟/, gloss: "听着雨声最容易让人静下来胡思乱想，心里的烦闷和思家全被雨点勾了出来" },
  { re: /酒|醉|樽|一尊|酒尊|芳尊|杯|盏/, gloss: "端起酒杯不只是贪喝，更多是借着微醺松一口气，把清醒时难说出口的心事倒出来" },
  { re: /舟|船|孤帆|扁舟|楫|渡/, gloss: "水上的小船飘来荡去，像极了漂泊在外、不知道哪儿才是归宿的自己" },
  { re: /雁|鸿|归鸿|孤鸿/, gloss: "看到天上的大雁自由飞翔、准时迁徙，更衬出自己被困异乡、回不去家的无奈" },
  { re: /梅|竹|松|菊/, gloss: "写傲雪的梅、挺直的竹或耐寒的松菊，其实是借草木暗暗给自己撑腰：再冷再难也不低头" },
  { re: /落花|残红|飞絮|杨花|落叶|日暮|岁暮|薄暮/, gloss: "看着花谢叶落，心疼的不只是风景，更是抓不住的好时光和逝去的青春" },
  { re: /寺|僧|钟|禅|茶/, gloss: "走进寺院、喝茶听钟，是在喧闹和委屈之外，给自己找一个喘口气的安静角落" },
  { re: /剑|弓|铁马|战马|胡马|烽火|干戈|中原|沙场/, gloss: "提起刀剑边关或中原山河，说明心里那团想做事、想护家的热血一直没凉" },
  { re: /故人|知己|同游|握手|相逢/, gloss: "笔下念着老朋友，人生越是颠簸，越显得有一个懂自己的人多么珍贵" }
];

const PLACE_ALIAS_MAP = {
  bianjing: "kaifeng"
};

function normalizePlaceId(place) {
  if (!place) return "";
  const raw = place.id || place.key || "";
  return PLACE_ALIAS_MAP[raw] || raw;
}

export function splitSentences(body) {
  if (!body) return [];
  return body
    .replace(/\s+/g, "")
    .match(/[^。！？；]+[。！？；]?/g) || [body.trim()];
}

export function getAuthorPlaceProfile(author, place) {
  if (!author) return null;
  const profile = POET_PROFILES[author];
  if (!profile) return null;
  const placeId = normalizePlaceId(place);
  const placeInfo = placeId
    ? profile.places?.[placeId] || (place?.parent_id ? profile.places?.[place.parent_id] : null)
    : null;
  const isHometown = Boolean(placeId && profile.hometown?.includes(placeId));
  return { profile, placeInfo, isHometown, placeId };
}

export function inferLifeSituations(poem, place = null, suShi = null) {
  const title = poem.title || "";
  const body = Array.isArray(poem.lines) ? poem.lines.join("") : (poem.body || "");
  const author = poem.author || "苏轼";
  const bio = getAuthorPlaceProfile(author, place);
  const scores = new Map();

  const bump = (key, weight) => {
    scores.set(key, (scores.get(key) || 0) + weight);
  };

  // 1) Poet × Place life context gives a strong biographical prior
  if (bio?.placeInfo?.situation) {
    const matchedRule = SITUATION_RULES.find((r) => r.label === bio.placeInfo.situation);
    if (matchedRule) bump(matchedRule.key, 5);
  }
  if (bio?.isHometown) {
    bump("return_home", 2);
  }

  // 2) Su Shi chronology phase prior
  if (suShi?.phase === "huangzhou" || suShi?.phase === "wutai" || suShi?.phase === "nanhuang") {
    bump("exile", 4);
  } else if (suShi?.phase === "beigui") {
    bump("return_home", 4);
  } else if (suShi?.phase === "meishan") {
    bump("return_home", 3);
  }

  // 3) 职位 + 时代事件 + 仕途年表：官员处境的硬证据
  const year = poem.year ?? suShi?.year ?? null;
  const era = estimatePoemEra({
    author, year,
    dynastyRaw: poem.dynasty_raw || poem.dynasty || suShi?.dynasty_raw || ""
  });
  const histYear = year ?? (era?.authorBased ? era.estimatedYear : null);
  const hist = analyzeHistoricalContext({
    author,
    year: histYear,
    estimatedYear: year == null && Boolean(era?.authorBased),
    title,
    body,
    placeId: bio?.placeId || place?.id || place?.key || ""
  });
  if (hist.career) {
    const statusKey = {
      demoted: "exile", prefect: "office", court: "office", rising: "promotion",
      staff: "office", low: "exam", scholar: "zen", retired: "retire"
    }[hist.career.status];
    if (statusKey) bump(statusKey, hist.career.status === "demoted" ? 4 : 3);
    if (hist.career.status === "demoted") bump("sinecure", 1);
  }
  if (hist.office && !hist.career) {
    if (hist.office.status === "demoted") { bump("exile", 5); bump("sinecure", 3); }
    else if (hist.office.status === "prefect" || hist.office.status === "court") bump("office", 4);
    else if (hist.office.status === "rising") bump("promotion", 3);
    else if (hist.office.status === "staff") bump("office", 3);
    else if (hist.office.status === "retired") bump("retire", 4);
    else if (hist.office.status === "low") bump("exam", 2);
  }
  if (hist.event) {
    if (hist.event.id === "anshi" || hist.event.id === "songyuan" || hist.event.id === "jingkang") {
      bump("war", 4); bump("nation", 3);
    } else if (["yongzhen", "wutai", "yuanyou_shaosheng", "niuli", "qingli", "qingyuan"].includes(hist.event.id)) {
      bump("exile", 3);
    } else if (["xining", "shaoxing_yihe", "longxing_kaixi"].includes(hist.event.id)) {
      bump("nation", 2);
    }
  }

  // 4) Title & body cues （山水/季节是泛化标签，权重压低，避免挤掉真实处境）
  for (const rule of SITUATION_RULES) {
    const titleWeight = (rule.key === "nature" || rule.key === "season") ? 2 : 5;
    if (rule.titleRe.test(title)) bump(rule.key, titleWeight);
    const bodyMatches = body.match(new RegExp(rule.bodyRe.source, "g"));
    if (bodyMatches) bump(rule.key, Math.min(bodyMatches.length * 2, 5));
  }

  // Keep top situations: 3 by default, a 4th when it also scores strongly
  const sorted = [...scores.entries()].sort((a, b) => b[1] - a[1]);
  const ranked = sorted
    .filter(([, score], idx) => idx < 3 || score >= 4)
    .slice(0, 4)
    .map(([key]) => SITUATION_RULES.find((r) => r.key === key))
    .filter(Boolean);

  if (!ranked.length) {
    ranked.push(SITUATION_RULES.find((r) => r.key === "nature"));
  }
  return ranked;
}

export function historicalBackgroundSections(poem, place = null, suShi = null) {
  const lines = Array.isArray(poem.lines) && poem.lines.length ? poem.lines : splitSentences(poem.body || "");
  const author = poem.author || "苏轼";
  const bio = getAuthorPlaceProfile(author, place);
  const hist = analyzeHistoricalContext({
    author,
    year: poem.year ?? suShi?.year ?? null,
    title: poem.title || "",
    body: lines.join(""),
    placeId: bio?.placeId || place?.id || place?.key || ""
  });
  const parts = [];
  if (hist.career) parts.push(`【他当时是个什么官】${hist.career.office}。${hist.career.story}`);
  else if (hist.office) parts.push(`【他当时是个什么官】${hist.office.office}——${hist.office.plain}${hist.office.verdict}`);
  if (hist.event) parts.push(`【他赶上的那个时代】${hist.event.name}（${hist.event.span[0]}—${hist.event.span[1]}）。${hist.event.narrative}${hist.event.impact}`);
  const era = estimatePoemEra({
    author, year: poem.year ?? suShi?.year ?? null,
    dynastyRaw: poem.dynasty_raw || poem.dynasty || ""
  });
  if (era) {
    parts.push(era.exact
      ? `【作年】${era.label}。${era.phaseDesc || ""}`
      : `【大致作年】${era.basis}，先放在「${era.label}」阶段里读。${era.phaseDesc || ""}`);
  }
  return parts.join("\n\n");
}

export function getContextChips(poem, place = null, extra = null) {
  const title = poem.title || "";
  const body = Array.isArray(poem.lines) ? poem.lines.join("") : (poem.body || "");
  const author = poem.author || "苏轼";
  const bio = getAuthorPlaceProfile(author, place);
  const year = poem.year ?? extra?.year ?? null;
  const era = estimatePoemEra({
    author, year,
    dynastyRaw: poem.dynasty_raw || poem.dynasty || extra?.dynasty_raw || ""
  });
  const hist = analyzeHistoricalContext({
    author,
    year: year ?? (era?.authorBased ? era.estimatedYear : null),
    estimatedYear: year == null && Boolean(era?.authorBased),
    title,
    body,
    placeId: bio?.placeId || place?.id || place?.key || ""
  });
  const chips = [...(hist.chips || [])];
  if (era?.phaseLabel && !era.exact) chips.push(`${era.phaseLabel}·活动期估算`);
  else if (era?.phaseLabel && era.exact) chips.push(era.phaseLabel);
  return chips;
}

function pickEmotionBadge(situations, fullText) {
  const keys = new Set(situations.map((s) => s.key));
  const selfComfort = /笑|闲|清欢|何妨|休将|不辞|无妨|自适|快活|不恨|莫听|总相宜/.test(fullText);
  const heavySorrow = /泪|泣|愁|孤|寂|寒|断肠|途穷|恨|悲|哀|无眠/.test(fullText);

  if (keys.has("exile") && keys.has("illness")) return selfComfort ? "病贬中的自嘲" : "贬地病苦";
  if (keys.has("exile") && keys.has("grief")) return "落难伤逝";
  if (keys.has("exile")) return selfComfort ? "贬谪中的自解" : "被贬失意";
  if (keys.has("grief")) return "思念难忘";
  if (keys.has("illness") && keys.has("homesick")) return "病中思乡";
  if (keys.has("illness")) return selfComfort ? "老病犹豁达" : "病痛愁老";
  if (keys.has("farewell")) return heavySorrow ? "送别不舍" : "友朋情深";
  if (keys.has("return_home")) return "归乡心切";
  if (keys.has("homesick")) return "异乡思家";
  if (keys.has("frontier")) return "边塞豪情与思乡";
  if (keys.has("nation")) return "忧国伤时";
  if (keys.has("promotion")) return "赴任新程";
  if (keys.has("office")) return selfComfort ? "公务偷闲" : "在任感怀";
  if (keys.has("war")) return "乱世流离";
  if (keys.has("sinecure") && keys.has("exile")) return "冷板凳上的硬撑";
  if (keys.has("exam")) return "求仕碰壁";
  if (keys.has("retire")) return "归田自守";
  if (keys.has("history")) return "登高怀古";
  if (keys.has("zen")) return "向山水安顿身心";
  if (keys.has("season")) return "惜时感怀";
  return selfComfort ? "自在赏景" : "触景生情";
}

// 每种处境一句“说穿了”的判语——不绕弯子，直接点破这口气从哪来
const SITUATION_VERDICTS = {
  exile: "说穿了，这是一个被朝廷一脚踢到天边的人在给自己留气：官没了、权没了、朋友散了，他只能把委屈和不服全压进诗里，表面越平静，心里越憋着一股不肯低头的劲",
  illness: "说穿了，这是一个人在病痛和衰老面前露了怯：身体先垮下来，紧跟着想家的、怕来不及做事的、怕被人忘掉的念头，全趁虚而入了",
  grief: "说穿了，这是一个人被“再也见不到”这件事击穿了：平时还能撑着，一到这个地点、这个时辰，那个已经不在的人突然站到眼前，眼泪根本拦不住",
  farewell: "说穿了，这是一个人把最舍不得的那句话藏进了送别里：嘴上说珍重、说后会有期，心里清楚这一别山高水长，很多人这辈子就见不着了",
  promotion: "说穿了，这是一个人终于又被看见时的意气：等了那么久、熬了那么久，这一纸任命下来，他恨不得立刻做出点成绩给天下人看",
  office: "说穿了，这是一个地方官在公务缝隙里说的心里话：白天要管一州人的赋税水利、吃喝拉撒，只有写诗这一会儿，才轮得到说说自己",
  return_home: "说穿了，这是一个漂够了的人往家走：外面的功名、风波、委屈走到家门口都得放下，他要的就是推开柴门、吃口热饭的那种踏实",
  homesick: "说穿了，这是一个人深更半夜睡不着在想家：白天赶路办事还能硬撑，一到夜里、一到过节，家乡的人和饭菜味就一起涌上来，压都压不住",
  frontier: "说穿了，这是一个人在苦寒边关把热血和想家一起熬着：风雪、大漠、随时可能开打的仗是真的，想活着回家也是真的，豪气里全是代价",
  nation: "说穿了，这是一个读书人眼睁睁看着国家出事、自己却使不上劲的急：他急的不是自己的官位，是城外那些要饿肚子、要逃命的普通人",
  history: "说穿了，他表面在叹古人，实际在说自己：当年再威风的英雄、再阔气的王朝都成了土，他这点得失荣辱，放到这条大江里根本不算什么——想通这一层，心里那口气才顺下去",
  zen: "说穿了，这是一个吃过苦的人在教自己放下：不是看破红尘装高人，是真的累了，在茶、竹、钟声和一顿素饭里，把紧绷了半辈子的心慢慢松开",
  nature: "说穿了，这是一个人把不好明说的心事交给了风景：景写得越美、越开阔，心里那件放不下的事就越清楚——他是借山水在消化情绪",
  season: "说穿了，这是一个人被时光追着跑的焦虑：花说开就开、说谢就谢，他看着季节翻篇，照见的是自己一年年老下去、好多事还没做完",
  war: "说穿了，这是一个人在乱世里逃命时留下的证词：家没了、路断了、亲人散了，他写诗不是风雅，是要让后人知道普通人在战火里到底怎么活",
  exam: "说穿了，这是一个自认有才的人被挡在门外时的不服：考卷、门路、人脉，哪一样都能卡死他，他只能把“我值得被看见”这句话写进诗里到处递",
  sinecure: "说穿了，这是一个有力气没处使的人在冷板凳上熬年头：官衔好听、俸禄照领，就是不让你干事，这种被世界遗忘的滋味比忙还折磨人",
  retire: "说穿了，这是一个人终于把官印交出去后的长出一口气：争了半辈子、累了半辈子，回乡种地喝粥才发现，能睡个整觉、陪陪家人，就是顶好的日子"
};

const PUNCH_MARKERS = /泪|泣|哭|愁|悲|恨|孤|独|寒|空|断肠|不归|未归|何妨|谁怕|莫听|笑|醉|梦|老|病|死|归|愁|断|绝|灭|冷|霜|穷|尽/;

function pickPunchLine(lines) {
  if (!lines?.length) return "";
  let best = lines[lines.length - 1];
  let bestScore = -1;
  lines.forEach((line, idx) => {
    let score = 0;
    const hits = line.match(new RegExp(PUNCH_MARKERS.source, "g"));
    if (hits) score += hits.length * 2;
    if (idx === lines.length - 1) score += 2;
    if (/？|\?|！|!/.test(line)) score += 2;
    if (/何|岂|安得|几时|谁|莫|休|不|无|未/.test(line)) score += 1;
    if (score > bestScore) { bestScore = score; best = line; }
  });
  return best;
}

function analyzeBrilliance(lines, primary, fullText) {
  const lastLine = lines[lines.length - 1] || "";
  const punch = pickPunchLine(lines);
  const quoted = (punch || lastLine).slice(0, 40);
  if (!quoted) return `妙处全在分寸：${primary.feelingDesc}，他一个字都不喊，全让读者自己品出来。`;

  if (/何妨|谁怕|莫听|又何妨|不辞|休将|何必/.test(punch)) {
    return `妙就妙在“${quoted}”这一句的硬气：前面铺了那么多难处，到这儿他偏用一句反问把腰挺直了——不是不难，是难也不能把他怎么样。全诗的气，就靠这一句顶住。`;
  }
  if (/停.*酒|罢酒|新停|不饮|戒酒/.test(punch)) {
    return `妙就妙在“${quoted}”这一停：连借酒浇愁的资格都没了——不是不想喝，是病身子扛不住。一个嗜酒的人被迫放下酒杯，这份无奈比哭出来还沉。`;
  }
  if (/庙|故垒|旧迹|古台|废|遗像|诸葛|卧龙|英雄|前朝|六朝|故国|荒/.test(punch)) {
    return `妙就妙在“${quoted}”借残破古迹说今天：当年的英雄人物、威风事业，如今只剩一座缺头断尾的庙对着江水。古人尚且如此，何况一个老病漂泊的自己——怀古写到这份上，写的全是自况。`;
  }
  if (/笑|醉|酒|樽|杯/.test(punch) && /泪|愁|恨|孤|穷|老|病/.test(fullText)) {
    return `妙就妙在“${quoted}”的强颜欢笑：满纸明明是苦的，他偏端起酒杯、偏要笑出来。这不是没心没肺，是成年人最体面的撑法——眼泪留给自己，笑脸留给人看。`;
  }
  if (/泪|泣|哭|断肠/.test(punch)) {
    return `妙就妙在“${quoted}”一点不遮掩：写到这儿他彻底不装了，眼泪直接掉下来。前面越是写景、叙事、讲道理地忍着，这一哭就越戳人——原来忍了那么久。`;
  }
  if (/梦/.test(punch)) {
    return `妙就妙在“${quoted}”把现实和梦捅破了：醒着见不到的人、回不去的地方，只能在梦里见一面；最狠的是梦还会醒，醒来那一下的空，才是这首诗真正的重锤。`;
  }
  if (/？|\?/.test(punch)) {
    return `妙就妙在结尾“${quoted}”这一问：他根本不是在问别人，是在问老天、问命运、问自己。问题抛出去没有答案，那股憋了满纸的气，全悬在这一问里散不掉。`;
  }
  if (/归|还|家|乡/.test(punch) && /未归|不归|何日|几时|望/.test(punch)) {
    return `妙就妙在“${quoted}”把“想回家”写到了骨头里：家明明就在那个方向，他偏偏回不去。全诗最疼的不是哭，是这种看得见、够不着的距离。`;
  }
  if (/月|星|江|山|云|风|花|雪|水/.test(punch) && !/泪|愁|恨|哭/.test(punch)) {
    return `妙就妙在最后“${quoted}”偏不直接说愁，只给你一个景：人站在景里不说话，情绪全压在画面底下。这种以景结情最耐品——你盯着这句多看一会儿，那股劲自己就漫上来了。`;
  }
  if (/老|白发|霜|病|衰/.test(punch)) {
    return `妙就妙在“${quoted}”把衰老写成了实感：不是感慨一句“老了”，是让你看见白发、病身、停住的酒杯。一个曾经意气风发的人承认自己老了，这一句比什么都沉。`;
  }
  return `全诗最重的一句是“${quoted}”：前面的景和事都是铺垫，情绪到这一句才真正落地。读这首诗不用逐字抠，抓住这一句，他当时的心境就全明白了。`;
}

export function interpretPoem(poem, place = null, suShi = null) {
  // 1) Curated Su Shi masterpieces get hand-written readings first
  const curatedKey = poem.curatedId || poem.id?.replace(/^curated-/, "");
  const curated = curatedKey ? CURATED_SU_SHI_READINGS[curatedKey] : null;

  const lines = Array.isArray(poem.lines) && poem.lines.length
    ? poem.lines
    : splitSentences(poem.body || "");
  const fullText = `${poem.title || ""}${lines.join("")}`;
  const author = poem.author || "苏轼";
  const placeName = place?.historical_name || place?.historical || place?.name || poem.location?.historical || "";
  const modernName = place?.modern_name || place?.modern || poem.location?.modern || "";
  const bio = getAuthorPlaceProfile(author, place);
  const situations = curated?.situations
    ? curated.situations.map((label) => {
        const rule = SITUATION_RULES.find((r) => r.label === label);
        return rule || { key: label, label, tone: "nature", sceneDesc: "", feelingDesc: "" };
      })
    : inferLifeSituations(poem, place, suShi);

  const primary = situations[0];
  const secondary = situations[1];
  const emotionBadge = curated?.lifeStage || pickEmotionBadge(situations, fullText);
  const year = poem.year ?? suShi?.year ?? null;
  const era = estimatePoemEra({
    author, year,
    dynastyRaw: poem.dynasty_raw || poem.dynasty || suShi?.dynasty_raw || ""
  });
  const hist = analyzeHistoricalContext({
    author, year: year ?? (era?.authorBased ? era.estimatedYear : null),
    estimatedYear: year == null && Boolean(era?.authorBased),
    title: poem.title || "", body: lines.join(""),
    placeId: bio?.placeId || place?.id || place?.key || ""
  });
  const contextChips = [...(hist.chips || [])];
  if (era?.phaseLabel) {
    contextChips.push(era.exact ? era.phaseLabel : `${era.phaseLabel}·活动期估算`);
  }

  // Build plain-language meaning ("用今天的话说") —— 先下判断，再落到最狠的一句
  let meaning = curated?.meaning || "";
  let subtext = curated?.subtext || "";

  if (!meaning) {
    const matchedImages = EMOTION_IMAGES.filter((img) => img.re.test(fullText)).slice(0, 2);
    const punch = pickPunchLine(lines);
    const verdict = SITUATION_VERDICTS[primary.key] || SITUATION_VERDICTS.nature;
    const placeBit = placeName ? `在${placeName}${modernName && modernName !== placeName ? `（今${modernName}）` : ""}` : "";
    const officeBit = hist.career ? `那时他是${hist.career.office}。` : hist.office ? `那时他顶着${hist.office.office}的头衔。` : "";
    const imageBit = matchedImages.length
      ? matchedImages.map((m) => m.gloss).join("；")
      : "他没用一个直白的抒情字，全靠选的景和停顿替他说话，你细看选景就知道他心里装着什么";
    const punchBit = punch ? `全诗的分量全压在“${punch.slice(0, 40)}”这一句上，读懂这一句，整首就读懂了。` : "";

    meaning = `用今天的话说：${verdict}。${author}${placeBit}写这首诗，${officeBit}诗里${imageBit}。${punchBit}`;
    if (secondary && secondary.key !== primary.key) {
      meaning += `这还不算完——里头还夹着一层「${secondary.label}」：${secondary.feelingDesc}。两股劲拧在一起，才是他当时真正的样子。`;
    }
    subtext = analyzeBrilliance(lines, primary, fullText);
  }

  // Build "Why here & what happened" background —— 职位、事件、地点三条线拧成一段
  const backgroundParts = [];
  if (poem.curatedNote) {
    backgroundParts.push(poem.curatedNote);
  } else if (suShi?.historicalNote) {
    backgroundParts.push(suShi.historicalNote);
  }

  if (hist.career) {
    backgroundParts.push(`【他当时是个什么官】${hist.career.office}。${hist.career.story}`);
  } else if (hist.office) {
    backgroundParts.push(`【他当时是个什么官】${hist.office.office}——${hist.office.plain}${hist.office.verdict}`);
  }

  if (hist.event) {
    backgroundParts.push(`【他赶上的那个时代】${hist.event.name}（${hist.event.span[0]}—${hist.event.span[1]}）。${hist.event.narrative}${hist.event.impact}`);
  }

  if (era) {
    backgroundParts.push(
      era.exact
        ? `【作年】${era.label}。${era.phaseDesc ? `这正是${era.phaseDesc}的年头，把诗放回这个年头读，语气就对了。` : ""}`
        : `【大致作年】${era.basis}，所以先把这首诗放在「${era.label}」这个阶段里读${era.phaseDesc ? `——${era.phaseDesc}` : ""}。这不是确切系年，只是给解读一个时代坐标，免得拿晚年的心境去套少年的诗（反之亦然）。`
    );
  }

  if (bio?.placeInfo) {
    const placeStory = `【他为什么会在${placeName || "这里"}】${bio.placeInfo.story}${bio.placeInfo.feeling}`;
    if (!backgroundParts.some((part) => part.includes(bio.placeInfo.story.slice(0, 12)))) {
      backgroundParts.push(placeStory);
    }
  } else if (bio?.profile?.lifeArc) {
    backgroundParts.push(`【诗人底色】${author}：${bio.profile.lifeArc}`);
  }

  if (!poem.curatedNote && !suShi?.historicalNote) {
    const reasonLabels = situations.map((s) => `「${s.label}」`).join("、");
    const extraHint = suShi?.evidence
      ? `编年线索摆在那儿：${suShi.evidence}。`
      : poem.place_evidence
        ? `诗里自己交代了线索：${poem.place_evidence}。`
        : "";
    backgroundParts.push(
      `【这首诗就是在这样的日子里写的】处境定性就是${reasonLabels}：${primary.sceneDesc}。别把它只当写景抒情看——把上面那个官职、那个年份、那个地点摆进去，每一句写的是什么，一下子就对上了。${extraHint}`
    );
  } else if (hist.career || hist.event) {
    backgroundParts.push(
      `【合起来看】把官职、年份和地点三条线摆在一起，这首诗的来路就清楚了：它不是凭空抒情，是「${primary.label}」处境里逼出来的那口气。`
    );
  }

  const background = backgroundParts.join("\n\n");

  const precision = place?.level === "landmark"
    ? `景点级 · 约 ±${place.accuracy_m} 米`
    : place?.level === "natural_area"
      ? `自然地貌范围 · 约 ±${Math.round(place.accuracy_m / 1000)} 公里`
      : place?.accuracy_m
        ? `城市级 · 约 ±${Math.round(place.accuracy_m / 1000)} 公里`
        : poem.location?.accuracy || "";

  const sourceNote = [
    "这是一种结合生平、官职与时代的情境读法，带主观判断，为的是读出诗里那口气，不求唯一正解。",
    poem.source ? `正文来源：${poem.source}。` : "",
    precision ? `坐标参考：${precision}。` : ""
  ].filter(Boolean).join(" ");

  return {
    situations: situations.map(({ key, label, tone }) => ({ key, label, tone })),
    contextChips,
    emotionBadge,
    meaning,
    subtext,
    background,
    sourceNote
  };
}
