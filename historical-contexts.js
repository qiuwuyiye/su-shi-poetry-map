// 历史语境库：官职体系 + 时代大事件 + 主要诗人仕途年表
// 目的：诗人大多是官员。他在某地写诗时，是地方一把手、被贬的闲职、皇帝近臣、
// 还是幕府小参谋，处境完全不同；再叠加安史之乱、王安石变法、靖康之变等时代背景，
// 才能把“他为什么在这里、心里那口气从哪来”讲透。

// ---------- 官职词典 ----------
// status: rising=得意上升 / prefect=地方主官 / demoted=贬谪闲职 / staff=幕府属官 /
//         low=低微小官 / scholar=清贫学官 / retired=退居闲职 / court=朝廷高官
export const OFFICE_PATTERNS = [
  { re: /翰林学士|供奉翰林|翰林待制|入翰林/, office: "翰林学士", tier: "皇帝近臣", status: "rising",
    plain: "翰林学士是皇帝身边的词臣，替皇帝起草诏书，是清贵又接近权力中心的职位，做到这一步说明正受重用。",
    verdict: "他正站在离皇帝最近的地方，春风得意，笔下难免带着被赏识的意气。" },
  { re: /知制诰|中书舍人|起居舍人|知制诏/, office: "知制诰/中书舍人", tier: "皇帝近臣", status: "rising",
    plain: "知制诰、中书舍人专替皇帝写诏令，是文臣最清要的上升通道。",
    verdict: "他正走在仕途最亮的那段路上，字里行间有掩不住的干劲。" },
  { re: /左拾遗|右拾遗|左补阙|右补阙|谏议大夫|监察御史|殿中侍御史|侍御史/, office: "谏官（拾遗/御史）", tier: "言官", status: "rising",
    plain: "拾遗、补阙、御史都是谏官，官不大，却专门给皇帝挑毛病、弹劾大臣，是最容易得罪人、也最显风骨的位置。",
    verdict: "他干的就是得罪人的活，诗里那股梗着脖子的劲，就是谏官的职业病。" },
  { re: /宰相|参知政事|同平章事|枢密使|枢密副使|门下侍郎|中书侍郎|尚书左丞|尚书右丞/, office: "宰执重臣", tier: "朝廷高官", status: "court",
    plain: "宰相、参知政事、枢密使是朝廷最高层，一句话能定无数人的命运，同时也站在所有明枪暗箭的正中央。",
    verdict: "他位极人臣，可高处不胜寒，写的每个字都有人盯着。" },
  { re: /吏部尚书|礼部尚书|户部尚书|兵部尚书|刑部尚书|工部尚书|尚书(?!书)|侍郎/, office: "尚书/侍郎", tier: "朝廷高官", status: "court",
    plain: "六部尚书、侍郎是中央各部的一二把手，位高权重，政务与党争一起压在肩上。",
    verdict: "他身居高位，诗里再闲淡，也压着一层甩不掉的政务与权衡。" },
  { re: /节度使|观察使|经略安抚使|制置使|宣抚使|招讨使|都督/, office: "节度使/经略安抚使", tier: "封疆大吏", status: "court",
    plain: "节度使、经略安抚使是一方军政一把手，手握兵权财权，责任大，猜忌也大。",
    verdict: "他手握一方军政，写诗时心里装的从来不只是风月，还有边防和身家性命。" },
  { re: /转运使|提点刑狱|提刑|按察使|廉访使/, office: "监司（转运/提刑）", tier: "一路监司", status: "prefect",
    plain: "转运使、提点刑狱是朝廷派到一路（省一级）的监司，专管财政司法、监察州县，常年在各州之间巡行奔波。",
    verdict: "他是朝廷派下来巡查的官，一年到头在路上，诗里多的是驿站、舟车和公务间隙的喘息。" },
  { re: /知.{0,4}州|太守|刺史|知府|知军|知县(?!令)/, office: "知州/太守（刺史）", tier: "地方一把手", status: "prefect",
    plain: "知州、太守、刺史就是一州的一把手，赋税、治安、水利、百姓吃饭全压在一个人肩上，是实打实的地方父母官。",
    verdict: "他是这里的一把手，诗里写风雨、写百姓、写出游，都不是闲笔——那是他的辖区、他的责任。" },
  { re: /通判/, office: "通判", tier: "州府副手", status: "staff",
    plain: "通判是一州的二把手，名义上辅佐知州，实际上负有监察之责，文书要联名签署，是朝廷安插来盯知州的眼睛，地位清要但常和一把手较劲。",
    verdict: "他做的是二把手，既要办事又要监督，夹在中间，诗里常有一股既想作为又施展不开的憋闷。" },
  { re: /团练副使|防御副使|别驾|长史|司马/, office: "司马/团练副使一类闲职", tier: "贬谪闲职", status: "demoted",
    plain: "司马、团练副使、别驾在唐宋常常是贬官的安置头衔：听着是个官，其实无职无权、不签公文，每月领一点薄俸，等于被朝廷挂起来冷处理。“江州司马”“永州司马”全是这个意思。",
    verdict: "他顶着一个好听的官名，实际是被发配来坐冷板凳的——有职无权，满肚子话没处说，只能写进诗里。" },
  { re: /安置|编管|居住|责授|除名|编配/, office: "安置/编管", tier: "贬谪安置", status: "demoted",
    plain: "安置、编管是宋代对贬官的严厉处置：人必须待在指定州县，不许随便离开，还受地方官监视，比一般外放重得多，离流放只差一步。",
    verdict: "他是被朝廷钉在这个地方的，行动都有人看着，诗里再豁达，底色也是失去自由的人在硬撑。" },
  { re: /提举.{0,6}宫观|宫观使|分司|祠禄/, office: "提举宫观（祠禄闲职）", tier: "退居闲职", status: "retired",
    plain: "提举宫观是给老臣、贬臣的“祠禄官”：拿一份俸禄、挂个道观的虚衔、不用上班，本质是体面退休或变相闲置。",
    verdict: "他拿着一份闲俸退出权力中心，诗里那份清闲，一半是解脱，一半是被边缘化的凉意。" },
  { re: /节度判官|观察判官|判官|推官|签书|书记|掌书记|幕府|参谋|参议/, office: "幕府判官/推官", tier: "幕府属官", status: "staff",
    plain: "判官、推官、掌书记是节度使、州府长官幕府里的属官，替长官写文书、出主意、办具体事，官品不高，干的却全是实活，前途全看长官赏不赏识。",
    verdict: "他是长官帐下的笔杆子和小参谋，才华要借别人的舞台施展，诗里常藏着怀才待赏的焦灼。" },
  { re: /县令|县尉|主簿|录事参军|司户参军|士曹参军|司法参军|参军事|县丞/, office: "县令/参军一类小官", tier: "低微小官", status: "low",
    plain: "县令、县尉、司户、士曹参军都是基层小官，管户口、赋税、诉讼这些琐碎实事，俸禄薄、事务杂，离京城和权力中心十万八千里。",
    verdict: "他官小俸薄，天天泡在鸡毛蒜皮的公务里，诗里那点清高和自嘲，都是小官的真实日常。" },
  { re: /校书郎|著作郎|秘书郎|国子监|直讲|助教|教授|学正|教谕/, office: "学官/馆阁小官", tier: "清贫学官", status: "scholar",
    plain: "校书郎、国子监直讲一类是清贵的学官，地位听着体面，俸禄却薄，胜在清闲、离党争远。",
    verdict: "他做着清贫学官，远离风口浪尖，诗里多的是书卷气和安于清淡的自得。" },
  { re: /员外郎|郎中|主事|给事中|起居郎/, office: "郎官", tier: "中层京官", status: "rising",
    plain: "员外郎、郎中是中央各司的中层京官，离升尚书侍郎只差几步，正处在拼资历、拼人脉的爬坡期。",
    verdict: "他正在往上爬的半山腰，进退都敏感，诗里常有藏不住的用世之心。" },
  { re: /致仕|退休|告老|乞骸骨|归休|休致/, office: "致仕退休", tier: "退居闲职", status: "retired",
    plain: "致仕就是正式退休，交出官印回家养老，在以进为荣的官场里，退下来那一刻心里五味杂陈。",
    verdict: "他已经交印离场，诗里看山看水，都是卸下重担后又忍不住回望半生的复杂滋味。" },
];

export function detectOffice(text = "") {
  for (const item of OFFICE_PATTERNS) {
    const m = text.match(item.re);
    if (m) return { ...item, matched: m[0] };
  }
  return null;
}

// ---------- 时代大事件 ----------
export const HISTORICAL_EVENTS = [
  { id: "anshi", name: "安史之乱", span: [755, 763],
    keywords: /安禄山|禄山|史思明|渔阳|潼关|马嵬|长安陷|陷贼|胡尘|两京|收复|至德|乾元/,
    narrative: "755年安禄山起兵，叛军一路打进长安，唐玄宗仓皇逃往四川，太子在灵武即位。盛唐的繁华在一夜之间碎了：长安洛阳轮番陷落，人口锐减，无数官员文人逃难流离，杜甫被叛军抓回长安、李白稀里糊涂进了永王幕府获罪、王维被迫当了伪官。",
    impact: "这一代诗人是亲眼看着盛世塌下来的人。他们诗里的愁，不是文人无病呻吟，是真的见过尸横遍野、家破人亡。" },
  { id: "yongzhen", name: "永贞革新与“二王八司马”之贬", span: [805, 815],
    keywords: /永贞|王叔文|王伾|二王八司马|革新|顺宗/,
    narrative: "805年唐顺宗即位，王叔文集团推行“永贞革新”，想夺宦官兵权、罢宫市、减赋税，只撑了146天就被宦官和保守派联手扳倒。柳宗元、刘禹锡等核心成员全部被贬为远州司马，史称“二王八司马”，一贬就是十年起步。",
    impact: "柳宗元、刘禹锡这批人，是理想主义撞上铁墙的典型：想干事的人被一脚踢到天边，余生都在荒远之地消化这场惨败。" },
  { id: "niuli", name: "牛李党争", span: [808, 846],
    keywords: /牛李|李德裕|牛僧孺|令狐楚|令狐绹|党争/,
    narrative: "中晚唐“牛李党争”斗了近四十年：以牛僧孺、李宗闵为首的科举出身官员，和以李德裕为首的门第出身官员轮番上台清洗对方。一朝天子一朝臣，谁得势就把对方整批贬到岭南，李商隐夹在两边恩主中间，一辈子被这场内斗碾来碾去。",
    impact: "那几十年做官，光有才华没用，站错队就万劫不复。诗人们字里行间的谨慎、朦胧、言在此而意在彼，都是被党争逼出来的说话方式。" },
  { id: "ganlu_huangchao", name: "甘露之变到黄巢起义：晚唐崩盘", span: [835, 884],
    keywords: /甘露之变|黄巢|广明|庚子|冲天香阵|满城黄金甲/,
    narrative: "835年“甘露之变”，文宗联合大臣想诛宦官反被反杀，长安血流成河，朝臣被杀上千人，皇帝从此成了宦官手里的傀儡。再往后藩镇割据、赋税枯竭，880年黄巢攻入长安称帝，大唐名存实亡，907年正式灭亡。",
    impact: "晚唐诗人写繁华必带衰败感，不是矫情——他们是真的活在一个王朝慢慢咽气的时代，乐游原上一句“只是近黄昏”，叹的是整个天下。" },
  { id: "qingli", name: "庆历新政失败", span: [1043, 1046],
    keywords: /庆历新政|范仲淹|庆历/,
    narrative: "1043年宋仁宗起用范仲淹推行“庆历新政”，整顿吏治、限制恩荫，只推行一年多就被保守派围攻，范仲淹、富弼、欧阳修等改革派接连被贬出京。欧阳修被贬滁州，《醉翁亭记》就是那几年写的。",
    impact: "这是北宋第一次改革试水，它的失败告诉所有文人：在这个朝廷，想干事，先得准备好被贬的代价。" },
  { id: "xining", name: "熙宁变法（王安石变法）", span: [1069, 1085],
    keywords: /熙宁变法|王安石变法|新法|青苗|免役|市易|保甲|新党|荆公/,
    narrative: "1069年宋神宗起用王安石推行熙宁变法：青苗法、免役法、农田水利法全面铺开，想富国强兵。变法触动了太多人的饭碗，朝廷从此撕成新、旧两党，吵了几十年。苏轼、苏辙、司马光等旧党文人接连自请外放或被贬，苏轼写《湖州谢上表》又招来乌台诗案，差点掉脑袋。",
    impact: "这一代北宋文人，几乎人人的命运都被变法改写：站队、表态、一句诗一句话，都可能成为被攻击的把柄。苏轼的黄州、惠州、儋州，全是这条线上一路贬下去的。" },
  { id: "wutai", name: "乌台诗案", span: [1079, 1080],
    keywords: /乌台诗案|乌台|御史台狱|湖州谢上表/,
    narrative: "1079年，御史台官员从苏轼的诗文里逐字摘出“讥讽朝廷”的句子，苏轼从湖州知州任上被押回汴京下狱，关了103天，几度以为必死，靠各方求情才贬为黄州团练副使捡回一命。这是北宋最著名的一次文字狱。",
    impact: "经此一案，苏轼从意气风发的文坛明星变成了戴罪之人，黄州那几年种地、写《赤壁赋》的旷达，全是从鬼门关走回来之后硬生生想通的。" },
  { id: "yuanyou_shaosheng", name: "元祐更化与绍圣绍述：新旧党反复清洗", span: [1086, 1100],
    keywords: /元祐|绍圣|绍述|更化|旧党|元祐党人|章惇|贬岭南|编管/,
    narrative: "1085年神宗去世、高太后垂帘，旧党上台废尽新法（元祐更化），苏轼被召回京做到翰林学士；1093年哲宗亲政，新党章惇等人反扑“绍圣绍述”，把旧党整批贬往岭南、编管安置，苏轼一贬惠州、再贬儋州，苏辙、黄庭坚、秦观全都没逃过，直到哲宗去世才遇赦北还。",
    impact: "北宋后期的官，做的是过山车：今天召回京城当翰林，明天就发配海南。这批诗人晚年诗里的通透和自嘲，都是被这样翻来覆去贬出来的。" },
  { id: "jingkang", name: "靖康之变与宋室南渡", span: [1126, 1135],
    keywords: /靖康|金兵|南渡|汴京陷|二帝北狩|建炎|绍兴/,
    narrative: "1126—1127年金兵两度攻破汴京，掳走徽宗、钦宗二帝和大批宗室百姓，北宋灭亡，史称“靖康之变”。赵构在南京应天府即位后一路南逃，最终定都临安（杭州），半壁山河丢给了金国，无数北方文人举家南渡、流离失所。",
    impact: "这是宋代文人心里永远的国耻。李清照国破夫亡、文物散尽，陆游、辛弃疾一辈子喊“收复中原”，喊的就是这件事——故土在敌人手里，自己只能在江南看着。" },
  { id: "shaoxing_yihe", name: "绍兴和议与南宋偏安", span: [1141, 1164],
    keywords: /绍兴和议|秦桧|莫须有|岳飞|风波亭|偏安/,
    narrative: "1141年宋高宗与金订立“绍兴和议”，称臣纳贡、划淮为界，次年以“莫须有”罪名杀岳飞，南宋从此偏安江南，不再认真北伐。主战派被清洗，主和派得势，临安城里歌舞升平，仿佛北方从来不是自己的。",
    impact: "主战派诗人最痛的就是这个：一边是临安的灯红酒绿，一边是沦陷区百姓还在盼王师。辛弃疾拍栏杆、陆游睡不着，骂的都是这种装太平。" },
  { id: "longxing_kaixi", name: "隆兴北伐与开禧北伐相继失败", span: [1163, 1208],
    keywords: /隆兴北伐|符离|开禧北伐|韩侂胄|铁马冰河|南郑|王炎幕府/,
    narrative: "1163年宋孝宗发动“隆兴北伐”，宋军在符离大败，只得签约议和；1206年权臣韩侂胄再发动“开禧北伐”，同样惨败，韩侂胄被杀、头颅送给金国求和。陆游在汉中前线（南郑幕府）的八个月、辛弃疾晚年在镇江的登临，全卡在这两次“想打又打不赢”的节点上。",
    impact: "这是南宋爱国诗人最具体的痛：不是不想打，是朝廷要么不敢、要么乱打。他们诗里的热血和悲愤，都有明确的年份和战场。" },
  { id: "qingyuan", name: "庆元党禁", span: [1195, 1202],
    keywords: /庆元党禁|伪学|朱熹|赵汝愚|韩侂胄专权/,
    narrative: "1195年韩侂胄为打击政敌，把理学（道学）定为“伪学”，朱熹等五十九人列入“伪学逆党籍”，不许做官、不许考试，陆游等人也受牵连闲居。这是南宋最严厉的一次学术与人事清洗。",
    impact: "那几年读书人连讲学都是罪。诗人们避祸、闲居、自嘲的诗多了起来，字缝里都是“说话要小心”的自觉。" },
  { id: "songyuan", name: "宋元战争与南宋灭亡", span: [1235, 1279],
    keywords: /襄阳之战|崖山|厓山|祥兴|德祐|临安陷|元兵|瀛国公/,
    narrative: "1235年蒙古开始全面攻宋，襄阳苦守六年陷落，1276年临安陷落、谢太后投降，文天祥散尽家财起兵抗元，1278年在五坡岭兵败被俘，1279年陆秀夫负帝投海、崖山海战宋军全灭，南宋彻底灭亡。文天祥被押到大都囚禁三年，宁死不降，从容就义。",
    impact: "这是亡国进行时里写诗：文天祥的《过零丁洋》《正气歌》，不是修辞，是一个人在刑场门口留给天下的遗书。" },
  { id: "tumu_mingqing", name: "土木之变到明清易代", span: [1449, 1662],
    keywords: /土木之变|甲申|扬州十日|嘉定三屠|明清易代|甲申之变|崇祯/,
    narrative: "1449年“土木之变”明英宗被瓦剌俘虏，明朝由盛转衰；其后严嵩专权、张居正改革、魏忠贤乱政，一路走到1644年李自成攻破北京、崇祯自缢，清军入关，扬州十日、嘉定三屠，大批文人或殉国、或出家、或终身不仕清，做了一辈子遗民。",
    impact: "明代和明清之际的诗人，写山水怀古常常藏着亡国之痛：明明写的是眼前风景，骨子里是在给一个已经没了的朝代守灵。" },
  { id: "jiajing_yan", name: "嘉靖严嵩专权", span: [1542, 1562],
    keywords: /严嵩|严世蕃|分宜|青词/,
    narrative: "嘉靖中后期，严嵩父子专权二十年，靠写青词得宠、靠结党营私敛财，正直官员动辄被贬被杀。王世贞的父亲王忬就因边事被严嵩构陷处死，一批文人从此看透官场、退向山林园亭与文坛唱和。",
    impact: "那一代明代文人对官场的幻灭感特别重：不是江山没了，是人心先烂了。他们的退隐和怀古，带着明确的愤世。" },
  { id: "wanqing", name: "晚清危局：鸦片战争到甲午、戊戌", span: [1840, 1911],
    keywords: /鸦片战争|太平天国|甲午|戊戌|庚子|辛丑/,
    narrative: "1840年鸦片战争后国门被轰开，太平天国席卷半个中国，1894年甲午战败割让台湾，1898年戊戌变法百日而败，1900年庚子国变八国联军进京。龚自珍喊“九州生气恃风雷”，丘逢甲率义军抗日失败内渡，一代文人在天崩地裂里试图给这个国家找条新路。",
    impact: "晚清诗人的焦虑和现代中国人的焦虑是相通的：旧世界在塌、新世界还没来，他们诗里的呐喊和自省，一点都不过时。" },
];

export function detectHistoricalEvent({ year = null, text = "" } = {}) {
  // Keyword hits are the strongest signal.
  for (const ev of HISTORICAL_EVENTS) {
    if (ev.keywords.test(text)) return ev;
  }
  if (year != null) {
    for (const ev of HISTORICAL_EVENTS) {
      if (year >= ev.span[0] && year <= ev.span[1]) return ev;
    }
  }
  return null;
}

// ---------- 主要诗人仕途年表 ----------
// status 与 OFFICE_PATTERNS 对齐；placeIds 用于无年份时按地点匹配。
export const POET_CAREERS = {
  杜甫: [
    { start: 735, end: 755, office: "求仕未第·困守长安", status: "low", placeIds: ["changan", "luoyang"], eventId: null,
      story: "杜甫二十多岁漫游吴越齐赵，三十五岁到长安求官，一困十年：投诗权贵、应试落第（还撞上李林甫“野无遗贤”的把戏），只能给贵族写应酬诗换饭吃。《兵车行》《自京赴奉先县咏怀》全写于这一段。" },
    { start: 755, end: 759, office: "左拾遗→华州司户参军", status: "demoted", placeIds: ["changan"], eventId: "anshi",
      story: "安史之乱爆发，杜甫把家小安顿在鄜州，独自投奔灵武肃宗，半路被叛军抓回长安；逃出后授左拾遗（谏官），又因营救宰相房琯触怒肃宗，被贬为华州司户参军——管户口赋税的基层小官，一气之下弃官西行。" },
    { start: 759, end: 765, office: "成都草堂客居·严武幕府参军", status: "staff", placeIds: ["qinzhou_gs", "chengdu"], eventId: "anshi",
      story: "弃官后杜甫拖家带口经秦州、同谷一路逃进成都，在浣花溪搭了间草堂，靠亲友接济过日子；后入剑南节度使严武幕府做了参军、检校工部员外郎，那是他一生离“做官”最近、也最别扭的一段——受不了幕府拘束，没多久就辞了。" },
    { start: 766, end: 770, office: "夔州客居·无官漂泊", status: "demoted", placeIds: ["kuizhou", "baidi_city", "jingzhou", "yueyang_tower", "dongting_lake", "changsha"], eventId: "anshi",
      story: "晚年杜甫滞留夔州近两年，又顺江漂泊荆州、岳州、潭州，本想北回洛阳老家，始终因战乱和贫病走不动，最后病死在湘江的一条小船上。官早没了，只剩一身病和满江的诗。" },
  ],
  李白: [
    { start: 742, end: 744, office: "供奉翰林", status: "rising", placeIds: ["changan"], eventId: null,
      story: "李白奉诏入京供奉翰林，替唐玄宗写诗应制，一时风光无两。但他要的是“济苍生”的政治舞台，宫廷只拿他当点缀，没两年就被权贵排挤，“赐金放还”赶出长安。" },
    { start: 744, end: 755, office: "漫游·无官", status: "low", placeIds: ["nanjing", "xuanzhou", "yangzhou", "luoyang", "wuchang"], eventId: null,
      story: "出长安后李白漫游梁宋、齐鲁、宣州、金陵，与杜甫、高适结伴同游，看似潇洒，实则一直在等一个重新被起用的机会，酒里全是怀才不遇。" },
    { start: 756, end: 762, office: "永王幕僚获罪→流放夜郎→遇赦", status: "demoted", placeIds: ["baidi_city", "dongting_lake", "lushan"], eventId: "anshi",
      story: "安史之乱中李白稀里糊涂入了永王李璘幕府，永王兵败，李白以“附逆”罪名长流夜郎；走到白帝城遇赦东还，写下《早发白帝城》。晚年投奔族叔当涂县令李阳冰，病逝于当涂。" },
  ],
  白居易: [
    { start: 806, end: 815, office: "翰林学士·左拾遗", status: "rising", placeIds: ["changan"], eventId: null,
      story: "白居易二十九岁中进士，授翰林学士、左拾遗（谏官），锐意写《新乐府》讽喻诗针砭时弊、为民请命，是朝廷里最敢说话的年轻人，也因此得罪了一圈权贵。" },
    { start: 815, end: 818, office: "江州司马", status: "demoted", placeIds: ["jiujiang", "lushan"], eventId: null,
      story: "815年宰相武元衡遇刺，白居易上书请缉凶手，被以“越职言事”贬为江州司马——无职无权的闲职。《琵琶行》里“江州司马青衫湿”，湿的就是这份委屈。" },
    { start: 818, end: 828, office: "忠州/杭州/苏州刺史", status: "prefect", placeIds: ["hangzhou", "suzhou"], eventId: null,
      story: "量移忠州刺史后，白居易先后出任杭州、苏州刺史（一把手），筑白堤、修水利，政声很好；苏州任上积劳成疾、眼病坠马，开始认真考虑急流勇退。" },
    { start: 829, end: 846, office: "洛阳闲职·致仕", status: "retired", placeIds: ["luoyang"], eventId: null,
      story: "晚年白居易在洛阳挂太子宾客、刑部尚书的闲衔致仕，与刘禹锡、裴度饮酒唱和，自号醉吟先生，是主动把人生调到低档位的清醒养老。" },
  ],
  王维: [
    { start: 721, end: 755, office: "右拾遗→监察御史→给事中", status: "rising", placeIds: ["changan", "zhongnan_mountain"], eventId: null,
      story: "王维进士及第后仕途平稳，一路做到给事中，在长安与蓝田辋川之间半官半隐，公务之余全是山水禅意。" },
    { start: 756, end: 761, office: "陷贼伪官→贬责后尚书右丞", status: "demoted", placeIds: ["changan"], eventId: "anshi",
      story: "安史之乱长安陷落，王维被叛军抓住关进菩提寺，被迫挂了个伪职；平叛后按律本当问罪，靠弟弟王缙力保、又靠狱中《凝碧池》诗表白心迹，才得贬谪后复起，官至尚书右丞，心境却彻底转向空寂。" },
  ],
  柳宗元: [
    { start: 803, end: 805, office: "礼部员外郎·革新核心", status: "rising", placeIds: ["changan"], eventId: "yongzhen",
      story: "柳宗元少年得志，参与王叔文“永贞革新”，是核心笔杆子，满心想革除宦官与藩镇之弊。" },
    { start: 805, end: 815, office: "永州司马", status: "demoted", placeIds: ["yongzhou"], eventId: "yongzhen",
      story: "革新失败，柳宗元被贬永州司马（闲职）十年：母亲病逝途中、住处屡遭火灾、政敌盯着找错，《永州八记》《江雪》《小石潭记》全是在这种冰冷孤绝里写出来的。" },
    { start: 815, end: 819, office: "柳州刺史", status: "prefect", placeIds: ["guilin"], eventId: "yongzhen",
      story: "十年后遇赦召回长安，没站稳又被贬柳州刺史（一把手）。这回他认真治州：释放奴婢、兴办学堂、开荒挖井，四十七岁病逝柳州任上，终究没能再回长安。" },
  ],
  刘禹锡: [
    { start: 803, end: 805, office: "监察御史·革新核心", status: "rising", placeIds: ["changan"], eventId: "yongzhen",
      story: "刘禹锡与柳宗元同为永贞革新骨干，任监察御史，正站在政治舞台正中央。" },
    { start: 805, end: 828, office: "远州司马·刺史（贬谪二十三年）", status: "demoted", placeIds: ["changan", "yangzhou", "nanjing", "suzhou"], eventId: "yongzhen",
      story: "革新失败被贬朗州司马，十年后召回长安，因写《戏赠看花诸君子》讽刺权贵再贬十四年，前后贬谪二十三年；828年在扬州与白居易相逢写下“沉舟侧畔千帆过”，晚年才回到洛阳、苏州做刺史善终。" },
  ],
  韩愈: [
    { start: 802, end: 819, office: "监察御史→国子博士→刑部侍郎", status: "rising", placeIds: ["changan"], eventId: null,
      story: "韩愈屡试不第后步入仕途，以古文与直谏闻名，一路做到刑部侍郎，性格梗直、敢说敢当。" },
    { start: 819, end: 824, office: "潮州刺史（贬）→袁州刺史→吏部侍郎", status: "demoted", placeIds: ["chaozhou"], eventId: null,
      story: "819年韩愈上《谏迎佛骨表》触怒宪宗，差点被杀，贬为潮州刺史（一把手却是远贬），赴任途中幼女病亡、写下“一封朝奏九重天，夕贬潮州路八千”；在潮州兴学驱鳄，又量移袁州，最终召回任吏部侍郎病逝。" },
  ],
  孟浩然: [
    { start: 728, end: 740, office: "求仕未第·布衣隐居", status: "low", placeIds: ["changan", "xiangyang", "dongting_lake"], eventId: null,
      story: "孟浩然一辈子没当成官：四十岁赴长安应试落第，在秘书省当面错失被玄宗赏识的机会，从此回襄阳鹿门山隐居种田、等朋友。他不是不想当官，是命运始终没给他那张门票。" },
  ],
  岑参: [
    { start: 749, end: 757, office: "安西/北庭节度使幕府判官", status: "staff", placeIds: ["luntai", "tianshan"], eventId: null,
      story: "岑参两次主动出塞，在安西、北庭节度使幕府任判官（幕府属官），跟着军队走遍西域，《白雪歌送武判官归京》写的就是幕府同僚的送别。" },
    { start: 757, end: 770, office: "嘉州刺史等·入朝为官", status: "prefect", placeIds: ["changan"], eventId: "anshi",
      story: "安史乱中岑参回朝任右补阙，后出任嘉州刺史，晚年客死成都旅舍，边塞攒下的功名终究没能换来安稳晚年。" },
  ],
  杜牧: [
    { start: 828, end: 842, office: "淮南幕府→监察御史→外放刺史", status: "staff", placeIds: ["yangzhou", "xuanzhou", "chizhou"], eventId: "niuli",
      story: "杜牧进士及第后在淮南节度使牛僧孺幕府做推官（扬州那段风流岁月），后回朝任监察御史，又外放黄州、池州、睦州刺史，才华满腹却始终没进权力核心。" },
    { start: 842, end: 852, office: "中书舍人·晚年回朝", status: "court", placeIds: ["changan"], eventId: "niuli",
      story: "晚年杜牧回朝任中书舍人（近臣），眼看晚唐国势日衰、宦官藩镇无解，咏史怀古诗里全是清醒的无力感，五十一岁病逝长安。" },
  ],
  李商隐: [
    { start: 837, end: 858, office: "校书郎→幕府书记→县尉小官（牛李夹缝）", status: "low", placeIds: ["changan", "chengdu"], eventId: "niuli",
      story: "李商隐受令狐楚（牛党）栽培出道，又娶了李党王茂元的女儿，从此被牛党视为背叛，一辈子在两党夹缝里做校书郎、幕府书记、县尉一类小官，妻子早逝，四十六岁病逝郑州。他的朦胧诗，一半是才情，一半是“有话不能明说”的处境逼的。" },
  ],
  苏轼: [
    { start: 1061, end: 1071, office: "凤翔签书判官→汴京馆阁", status: "staff", placeIds: ["fengxiang", "kaifeng", "bianjing", "meishan"], eventId: null,
      story: "苏轼二十二岁进士及第，在凤翔做签书判官（幕府属官）初入仕途，回乡为父母守丧后返京任馆阁校勘，正面撞上王安石变法，因政见不合自请外放。" },
    { start: 1071, end: 1079, office: "杭州通判→密州/徐州/湖州知州", status: "prefect", placeIds: ["hangzhou", "mizhou", "xuzhou", "huzhou"], eventId: "xining",
      story: "变法之争中苏轼自请外放，先任杭州通判（二把手），再独当一面做密州、徐州、湖州知州（一把手）：抗旱、捕蝗、抗洪、谢雨全干过，是他最有作为感的地方官岁月；湖州任上因谢上表被弹劾，乌台诗案爆发。" },
    { start: 1079, end: 1084, office: "黄州团练副使（安置）", status: "demoted", placeIds: ["huangzhou", "chibi_huangzhou"], eventId: "wutai",
      story: "乌台诗案下狱103天死里逃生，贬黄州团练副使安置：无权签公文、俸禄微薄，自己开荒种地、自号东坡居士，《赤壁赋》《念奴娇》《定风波》全诞生于这段最穷最闲的贬所岁月。" },
    { start: 1085, end: 1094, office: "登州知州→翰林学士→杭州/颍州/扬州/定州知州", status: "court", placeIds: ["dengzhou", "kaifeng", "bianjing", "hangzhou", "yingzhou", "yangzhou", "dingzhou"], eventId: "yuanyou_shaosheng",
      story: "哲宗即位、旧党执政，苏轼登州五日被急召回京，一路做到翰林学士（近臣）；厌倦党争后自请外任，先后知杭州（筑苏堤）、颍州、扬州、定州，是他最后一段手握实权的日子。" },
    { start: 1094, end: 1101, office: "惠州安置→儋州编管→遇赦北归", status: "demoted", placeIds: ["huizhou", "danzhou", "changzhou"], eventId: "yuanyou_shaosheng",
      story: "绍圣绍述新党反扑，近六十岁的苏轼一贬惠州安置、再贬海南儋州编管，朝云病逝、缺医少药；1100年遇赦北还，次年病逝常州，漂泊一生的最后一程走完。" },
  ],
  苏辙: [
    { start: 1057, end: 1079, office: "商州推官→汴京三司户部侍郎等", status: "staff", placeIds: ["meishan", "kaifeng"], eventId: "xining",
      story: "苏辙与兄同科进士，因上书批评变法外放，又为营救下狱的苏轼上书愿以官赎兄罪。" },
    { start: 1079, end: 1112, office: "筠州监酒税（贬）→门下侍郎→退居颍川", status: "demoted", placeIds: ["yunzhou", "yingzhou"], eventId: "wutai",
      story: "受乌台诗案牵连贬筠州监酒税（管酒税的小官）五年；哲宗朝官至门下侍郎（副宰相），绍圣后再贬退居颍川，闭门著书终老。" },
  ],
  王安石: [
    { start: 1069, end: 1076, office: "参知政事→宰相（变法主政）", status: "court", placeIds: ["kaifeng", "bianjing"], eventId: "xining",
      story: "王安石任参知政事、同中书门下平章事（宰相），在神宗支持下全面推行熙宁变法，是整个北宋政坛风暴的正中心；两次罢相，阻力之大可想而知。" },
    { start: 1076, end: 1086, office: "退居江宁半山园", status: "retired", placeIds: ["nanjing", "zhenjiang"], eventId: "xining",
      story: "罢相后王安石退居江宁（南京）半山园，丧子之后心境冷峻，骑驴游钟山，晚年与政敌苏轼在金陵相逢一笑，病逝江宁。" },
  ],
  欧阳修: [
    { start: 1043, end: 1050, office: "知谏院→河北都转运使→贬滁州/扬州/颍州知州", status: "demoted", placeIds: ["chuzhou", "langya_mountain", "yangzhou", "yingzhou"], eventId: "qingli",
      story: "欧阳修因支持庆历新政、又上书言事，先后被贬夷陵、滁州等地知州，《醉翁亭记》写于滁州任上——一把手是被贬来当的，心境却在山水与百姓里慢慢放平。" },
    { start: 1050, end: 1072, office: "翰林学士→参知政事→退居颍州", status: "court", placeIds: ["kaifeng", "yingzhou", "luoyang"], eventId: null,
      story: "欧阳修回朝后官至翰林学士、参知政事（副宰相）、兵部尚书，晚年退居颍州西湖，号六一居士，是北宋文坛的定海神针。" },
  ],
  黄庭坚: [
    { start: 1086, end: 1094, office: "校书郎→著作佐郎（苏门弟子）", status: "scholar", placeIds: ["kaifeng", "jiujiang"], eventId: "yuanyou_shaosheng",
      story: "黄庭坚以苏轼门人身份在京任校书郎、著作佐郎，参与修《神宗实录》，文名正盛。" },
    { start: 1094, end: 1105, office: "贬涪州/戎州/宜州·编管安置", status: "demoted", placeIds: ["chongqing", "guilin"], eventId: "yuanyou_shaosheng",
      story: "绍圣党争中黄庭坚因修史获罪，先贬涪州、戎州安置多年，再贬广西宜州编管，贫病交加，六十一岁客死贬所，终究没等到回乡。" },
  ],
  陆游: [
    { start: 1147, end: 1162, office: "科举受秦桧压制·初仕福州决曹", status: "low", placeIds: ["hangzhou", "fuzhou", "shaoxing"], eventId: "shaoxing_yihe",
      story: "陆游少年成名，却因秦桧专权在锁厅试被黜落，秦桧死后才得官，在福州做决曹掾（司法小官）。那股被压了十几年的北伐气，就是这时攒下来的。" },
    { start: 1163, end: 1172, office: "镇江通判→夔州通判→南郑幕府参议", status: "staff", placeIds: ["kuizhou", "hanzhong", "jianmen_pass"], eventId: "longxing_kaixi",
      story: "陆游因秦桧排挤中年才得官，先后任镇江、夔州通判（二把手），1172年入四川宣抚使王炎幕府任参议官，驻节汉中南郑前线八个月——那是他一生唯一摸到真刀真枪的日子，《示儿》《书愤》念叨的全是这一段。" },
    { start: 1173, end: 1189, office: "成都幕僚→严州知州→召回又罢官", status: "prefect", placeIds: ["chengdu", "hangzhou"], eventId: "longxing_kaixi",
      story: "南郑撤幕后陆游在成都做幕僚闲官，自号放翁；后出知严州（一把手），召回京师又因“喜论恢复”被弹劾罢归山阴，前后折腾全因那颗不肯熄的北伐心。" },
    { start: 1189, end: 1210, office: "罢归山阴·闲居著述", status: "retired", placeIds: ["shaoxing"], eventId: "qingyuan",
      story: "晚年陆游退居山阴镜湖畔种菜读书，庆元党禁中受牵连闲居，八十五岁临终写下《示儿》：“王师北定中原日，家祭无忘告乃翁。”人退了，心从没退过。" },
  ],
  辛弃疾: [
    { start: 1162, end: 1181, office: "江阴签判→各地州县官→湖南安抚使", status: "prefect", placeIds: ["jinan", "hangzhou"], eventId: "shaoxing_yihe",
      story: "辛弃疾二十二岁率两千人起义抗金、南归献俘，一路做到滁州知州、湖南安抚使，创建飞虎军，是南宋少有的真上过战场的文官，满心想北伐收复故土济南。" },
    { start: 1182, end: 1192, office: "罢官闲居上饶带湖/瓢泉", status: "retired", placeIds: ["shangrao"], eventId: "shaoxing_yihe",
      story: "因台臣弹劾，辛弃疾被罢官在上饶带湖、瓢泉闲居近二十年，筑稼轩、种田会友，《破阵子》“醉里挑灯看剑”就是闲居时梦见当年军营写的——英雄被迫提前退休的滋味，全在酒里。" },
    { start: 1203, end: 1207, office: "绍兴知府→镇江知府（晚年起复）", status: "prefect", placeIds: ["zhenjiang", "shaoxing"], eventId: "longxing_kaixi",
      story: "六十多岁辛弃疾被起复知绍兴、镇江，在北固亭登临写下《永遇乐·京口北固亭怀古》；开禧北伐仓促败落，他力主慎战反被罢归，抱恨病逝铅山。" },
  ],
  李清照: [
    { start: 1101, end: 1127, office: "宰相家儿媳→青州屏居（无官·文人）", status: "scholar", placeIds: ["kaifeng", "qingzhou", "jinan"], eventId: null,
      story: "李清照嫁礼部侍郎之子赵明诚，夫妇在汴京、青州屏居十年搜集金石书画、赌书泼茶，是她一生最安稳明亮的日子；她本人无官，处境全系于家国与婚姻。" },
    { start: 1127, end: 1155, office: "南渡流离·孀居", status: "demoted", placeIds: ["nanjing", "hangzhou"], eventId: "jingkang",
      story: "靖康之变后李清照举家南渡，丈夫赵明诚赴湖州任途中病逝建康，十五车文物在战乱中散尽，她孤身漂泊临安、金华一带，《声声慢》就是国破、家亡、夫死三重打击之后的晚年写的。" },
  ],
  文天祥: [
    { start: 1275, end: 1279, office: "江西安抚副使→丞相兼枢密使（起兵抗元）", status: "court", placeIds: ["ganzhou", "yangzhou", "zhenjiang"], eventId: "songyuan",
      story: "文天祥状元出身，宋亡之际散尽家财起兵勤王，任右丞相兼枢密使出使元营被扣，脱逃后辗转闽粤继续抗元，1278年五坡岭兵败被俘。" },
    { start: 1279, end: 1283, office: "囚大都·宁死不降", status: "demoted", placeIds: ["beijing"], eventId: "songyuan",
      story: "被俘押解大都（北京）囚禁三年，元朝以高官厚禄百般劝降不动，写下《正气歌》，从容就义柴市，年四十七。" },
  ],
  范成大: [
    { start: 1170, end: 1182, office: "使金使臣→广西经略→四川制置使", status: "court", placeIds: ["guilin", "chengdu"], eventId: "shaoxing_yihe",
      story: "范成大1170年出使金国索回宋陵寝地，面对金主不屈而还；后任广西经略安抚使、四川制置使（一路军政长官），是南宋能文能武的封疆大吏。" },
    { start: 1182, end: 1193, office: "退居苏州石湖", status: "retired", placeIds: ["suzhou"], eventId: null,
      story: "晚年范成大告病退居苏州石湖别墅，写《四时田园杂兴》，从使臣与制置使的位置上退回农家院落，是功成身退的从容。" },
  ],
  王世贞: [
    { start: 1547, end: 1559, office: "刑部主事→青州兵备副使", status: "prefect", placeIds: ["beijing", "qingzhou"], eventId: "jiajing_yan",
      story: "王世贞嘉靖进士出身，先在京任刑部主事，再出为山东按察副使、备兵青州，年少得志、文名满天下，正赶上严嵩父子专权最烈的时候。" },
    { start: 1559, end: 1566, office: "辞官奔父冤·家居", status: "demoted", placeIds: ["suzhou", "beijing"], eventId: "jiajing_yan",
      story: "父亲王忬任蓟辽总督，因边事被严嵩构陷斩首。王世贞兄弟号哭奔丧、辞官申冤，直到严嵩倒台才昭雪——这段家仇是他文风由华丽转沉郁的转折点。" },
    { start: 1567, end: 1577, office: "郧阳巡抚→南京刑部尚书", status: "court", placeIds: ["xiangyang", "nanjing"], eventId: null,
      story: "隆庆后起复，巡抚郧阳、官至南京刑部尚书，位列九卿；可他心里清楚嘉靖朝那套已经回不去了，政务之外把大半精力放回文坛盟主与弇山园著述上。" },
    { start: 1578, end: 1590, office: "退居太仓弇山园", status: "retired", placeIds: ["suzhou"], eventId: null,
      story: "晚年退居苏州太仓弇山园，著《弇山堂别集》《艺苑卮言》，交游唱和、题咏名胜，是看透官场后把余生交给园林与文章的从容晚景。" },
  ],
  屈大均: [
    { start: 1644, end: 1651, office: "少年逢国变·广州抗清（无官）", status: "low", placeIds: ["guangzhou"], eventId: "tumu_mingqing",
      story: "屈大均十四五岁就赶上明亡清兴，广州两度陷落，他随父参与抗清、又目睹屠城，故乡从此成了他诗里永远回不去的明朝广州。" },
    { start: 1651, end: 1669, office: "削发为僧→还俗游幕·遗民奔走", status: "low", placeIds: ["guangzhou", "nanjing", "suzhou"], eventId: "tumu_mingqing",
      story: "国破后他一度出家为僧（法名今种）避祸，又还俗以布衣身份奔走江南，拜谒南京明孝陵、结交遗民义士，明着是漫游，暗里是替故国守望联络。" },
    { start: 1670, end: 1696, office: "归居番禺著述·终身不仕清", status: "retired", placeIds: ["guangzhou", "datong", "huangshan", "dongting_lake"], eventId: null,
      story: "晚年归居广州番禺著《广东新语》，远游塞外大同、黄山、洞庭，一生不仕清。走到哪儿写到哪儿，山水诗里全藏着遗民的家国之痛。" },
  ],
  刘克庄: [
    { start: 1205, end: 1234, office: "以荫入仕·建阳县令", status: "low", placeIds: ["jianzhou", "xinghua"], eventId: null,
      story: "刘克庄福建莆田人，以祖荫入仕，起家建阳县令一类基层官，是南宋江湖诗派的领袖——官不大，诗坛地位却极高，一生交游全是江湖名士。" },
    { start: 1234, end: 1252, office: "潮州/袁州知州→广东经略安抚使", status: "prefect", placeIds: ["chaozhou", "yuanzhou", "guangzhou"], eventId: null,
      story: "中年历知潮州、袁州（一把手），又任广东经略安抚使镇守岭南，因诗文屡涉时政几度被劾罢官，是南宋后期典型的“以诗名世、以直招忌”。" },
    { start: 1253, end: 1269, office: "工部尚书兼侍读→退居莆田", status: "court", placeIds: ["hangzhou", "xinghua"], eventId: "songyuan",
      story: "晚年官至工部尚书兼侍读，此时蒙古已全面攻宋、襄阳战事吃紧，他退居莆田后村别墅著述唱和，诗里江湖豪气渐渐压上了亡国阴影。" },
  ],
  杨万里: [
    { start: 1154, end: 1179, office: "赣州司户→永丰县令→常州教授", status: "low", placeIds: ["ganzhou", "changzhou"], eventId: null,
      story: "杨万里进士出身，早年在赣州做司户参军（基层小官）、永丰县令、常州教授，官小事杂，却把一路的荷花、雨点、小桥流水全写活了，“诚斋体”就是这时练出来的。" },
    { start: 1180, end: 1189, office: "广东提点刑狱→常州知州→秘书监", status: "prefect", placeIds: ["guangzhou", "changzhou", "hangzhou"], eventId: null,
      story: "中年升广东提点刑狱（监司，巡行各州）、常州知州（一把手），又召入临安任秘书监，正走在仕途上升期，笔下西湖晓荷的名篇多作于赴任与公务途中。" },
    { start: 1190, end: 1206, office: "江东转运副使→致仕归吉水", status: "retired", placeIds: ["nanjing", "jizhou_jx"], eventId: "qingyuan",
      story: "出任江东转运副使驻建康后，因光宗事上书切谏触怒韩侂胄，庆元党禁中索性致仕回江西吉水老家；1206年开禧北伐消息传来，他忧愤成疾，写下遗嘱式的家国之叹而卒。" },
  ],
  陶渊明: [
    { start: 393, end: 405, office: "江州祭酒→镇军参军→彭泽县令", status: "low", placeIds: ["jiujiang", "lushan"], eventId: null,
      story: "陶渊明断断续续做了十三年小官：江州祭酒、镇军参军、彭泽县令（八十多天），最后因“不为五斗米折腰”挂印归田，此后再没出来。" },
    { start: 405, end: 427, office: "归隐柴桑·无官", status: "retired", placeIds: ["jiujiang", "lushan"], eventId: null,
      story: "归隐后陶渊明亲自耕种、屡遭火灾饥贫，靠亲友接济过活，却把这种穷日子写成了中国文人千年的精神原乡。" },
  ],
};

export function getCareerSegment(author, year = null, placeId = "", { estimatedYear = false } = {}) {
  const segments = POET_CAREERS[author];
  if (!segments?.length) return null;
  const byPlace = placeId ? segments.find((s) => s.placeIds?.includes(placeId)) : null;
  const byYear = year != null ? segments.find((s) => year >= s.start && year <= s.end) : null;
  // Estimated years are soft: an explicit place match is stronger evidence.
  if (estimatedYear) return byPlace || byYear;
  return byYear || byPlace;
}

export function getEventById(id) {
  return HISTORICAL_EVENTS.find((e) => e.id === id) || null;
}

// 一站式：给定诗与地点，拼出职位 + 事件 + 仕途段落
export function analyzeHistoricalContext({ author = "", year = null, title = "", body = "", placeId = "", estimatedYear = false } = {}) {
  const text = `${title}${body}`;
  const office = detectOffice(text) || detectOffice(title);
  const career = getCareerSegment(author, year, placeId, { estimatedYear });
  const eventFromCareer = career?.eventId ? getEventById(career.eventId) : null;
  const event = eventFromCareer || detectHistoricalEvent({ year, text });
  const chips = [];
  if (career) chips.push(career.office);
  else if (office) chips.push(office.office);
  if (event) chips.push(event.name);
  return { office, career, event, chips };
}

// ---------- 大致系年：作者活动期 + 朝代阶段 ----------
// 总库诗词绝大多数没有确切作年。与其留白，不如给出“大致阶段”：
// 有确年用确年；无确年时先按作者生卒推活动期，再落到朝代阶段上。
export const AUTHOR_SPANS = {
  苏轼: [1037, 1101], 苏辙: [1039, 1112], 李白: [701, 762], 杜甫: [712, 770],
  白居易: [772, 846], 王维: [701, 761], 陆游: [1125, 1210], 辛弃疾: [1140, 1207],
  柳宗元: [773, 819], 刘禹锡: [772, 842], 韩愈: [768, 824], 杜牧: [803, 852],
  李商隐: [813, 858], 欧阳修: [1007, 1072], 王安石: [1021, 1086], 黄庭坚: [1045, 1105],
  杨万里: [1127, 1206], 范成大: [1126, 1193], 梅尧臣: [1002, 1060], 李清照: [1084, 1155],
  文天祥: [1236, 1283], 屈大均: [1630, 1696], 王世贞: [1526, 1590], 孟浩然: [689, 740],
  岑参: [715, 770], 王昌龄: [698, 757], 元稹: [779, 831], 韦应物: [737, 792],
  柳永: [987, 1053], 姜夔: [1155, 1221], 陶渊明: [365, 427], 纳兰性德: [1655, 1685],
  龚自珍: [1792, 1841], 陈维崧: [1625, 1682], 丘逢甲: [1864, 1912], 刘克庄: [1187, 1269],
  胡应麟: [1551, 1602], 欧大任: [1516, 1596], 赵蕃: [1143, 1229], 方回: [1227, 1307],
  李贺: [790, 816], 温庭筠: [812, 866], 李煜: [937, 978], 晏殊: [991, 1055],
  周邦彦: [1056, 1121], 秦观: [1049, 1100], 贺铸: [1052, 1125], 朱熹: [1130, 1200],
  陈与义: [1090, 1138], 曾几: [1085, 1166], 尤袤: [1127, 1194], 叶梦得: [1077, 1148],
  张孝祥: [1132, 1170], 陈亮: [1143, 1194], 刘过: [1154, 1206], 戴复古: [1167, 1248],
  高适: [704, 765], 王之涣: [688, 742], 王翰: [687, 726], 崔颢: [704, 754],
  贺知章: [659, 744], 张九龄: [678, 740], 宋之问: [656, 712], 陈子昂: [659, 700],
  骆宾王: [640, 684], 王勃: [650, 676], 卢照邻: [637, 689], 杨炯: [650, 693],
};

export const DYNASTY_PHASES = {
  先秦: [{ label: "先秦", span: [-770, -221], desc: "诸侯林立、百家争鸣的源头期" }],
  秦汉: [{ label: "汉代", span: [-202, 220], desc: "大一统帝国成型、乐府与古诗十九首的时代" }],
  魏晋: [{ label: "魏晋", span: [220, 420], desc: "政权更迭频繁、文人风骨与归隐意识觉醒" }],
  南北朝: [{ label: "南北朝", span: [420, 589], desc: "南北分裂、山水诗与宫体诗并行" }],
  隋: [{ label: "隋", span: [581, 618], desc: "短暂统一、唐诗前夜" }],
  唐: [
    { label: "初唐", span: [618, 712], desc: "唐诗体式在宫廷与边塞间定型" },
    { label: "盛唐", span: [713, 755], desc: "开元天宝的鼎盛期，直到安史之乱戛然而止" },
    { label: "中唐", span: [756, 820], desc: "安史乱后藩镇宦官交困，诗人多贬谪、多讽谕" },
    { label: "晚唐", span: [821, 907], desc: "王朝黄昏，繁华与衰败感同时拉满" },
  ],
  宋: [
    { label: "北宋前期", span: [960, 1068], desc: "统一初定、文治成型，欧阳修一代执文坛牛耳" },
    { label: "熙宁变法期", span: [1069, 1085], desc: "王安石变法撕开新旧党争，文人命运被政争改写" },
    { label: "元祐绍圣期", span: [1086, 1100], desc: "旧党新党反复清洗，贬谪岭南成一代人的共同命运" },
    { label: "北宋末", span: [1101, 1127], desc: "徽宗朝繁华到顶，靖康之变在眼前逼近" },
    { label: "南宋前期", span: [1127, 1162], desc: "南渡初定、绍兴和议偏安，岳飞之死与主和路线定局" },
    { label: "南宋中期", span: [1163, 1207], desc: "孝宗锐意恢复又两度北伐失败，陆游辛弃疾的时代" },
    { label: "南宋后期", span: [1208, 1279], desc: "蒙古压境、国势日蹙，直到崖山灭亡" },
  ],
  辽: [{ label: "辽", span: [907, 1125], desc: "北方契丹政权与宋对峙" }],
  金: [{ label: "金", span: [1115, 1234], desc: "女真立国、占据中原，与南宋南北对峙" }],
  元: [{ label: "元", span: [1271, 1368], desc: "蒙古一统，文人多入幕、入山、入曲" }],
  明: [
    { label: "明前期", span: [1368, 1449], desc: "洪武永乐立国扩张，土木之变是转折点" },
    { label: "明中期", span: [1450, 1566], desc: "商品经济萌发、严嵩专权与前后七子复古并行" },
    { label: "明晚期", span: [1567, 1644], desc: "张居正改革余晖、党争与边患交逼走向灭亡" },
  ],
  清: [
    { label: "清前期", span: [1644, 1722], desc: "明清易代创痛未平，遗民诗与康熙盛世并行" },
    { label: "清中期", span: [1723, 1820], desc: "雍乾嘉盛世表象下文字狱与考据学并盛" },
    { label: "清后期", span: [1821, 1911], desc: "内忧外患、天崩地裂，诗界革命呼唤新声" },
  ],
};

function dynastyKeyOf(raw = "") {
  const s = String(raw);
  for (const key of Object.keys(DYNASTY_PHASES)) {
    if (s.includes(key)) return key;
  }
  return "";
}

export function estimatePoemEra({ author = "", year = null, dynastyRaw = "", dynasty = "" } = {}) {
  if (year != null && Number.isFinite(Number(year))) {
    const y = Number(year);
    const key = dynastyKeyOf(dynastyRaw || dynasty);
    const phase = key ? DYNASTY_PHASES[key].find((p) => y >= p.span[0] && y <= p.span[1]) : null;
    return {
      exact: true, authorBased: false, estimatedYear: y, start: y, end: y,
      phaseLabel: phase?.label || "", phaseDesc: phase?.desc || "",
      label: phase ? `${y} 年 · ${phase.label}` : `${y} 年`,
      basis: "作品已有系年",
    };
  }
  const key = dynastyKeyOf(dynastyRaw || dynasty);
  const span = AUTHOR_SPANS[author];
  if (span) {
    const [birth, death] = span;
    const activeStart = birth + 20;
    const activeEnd = death;
    const mid = Math.round((activeStart + activeEnd) / 2);
    const phases = key ? DYNASTY_PHASES[key] : Object.values(DYNASTY_PHASES).flat();
    const phase = phases.find((p) => mid >= p.span[0] && mid <= p.span[1]);
    return {
      exact: false, authorBased: true, estimatedYear: mid, start: activeStart, end: activeEnd,
      phaseLabel: phase?.label || "", phaseDesc: phase?.desc || "",
      label: phase ? `${phase.label}（约 ${activeStart}—${activeEnd}）` : `约 ${activeStart}—${activeEnd}`,
      basis: `没有此诗确切作年，按${author}生平（${birth}—${death}）的活动期估算，落点取活动期中段`,
    };
  }
  if (key) {
    const phases = DYNASTY_PHASES[key];
    const whole = [phases[0].span[0], phases[phases.length - 1].span[1]];
    const mid = Math.round((whole[0] + whole[1]) / 2);
    const phase = phases.find((p) => mid >= p.span[0] && mid <= p.span[1]) || phases[0];
    return {
      exact: false, authorBased: false, estimatedYear: null, start: whole[0], end: whole[1],
      phaseLabel: phase.label, phaseDesc: phase.desc,
      label: `${key}（${whole[0]}—${whole[1]}）`,
      basis: "作者生卒未收录，只能按朝代给出大阶段，无法再细分到此诗作年",
    };
  }
  return null;
}
