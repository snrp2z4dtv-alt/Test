// 未读消息与消息库：
// - 好友会话和系统通知都持久化在 localStorage
// - 顶部消息角标 = 好友未读 + 系统未读
// - 好友会话可进入私聊窗口，发送后模拟对方回复

const messageStoreKey = "chatlink-message-store";
const settingsKey = "chatlink-settings";
let messageStore = loadMessageStore();
let currentChatFriendId = null;
let messagesTab = "friends";
let currentPlayback = null;
let persistentVoiceStream = null;

function loadMessageStore() {
  try {
    const saved = JSON.parse(localStorage.getItem(messageStoreKey));
    if (saved) return saved;
  } catch {
    // 首次进入时生成种子消息
  }
  return {
    conversations: {
      m2: {
        messages: [
          { id: "m1", from: "m2", text: "Hi! 要不要一起唱歌？", timestamp: Date.now() - 3600000, read: false },
          { id: "m2", from: "me", text: "好呀，晚上有空！", timestamp: Date.now() - 3000000, read: true },
        ],
      },
      m3: {
        messages: [
          { id: "m3", from: "m3", text: "New game update is out!", timestamp: Date.now() - 7200000, read: false },
        ],
      },
    },
    system: [
      { id: "s1", title: "系统更新", text: "ChatLink 新增了个人动态功能", timestamp: Date.now() - 1800000, read: false, type: "update" },
      { id: "s2", title: "好友动态", text: "Leo 发布了新动态", timestamp: Date.now() - 5400000, read: false, type: "friend" },
      { id: "s3", title: "战队通知", text: "你已加入 Global Gamers", timestamp: Date.now() - 86400000, read: true, type: "clan" },
    ],
  };
}

function saveMessageStore() {
  localStorage.setItem(messageStoreKey, JSON.stringify(messageStore));
}

function loadSettings() {
  try {
    return JSON.parse(localStorage.getItem(settingsKey)) ?? {};
  } catch {
    return {};
  }
}

function saveSettings(settings) {
  localStorage.setItem(settingsKey, JSON.stringify(settings));
}

function unreadCount() {
  const friendUnread = Object.values(messageStore.conversations).reduce(
    (sum, conversation) => sum + conversation.messages.filter((message) => !message.read && message.from !== "me").length,
    0
  );
  const systemUnread = messageStore.system.filter((item) => !item.read).length;
  return friendUnread + systemUnread;
}

function updateMessageBadge() {
  const count = unreadCount();
  const badge = document.getElementById("messageBadge");
  badge.textContent = count;
  badge.style.display = count ? "grid" : "none";
}

function switchMessagesTab(tab) {
  messagesTab = tab;
  document.querySelectorAll("[data-messages-tab]").forEach((button) => button.classList.toggle("active", button.dataset.messagesTab === tab));
  document.getElementById("friendMessagesPanel").hidden = tab !== "friends";
  document.getElementById("systemMessagesPanel").hidden = tab !== "system";
}

function renderFriendMessages() {
  const list = document.getElementById("friendMessageList");
  const entries = Object.entries(messageStore.conversations).map(([friendId, conversation]) => {
    const friend = profileById(friendId);
    const last = conversation.messages[conversation.messages.length - 1];
    const unread = conversation.messages.filter((message) => !message.read && message.from !== "me").length;
    return friend ? `
      <div class="social-row" data-open-chat="${friendId}">
        <div class="social-avatar"><img src="${friend.avatar}" alt="${friend.name}">${friend.online ? '<i class="online-dot"></i>' : ""}</div>
        <div class="social-main"><h3>${friend.flag} ${friend.name}</h3><p>${last?.text ?? ""}</p></div>
        ${unread ? `<span class="unread-dot">${unread}</span>` : ""}
      </div>
    ` : "";
  }).join("");
  list.innerHTML = entries || `<div class="social-row"><p>${translateSource("暂无消息")}</p></div>`;
}

function renderSystemMessages() {
  const list = document.getElementById("systemMessageList");
  list.innerHTML = messageStore.system.map((item) => `
    <div class="social-row" data-read-system="${item.id}">
      <div class="social-avatar"><span class="system-icon">${item.type === "update" ? "📣" : item.type === "friend" ? "👋" : "🛡️"}</span></div>
      <div class="social-main"><h3>${translateSource(item.title)}</h3><p>${item.text}</p></div>
      ${item.read ? "" : `<span class="unread-dot"></span>`}
    </div>
  `).join("") || `<div class="social-row"><p>${translateSource("暂无消息")}</p></div>`;
}

function markSystemRead(id) {
  const item = messageStore.system.find((notice) => notice.id === id);
  if (item) item.read = true;
  saveMessageStore();
  renderSystemMessages();
  updateMessageBadge();
}

function markAllSystemRead() {
  messageStore.system.forEach((item) => { item.read = true; });
  saveMessageStore();
  renderSystemMessages();
  updateMessageBadge();
}

function openChat(friendId) {
  currentChatFriendId = friendId;
  const friend = profileById(friendId);
  if (!friend) return;
  const conversation = messageStore.conversations[friendId];
  conversation.messages.forEach((message) => { message.read = true; });
  saveMessageStore();
  document.getElementById("chatTitle").textContent = `${friend.flag} ${friend.name}`;
  document.getElementById("chatSubtitle").textContent = `${translateSource("与好友私聊")} · ${translateSource(friend.country)}`;
  renderChat();
  showPage("chat");
  updateMessageBadge();
}

function renderChat() {
  const conversation = messageStore.conversations[currentChatFriendId];
  const container = document.getElementById("chatMessages");
  container.innerHTML = conversation.messages.map((message) => {
    const isMe = message.from === "me";
    const author = isMe ? currentUser() : profileById(message.from);
    const time = new Date(message.timestamp).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    const content = message.type === "voice"
      ? `<div class="voice-msg" data-voice-msg="${message.id}"><button type="button" data-play-voice="${message.id}" data-voice-audio="${message.audioUrl || ""}">🔊</button><span class="voice-wave"><i></i><i></i><i></i><i></i></span><small>${message.duration ?? 1}″</small></div>`
      : message.text;
    return `<div class="clan-message ${isMe ? "translated" : "original"}">
      <span class="clan-message-label">${author?.name ?? "?"} · ${time}</span>
      <div class="voice-bubble">${content}</div>
    </div>`;
  }).join("");
  container.scrollTop = container.scrollHeight;
}

function sendChatMessage() {
  const text = document.getElementById("chatInput").value.trim();
  if (!text) return;
  const conversation = messageStore.conversations[currentChatFriendId];
  conversation.messages.push({ id: `chat_${Date.now()}`, from: "me", text, timestamp: Date.now(), read: true });
  document.getElementById("chatInput").value = "";
  saveMessageStore();
  renderChat();
  setTimeout(() => {
    conversation.messages.push({ id: `chat_reply_${Date.now()}`, from: currentChatFriendId, text: "收到！😊", timestamp: Date.now(), read: true });
    saveMessageStore();
    renderChat();
  }, 1000);
}

function addFriendVoiceMessage({ audioUrl, duration }) {
  const conversation = messageStore.conversations[currentChatFriendId];
  if (!conversation) return;
  conversation.messages.push({ id: `voice_${Date.now()}`, from: "me", type: "voice", duration, audioUrl, timestamp: Date.now(), read: true });
  saveMessageStore();
  renderChat();
  setTimeout(() => {
    conversation.messages.push({ id: `voice_reply_${Date.now()}`, from: currentChatFriendId, type: "voice", duration: 1, timestamp: Date.now(), read: true });
    saveMessageStore();
    renderChat();
  }, 900);
}

function sendChatVoice() {
  const button = document.getElementById("chatVoiceButton");
  if (button.classList.contains("recording")) return;
  window.startVoiceHold(button, addFriendVoiceMessage);
  setTimeout(() => window.finishVoiceHold(), 1000);
}

let voiceRecorder = null;

async function startVoiceHold(button, onComplete) {
  if (voiceRecorder) return;
  voiceRecorder = { button, onComplete, chunks: [], start: Date.now(), duration: 0 };
  button.classList.add("recording");
  playVoiceTone();
  try {
    if (!persistentVoiceStream) {
      persistentVoiceStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    }
    const stream = persistentVoiceStream;
    const recorder = new MediaRecorder(stream);
    voiceRecorder.recorder = recorder;
    voiceRecorder.stream = stream;
    recorder.ondataavailable = (event) => { if (event.data.size) voiceRecorder.chunks.push(event.data); };
    recorder.onstop = () => completeVoiceRecording();
    recorder.start();
  } catch {
    // 无麦克风权限时仍允许按住结束，使用提示音回放
  }
}

function finishVoiceHold() {
  if (!voiceRecorder) return;
  const duration = Math.max(1, Math.round((Date.now() - voiceRecorder.start) / 1000));
  voiceRecorder.duration = duration;
  if (voiceRecorder.recorder && voiceRecorder.recorder.state !== "inactive") {
    voiceRecorder.recorder.stop();
  } else {
    completeVoiceRecording();
  }
}

function completeVoiceRecording() {
  if (!voiceRecorder) return;
  const { button, onComplete, chunks, duration } = voiceRecorder;
  button.classList.remove("recording");
  const audioUrl = chunks.length ? URL.createObjectURL(new Blob(chunks, { type: "audio/webm" })) : null;
  voiceRecorder = null;
  showToast(audioUrl ? "语音录制成功" : "未获取麦克风权限，已发送提示音");
  onComplete({ audioUrl, duration });
}

window.startVoiceHold = startVoiceHold;
window.finishVoiceHold = finishVoiceHold;

function setupMessagesAndSettings() {
  document.getElementById("openMessages").addEventListener("click", () => { renderFriendMessages(); renderSystemMessages(); updateMessageBadge(); showPage("messages"); });
  document.getElementById("openSettings").addEventListener("click", () => { renderSettings(); showPage("settings"); });
  document.getElementById("messagesBack").addEventListener("click", () => showPage("lobby"));
  document.getElementById("chatBack").addEventListener("click", () => { renderFriendMessages(); updateMessageBadge(); showPage("messages"); });
  document.getElementById("settingsBack").addEventListener("click", () => showPage("lobby"));
  document.querySelectorAll("[data-messages-tab]").forEach((button) => button.addEventListener("click", () => switchMessagesTab(button.dataset.messagesTab)));
  document.getElementById("markAllRead").addEventListener("click", markAllSystemRead);
  document.getElementById("chatSend").addEventListener("click", sendChatMessage);
  document.getElementById("chatInput").addEventListener("keydown", (event) => { if (event.key === "Enter") sendChatMessage(); });
  const chatVoiceButton = document.getElementById("chatVoiceButton");
  chatVoiceButton.addEventListener("pointerdown", (event) => { event.preventDefault(); window.startVoiceHold(chatVoiceButton, addFriendVoiceMessage); });
  window.addEventListener("pointerup", () => window.finishVoiceHold());
  chatVoiceButton.addEventListener("click", (event) => { if (event.detail === 0) sendChatVoice(); });

  document.addEventListener("click", (event) => {
    const chat = event.target.closest("[data-open-chat]");
    if (chat) { openChat(chat.dataset.openChat); return; }
    const system = event.target.closest("[data-read-system]");
    if (system) { markSystemRead(system.dataset.readSystem); return; }
    const playVoice = event.target.closest("[data-play-voice]");
    if (playVoice) {
      const audioUrl = playVoice.dataset.voiceAudio;
      if (audioUrl) {
        if (currentPlayback) { currentPlayback.pause(); currentPlayback = null; }
        currentPlayback = new Audio(audioUrl);
        currentPlayback.onended = () => { currentPlayback = null; };
        currentPlayback.play().catch(() => playVoiceTone());
      } else {
        playVoiceTone();
      }
      return;
    }
  });
  document.addEventListener("contextmenu", (event) => {
    const voiceMsg = event.target.closest("[data-voice-msg]");
    if (!voiceMsg) return;
    event.preventDefault();
    const message = messageStore.conversations[currentChatFriendId]?.messages.find((item) => item.id === voiceMsg.dataset.voiceMsg);
    if (message) {
      message.text = message.text || "这是一条语音消息的模拟转写内容。";
      saveMessageStore();
      renderChat();
    } else {
      voiceMsg.innerHTML = `<div class="moment-translation">这是一条语音消息的模拟转写内容。</div>`;
    }
  });

  setupSettingsControls();
  applySettings();
  updateMessageBadge();
}

function renderSettings() {
  const settings = loadSettings();
  document.getElementById("settingsLanguage").value = settings.language || "zh-CN";
  document.getElementById("settingsTheme").value = settings.theme || "light";
  document.getElementById("notifyMessages").checked = settings.notifyMessages !== false;
  document.getElementById("notifySystem").checked = settings.notifySystem !== false;
  document.getElementById("notifySound").checked = settings.notifySound !== false;
  document.getElementById("simultaneousAudio").checked = settings.simultaneousAudio !== false;
}

function setupSettingsControls() {
  const languageSelect = document.getElementById("settingsLanguage");
  languageSelect.innerHTML = [
    ["zh-CN", "简体中文"],
    ["zh-TW", "繁體中文"],
    ["en", "English"],
    ["ar", "العربية"],
    ["ja", "日本語"],
    ["ko", "한국어"],
  ].map(([value, label]) => `<option value="${value}">${label}</option>`).join("");

  languageSelect.addEventListener("change", () => {
    const language = languageSelect.value;
    document.getElementById("loginLanguage").value = language;
    setLanguage(language);
    const settings = loadSettings();
    settings.language = language;
    saveSettings(settings);
  });
  document.getElementById("settingsTheme").addEventListener("change", (event) => {
    const settings = loadSettings();
    settings.theme = event.target.value;
    saveSettings(settings);
    applyTheme(settings.theme);
  });
  ["notifyMessages", "notifySystem", "notifySound", "simultaneousAudio"].forEach((key) => {
    document.getElementById(key).addEventListener("change", (event) => {
      const settings = loadSettings();
      settings[key] = event.target.checked;
      saveSettings(settings);
    });
  });
}

function applySettings() {
  const settings = loadSettings();
  applyTheme(settings.theme || "light");
}

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
}

setupMessagesAndSettings();
