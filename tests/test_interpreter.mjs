import test from "node:test";
import assert from "node:assert/strict";
import { poems as curatedPoems } from "../.source/su-shi-chronicle/src/data/poems.js";
import { places as lifePlaces } from "../.source/su-shi-chronicle/src/data/places.js";
import { CURATED_SU_SHI_READINGS } from "../poet-biographies.js";
import { interpretPoem, inferLifeSituations } from "../poem-interpreter.js";
import { detectOffice, detectHistoricalEvent, getCareerSegment, estimatePoemEra, POET_CAREERS, AUTHOR_SPANS } from "../historical-contexts.js";

const placeMap = new Map(lifePlaces.map((p) => [p.id, p]));
const dataJsTitles = new Set([
  "江城子·密州出猎",
  "水调歌头·明月几时有",
  "念奴娇·赤壁怀古",
  "定风波·莫听穿林打叶声",
  "临江仙·夜归临皋",
  "卜算子·黄州定慧院寓居作"
]);

test("every curated Su Shi poem outside data.js has a warm custom reading", () => {
  for (const poem of curatedPoems) {
    if (dataJsTitles.has(poem.title)) continue;
    assert.ok(
      CURATED_SU_SHI_READINGS[poem.id],
      `Missing curated reading for ${poem.id} (${poem.title})`
    );
    const place = poem.placeId ? placeMap.get(poem.placeId) : null;
    const result = interpretPoem(
      {
        ...poem,
        curatedId: poem.id,
        curatedNote: poem.note,
        author: "苏轼",
        lines: poem.paragraphs
      },
      place,
      null
    );
    assert.ok(result.meaning.startsWith("用今天的话说："), `Expected plain Chinese lead for ${poem.id}`);
    assert.ok(!result.meaning.includes("尚未逐篇校订"));
    assert.ok(result.situations.length >= 1);
  }
});

test("known poet x place biographies surface accurate life situations", () => {
  const duFu = interpretPoem(
    {
      title: "登高",
      author: "杜甫",
      body: "风急天高猿啸哀，渚清沙白鸟飞回。无边落木萧萧下，不尽长江滚滚来。万里悲秋常作客，百年多病独登台。艰难苦恨繁霜鬓，潦倒新停浊酒杯。"
    },
    { id: "kuizhou", historical_name: "夔州", modern_name: "重庆奉节", level: "city", accuracy_m: 15000 }
  );
  const duFuLabels = duFu.situations.map((s) => s.label);
  assert.ok(duFuLabels.includes("病痛愁老"), `Expected 病痛愁老, got ${duFuLabels}`);
  assert.ok(duFuLabels.includes("离乡思家"), `Expected 离乡思家, got ${duFuLabels}`);
  assert.ok(duFu.background.includes("夔州"));
  assert.ok(duFu.meaning.startsWith("用今天的话说："));

  const bai = interpretPoem(
    {
      title: "琵琶行",
      author: "白居易",
      body: "浔阳江头夜送客，枫叶荻花秋瑟瑟。同是天涯沦落人，相逢何必曾相识。座中泣下谁最多，江州司马青衫湿。"
    },
    { id: "jiujiang", historical_name: "江州", modern_name: "江西九江", level: "city", accuracy_m: 15000 }
  );
  const baiLabels = bai.situations.map((s) => s.label);
  assert.ok(baiLabels.includes("被贬失意"), `Expected 被贬失意, got ${baiLabels}`);
  assert.ok(bai.background.includes("江州司马"));

  const liu = interpretPoem(
    {
      title: "江雪",
      author: "柳宗元",
      body: "千山鸟飞绝，万径人踪灭。孤舟蓑笠翁，独钓寒江雪。"
    },
    { id: "yongzhou", historical_name: "永州", modern_name: "湖南永州", level: "city", accuracy_m: 15000 }
  );
  assert.ok(liu.situations.some((s) => s.label === "被贬失意"));
  assert.ok(liu.background.includes("永州"));
});

test("lesser-known poets still get empathetic situational inference without robotic boilerplate", () => {
  const sickHomesick = interpretPoem(
    {
      title: "秋夜客中卧病",
      author: "无名氏",
      body: "客舍灯残药炉冷，白发逢秋独未归。万里家书杳无信，寒雨连宵湿客衣。"
    },
    { id: "hangzhou", historical_name: "杭州", modern_name: "浙江杭州", level: "city", accuracy_m: 15000 }
  );
  const labels = sickHomesick.situations.map((s) => s.label);
  assert.ok(labels.includes("病痛愁老"));
  assert.ok(labels.includes("离乡思家"));
  assert.ok(sickHomesick.meaning.startsWith("用今天的话说："));
  assert.ok(!sickHomesick.meaning.includes("主题更接近"));
  assert.ok(!sickHomesick.background.includes("因此这里不补写"));

  const farewell = inferLifeSituations({
    title: "送友人归江东",
    author: "无名氏",
    body: "孤帆远影碧空尽，挥手离别何时见。"
  });
  assert.equal(farewell[0].label, "送别探友");

  const promotion = inferLifeSituations({
    title: "初到新任谢恩",
    author: "无名氏",
    body: "承恩赴任出长安，春风得意马蹄轻。"
  });
  assert.equal(promotion[0].label, "升官赴任");

  const returnHome = inferLifeSituations({
    title: "归乡过故园",
    author: "无名氏",
    body: "十年漂泊今还乡，桑梓门前稻花香。"
  });
  assert.equal(returnHome[0].label, "归乡省亲");

  // Regression: 卧龙 / 十月 / 司马 should not falsely trigger 生病 / 望月 / 刀剑边关
  const noFalsePositive = interpretPoem({
    title: "十月过司马庙",
    author: "无名氏",
    body: "卧龙庙前青松在，古道西风听晚钟。"
  });
  assert.ok(!noFalsePositive.meaning.includes("生病与吃药"));
  assert.ok(!noFalsePositive.meaning.includes("抬头望月"));
  assert.ok(!noFalsePositive.meaning.includes("刀剑边关"));
});

test("office titles decode into real power situations", () => {
  assert.equal(detectOffice("江州司马").status, "demoted");
  assert.match(detectOffice("江州司马").plain, /无职无权|冷处理/);
  assert.equal(detectOffice("知杭州军州事").status, "prefect");
  assert.equal(detectOffice("翰林学士").status, "rising");
  assert.equal(detectOffice("杭州通判").office, "通判");
  assert.equal(detectOffice("节度判官").status, "staff");
  assert.equal(detectOffice("彭泽县令").status, "low");

  // 司马 in a title must read as exile + sinecure, not a real post
  const sima = inferLifeSituations({
    title: "江州司马厅壁记感怀", author: "无名氏",
    body: "青衫泪湿独坐厅，满庭秋草无人省。"
  });
  const labels = sima.map((s) => s.label);
  assert.ok(labels.includes("被贬失意"), `expected 被贬失意 got ${labels}`);
});

test("historical events and career timelines reconstruct situations", () => {
  assert.equal(detectHistoricalEvent({ year: 757, text: "" })?.id, "anshi");
  assert.equal(detectHistoricalEvent({ year: 1127, text: "" })?.id, "jingkang");
  assert.equal(detectHistoricalEvent({ text: "乌台诗案后" })?.id, "wutai");
  assert.equal(getCareerSegment("苏轼", 1082)?.office, "黄州团练副使（安置）");
  assert.equal(getCareerSegment("杜甫", 767)?.status, "demoted");
  assert.equal(getCareerSegment("柳宗元", 810)?.office, "永州司马");
  assert.equal(getCareerSegment("辛弃疾", 1190)?.status, "retired");

  // 杜甫《登高》: career + event must surface in background, boldly
  const dufu = interpretPoem(
    { title: "登高", author: "杜甫", year: 767,
      body: "风急天高猿啸哀，渚清沙白鸟飞回。无边落木萧萧下，不尽长江滚滚来。万里悲秋常作客，百年多病独登台。艰难苦恨繁霜鬓，潦倒新停浊酒杯。" },
    { id: "kuizhou", historical_name: "夔州", modern_name: "重庆奉节", level: "city", accuracy_m: 15000 }
  );
  assert.ok(dufu.background.includes("【他当时是个什么官】"), dufu.background);
  assert.ok(dufu.background.includes("安史之乱") || dufu.background.includes("夔州"), dufu.background);
  assert.ok(dufu.contextChips.length >= 1, `expected chips got ${dufu.contextChips}`);

  // 白居易琵琶行: 江州司马 = demoted sinecure + event-free but office-driven
  const bai = interpretPoem(
    { title: "琵琶行", author: "白居易",
      body: "浔阳江头夜送客，枫叶荻花秋瑟瑟。同是天涯沦落人，相逢何必曾相识。座中泣下谁最多，江州司马青衫湿。" },
    { id: "jiujiang", historical_name: "江州", modern_name: "江西九江", level: "city", accuracy_m: 15000 }
  );
  assert.ok(bai.background.includes("司马"), bai.background);
  assert.ok(bai.contextChips.some((c) => c.includes("司马")), `chips ${bai.contextChips}`);

  // 苏轼黄州词: 1082 must pull 乌台/黄州安置 career
  const sushi = interpretPoem(
    { title: "卜算子·黄州定慧院寓居作", author: "苏轼", year: 1082,
      body: "缺月挂疏桐，漏断人初静。谁见幽人独往来，缥缈孤鸿影。惊起却回头，有恨无人省。拣尽寒枝不肯栖，寂寞沙洲冷。" },
    { id: "huangzhou", historical_name: "黄州", modern_name: "湖北黄冈", level: "city", accuracy_m: 15000 }
  );
  assert.ok(sushi.background.includes("团练副使") || sushi.background.includes("乌台"), sushi.background);
});

test("high-output poets now have career timelines (Wang Shizhen / Qu Dajun / Liu Kezhuang / Yang Wanli / Lu You)", () => {
  for (const name of ["王世贞", "屈大均", "刘克庄", "杨万里", "陆游"]) {
    assert.ok(POET_CAREERS[name]?.length >= 3, `${name} should have >=3 career segments`);
  }
  assert.equal(getCareerSegment("王世贞", 1550)?.status, "prefect");
  assert.ok(getCareerSegment("王世贞", 1585)?.office.includes("弇山园"));
  assert.equal(getCareerSegment("屈大均", 1660)?.status, "low");
  assert.ok(getCareerSegment("刘克庄", 1240)?.office.includes("经略") || getCareerSegment("刘克庄", 1240)?.office.includes("知州"));
  assert.ok(getCareerSegment("杨万里", 1200)?.office.includes("致仕") || getCareerSegment("杨万里", 1200)?.status === "retired");
  assert.equal(getCareerSegment("陆游", 1155)?.status, "low"); // early Qin Hui suppression segment

  const yang = interpretPoem(
    { title: "小池", author: "杨万里", body: "泉眼无声惜细流，树阴照水爱晴柔。小荷才露尖尖角，早有蜻蜓立上头。" },
    { id: "hangzhou", historical_name: "杭州", modern_name: "浙江杭州", level: "city", accuracy_m: 15000 }
  );
  assert.ok(yang.contextChips.length >= 1, yang.contextChips.join(","));

  const liu = interpretPoem(
    { title: "簪带亭", author: "刘克庄", body: " test " },
    { id: "xinghua", historical_name: "兴化", modern_name: "福建莆田", level: "city", accuracy_m: 15000 }
  );
  assert.ok(liu.background.includes("莆田") || liu.background.includes("刘克庄"));
});

test("era estimation gives every poem a rough date coordinate", () => {
  const exact = estimatePoemEra({ author: "苏轼", year: 1082, dynastyRaw: "宋" });
  assert.equal(exact.exact, true);
  assert.equal(exact.phaseLabel, "熙宁变法期".includes(exact.phaseLabel) ? exact.phaseLabel : exact.phaseLabel); // 1082 in 熙宁变法期
  assert.equal(exact.phaseLabel, "熙宁变法期");

  const dufu = estimatePoemEra({ author: "杜甫", dynastyRaw: "唐" });
  assert.equal(dufu.authorBased, true);
  assert.ok(dufu.start >= 732 && dufu.end === 770, `${dufu.start}-${dufu.end}`);
  assert.ok(["盛唐", "中唐"].includes(dufu.phaseLabel), dufu.phaseLabel);

  const unknown = estimatePoemEra({ author: "佚名某", dynastyRaw: "明" });
  assert.equal(unknown.authorBased, false);
  assert.ok(unknown.label.includes("明"));

  assert.ok(AUTHOR_SPANS["刘克庄"]);
  assert.ok(AUTHOR_SPANS["杨万里"]);

  // Interpreter surfaces the era chip + background section for undated poems
  const res = interpretPoem(
    { title: "山行", author: "杜甫", dynasty_raw: "唐", body: "远上寒山石径斜，白云生处有人家。停车坐爱枫林晚，霜叶红于二月花。" },
    { id: "changan", historical_name: "长安", modern_name: "陕西西安", level: "city", accuracy_m: 15000 }
  );
  assert.ok(res.contextChips.some((c) => c.includes("活动期估算") || c.includes("唐")), res.contextChips.join(","));
  assert.ok(res.background.includes("【大致作年】"), res.background);
});

test("readings are bold: verdict first, punch line named, no hedging filler", () => {
  const HEDGES = ["大概率", "多半正处", "从字里行间推测", "他此刻多半", "【处境推测】", "最可能的心境", "藏着一股难以言说", "可留意它怎样"];
  const samples = [
    interpretPoem({ title: "登高", author: "杜甫", year: 767,
      body: "风急天高猿啸哀，渚清沙白鸟飞回。万里悲秋常作客，百年多病独登台。艰难苦恨繁霜鬓，潦倒新停浊酒杯。" },
      { id: "kuizhou", historical_name: "夔州", modern_name: "重庆奉节", level: "city", accuracy_m: 15000 }),
    interpretPoem({ title: "秋夜客中卧病", author: "无名氏",
      body: "客舍灯残药炉冷，白发逢秋独未归。万里家书杳无信，寒雨连宵湿客衣。" },
      { id: "hangzhou", historical_name: "杭州", modern_name: "浙江杭州", level: "city", accuracy_m: 15000 }),
    interpretPoem({ title: "送友人", author: "无名氏",
      body: "孤帆远影碧空尽，惟见长江天际流。" }, null),
  ];
  for (const s of samples) {
    for (const h of HEDGES) {
      assert.ok(!s.meaning.includes(h) && !s.background.includes(h), `hedge "${h}" leaked: ${s.meaning} / ${s.background}`);
    }
    assert.ok(s.meaning.includes("说穿了") || s.meaning.includes("用今天的话说"), s.meaning);
    // subtext must name the brilliant line, not generic template
    assert.ok(s.subtext.includes("妙") || s.subtext.includes("最重的一句"), s.subtext);
    assert.ok(s.subtext.includes("“"), `subtext should quote punch line: ${s.subtext}`);
  }
});
