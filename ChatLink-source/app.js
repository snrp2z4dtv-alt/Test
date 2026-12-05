const LOGIN_BRANCH = "new"; // 改为 "returning" 可模拟老用户直达大厅

const pages = {
  login: document.getElementById("loginPage"),
  register: document.getElementById("registerPage"),
  profile: document.getElementById("profileEditPage"),
  lobby: document.getElementById("lobbyPage"),
  voice: document.getElementById("voiceRoomPage"),
  sessionResult: document.getElementById("sessionResultPage"),
  friends: document.getElementById("friendsPage"),
  clan: document.getElementById("clanPage"),
  clanChat: document.getElementById("clanChatPage"),
  moments: document.getElementById("momentsPage"),
  messages: document.getElementById("messagesPage"),
  friendDetail: document.getElementById("friendDetailPage"),
  chat: document.getElementById("chatPage"),
  settings: document.getElementById("settingsPage"),
};

const loginPage = pages.login;
const loginLanguage = document.getElementById("loginLanguage");
const form = document.getElementById("profileForm");
const submitButton = document.getElementById("submitButton");
const terms = document.getElementById("terms");
const locationModal = document.getElementById("locationModal");
const successModal = document.getElementById("successModal");
const policyModal = document.getElementById("policyModal");
const preferenceModal = document.getElementById("preferenceModal");
const preferenceForm = document.getElementById("preferenceForm");
const phoneModal = document.getElementById("phoneModal");
const phoneLoginForm = document.getElementById("phoneLoginForm");
const phoneInput = document.getElementById("phoneInput");
const phoneError = document.getElementById("phoneError");
const matchResultModal = document.getElementById("matchResultModal");
const matchResultIcon = document.getElementById("matchResultIcon");
const matchResultTitle = document.getElementById("matchResultTitle");
const matchResultDescription = document.getElementById("matchResultDescription");
const matchResultUser = document.getElementById("matchResultUser");
const matchResultActions = document.getElementById("matchResultActions");
const voiceTextInput = document.getElementById("voiceTextInput");
const voiceSendButton = document.getElementById("voiceSendButton");
const voiceOriginalText = document.getElementById("voiceOriginalText");
const voiceTranslatedText = document.getElementById("voiceTranslatedText");
const replayPeerButton = document.getElementById("replayPeerButton");
const simulatePeerLeaveButton = document.getElementById("simulatePeerLeave");
const peerLeaveModal = document.getElementById("peerLeaveModal");
const sessionResultSummary = document.getElementById("sessionResultSummary");
const riskAlert = document.getElementById("riskAlert");
const toast = document.getElementById("toast");
const matchPreferencesKey = "chatlink-match-preferences";
const accountsKey = "chatlink-accounts";
const currentAccountKey = "chatlink-current-account";
const eventsKey = "chatlink-events";
const sessionKey = "chatlink-session";
const riskReportsKey = "chatlink-risk-reports";
const eventsLimit = 1000;

const regionData = {
  北京市: { 北京市: ["东城区", "西城区", "朝阳区", "海淀区", "丰台区"] },
  天津市: { 天津市: ["和平区", "河西区", "南开区", "滨海新区"] },
  上海市: { 上海市: ["黄浦区", "徐汇区", "静安区", "浦东新区", "杨浦区"] },
  重庆市: { 重庆市: ["渝中区", "江北区", "南岸区", "渝北区"] },
  河北省: { 石家庄市: ["长安区", "桥西区", "新华区"], 唐山市: ["路南区", "路北区", "开平区"], 秦皇岛市: ["海港区", "北戴河区"] },
  山西省: { 太原市: ["小店区", "迎泽区", "杏花岭区"], 大同市: ["平城区", "云冈区"] },
  辽宁省: { 沈阳市: ["和平区", "沈河区", "浑南区"], 大连市: ["中山区", "沙河口区", "甘井子区"] },
  吉林省: { 长春市: ["南关区", "朝阳区", "绿园区"], 吉林市: ["昌邑区", "船营区"] },
  黑龙江省: { 哈尔滨市: ["南岗区", "道里区", "松北区"], 齐齐哈尔市: ["龙沙区", "建华区"] },
  江苏省: { 南京市: ["玄武区", "秦淮区", "建邺区", "鼓楼区"], 苏州市: ["姑苏区", "吴中区", "工业园区"], 无锡市: ["梁溪区", "滨湖区"] },
  浙江省: { 杭州市: ["上城区", "拱墅区", "西湖区", "滨江区"], 宁波市: ["海曙区", "江北区", "鄞州区"], 温州市: ["鹿城区", "龙湾区", "瓯海区"] },
  安徽省: { 合肥市: ["庐阳区", "蜀山区", "包河区"], 芜湖市: ["镜湖区", "弋江区"] },
  福建省: { 福州市: ["鼓楼区", "台江区", "仓山区"], 厦门市: ["思明区", "湖里区", "集美区"], 泉州市: ["鲤城区", "丰泽区"] },
  江西省: { 南昌市: ["东湖区", "西湖区", "红谷滩区"], 九江市: ["浔阳区", "濂溪区"] },
  山东省: { 济南市: ["历下区", "市中区", "历城区"], 青岛市: ["市南区", "市北区", "崂山区"], 烟台市: ["芝罘区", "莱山区"] },
  河南省: { 郑州市: ["金水区", "中原区", "郑东新区"], 洛阳市: ["老城区", "洛龙区"] },
  湖北省: { 武汉市: ["江岸区", "武昌区", "洪山区"], 宜昌市: ["西陵区", "伍家岗区"] },
  湖南省: { 长沙市: ["芙蓉区", "天心区", "岳麓区"], 株洲市: ["天元区", "芦淞区"] },
  广东省: { 广州市: ["越秀区", "天河区", "海珠区"], 深圳市: ["福田区", "南山区", "罗湖区"], 珠海市: ["香洲区", "金湾区"] },
  海南省: { 海口市: ["龙华区", "美兰区"], 三亚市: ["吉阳区", "天涯区"] },
  四川省: { 成都市: ["锦江区", "武侯区", "高新区"], 绵阳市: ["涪城区", "游仙区"] },
  贵州省: { 贵阳市: ["南明区", "云岩区", "观山湖区"], 遵义市: ["红花岗区", "汇川区"] },
  云南省: { 昆明市: ["五华区", "盘龙区", "官渡区"], 大理白族自治州: ["大理市", "祥云县"] },
  陕西省: { 西安市: ["碑林区", "雁塔区", "未央区"], 咸阳市: ["秦都区", "渭城区"] },
  甘肃省: { 兰州市: ["城关区", "七里河区", "安宁区"], 天水市: ["秦州区", "麦积区"] },
  青海省: { 西宁市: ["城中区", "城西区", "城东区"] },
  台湾省: { 台北市: ["中正区", "信义区", "大安区"], 高雄市: ["新兴区", "左营区"], 台中市: ["西屯区", "北区"] },
  内蒙古自治区: { 呼和浩特市: ["新城区", "回民区", "赛罕区"], 包头市: ["昆都仑区", "青山区"] },
  广西壮族自治区: { 南宁市: ["青秀区", "兴宁区", "良庆区"], 桂林市: ["秀峰区", "七星区"] },
  西藏自治区: { 拉萨市: ["城关区", "堆龙德庆区"], 林芝市: ["巴宜区"] },
  宁夏回族自治区: { 银川市: ["兴庆区", "金凤区", "西夏区"], 石嘴山市: ["大武口区"] },
  新疆维吾尔自治区: { 乌鲁木齐市: ["天山区", "沙依巴克区", "新市区"], 喀什地区: ["喀什市", "疏附县"] },
  香港特别行政区: { 香港: ["中西区", "湾仔区", "九龙城区", "沙田区"] },
  澳门特别行政区: { 澳门: ["花地玛堂区", "大堂区", "氹仔"] },
};

const contactConfig = {
  手机号: { placeholder: "请输入 11 位手机号", pattern: /^1[3-9]\d{9}$/, message: "请输入有效的 11 位手机号" },
  微信: { placeholder: "请输入微信号", pattern: /^[a-zA-Z][-_a-zA-Z0-9]{5,19}$/, message: "微信号需以字母开头，6-20 位" },
  QQ: { placeholder: "请输入 QQ 号", pattern: /^[1-9]\d{4,11}$/, message: "请输入 5-12 位有效 QQ 号" },
  邮箱: { placeholder: "请输入邮箱地址", pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "请输入有效的邮箱地址" },
};

// 速配样例数据：前端演示用户池，支持按国家、娱乐、年龄、性别筛选
const matchUsers = [
  {
    id: "m1",
    publicId: "100001",
    name: "Yuki",
    country: "日本",
    flag: "🇯🇵",
    gender: "女",
    age: 25,
    activity: "闲聊",
    avatar: "assets/avatars/avatar-1.svg",
    native: "ja",
    message: {
      original: "こんにちは！今日はどんな一日でしたか？",
      "zh-CN": "你好呀，今天过得怎么样？",
      "zh-TW": "你好呀，今天過得怎麼樣？",
      en: "Hi! How was your day?",
      ar: "مرحبًا، كيف كان يومك؟",
      ja: "こんにちは！今日はどんな一日でしたか？",
      ko: "안녕하세요! 오늘 하루 어땠나요?",
    },
  },
  {
    id: "m2",
    publicId: "100002",
    name: "Mia",
    country: "韩国",
    flag: "🇰🇷",
    gender: "女",
    age: 24,
    activity: "唱歌",
    avatar: "assets/avatars/avatar-2.svg",
    native: "ko",
    message: {
      original: "요즘 어떤 노래를 자주 들어요?",
      "zh-CN": "你最近常听什么歌？",
      "zh-TW": "你最近常聽什麼歌？",
      en: "What songs have you been listening to lately?",
      ar: "ما الأغاني التي تستمع إليها مؤخرًا؟",
      ja: "最近よく聴いている曲はありますか？",
      ko: "요즘 어떤 노래를 자주 들어요?",
    },
  },
  {
    id: "m3",
    publicId: "100003",
    name: "Leo",
    country: "美国",
    flag: "🇺🇸",
    gender: "男",
    age: 28,
    activity: "组队游戏",
    avatar: "assets/avatars/avatar-3.svg",
    native: "en",
    message: {
      original: "Wanna team up for a quick game tonight?",
      "zh-CN": "今晚要不要一起组队来一局？",
      "zh-TW": "今晚要不要一起組隊來一局？",
      en: "Wanna team up for a quick game tonight?",
      ar: "هل تريد أن نلعب معًا جولة سريعة الليلة؟",
      ja: "今夜、一緒にサクッとゲームしない？",
      ko: "오늘 밤에 같이 한 판 하실래요?",
    },
  },
  {
    id: "m4",
    publicId: "100004",
    name: "Camille",
    country: "法国",
    flag: "🇫🇷",
    gender: "女",
    age: 27,
    activity: "闲聊",
    avatar: "assets/avatars/avatar-4.svg",
    native: "fr",
    message: {
      original: "Quel est ton plat préféré ?",
      "zh-CN": "你最喜欢的一道菜是什么？",
      "zh-TW": "你最喜歡的一道菜是什麼？",
      en: "What's your favorite dish?",
      ar: "ما طبقك المفضل؟",
      ja: "一番好きな料理は何ですか？",
      ko: "가장 좋아하는 음식이 뭐예요?",
    },
  },
  {
    id: "m5",
    publicId: "100005",
    name: "Felix",
    country: "德国",
    flag: "🇩🇪",
    gender: "男",
    age: 30,
    activity: "组队游戏",
    avatar: "assets/avatars/avatar-5.svg",
    native: "de",
    message: {
      original: "Hast du Lust, später zusammen zu spielen?",
      "zh-CN": "待会儿想一起玩一局吗？",
      "zh-TW": "待會想一起玩一局嗎？",
      en: "Do you want to play a round together later?",
      ar: "هل تود أن نلعب جولة معًا لاحقًا؟",
      ja: "あとで一緒にゲームをしない？",
      ko: "나중에 같이 한 판 할래요?",
    },
  },
  {
    id: "m6",
    publicId: "100006",
    name: "Bia",
    country: "巴西",
    flag: "🇧🇷",
    gender: "女",
    age: 22,
    activity: "唱歌",
    avatar: "assets/avatars/avatar-1.svg",
    native: "pt",
    message: {
      original: "Vamos cantar juntos?",
      "zh-CN": "我们一起唱首歌吧？",
      "zh-TW": "我們一起唱首歌吧？",
      en: "Shall we sing together?",
      ar: "هل نغني معًا؟",
      ja: "一緒に歌いませんか？",
      ko: "같이 노래할래요?",
    },
  },
  {
    id: "m7",
    publicId: "100007",
    name: "Kai",
    country: "澳大利亚",
    flag: "🇦🇺",
    gender: "男",
    age: 28,
    activity: "视频互动",
    avatar: "assets/avatars/avatar-2.svg",
    native: "en",
    message: {
      original: "What's one place you'd love to visit?",
      "zh-CN": "你最想去哪个地方看看？",
      "zh-TW": "你最想去哪個地方看看？",
      en: "What's one place you'd love to visit?",
      ar: "ما المكان الذي تود زيارته؟",
      ja: "行ってみたい場所はありますか？",
      ko: "가보고 싶은 곳이 어디예요?",
    },
  },
  {
    id: "m8",
    publicId: "100008",
    name: "Nora",
    country: "挪威",
    flag: "🇳🇴",
    gender: "女",
    age: 26,
    activity: "一起看直播",
    avatar: "assets/avatars/avatar-3.svg",
    native: "en",
    message: {
      original: "Let's watch the live stream together!",
      "zh-CN": "我们一起来看这场直播吧！",
      "zh-TW": "我們一起來看這場直播吧！",
      en: "Let's watch the live stream together!",
      ar: "لنشاهد البث المباشر معًا!",
      ja: "一緒にライブを見よう！",
      ko: "같이 라이브 방송 볼까요!",
    },
  },
];

// 文字消息的本地化演示短语：根据对方母语生成 Agent 译文
const peerLocalizedPhrases = {
  ja: { greeting: "こんにちは！", nice: "はじめまして！", doing: "今、何をしていますか？", thanks: "ありがとう！" },
  ko: { greeting: "안녕하세요!", nice: "만나서 반가워요!", doing: "지금 뭐 하고 있어요?", thanks: "고마워요!" },
  en: { greeting: "Hello!", nice: "Nice to meet you!", doing: "What are you up to?", thanks: "Thank you!" },
  fr: { greeting: "Bonjour !", nice: "Enchanté !", doing: "Tu fais quoi en ce moment ?", thanks: "Merci !" },
  de: { greeting: "Hallo!", nice: "Freut mich!", doing: "Was machst du gerade?", thanks: "Danke!" },
  pt: { greeting: "Olá!", nice: "Muito prazer!", doing: "O que você está fazendo?", thanks: "Obrigado!" },
};

// 子 Agent：合规风险预审。高风险拦截，低风险提醒，命中高风险写入人工复核队列
// 覆盖：色情/暴力/歧视/宗教极端 + 广告引流/垃圾信息
const riskReviewRules = {
  high: [
    { category: "violence", test: /杀|死|炸弹|恐怖|枪|暴力|kill you|terrorist|bomb|shoot/i },
    { category: "discrimination", test: /歧视|种族|黑鬼|支那|nazi|nigger|racist/i },
    { category: "religion", test: /宗教战争|圣战|亵渎|jihad|holy war/i },
    {
      category: "advertising",
      test: /加微信|加\s*微\s*信|加vx|加v\b|vx号|微信号|私聊我|扫码|二维码|推广|带货|代购|刷单|返利|优惠券|兼职|日入|月入|招代理|代理加盟|加群|进群|引流|点击链接|https?:\/\/|www\.[a-z0-9-]+\.|\.com\b|招商|buy now|promo code|discount|telegram|whatsapp/i,
    },
  ],
  low: [
    { category: "offensive", test: /蠢|胖|丑|闭嘴|讨厌|滚|stupid|ugly|shut up|go away/i },
    { category: "spam", test: /(.)\1{5,}|！{3,}|？{4,}|(免费|福利|红包).{0,4}(领|抢|送)/ },
  ],
};

const riskMessages = {
  advertising: "疑似广告或引流内容，已拦截",
  spam: "疑似垃圾信息，请精简后再发送",
  high: "内容不符合社区规范，请修改",
  low: "该内容可能引起不适，请谨慎发送",
};

const translations = window.CHATLINK_TRANSLATIONS ?? {};
const originalTexts = new WeakMap();
const originalPlaceholders = new WeakMap();
const originalAriaLabels = new WeakMap();
const originalTitles = new WeakMap();
let currentLanguage = "zh-CN";

let toastTimer;
let redirectTimer;
let currentRegistrationSource = null;
let pendingPhone = null;
let profileAvatarSource = "assets/avatars/avatar-1.svg";
let currentMatchedUser = null;
let matchTimer = null;
let micActive = false;
let speakerActive = true;
let voiceSessionStart = 0;
let voiceSessionMessages = 0;
let riskScanTimer = null;
let refreshLobbyFilters = null;
let refreshLobbyRecommendations = null;
const languageKey = "chatlink-language";

function showPage(name) {
  Object.entries(pages).forEach(([pageName, page]) => {
    page.classList.toggle("hidden", pageName !== name);
  });
  if (name === "lobby") {
    updateLobbyAvatar(getCurrentAccount());
    refreshMatchPreferenceSummary();
    refreshLobbyRecommendations?.();
  }
  window.scrollTo({ top: 0, behavior: "instant" });
}

function translateSource(source) {
  if (currentLanguage === "zh-CN") return source;
  return translations[currentLanguage]?.[source] ?? source;
}

function localizeTextNode(node) {
  if (!originalTexts.has(node)) originalTexts.set(node, node.nodeValue);
  const original = originalTexts.get(node);
  const source = original.trim();
  if (!source) return;

  const leading = original.match(/^\s*/)[0];
  const trailing = original.match(/\s*$/)[0];
  node.nodeValue = `${leading}${translateSource(source)}${trailing}`;
}

function localizeTree(root = document.documentElement) {
  const textNodes = [];
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  let node;
  while ((node = walker.nextNode())) {
    if (!node.parentElement?.closest("script, style")) textNodes.push(node);
  }
  textNodes.forEach(localizeTextNode);

  const elements = root.matches?.("[placeholder], [aria-label], [title]")
    ? [root, ...root.querySelectorAll("[placeholder], [aria-label], [title]")]
    : [...root.querySelectorAll("[placeholder], [aria-label], [title]")];
  elements.forEach((element) => {
    if (element.hasAttribute("placeholder")) {
      if (!originalPlaceholders.has(element)) {
        originalPlaceholders.set(element, element.getAttribute("placeholder"));
      }
      element.setAttribute("placeholder", translateSource(originalPlaceholders.get(element)));
    }
    if (element.hasAttribute("aria-label")) {
      if (!originalAriaLabels.has(element)) {
        originalAriaLabels.set(element, element.getAttribute("aria-label"));
      }
      element.setAttribute("aria-label", translateSource(originalAriaLabels.get(element)));
    }
    if (element.hasAttribute("title")) {
      if (!originalTitles.has(element)) {
        originalTitles.set(element, element.getAttribute("title"));
      }
      element.setAttribute("title", translateSource(originalTitles.get(element)));
    }
  });
}

function setLocalizedPlaceholder(element, source) {
  originalPlaceholders.set(element, source);
  element.setAttribute("placeholder", translateSource(source));
}

function readJson(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // shortcut: storage full or blocked; demo data is best-effort
  }
}

function getSessionId() {
  let sessionId = localStorage.getItem(sessionKey);
  if (!sessionId) {
    sessionId = `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
    localStorage.setItem(sessionKey, sessionId);
  }
  return sessionId;
}

function trackEvent(event, properties = {}) {
  const events = readJson(eventsKey, []);
  events.push({
    event,
    sessionId: getSessionId(),
    timestamp: new Date().toISOString(),
    language: currentLanguage,
    ...properties,
  });
  if (events.length > eventsLimit) events.splice(0, events.length - eventsLimit);
  writeJson(eventsKey, events);
  trackRemoteEvent(event);
}

// ---- 全站匿名计数（无账号、无后端）：只上报事件名，不含任何个人信息 ----
// 计数服务：abacus（公共计数器，CORS 开放）。看板 analytics.html 读取同一批计数器做汇总。
const remoteCounterEndpoint = "https://abacus.jasoncameron.dev";
const remoteCounterNamespace = "chatlink-snrp2z4dtv";
let remoteTrackQueue = [];
let remoteTrackRunning = false;

function flushRemoteQueue() {
  if (remoteTrackRunning) return;
  const next = remoteTrackQueue.shift();
  if (!next) return;
  remoteTrackRunning = true;
  const url = `${remoteCounterEndpoint}/hit/${remoteCounterNamespace}/${encodeURIComponent(next)}`;
  fetch(url, { mode: "cors", cache: "no-store" })
    .catch(() => {})
    .finally(() => {
      remoteTrackRunning = false;
      if (remoteTrackQueue.length) {
        setTimeout(flushRemoteQueue, 300);
      }
    });
}

function trackRemoteEvent(event) {
  const name = String(event ?? "").toLowerCase().replace(/[^a-z0-9_]/g, "");
  if (!name) return;
  // 控制并发，避免触发计数服务的限流（30 次/10 秒）
  if (remoteTrackQueue.length > 12) remoteTrackQueue.shift();
  remoteTrackQueue.push(name);
  flushRemoteQueue();
}

function maskPhone(phone) {
  if (!phone || phone.length < 7) return phone ?? "";
  return `${phone.slice(0, 3)}****${phone.slice(-4)}`;
}

function getAccounts() {
  return readJson(accountsKey, []);
}

function saveAccounts(accounts) {
  writeJson(accountsKey, accounts);
}

function getCurrentAccount() {
  return readJson(currentAccountKey, null);
}

function setCurrentAccount(account) {
  writeJson(currentAccountKey, account);
}

function beginRegistration(source) {
  currentRegistrationSource = source;
  showPage("register");
  trackEvent("registration_start", { source });
  setTimeout(openLocationModal, 180);
}

function prefillPhone(phone) {
  const typeSelect = document.getElementById("contactType");
  typeSelect.value = "手机号";
  typeSelect.dispatchEvent(new Event("change", { bubbles: true }));
  const valueInput = document.getElementById("contactValue");
  valueInput.value = phone;
  valueInput.dispatchEvent(new Event("input", { bubbles: true }));
}

function openPhoneLogin() {
  phoneLoginForm.reset();
  phoneError.textContent = "";
  phoneModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  setTimeout(() => phoneInput.focus(), 50);
}

function closePhoneLogin() {
  phoneModal.classList.add("hidden");
  document.body.style.overflow = "";
}

function handlePhoneSubmit() {
  const phone = phoneInput.value.trim();
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    phoneError.textContent = translateSource("请输入有效的 11 位手机号");
    return;
  }
  phoneError.textContent = "";
  trackEvent("phone_login_attempt", { phone: maskPhone(phone) });

  const accounts = getAccounts();
  const account = accounts.find((item) => item.phone === phone);
  if (account) {
    account.lastLoginAt = new Date().toISOString();
    saveAccounts(accounts);
    setCurrentAccount(account);
    trackEvent("phone_login_success", { phone: maskPhone(phone) });
    closePhoneLogin();
    showToast("欢迎回来，已为你登录");
    showPage("lobby");
    return;
  }

  pendingPhone = phone;
  trackEvent("phone_login_unknown", { phone: maskPhone(phone) });
  closePhoneLogin();
  beginRegistration("手机号");
  prefillPhone(phone);
}

function collectProfile() {
  return {
    nationality: document.getElementById("nationality").value,
    birthDate: `${document.getElementById("birthYear").value}-${document.getElementById("birthMonth").value}-${document.getElementById("birthDay").value}`,
    age: Number(document.getElementById("age").value),
    gender: selectedValues("gender")[0] ?? "",
    nickname: document.getElementById("nickname").value.trim(),
    region: `${document.getElementById("province").value} ${document.getElementById("city").value} ${document.getElementById("district").value}`,
    languages: selectedValues("languages"),
    hobbies: [...selectedValues("hobbies"), document.getElementById("customHobby").value.trim()].filter(Boolean),
    entertainment: selectedValues("entertainment")[0] ?? "",
    matchNationalities: selectedValues("matchNationalities"),
    matchActivity: document.getElementById("matchActivity").value,
    matchGender: selectedValues("matchGender")[0] ?? "",
    matchAge: `${document.getElementById("matchAgeMin").value}-${document.getElementById("matchAgeMax").value}`,
    contactType: document.getElementById("contactType").value,
    contactValue: document.getElementById("contactValue").value.trim(),
  };
}

function persistRegistration() {
  const profile = collectProfile();
  const publicId = generatePublicId();
  const account = {
    id: `acc_${Date.now().toString(36)}`,
    publicId,
    phone: profile.contactType === "手机号" ? profile.contactValue : (pendingPhone ?? null),
    ...profile,
    createdAt: new Date().toISOString(),
    lastLoginAt: new Date().toISOString(),
  };

  const accounts = getAccounts().filter((item) => item.phone !== account.phone);
  accounts.push(account);
  saveAccounts(accounts);
  setCurrentAccount(account);
  // 注册时填写的匹配条件直接成为匹配偏好，速配与推荐搭子都按它来
  savePreferences(preferencesFromProfile(account));
  return account;
}

function generatePublicId() {
  const accounts = getAccounts();
  let publicId;
  do {
    publicId = String(Math.floor(100000 + Math.random() * 900000));
  } while (accounts.some((account) => account.publicId === publicId));
  return publicId;
}

function restoreReturningSession() {
  const current = getCurrentAccount();
  const lastAccount = current ?? getAccounts().slice(-1)[0];
  if (!lastAccount) return;
  if (!lastAccount.publicId) {
    lastAccount.publicId = generatePublicId();
    const accounts = getAccounts();
    const index = accounts.findIndex((account) => account.id === lastAccount.id);
    if (index >= 0) accounts[index] = lastAccount;
    else accounts.push(lastAccount);
    saveAccounts(accounts);
  }
  setCurrentAccount(lastAccount);
  trackEvent("session_restored", {
    accountId: lastAccount.id,
    phone: maskPhone(lastAccount.phone),
  });
  showPage("lobby");
}

function setLanguage(language) {
  if (language !== "zh-CN" && !translations[language]) return;
  currentLanguage = language;
  writeJson(languageKey, language);
  const direction = language === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = language;
  document.documentElement.dir = direction;
  Object.values(pages).forEach((page) => {
    page.lang = language;
    page.dir = direction;
  });
  localizeTree(document.documentElement);
  updateMultiSelectLabel();
  refreshLobbyFilters?.();
  refreshMatchPreferenceSummary();
  refreshLobbyRecommendations?.();

  const contactType = document.getElementById("contactType").value;
  const contact = contactConfig[contactType];
  setLocalizedPlaceholder(
    document.getElementById("contactValue"),
    contact ? contact.placeholder : "请先选择联系方式类型"
  );
}

function setError(fieldName, message) {
  const field = document.querySelector(`[data-field="${fieldName}"]`);
  if (!field) return;
  field.classList.toggle("has-error", Boolean(message));
  const error = field.querySelector(".field-error");
  if (error) error.textContent = translateSource(message);
}

function clearErrorOnEdit() {
  form.addEventListener("input", (event) => {
    const field = event.target.closest(".field");
    if (field) setError(field.dataset.field, "");
  });
  form.addEventListener("change", (event) => {
    const field = event.target.closest(".field");
    if (field) setError(field.dataset.field, "");
  });
}

function showToast(message, values = {}) {
  clearTimeout(toastTimer);
  toast.textContent = Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, value),
    translateSource(message)
  );
  toast.classList.add("show");
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
}

function fillSelect(select, values, placeholder) {
  select.innerHTML = "";
  const placeholderOption = document.createElement("option");
  placeholderOption.value = "";
  placeholderOption.textContent = placeholder;
  select.appendChild(placeholderOption);
  values.forEach((value) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  localizeTree(select);
}

function initializeSelectors() {
  const currentYear = new Date().getFullYear();
  const years = [];
  for (let year = currentYear - 18; year >= currentYear - 80; year -= 1) years.push(String(year));
  fillSelect(document.getElementById("birthYear"), years, "年");
  fillSelect(document.getElementById("birthMonth"), Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, "0")), "月");
  fillSelect(document.getElementById("birthDay"), Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0")), "日");
  fillSelect(document.getElementById("matchAgeMin"), Array.from({ length: 18 }, (_, i) => String(i + 18)), "最低年龄");
  fillSelect(document.getElementById("matchAgeMax"), Array.from({ length: 18 }, (_, i) => String(i + 18)), "最高年龄");
  fillSelect(document.getElementById("province"), Object.keys(regionData), "请选择省份");
}

function updateBirthDays() {
  const year = Number(document.getElementById("birthYear").value);
  const month = Number(document.getElementById("birthMonth").value);
  const daySelect = document.getElementById("birthDay");
  const selectedDay = daySelect.value;
  const daysInMonth = year && month ? new Date(year, month, 0).getDate() : 31;
  fillSelect(daySelect, Array.from({ length: daysInMonth }, (_, i) => String(i + 1).padStart(2, "0")), "日");
  if (Number(selectedDay) <= daysInMonth) daySelect.value = selectedDay;
}

function updateAge() {
  const year = Number(document.getElementById("birthYear").value);
  const month = Number(document.getElementById("birthMonth").value);
  const day = Number(document.getElementById("birthDay").value);
  const ageInput = document.getElementById("age");

  if (!year || !month || !day) {
    ageInput.value = "";
    return;
  }

  const today = new Date();
  let age = today.getFullYear() - year;
  const birthdayPassed = today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day);
  if (!birthdayPassed) age -= 1;
  ageInput.value = String(age);
}

function updateCities() {
  const province = document.getElementById("province").value;
  const citySelect = document.getElementById("city");
  const districtSelect = document.getElementById("district");
  const cities = province ? Object.keys(regionData[province]) : [];
  fillSelect(citySelect, cities, "请选择城市");
  fillSelect(districtSelect, [], "请选择区县");
  citySelect.disabled = !province;
  districtSelect.disabled = true;
}

function updateDistricts() {
  const province = document.getElementById("province").value;
  const city = document.getElementById("city").value;
  const districtSelect = document.getElementById("district");
  const districts = province && city ? regionData[province][city] : [];
  fillSelect(districtSelect, districts, "请选择区县");
  districtSelect.disabled = !city;
}

function selectRegion(province, city, district) {
  const provinceSelect = document.getElementById("province");
  provinceSelect.value = province;
  updateCities();
  document.getElementById("city").value = city;
  updateDistricts();
  document.getElementById("district").value = district;
}

function setupContactType() {
  const typeSelect = document.getElementById("contactType");
  const valueInput = document.getElementById("contactValue");
  typeSelect.addEventListener("change", () => {
    const config = contactConfig[typeSelect.value];
    valueInput.value = "";
    valueInput.disabled = !config;
    setLocalizedPlaceholder(valueInput, config ? config.placeholder : "请先选择联系方式类型");
    if (config) valueInput.focus();
  });
}

function selectedValues(name) {
  return [...form.querySelectorAll(`input[name="${name}"]:checked`)].map((input) => input.value);
}

function validateForm() {
  const validations = [];
  const nationality = document.getElementById("nationality").value;
  const birthYear = document.getElementById("birthYear").value;
  const birthMonth = document.getElementById("birthMonth").value;
  const birthDay = document.getElementById("birthDay").value;
  const age = document.getElementById("age").value;
  const gender = form.querySelector('input[name="gender"]:checked');
  const nickname = document.getElementById("nickname").value.trim();
  const province = document.getElementById("province").value;
  const city = document.getElementById("city").value;
  const district = document.getElementById("district").value;
  const languages = selectedValues("languages");
  const hobbies = selectedValues("hobbies");
  const customHobby = document.getElementById("customHobby").value.trim();
  const entertainment = form.querySelector('input[name="entertainment"]:checked');
  const matchNationalities = selectedValues("matchNationalities");
  const matchActivity = document.getElementById("matchActivity").value;
  const matchGender = form.querySelector('input[name="matchGender"]:checked');
  const matchAgeMin = document.getElementById("matchAgeMin").value;
  const matchAgeMax = document.getElementById("matchAgeMax").value;
  const contactType = document.getElementById("contactType").value;
  const contactValue = document.getElementById("contactValue").value.trim();

  validations.push(["nationality", !nationality ? "此项为必填" : ""]);
  validations.push(["birthDate", !birthYear || !birthMonth || !birthDay ? "此项为必填" : ""]);

  let ageMessage = "";
  if (birthYear && birthMonth && birthDay && (!Number.isInteger(Number(age)) || Number(age) < 18 || Number(age) > 35)) {
    ageMessage = "年龄需在 18-35 岁之间";
  }
  validations.push(["age", ageMessage]);
  validations.push(["gender", !gender ? "此项为必填" : ""]);

  let nicknameMessage = "";
  const nicknameLength = Array.from(nickname).length;
  if (!nickname) {
    nicknameMessage = "此项为必填";
  } else if (nicknameLength < 2 || nicknameLength > 12) {
    nicknameMessage = "昵称需为 2-12 个字符";
  } else if (!/^[\p{L}\p{N} ]+$/u.test(nickname)) {
    nicknameMessage = "昵称不能包含特殊符号";
  }
  validations.push(["nickname", nicknameMessage]);
  validations.push(["region", !province || !city || !district ? "此项为必填" : ""]);
  validations.push(["languages", languages.length ? "" : "此项为必填"]);
  validations.push(["hobbies", hobbies.length || customHobby ? "" : "此项为必填"]);
  validations.push(["entertainment", !entertainment ? "此项为必填" : ""]);
  validations.push(["matchNationalities", matchNationalities.length ? "" : "此项为必填"]);
  validations.push(["matchActivity", !matchActivity ? "此项为必填" : ""]);
  validations.push(["matchGender", !matchGender ? "此项为必填" : ""]);

  let rangeMessage = "";
  if (!matchAgeMin || !matchAgeMax) {
    rangeMessage = "此项为必填";
  } else if (Number(matchAgeMin) > Number(matchAgeMax)) {
    rangeMessage = "最低年龄不能高于最高年龄";
  }
  validations.push(["matchAge", rangeMessage]);

  let contactMessage = "";
  if (!contactType || !contactValue) {
    contactMessage = "此项为必填";
  } else if (!contactConfig[contactType].pattern.test(contactValue)) {
    contactMessage = contactConfig[contactType].message;
  }
  validations.push(["contact", contactMessage]);

  validations.forEach(([fieldName, message]) => setError(fieldName, message));

  const firstInvalid = validations.find(([, message]) => message);
  if (firstInvalid) {
    const field = document.querySelector(`[data-field="${firstInvalid[0]}"]`);
    field?.scrollIntoView({ behavior: "smooth", block: "center" });
    field?.querySelector("input:not([type=hidden]), select, button")?.focus({ preventScroll: true });
    return false;
  }
  return true;
}

function resetRegistrationForm() {
  form.reset();
  document.querySelectorAll(".field.has-error").forEach((field) => setError(field.dataset.field, ""));
  document.getElementById("nicknameCount").textContent = "0 / 12";
  document.getElementById("contactValue").disabled = true;
  setLocalizedPlaceholder(document.getElementById("contactValue"), "请先选择联系方式类型");
  updateCities();
  submitButton.disabled = true;
  updateMultiSelectLabel();
  document.querySelector(".multi-select-menu").hidden = true;
  document.getElementById("nationalityTrigger").setAttribute("aria-expanded", "false");
}

function openLocationModal() {
  locationModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("allowLocation").focus(), 50);
}

function closeLocationModal() {
  locationModal.classList.add("hidden");
  document.body.style.overflow = "";
}

function showSuccess() {
  successModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  clearTimeout(redirectTimer);
  redirectTimer = setTimeout(() => {
    successModal.classList.add("hidden");
    document.body.style.overflow = "";
    showPage("lobby");
  }, 2000);
}

function updateMultiSelectLabel() {
  const trigger = document.getElementById("nationalityTrigger");
  const valueLabel = trigger.querySelector(".multi-select-value");
  const selectedLabels = [...document.querySelectorAll('input[name="matchNationalities"]:checked')]
    .map((input) => input.parentElement.querySelector("span").textContent);
  const separator = currentLanguage === "ar" ? "، " : currentLanguage === "en" ? ", " : "、";
  valueLabel.textContent = selectedLabels.length
    ? selectedLabels.join(separator)
    : translateSource("请选择国籍");
  trigger.classList.toggle("has-value", selectedLabels.length > 0);
}

function setupMultiSelect() {
  const trigger = document.getElementById("nationalityTrigger");
  const menu = document.getElementById("nationalityMenu");

  trigger.addEventListener("click", () => {
    const isOpen = trigger.getAttribute("aria-expanded") === "true";
    trigger.setAttribute("aria-expanded", String(!isOpen));
    menu.hidden = isOpen;
  });

  menu.addEventListener("change", () => {
    updateMultiSelectLabel();
  });

  document.addEventListener("click", (event) => {
    if (!trigger.parentElement.contains(event.target)) {
      trigger.setAttribute("aria-expanded", "false");
      menu.hidden = true;
    }
  });
}

function openPolicy(title) {
  document.getElementById("policyModalTitle").textContent = translateSource(title);
  policyModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closePolicy() {
  policyModal.classList.add("hidden");
  document.body.style.overflow = "";
}

function setupMatchPreferences() {
  const ageMin = document.getElementById("preferenceAgeMin");
  const ageMax = document.getElementById("preferenceAgeMax");
  fillSelect(ageMin, Array.from({ length: 18 }, (_, i) => String(i + 18)), "最低年龄");
  fillSelect(ageMax, Array.from({ length: 18 }, (_, i) => String(i + 18)), "最高年龄");

  document.getElementById("adjustPreference").addEventListener("click", openPreferenceModal);
  document.getElementById("preferenceClose").addEventListener("click", closePreferenceModal);
  document.getElementById("preferenceCancel").addEventListener("click", closePreferenceModal);

  preferenceForm.addEventListener("change", (event) => {
    if (event.target.name.startsWith("preferenceAge")) setError("preferenceAge", "");
  });

  preferenceForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const min = Number(ageMin.value);
    const max = Number(ageMax.value);
    if (min > max) {
      setError("preferenceAge", "最低年龄不能高于最高年龄");
      return;
    }

    const preferences = {
      min,
      max,
      gender: preferenceForm.querySelector('input[name="preferenceGender"]:checked')?.value ?? "不限",
      activity: document.getElementById("preferenceActivity").value || "不限",
      nationalities: [...preferenceForm.querySelectorAll('input[name="preferenceNationalities"]:checked')].map((input) => input.value),
    };
    savePreferences(preferences);
    closePreferenceModal();
    showToast("匹配偏好已更新");
  });
}

const preferenceDefaults = { min: 18, max: 35, gender: "不限", activity: "不限", nationalities: [] };

// 注册时选择的“欧洲国家/北美国家”等分组，需要展开成具体国家才能和用户资料比对
const nationalityGroups = {
  欧洲国家: ["英国", "法国", "德国", "意大利", "西班牙", "葡萄牙", "俄罗斯", "挪威"],
  北美国家: ["美国", "加拿大", "墨西哥"],
  其他国家: ["澳大利亚", "新西兰", "巴西", "南非", "阿联酋", "印度", "泰国", "马来西亚", "印度尼西亚", "新加坡"],
};

function expandNationalities(list) {
  const expanded = new Set();
  (list ?? []).forEach((value) => {
    if (nationalityGroups[value]) nationalityGroups[value].forEach((item) => expanded.add(item));
    else if (value) expanded.add(value);
  });
  return expanded;
}

function normalizePreferences(raw) {
  const merged = { ...preferenceDefaults, ...(raw ?? {}) };
  if (!Array.isArray(merged.nationalities)) merged.nationalities = [];
  if (!merged.activity) merged.activity = "不限";
  return merged;
}

// 娱乐方式 → 兴趣分组，用于“我选了唱歌就别推游戏”的一致性判断
const entertainmentGroups = {
  闲聊: "聊天",
  聊天: "聊天",
  组队游戏: "游戏",
  游戏: "游戏",
  唱歌: "唱歌",
  视频互动: "影视",
  一起看直播: "直播",
};

function entertainmentGroupOf(value) {
  return entertainmentGroups[value] ?? null;
}

// 报名资料 → 匹配偏好：注册时填过的国家/年龄/性别/娱乐方式直接成为默认偏好
function preferencesFromProfile(profile) {
  const [min, max] = String(profile?.matchAge ?? "").split("-").map((value) => Number(value));
  return normalizePreferences({
    min: Number.isFinite(min) && min ? min : preferenceDefaults.min,
    max: Number.isFinite(max) && max ? max : preferenceDefaults.max,
    gender: profile?.matchGender || "不限",
    activity: profile?.matchActivity || "不限",
    nationalities: Array.isArray(profile?.matchNationalities) ? profile.matchNationalities : [],
  });
}

function loadStoredPreferences() {
  try {
    return normalizePreferences(JSON.parse(localStorage.getItem(matchPreferencesKey)) ?? {});
  } catch {
    return { ...preferenceDefaults };
  }
}

function savePreferences(preferences) {
  writeJson(matchPreferencesKey, normalizePreferences(preferences));
  refreshMatchPreferenceSummary();
  refreshLobbyRecommendations?.();
}

function refreshMatchPreferenceSummary() {
  const pills = document.getElementById("matchPreferencePills");
  if (!pills) return;
  const preferences = loadStoredPreferences();
  const countries = [...expandNationalities(preferences.nationalities)];
  const rows = [
    ["目标国家", countries.length ? countries.map((name) => translateSource(name)).join(" / ") : "不限"],
    ["娱乐类型", preferences.activity],
    ["年龄区间", `${preferences.min} - ${preferences.max}`],
    ["目标性别", preferences.gender],
  ];
  pills.innerHTML = rows
    .map(([label, value]) => `<span class="pref-pill"><b>${translateSource(label)}</b><i>${translateSource(value)}</i></span>`)
    .join("");
}

function openPreferenceModal() {
  const preferences = loadStoredPreferences();
  preferenceForm.reset();
  document.getElementById("preferenceAgeMin").value = String(preferences.min);
  document.getElementById("preferenceAgeMax").value = String(preferences.max);
  const gender = preferenceForm.querySelector(`input[name="preferenceGender"][value="${preferences.gender}"]`);
  if (gender) gender.checked = true;
  document.getElementById("preferenceActivity").value = preferences.activity === "不限" ? "" : preferences.activity;
  const countries = expandNationalities(preferences.nationalities);
  preferenceForm.querySelectorAll('input[name="preferenceNationalities"]').forEach((input) => {
    input.checked = countries.has(input.value);
  });
  setError("preferenceAge", "");
  preferenceModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  setTimeout(() => document.getElementById("preferenceSave").focus(), 50);
}

function closePreferenceModal() {
  preferenceModal.classList.add("hidden");
  document.body.style.overflow = "";
}

// ---- 推荐搭子：按注册时选的兴趣/娱乐方式/国家/年龄/性别打分排序 ----
const partnerInterestGroups = {
  游戏: ["游戏", "组队游戏", "电竞", "手游", "主机"],
  唱歌: ["唱歌", "音乐", "听歌", "K歌", "翻唱"],
  聊天: ["聊天", "闲聊", "唠嗑"],
  影视: ["影视", "动漫", "追剧", "电影"],
  直播: ["直播", "看直播", "主播"],
  运动: ["运动", "健身", "跑步", "篮球"],
  旅行: ["旅行", "旅游", "摄影", "徒步"],
};

function interestGroupsOf(terms) {
  const groups = new Set();
  (terms ?? []).filter(Boolean).forEach((term) => {
    Object.entries(partnerInterestGroups).forEach(([group, aliases]) => {
      if (aliases.some((alias) => String(term).includes(alias))) groups.add(group);
    });
  });
  return groups;
}

function buildRecommendationContext() {
  const account = getCurrentAccount() ?? {};
  const preferences = loadStoredPreferences();
  const terms = [...(account.hobbies ?? []), account.entertainment, account.matchActivity, preferences.activity];
  return {
    interests: interestGroupsOf(terms),
    activityGroup: entertainmentGroupOf(preferences.activity),
    countries: expandNationalities(preferences.nationalities),
    ageMin: preferences.min,
    ageMax: preferences.max,
    gender: preferences.gender,
    languages: (account.languages ?? []).filter(Boolean),
  };
}

function partnerCardInfo(card) {
  if (card.dataset.partnerInfo) {
    try {
      return JSON.parse(card.dataset.partnerInfo);
    } catch {
      /* 解析失败则重新从 DOM 读取 */
    }
  }
  const tags = [...card.querySelectorAll(".partner-tags span")].map((node) => node.textContent.trim());
  const info = {
    tags,
    languages: tags.filter((tag) => /语$/.test(tag)),
    interests: [...interestGroupsOf([...tags, card.dataset.partnerCategory ?? ""])],
    age: Number(card.querySelector(".partner-age span")?.textContent) || 0,
    country: card.querySelector(".flag")?.getAttribute("title") ?? "",
    gender: card.dataset.partnerGender ?? "",
    online: card.dataset.online === "true",
  };
  card.dataset.partnerInfo = JSON.stringify(info);
  return info;
}

function renderPartnerBadge(card, percent, matchedInterests = [], matchedLanguages = []) {
  let badge = card.querySelector(".match-badge");
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "match-badge";
    card.appendChild(badge);
  }
  badge.textContent = `${percent}%`;
  const reasons = [...new Set([...matchedInterests, ...matchedLanguages].map((item) => translateSource(item)))];
  badge.title = `${translateSource("匹配度")} ${percent}%${reasons.length ? ` · ${reasons.join(" / ")}` : ""}`;
}

function applyPartnerRecommendations() {
  const grid = document.querySelector(".partner-grid");
  if (!grid) return;
  const context = buildRecommendationContext();
  const scored = [...grid.querySelectorAll(".partner-card")].map((card) => {
    const info = partnerCardInfo(card);
    const groups = new Set(info.interests ?? []);
    const matchedInterests = [...groups].filter((group) => context.interests.has(group));
    const matchedLanguages = info.languages.filter((lang) => context.languages.includes(lang));
    let score = matchedInterests.length * 3 + matchedLanguages.length * 2;
    if (context.activityGroup && groups.has(context.activityGroup)) score += 4;
    if (context.countries.size && context.countries.has(info.country)) score += 4;
    if (info.age >= context.ageMin && info.age <= context.ageMax) score += 2;
    if (context.gender !== "不限" && info.gender === context.gender) score += 3;
    if (info.online) score += 1;
    return { card, info, groups, score, matchedInterests, matchedLanguages };
  });

  const passes = (item, ignored) => {
    if (!ignored.has("gender") && context.gender !== "不限" && item.info.gender && item.info.gender !== context.gender) return false;
    if (!ignored.has("age") && (item.info.age < context.ageMin || item.info.age > context.ageMax)) return false;
    if (!ignored.has("country") && context.countries.size && !context.countries.has(item.info.country)) return false;
    if (!ignored.has("activity") && context.activityGroup && !item.groups.has(context.activityGroup)) return false;
    return true;
  };

  // 严格按偏好筛；若一个都不剩，依次放宽国家、娱乐方式，避免出现空列表
  let ignored = new Set();
  let picked = scored.filter((item) => passes(item, ignored));
  if (!picked.length) {
    ignored = new Set(["country"]);
    picked = scored.filter((item) => passes(item, ignored));
  }
  if (!picked.length) {
    ignored = new Set(["country", "activity"]);
    picked = scored.filter((item) => passes(item, ignored));
  }
  if (!picked.length) {
    ignored = new Set(["country", "activity", "age"]);
    picked = scored.filter((item) => passes(item, ignored));
  }

  picked.sort((a, b) => b.score - a.score).forEach((item) => {
    item.card.dataset.recommended = "true";
    item.card.hidden = false;
    const percent = Math.max(35, Math.min(99, Math.round((item.score / 27) * 100)));
    renderPartnerBadge(item.card, percent, item.matchedInterests, item.matchedLanguages);
    grid.appendChild(item.card);
  });

  scored.filter((item) => !picked.includes(item)).forEach((item) => {
    item.card.dataset.recommended = "false";
    item.card.hidden = true;
    item.card.querySelector(".match-badge")?.remove();
    grid.appendChild(item.card);
  });
}

function setupLobby() {
  const tabs = [...document.querySelectorAll("[data-lobby-tab]")];
  const panels = {
    match: document.getElementById("lobbyMatch"),
    rooms: document.getElementById("lobbyRooms"),
    partners: document.getElementById("lobbyPartners"),
  };
  const search = document.getElementById("lobbySearch");
  const suggest = document.getElementById("lobbySearchSuggest");
  const roomCards = [...document.querySelectorAll(".room-card")];
  const partnerCards = [...document.querySelectorAll(".partner-card")];

  function activateLobbyTab(name) {
    if (name === "rooms") trackEvent("room_hall_view");
    tabs.forEach((tab) => {
      const active = tab.dataset.lobbyTab === name;
      tab.classList.toggle("active", active);
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    Object.entries(panels).forEach(([panelName, panel]) => {
      panel.hidden = panelName !== name;
    });
    updateLobbyEmptyStates();
  }

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateLobbyTab(tab.dataset.lobbyTab));
  });

  // 键盘操作标签页：左右方向键切换，Home/End 跳到首尾（RTL 下方向反转）
  const tablist = document.querySelector(".lobby-tabs");
  tablist?.addEventListener("keydown", (event) => {
    const current = tabs.indexOf(document.activeElement);
    if (current === -1) return;
    const rtl = document.documentElement.dir === "rtl";
    const forward = rtl ? -1 : 1;
    let next = null;
    if (event.key === "ArrowRight") next = (current + forward + tabs.length) % tabs.length;
    else if (event.key === "ArrowLeft") next = (current - forward + tabs.length) % tabs.length;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = tabs.length - 1;
    if (next === null) return;
    event.preventDefault();
    activateLobbyTab(tabs[next].dataset.lobbyTab);
    tabs[next].focus();
  });

  document.querySelectorAll("[data-room-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-room-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      applyLobbyFilters();
    });
  });

  document.querySelectorAll(".room-card .join-button").forEach((button) => {
    button.addEventListener("click", () => {
      const card = button.closest(".room-card");
      const roomId = card.dataset.roomId ?? "unknown";
      const roomNumber = card.dataset.roomNumber ?? "";
      const title = card.querySelector("h3")?.textContent ?? "";
      const peer = matchUsers.find((user) => user.id === card.dataset.roomPeer) ?? matchUsers[0];
      trackEvent("room_join", { roomId, roomNumber, roomTitle: title });
      showToast(`${translateSource("已进入房间")} #${roomNumber}`);
      enterVoiceRoom(peer);
    });
  });

  document.querySelectorAll("[data-partner-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll("[data-partner-filter]").forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      applyLobbyFilters();
    });
  });

  let activeSuggestIndex = -1;

  function closeSearchSuggest() {
    suggest.hidden = true;
    search.setAttribute("aria-expanded", "false");
    search.removeAttribute("aria-activedescendant");
    activeSuggestIndex = -1;
  }

  function setActiveSuggest(index) {
    const items = [...suggest.querySelectorAll("button:not([disabled])")];
    if (!items.length) return;
    activeSuggestIndex = (index + items.length) % items.length;
    items.forEach((item, itemIndex) => {
      const active = itemIndex === activeSuggestIndex;
      item.classList.toggle("active", active);
      item.setAttribute("aria-selected", String(active));
      if (active) {
        search.setAttribute("aria-activedescendant", item.id);
        item.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function renderSearchSuggest(query) {
    const normalized = query.trim().toLowerCase();
    activeSuggestIndex = -1;
    search.removeAttribute("aria-activedescendant");
    if (!normalized) {
      closeSearchSuggest();
      return;
    }
    const rooms = roomCards.filter((card) =>
      (card.dataset.roomNumber ?? "").includes(normalized) ||
      card.querySelector("h3")?.textContent.toLowerCase().includes(normalized)
    ).slice(0, 4);
    const profiles = window.searchProfiles?.(normalized) ?? [];
    const items = [
      ...rooms.map((card) => `
        <button type="button" role="option" tabindex="-1" aria-selected="false" data-suggest-room="${card.dataset.roomNumber}">
          <span>#${card.dataset.roomNumber}</span>
          <span>${card.querySelector("h3")?.textContent}</span>
          <small>${translateSource("房间")}</small>
        </button>
      `),
      ...profiles.map((profile) => `
        <button type="button" role="option" tabindex="-1" aria-selected="false" data-suggest-user="${profile.id}">
          <span>${profile.flag} ${profile.name}</span>
          <span>ID: ${profile.publicId}</span>
          <small>${translateSource("用户")}</small>
        </button>
      `),
    ];
    suggest.innerHTML = items.join("") || `<button type="button" role="option" disabled>${translateSource("未找到匹配结果")}</button>`;
    [...suggest.querySelectorAll("button")].forEach((button, index) => {
      button.id = `lobbySuggestOption${index}`;
    });
    suggest.hidden = false;
    search.setAttribute("aria-expanded", "true");
  }

  search.addEventListener("input", () => {
    applyLobbyFilters();
    renderSearchSuggest(search.value);
  });
  search.addEventListener("blur", () => setTimeout(closeSearchSuggest, 160));
  suggest.addEventListener("click", (event) => {
    const roomButton = event.target.closest("[data-suggest-room]");
    if (roomButton) {
      const number = roomButton.dataset.suggestRoom;
      document.querySelector('[data-lobby-tab="rooms"]').click();
      search.value = number;
      applyLobbyFilters();
      closeSearchSuggest();
      const card = roomCards.find((item) => item.dataset.roomNumber === number);
      card?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const userButton = event.target.closest("[data-suggest-user]");
    if (userButton) {
      closeSearchSuggest();
      window.showUserInfo?.(userButton.dataset.suggestUser);
    }
  });
  search.addEventListener("keydown", (event) => {
    if (!suggest.hidden) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setActiveSuggest(activeSuggestIndex + 1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setActiveSuggest(activeSuggestIndex - 1);
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        closeSearchSuggest();
        return;
      }
      if (event.key === "Enter" && activeSuggestIndex >= 0) {
        event.preventDefault();
        suggest.querySelectorAll("button:not([disabled])")[activeSuggestIndex]?.click();
        return;
      }
    }
    if (event.key !== "Enter") return;
    event.preventDefault();
    const query = search.value.trim();
    if (!query) return;
    const room = [...document.querySelectorAll(".room-card")].find((card) => card.dataset.roomNumber === query);
    if (room) {
      document.querySelector('[data-lobby-tab="rooms"]').click();
      search.value = query;
      applyLobbyFilters();
      room.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const profile = window.findProfileByQuery?.(query);
    if (profile) {
      window.showUserInfo?.(profile.id);
      return;
    }
    showToast(translateSource("未找到匹配结果"));
  });

  const roomGrid = document.querySelector(".room-grid");
  const partnerGrid = document.querySelector(".partner-grid");
  const emptyStates = new Map();

  // 筛选结果为空时给出占位提示，避免整片空白
  function updateEmptyState(grid, visibleCount) {
    if (!grid) return;
    let node = emptyStates.get(grid);
    if (!node) {
      node = document.createElement("p");
      node.className = "lobby-empty";
      node.setAttribute("role", "status");
      emptyStates.set(grid, node);
    }
    if (visibleCount === 0) {
      node.textContent = translateSource("未找到匹配结果");
      if (!node.isConnected) grid.appendChild(node);
    } else if (node.isConnected) {
      node.remove();
    }
  }

  function updateLobbyEmptyStates() {
    updateEmptyState(roomGrid, roomCards.filter((card) => !card.hidden).length);
    updateEmptyState(partnerGrid, partnerCards.filter((card) => !card.hidden).length);
  }

  function applyLobbyFilters() {
    const query = search.value.trim().toLowerCase();
    const roomFilter = document.querySelector("[data-room-filter].active")?.dataset.roomFilter ?? "全部";
    const partnerFilter = document.querySelector("[data-partner-filter].active")?.dataset.partnerFilter ?? "全部";

    roomCards.forEach((card) => {
      const matchesRoom = roomFilter === "全部" || card.dataset.roomCategory === roomFilter;
      const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
      card.hidden = !(matchesRoom && matchesQuery);
    });

    partnerCards.forEach((card) => {
      const recommended = card.dataset.recommended !== "false";
      // 用户主动点具体分类时按分类展示，不再受推荐过滤限制
      const forcedCategory = partnerFilter !== "全部" && partnerFilter !== "在线";
      const matchesFilter = partnerFilter === "全部" ||
        (partnerFilter === "在线" && card.dataset.online === "true") ||
        card.dataset.partnerCategory === partnerFilter;
      const matchesQuery = !query || card.textContent.toLowerCase().includes(query);
      const allowed = forcedCategory || recommended;
      card.hidden = !(allowed && matchesFilter && matchesQuery);
    });

    updateLobbyEmptyStates();
  }

  refreshLobbyFilters = applyLobbyFilters;
  refreshLobbyRecommendations = () => {
    applyPartnerRecommendations();
    applyLobbyFilters();
  };
  applyPartnerRecommendations();
  applyLobbyFilters();
}

function updateLobbyAvatar(account) {
  const button = document.getElementById("openProfile");
  if (!button) return;
  button.querySelectorAll("img").forEach((image) => image.remove());
  const text = button.querySelector(".lobby-avatar-text");

  if (account?.avatar) {
    const image = document.createElement("img");
    image.src = account.avatar;
    image.alt = account.nickname ?? "头像";
    image.className = "lobby-avatar-image";
    button.insertBefore(image, text);
    if (text) text.style.display = "none";
  } else if (text) {
    text.style.display = "";
    text.textContent = Array.from(account?.nickname ?? "Y")[0] ?? "Y";
  }
}

function updateProfileCities() {
  const province = document.getElementById("profileProvince").value;
  const citySelect = document.getElementById("profileCity");
  const districtSelect = document.getElementById("profileDistrict");
  const cities = province ? Object.keys(regionData[province] ?? {}) : [];
  fillSelect(citySelect, cities, "请选择城市");
  fillSelect(districtSelect, [], "请选择区县");
  citySelect.disabled = !province;
  districtSelect.disabled = true;
}

function updateProfileDistricts() {
  const province = document.getElementById("profileProvince").value;
  const city = document.getElementById("profileCity").value;
  const districtSelect = document.getElementById("profileDistrict");
  const districts = province && city ? regionData[province][city] ?? [] : [];
  fillSelect(districtSelect, districts, "请选择区县");
  districtSelect.disabled = !city;
}

function setProfileRegion(regionText) {
  if (!regionText) return;
  const [province, city, district] = String(regionText).split(" ");
  if (!province || !regionData[province]) return;
  const provinceSelect = document.getElementById("profileProvince");
  provinceSelect.value = province;
  updateProfileCities();
  document.getElementById("profileCity").value = city || "";
  updateProfileDistricts();
  document.getElementById("profileDistrict").value = district || "";
}

function setProfileAvatar(source, isSelected) {
  profileAvatarSource = source;
  document.getElementById("profileAvatarPreview").src = source;
  document.querySelectorAll(".avatar-choice").forEach((choice) => {
    choice.classList.toggle("selected", isSelected && choice.dataset.defaultAvatar === source);
  });
}

function handleAvatarUpload(file) {
  if (!file || !file.type.startsWith("image/")) return;
  const reader = new FileReader();
  reader.onload = () => {
    const image = new Image();
    image.onload = () => {
      const size = 256;
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const scale = Math.max(size / image.width, size / image.height);
      const width = image.width * scale;
      const height = image.height * scale;
      canvas.getContext("2d").drawImage(
        image,
        (size - width) / 2,
        (size - height) / 2,
        width,
        height
      );
      setProfileAvatar(canvas.toDataURL("image/jpeg", 0.85), false);
    };
    image.src = reader.result;
  };
  reader.readAsDataURL(file);
}

function openProfileEditor() {
  const account = getCurrentAccount() ?? getAccounts().slice(-1)[0];
  if (account && !account.publicId) {
    account.publicId = generatePublicId();
    const accounts = getAccounts();
    const index = accounts.findIndex((item) => item.id === account.id);
    if (index >= 0) accounts[index] = account;
    else accounts.push(account);
    saveAccounts(accounts);
    setCurrentAccount(account);
  }
  document.getElementById("profilePublicId").textContent = account?.publicId ?? "—";
  setProfileAvatar(account?.avatar || "assets/avatars/avatar-1.svg", true);
  document.getElementById("profileSignature").value = account?.signature ?? "";
  document.getElementById("profileSignatureCount").textContent =
    `${Array.from(document.getElementById("profileSignature").value).length} / 80`;
  setProfileRegion(account?.region ?? "");

  const hobbies = account?.hobbies ?? [];
  document.querySelectorAll('input[name="profileHobbies"]').forEach((input) => {
    input.checked = hobbies.includes(input.value);
  });
  document.getElementById("profileCustomHobby").value =
    hobbies.find((hobby) => !document.querySelector(`input[name="profileHobbies"][value="${hobby}"]`)) ?? "";

  showPage("profile");
}

function saveProfile() {
  const account = getCurrentAccount() ?? getAccounts().slice(-1)[0];
  if (!account) return;
  const province = document.getElementById("profileProvince").value;
  const city = document.getElementById("profileCity").value;
  const district = document.getElementById("profileDistrict").value;
  if (!province || !city || !district) {
    showToast("请选择完整地区");
    return;
  }

  const fixedHobbies = [...document.querySelectorAll('input[name="profileHobbies"]:checked')].map((input) => input.value);
  const customHobby = document.getElementById("profileCustomHobby").value.trim();
  const hobbies = customHobby ? [...fixedHobbies, customHobby] : fixedHobbies;

  account.avatar = profileAvatarSource;
  account.signature = document.getElementById("profileSignature").value.trim();
  account.region = `${province} ${city} ${district}`;
  account.hobbies = hobbies;
  account.updatedAt = new Date().toISOString();

  const accounts = getAccounts();
  const index = accounts.findIndex((item) => item.id === account.id);
  if (index >= 0) accounts[index] = account;
  else accounts.push(account);
  saveAccounts(accounts);
  setCurrentAccount(account);
  showToast("个人资料已保存");
  showPage("lobby");
}

function setupProfileEditor() {
  fillSelect(document.getElementById("profileProvince"), Object.keys(regionData), "请选择省份");
  fillSelect(document.getElementById("profileCity"), [], "请选择城市");
  fillSelect(document.getElementById("profileDistrict"), [], "请选择区县");

  document.getElementById("profileBack").addEventListener("click", () => showPage("lobby"));
  document.getElementById("profileProvince").addEventListener("change", updateProfileCities);
  document.getElementById("profileCity").addEventListener("change", updateProfileDistricts);
  document.getElementById("profileSignature").addEventListener("input", (event) => {
    document.getElementById("profileSignatureCount").textContent =
      `${Array.from(event.target.value).length} / 80`;
  });
  document.getElementById("profileAvatarUpload").addEventListener("change", (event) => {
    handleAvatarUpload(event.target.files[0]);
  });
  document.getElementById("copyProfileId").addEventListener("click", () => {
    const publicId = document.getElementById("profilePublicId").textContent;
    navigator.clipboard?.writeText(publicId).then(() => showToast("ID 已复制"));
  });
  document.querySelectorAll(".avatar-choice").forEach((choice) => {
    choice.addEventListener("click", () => setProfileAvatar(choice.dataset.defaultAvatar, true));
  });
  document.getElementById("profileEditForm").addEventListener("submit", (event) => {
    event.preventDefault();
    saveProfile();
  });
}

function setupQuickMatch() {
  refreshMatchPreferenceSummary();
  document.getElementById("quickMatch").addEventListener("click", startQuickMatch);
}

// 速配条件不再让用户重复填写，直接读注册时选好的匹配偏好
function getQuickMatchCriteria() {
  const preferences = loadStoredPreferences();
  return {
    countries: expandNationalities(preferences.nationalities),
    activity: preferences.activity,
    activityGroup: entertainmentGroupOf(preferences.activity),
    ageMin: preferences.min,
    ageMax: preferences.max,
    gender: preferences.gender,
  };
}

// 模拟速配：先展示 loading，约 2.2 秒后返回结果，15 秒为兜底超时
function startQuickMatch() {
  if (matchTimer) return;
  const button = document.getElementById("quickMatch");
  button.classList.add("matching");
  button.querySelector(".match-button-label").textContent = translateSource("正在匹配…");
  button.querySelector(".match-button-go").textContent = translateSource("搜索中");

  // 15 秒超时模拟；正常情况下约 2.2 秒内从样本中返回结果
  matchTimer = setTimeout(() => {
    matchTimer = null;
    failQuickMatch();
  }, 15000);

  const criteria = getQuickMatchCriteria();
  trackEvent("quick_match_start", {
    country: [...criteria.countries].join(",") || "不限",
    activity: criteria.activity,
    ageMin: criteria.ageMin,
    ageMax: criteria.ageMax,
    gender: criteria.gender,
  });
  const candidates = matchUsers.filter((user) => {
    const countryOk = criteria.countries.size === 0 || criteria.countries.has(user.country);
    const activityOk = !criteria.activity || criteria.activity === "不限" ||
      user.activity === criteria.activity ||
      entertainmentGroupOf(user.activity) === criteria.activityGroup;
    const ageOk = user.age >= criteria.ageMin && user.age <= criteria.ageMax;
    const genderOk = criteria.gender === "不限" || user.gender === criteria.gender;
    const blockedOk = typeof isBlockedByName === "function" ? !isBlockedByName(user.name) : true;
    return countryOk && activityOk && ageOk && genderOk && blockedOk;
  });

  setTimeout(() => {
    clearTimeout(matchTimer);
    matchTimer = null;
    button.classList.remove("matching");
    button.querySelector(".match-button-label").textContent = translateSource("开始速配");
    button.querySelector(".match-button-go").textContent = "MATCH";

    if (!candidates.length) {
      failQuickMatch();
      return;
    }
    const user = candidates[Math.floor(Math.random() * candidates.length)];
    showMatchResult(user, true);
  }, 2200);
}

function failQuickMatch() {
  const button = document.getElementById("quickMatch");
  if (button) {
    button.classList.remove("matching");
    button.querySelector(".match-button-label").textContent = translateSource("开始速配");
    button.querySelector(".match-button-go").textContent = "MATCH";
  }
  showMatchResult(null, false);
}

function showMatchResult(user, success) {
  trackEvent(success ? "match_success" : "match_failed", {
    userId: user?.id ?? null,
    country: user?.country ?? null,
  });
  matchResultIcon.className = `match-result-icon ${success ? "success" : "failed"}`;
  matchResultIcon.innerHTML = success
    ? '<svg viewBox="0 0 24 24" fill="none"><path d="m6 12 4 4 8-8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'
    : '<svg viewBox="0 0 24 24" fill="none"><path d="M6 6l12 12M18 6 6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  matchResultTitle.textContent = translateSource(success ? "匹配成功" : "匹配失败");
  matchResultDescription.textContent = translateSource(
    success ? "已为你创建语音房间，即将进入" : "暂时没有找到合适的人，请重新筛选或稍后再试"
  );

  if (success && user) {
    matchResultUser.innerHTML = `
      <img src="${user.avatar}" alt="${user.name}">
      <div>
        <h3>${user.flag} ${user.name}</h3>
        <p>ID: ${user.publicId} · ${translateSource(user.country)} · ${user.age} ${translateSource("岁")} · ${translateSource(user.activity)}</p>
      </div>
    `;
    matchResultActions.innerHTML = `
      <button id="cancelMatch" class="modal-button secondary" type="button">${translateSource("取消")}</button>
      <button id="rematchFromSuccess" class="modal-button secondary" type="button">${translateSource("重新匹配")}</button>
      <button id="enterVoiceRoom" class="modal-button primary match-enter" type="button">${translateSource("进入语音房间")}</button>
    `;
    matchResultActions.querySelector("#enterVoiceRoom").addEventListener("click", () => {
      closeMatchResultModal();
      enterVoiceRoom(user);
    });
    matchResultActions.querySelector("#cancelMatch").addEventListener("click", () => {
      closeMatchResultModal();
      trackEvent("match_cancel", { userId: user.id });
      showPage("lobby");
    });
    matchResultActions.querySelector("#rematchFromSuccess").addEventListener("click", () => {
      closeMatchResultModal();
      trackEvent("match_rematch", { userId: user.id });
      startQuickMatch();
    });
  } else {
    matchResultUser.innerHTML = "";
    matchResultActions.innerHTML = `
      <button id="retryMatch" class="modal-button secondary" type="button">${translateSource("重新匹配")}</button>
      <button id="backToLobbyFromFail" class="modal-button primary" type="button">${translateSource("返回大厅")}</button>
    `;
    matchResultActions.querySelector("#retryMatch").addEventListener("click", () => {
      closeMatchResultModal();
      startQuickMatch();
    });
    matchResultActions.querySelector("#backToLobbyFromFail").addEventListener("click", () => {
      closeMatchResultModal();
      showPage("lobby");
    });
  }

  matchResultModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
}

function closeMatchResultModal() {
  matchResultModal.classList.add("hidden");
  document.body.style.overflow = "";
}

function enterVoiceRoom(user) {
  currentMatchedUser = user;
  micActive = false;
  speakerActive = true;
  voiceSessionStart = Date.now();
  voiceSessionMessages = 0;

  document.getElementById("voicePeerAvatar").src = user.avatar;
  document.getElementById("voicePeerName").textContent = user.name;
  document.getElementById("voicePeerMeta").innerHTML =
    `<span class="flag">${user.flag}</span><span>${translateSource(user.country)} · ${user.age} ${translateSource("岁")}</span>`;
  document.getElementById("voiceStageAvatar").src = user.avatar;
  document.getElementById("voiceStageName").textContent = user.name;
  document.getElementById("voiceStageMeta").textContent =
    `${translateSource(user.country)} · ${user.age} ${translateSource("岁")}`;
  document.getElementById("voiceMessages").innerHTML = "";
  document.getElementById("voiceOriginalText").textContent = translateSource("等待对方说话…");
  document.getElementById("voiceTranslatedText").textContent = translateSource("译文将显示在这里");
  setVoiceStatus(true);
  document.getElementById("micButton").classList.remove("active");
  document.getElementById("micButton").classList.add("muted");
  document.getElementById("micButton").setAttribute("aria-pressed", "false");
  document.getElementById("speakerButton").classList.add("active");
  document.getElementById("speakerButton").classList.remove("speaker-off");
  showPage("voice");
  setTimeout(presentPeerVoice, 700);
}

function setVoiceStatus(connected) {
  const status = document.getElementById("voiceStatus");
  status.querySelector("span").textContent = translateSource(connected ? "通话中" : "通话已结束");
  status.style.color = connected ? "#1f9e62" : "#9a9fc0";
  status.style.background = connected ? "#e9fbf1" : "#eceef6";
}

function addVoiceMessage(kind, text, note = "") {
  const wrapper = document.createElement("div");
  wrapper.className = `voice-message ${kind}`;
  const label = kind === "original"
    ? translateSource("原声")
    : kind === "self"
      ? translateSource("我")
      : translateSource("AI 翻译 Agent");
  wrapper.innerHTML = `
    <span class="voice-message-label">${label}</span>
    <div class="voice-bubble">${text}${note ? `<span class="agent-note">${note}</span>` : ""}</div>
  `;
  document.getElementById("voiceMessages").appendChild(wrapper);
  voiceSessionMessages += 1;
  wrapper.scrollIntoView({ behavior: "smooth", block: "end" });
}

function setVoiceSpeaking(active) {
  document.querySelector(".voice-interpreter")?.classList.toggle("speaking", active);
}

function playToneFallback() {
  try {
    const context = new AudioContext();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(420, context.currentTime);
    gain.gain.setValueAtTime(0.08, context.currentTime);
    oscillator.connect(gain).connect(context.destination);
    oscillator.start();
    setTimeout(() => oscillator.stop(), 420);
  } catch {
    // 无音频权限时静默降级
  }
}

function playVoiceTone() {
  try {
    const context = new AudioContext();
    context.resume?.();
    const notes = [262, 330, 392, 330];
    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + index * 0.13;
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.12);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + 0.13);
    });
  } catch {
    // 浏览器限制音频时保持静默
  }
}

function isSimultaneousAudioEnabled() {
  try {
    const settings = JSON.parse(localStorage.getItem("chatlink-settings")) ?? {};
    return settings.simultaneousAudio !== false;
  } catch {
    return true;
  }
}

function playVoiceText(text, language, onEnd) {
  if (!speakerActive) return;
  playVoiceTone();
  setVoiceSpeaking(true);
  if (!("speechSynthesis" in window)) {
    playToneFallback();
    setVoiceSpeaking(false);
    onEnd?.();
    return;
  }

  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = language || currentLanguage;
  utterance.rate = 1;
  const voices = window.speechSynthesis.getVoices();
  const preferred = voices.find((voice) => voice.lang?.toLowerCase().startsWith(utterance.lang.slice(0, 2)));
  if (preferred) utterance.voice = preferred;
  utterance.onend = () => {
    setVoiceSpeaking(false);
    onEnd?.();
  };
  utterance.onerror = () => {
    setVoiceSpeaking(false);
    onEnd?.();
  };
  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    setVoiceSpeaking(false);
    onEnd?.();
  }
}

function getPeerTranslation(text) {
  const native = currentMatchedUser?.native;
  const phrases = peerLocalizedPhrases[native] ?? peerLocalizedPhrases.en;
  const normalized = text.toLowerCase();
  if (/你好|您好|hello|hi|嗨/.test(normalized)) return { text: phrases.greeting, note: "已翻译为对方语言" };
  if (/认识你|nice to meet/.test(normalized)) return { text: phrases.nice, note: "已翻译为对方语言" };
  if (/在做什么|在干嘛|what.*up|what.*doing/.test(normalized)) return { text: phrases.doing, note: "已翻译为对方语言" };
  if (/谢谢|感谢|thank/.test(normalized)) return { text: phrases.thanks, note: "已翻译为对方语言" };
  return { text, note: "已同步发送 · 已由 Agent 润色" };
}

// 模拟对方说话：同传面板展示原文与译文，并播放原声
function presentPeerVoice() {
  if (!currentMatchedUser) return;
  const message = currentMatchedUser.message;
  const translation = message[currentLanguage] ?? message.en ?? message["zh-CN"];
  document.getElementById("voiceOriginalText").textContent = message.original;
  document.getElementById("voiceTranslatedText").textContent = translation;
  playVoiceText(message.original, currentMatchedUser.native, () => {
    if (isSimultaneousAudioEnabled()) {
      playVoiceText(translation, currentLanguage);
    }
  });
}

async function translateText(text, target = currentMatchedUser?.native, source = null) {
  const langSource = source || (currentLanguage === "zh-TW" ? "zh-TW" : currentLanguage);
  if (!target) return "";
  const url =
    "https://api.mymemory.translated.net/get" +
    `?q=${encodeURIComponent(text)}&langpair=${langSource}|${target}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return "";
    const data = await response.json();
    return data?.responseData?.translatedText ?? "";
  } catch {
    return "";
  }
}

function reviewRisk(text) {
  const normalized = text.trim();
  const high = riskReviewRules.high.find((rule) => rule.test.test(normalized));
  if (high) return { level: "high", category: high.category };
  const low = riskReviewRules.low.find((rule) => rule.test.test(normalized));
  if (low) return { level: "low", category: low.category };
  return { level: "safe" };
}

function showRiskAlert(risk) {
  const result = typeof risk === "string" ? { level: risk, category: null } : risk;
  if (!result || result.level === "safe") {
    riskAlert.className = "risk-alert";
    riskAlert.textContent = "";
    return;
  }
  riskAlert.className = `risk-alert ${result.level}`;
  riskAlert.textContent = riskMessageFor(result);
}

function riskMessageFor(risk) {
  if (!risk || risk.level === "safe") return "";
  const message = riskMessages[risk.category] ?? (risk.level === "high" ? riskMessages.high : riskMessages.low);
  return translateSource(message);
}

function reportRisk(text, level) {
  const reports = readJson(riskReportsKey, []);
  reports.push({
    id: `risk_${Date.now().toString(36)}`,
    text,
    level,
    accountId: getCurrentAccount()?.id ?? null,
    sessionId: getSessionId(),
    timestamp: new Date().toISOString(),
    status: "pending_manual_review",
  });
  writeJson(riskReportsKey, reports);
  trackEvent("risk_reported", { level, sessionId: getSessionId() });
}

function showSessionResult() {
  const user = currentMatchedUser;
  const duration = Math.max(1, Math.round((Date.now() - voiceSessionStart) / 1000));
  sessionResultSummary.textContent = user
    ? `${user.flag} ${user.name} · ${translateSource(user.country)} · ${duration} ${translateSource("秒")} · ${voiceSessionMessages} ${translateSource("条消息")}`
    : translateSource("暂无通话记录");
  showPage("sessionResult");
}

function handlePeerLeave() {
  window.speechSynthesis?.cancel();
  setVoiceSpeaking(false);
  peerLeaveModal.classList.remove("hidden");
  document.body.style.overflow = "hidden";
  trackEvent("peer_left", { accountId: currentMatchedUser?.id ?? null });
}

function translateAndAddBubble(sourceText) {
  let settled = false;
  const fallbackTimer = setTimeout(() => {
    if (settled) return;
    settled = true;
    const translated = getPeerTranslation(sourceText);
    addVoiceMessage("translated", translated.text, translateSource(translated.note));
  }, 900);

  translateText(sourceText).then((realTranslation) => {
    if (settled) return;
    const peerIsChinese = ["zh-CN", "zh-TW"].includes(currentMatchedUser?.native);
    const valid = realTranslation &&
      realTranslation !== sourceText &&
      (peerIsChinese || !/[\u4e00-\u9fff]/.test(realTranslation));
    if (valid) {
      settled = true;
      clearTimeout(fallbackTimer);
      addVoiceMessage("translated", realTranslation, translateSource("已翻译为对方语言"));
    }
  });
}

async function sendTextMessage() {
  const text = voiceTextInput.value.trim();
  if (!text) return;
  const risk = reviewRisk(text);
  showRiskAlert(risk);
  if (risk.level === "high") {
    reportRisk(text, "high");
    return;
  }
  addVoiceMessage("self", text);
  voiceTextInput.value = "";
  translateAndAddBubble(text);
}

function addRoomVoiceMessage({ audioUrl, duration }) {
  const id = `room_voice_${Date.now()}`;
  const voiceHtml = `<div class="voice-msg" data-voice-msg="${id}"><button type="button" data-play-voice="${id}" data-voice-audio="${audioUrl || ""}">🔊</button><span class="voice-wave"><i></i><i></i><i></i><i></i></span><small>${duration}″</small></div>`;
  addVoiceMessage("self", voiceHtml);
  playVoiceTone();
}

function setupVoiceRoom() {
  document.getElementById("voiceExit").addEventListener("click", () => {
    window.speechSynthesis?.cancel();
    showPage("lobby");
  });
  document.getElementById("hangupButton").addEventListener("click", () => {
    window.speechSynthesis?.cancel();
    setVoiceSpeaking(false);
    setVoiceStatus(false);
    trackEvent("call_hangup", {
      durationSec: voiceSessionStart ? Math.round((Date.now() - voiceSessionStart) / 1000) : 0,
    });
    showToast("通话已结束");
    setTimeout(showSessionResult, 600);
  });
  document.getElementById("micButton").addEventListener("click", () => {
    micActive = !micActive;
    document.getElementById("micButton").classList.toggle("active", micActive);
    document.getElementById("micButton").classList.toggle("muted", !micActive);
    document.getElementById("micButton").setAttribute("aria-pressed", String(micActive));
    trackEvent("mic_toggled", { active: micActive });
    if (micActive) playVoiceTone();
  });
  document.getElementById("speakerButton").addEventListener("click", () => {
    speakerActive = !speakerActive;
    document.getElementById("speakerButton").classList.toggle("active", speakerActive);
    document.getElementById("speakerButton").classList.toggle("speaker-off", !speakerActive);
  });
  replayPeerButton.addEventListener("click", presentPeerVoice);
  simulatePeerLeaveButton.addEventListener("click", handlePeerLeave);
  voiceSendButton.addEventListener("click", sendTextMessage);
  const voiceComposerButton = document.getElementById("voiceComposerVoiceButton");
  voiceComposerButton.addEventListener("pointerdown", (event) => { event.preventDefault(); window.startVoiceHold(voiceComposerButton, addRoomVoiceMessage); });
  voiceComposerButton.addEventListener("click", (event) => {
    if (event.detail === 0) {
      window.startVoiceHold(voiceComposerButton, addRoomVoiceMessage);
      setTimeout(() => window.finishVoiceHold(), 1000);
    }
  });
  voiceTextInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") sendTextMessage();
  });
  voiceTextInput.addEventListener("input", () => {
    clearTimeout(riskScanTimer);
    riskScanTimer = setTimeout(() => {
      const risk = reviewRisk(voiceTextInput.value);
      showRiskAlert(risk);
    }, 250);
  });
  document.getElementById("viewSessionResult").addEventListener("click", () => {
    peerLeaveModal.classList.add("hidden");
    document.body.style.overflow = "";
    showSessionResult();
  });
  document.getElementById("backToLobbyFromResult").addEventListener("click", () => showPage("lobby"));
}

document.querySelectorAll("[data-login-provider]").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.loginProvider === "手机号") {
      openPhoneLogin();
      return;
    }
    if (LOGIN_BRANCH === "returning") {
      showPage("lobby");
      return;
    }
    beginRegistration(button.dataset.loginProvider);
  });
});

loginLanguage.addEventListener("change", () => {
  setLanguage(loginLanguage.value);
});

phoneLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  handlePhoneSubmit();
});
document.getElementById("phoneClose").addEventListener("click", closePhoneLogin);
document.getElementById("phoneCancel").addEventListener("click", closePhoneLogin);
phoneInput.addEventListener("input", () => {
  if (phoneError.textContent) phoneError.textContent = "";
});

document.querySelectorAll("[data-go-login]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    showPage("login");
  });
});

document.getElementById("backToLogin").addEventListener("click", () => {
  clearTimeout(redirectTimer);
  resetRegistrationForm();
  showPage("login");
});

document.getElementById("allowLocation").addEventListener("click", () => {
  selectRegion("浙江省", "杭州市", "西湖区");
  setError("region", "");
  closeLocationModal();
  showToast("已使用模拟定位：{region}", { region: "浙江省 · 杭州市" });
});

document.getElementById("denyLocation").addEventListener("click", closeLocationModal);
document.getElementById("locationClose").addEventListener("click", closeLocationModal);

document.getElementById("policyClose").addEventListener("click", closePolicy);
document.getElementById("policyConfirm").addEventListener("click", closePolicy);
document.querySelectorAll("[data-open-policy]").forEach((button) => {
  button.addEventListener("click", () => openPolicy(button.dataset.openPolicy));
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (!locationModal.classList.contains("hidden")) closeLocationModal();
  if (!policyModal.classList.contains("hidden")) closePolicy();
  if (!preferenceModal.classList.contains("hidden")) closePreferenceModal();
  if (!phoneModal.classList.contains("hidden")) closePhoneLogin();
  if (!matchResultModal.classList.contains("hidden")) closeMatchResultModal();
});

document.getElementById("birthYear").addEventListener("change", updateBirthDays);
document.getElementById("birthMonth").addEventListener("change", updateBirthDays);
document.getElementById("birthYear").addEventListener("change", updateAge);
document.getElementById("birthMonth").addEventListener("change", updateAge);
document.getElementById("birthDay").addEventListener("change", updateAge);
document.getElementById("province").addEventListener("change", updateCities);
document.getElementById("city").addEventListener("change", updateDistricts);

document.getElementById("nickname").addEventListener("input", (event) => {
  const length = Array.from(event.target.value).length;
  document.getElementById("nicknameCount").textContent = `${length} / 12`;
});

terms.addEventListener("change", () => {
  submitButton.disabled = !terms.checked;
  if (terms.checked) document.getElementById("termsError").textContent = "";
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!terms.checked) {
    submitButton.disabled = true;
    document.getElementById("termsError").textContent = translateSource("请先阅读并同意用户协议与隐私政策");
    return;
  }
  if (validateForm()) {
    const account = persistRegistration();
    trackEvent("registration_success", {
      accountId: account.id,
      phone: maskPhone(account.phone),
      source: currentRegistrationSource ?? "direct",
      nationality: account.nationality,
      age: account.age,
      gender: account.gender,
      contactType: account.contactType,
    });
    showSuccess();
  }
});

// 弹窗焦点管理：打开时移入弹窗、Tab 在弹窗内循环、关闭后归还焦点，并隔离背景内容
function setupModalAccessibility() {
  const backdrops = [...document.querySelectorAll(".modal-backdrop")];
  if (!backdrops.length) return;

  const focusableSelector = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])",
  ].join(",");
  const background = [...document.body.children].filter(
    (element) => element.id !== "toast" && element.tagName !== "SCRIPT" && !element.classList.contains("modal-backdrop")
  );
  const openStack = [];
  const previousFocus = new Map();

  const visibleFocusable = (root) => [...root.querySelectorAll(focusableSelector)].filter((element) => element.getClientRects().length > 0);

  function syncBackgroundInert() {
    const inert = openStack.length > 0;
    background.forEach((element) => {
      if (inert) {
        element.setAttribute("inert", "");
        element.setAttribute("aria-hidden", "true");
      } else {
        element.removeAttribute("inert");
        element.removeAttribute("aria-hidden");
      }
    });
  }

  function dialogOf(backdrop) {
    return backdrop.querySelector("[role='dialog']") ?? backdrop;
  }

  function openModal(backdrop) {
    if (openStack.includes(backdrop)) return;
    openStack.push(backdrop);
    previousFocus.set(backdrop, document.activeElement);
    syncBackgroundInert();
    const dialog = dialogOf(backdrop);
    if (!dialog.hasAttribute("tabindex")) dialog.setAttribute("tabindex", "-1");
    dialog.focus({ preventScroll: true });
  }

  function closeModal(backdrop) {
    const index = openStack.indexOf(backdrop);
    if (index === -1) return;
    openStack.splice(index, 1);
    syncBackgroundInert();
    const target = previousFocus.get(backdrop);
    previousFocus.delete(backdrop);
    if (openStack.length) {
      dialogOf(openStack[openStack.length - 1]).focus({ preventScroll: true });
      return;
    }
    if (
      target &&
      target !== document.body &&
      target !== document.documentElement &&
      target.isConnected &&
      target.getClientRects().length &&
      !target.closest(".modal-backdrop")
    ) {
      target.focus({ preventScroll: true });
      return;
    }
    // 触发元素已不可见时，把焦点交给当前页面标题/页面容器，避免焦点落到 body
    const visiblePage = [...document.querySelectorAll("main > section.page")].find((page) => !page.classList.contains("hidden"));
    const heading = visiblePage?.querySelector("h1");
    const fallback = heading ?? visiblePage;
    if (fallback) {
      if (!fallback.hasAttribute("tabindex")) fallback.setAttribute("tabindex", "-1");
      fallback.focus({ preventScroll: true });
    }
  }

  backdrops.forEach((backdrop) => {
    new MutationObserver(() => {
      const open = !backdrop.classList.contains("hidden");
      if (open) openModal(backdrop);
      else closeModal(backdrop);
    }).observe(backdrop, { attributes: true, attributeFilter: ["class"] });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Tab" || !openStack.length) return;
    const dialog = dialogOf(openStack[openStack.length - 1]);
    const items = visibleFocusable(dialog);
    if (!items.length) {
      event.preventDefault();
      dialog.focus({ preventScroll: true });
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (!dialog.contains(active)) {
      event.preventDefault();
      first.focus({ preventScroll: true });
      return;
    }
    if (event.shiftKey && active === first) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  });
}

// 初始语言：优先使用上次选择，其次跟随浏览器语言
function resolveInitialLanguage() {
  const stored = readJson(languageKey, null);
  const available = [...loginLanguage.options].map((option) => option.value);
  if (stored && available.includes(stored)) return stored;

  const browserLanguage = (navigator.languages?.[0] ?? navigator.language ?? "").toLowerCase();
  const candidate =
    browserLanguage.startsWith("zh-tw") || browserLanguage.startsWith("zh-hk") || browserLanguage.startsWith("zh-hant")
      ? "zh-TW"
      : browserLanguage.startsWith("ja")
        ? "ja"
        : browserLanguage.startsWith("ko")
          ? "ko"
          : browserLanguage.startsWith("ar")
            ? "ar"
            : browserLanguage.startsWith("en")
              ? "en"
              : "zh-CN";
  return available.includes(candidate) ? candidate : "zh-CN";
}

initializeSelectors();
clearErrorOnEdit();
setupContactType();
setupMultiSelect();
setupMatchPreferences();
setupLobby();
setupProfileEditor();
setupQuickMatch();
setupVoiceRoom();
setupModalAccessibility();
loginLanguage.value = resolveInitialLanguage();
setLanguage(loginLanguage.value);
trackEvent("session_start", { path: "login" });
restoreReturningSession();
