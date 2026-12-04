// 好友与战队系统：全部使用前端 mock 数据。
// 联动说明：
// - 好友邀请、战队房间邀请复用语音房间与翻译主 Agent。
// - 黑名单用户会从速配候选、好友邀请、战队邀请中过滤。
// - 战队房间发言仍先经风控子 Agent 预审，再走翻译主 Agent（风控逻辑见 app.js）。

const socialProfiles = [
  { id: "m1", publicId: "100001", name: "Yuki", country: "日本", flag: "🇯🇵", age: 25, online: true, avatar: "assets/avatars/avatar-1.svg", native: "ja", tags: ["游戏", "日语"] },
  { id: "m2", publicId: "100002", name: "Mia", country: "韩国", flag: "🇰🇷", age: 24, online: true, avatar: "assets/avatars/avatar-2.svg", native: "ko", tags: ["唱歌", "韩语"] },
  { id: "m3", publicId: "100003", name: "Leo", country: "美国", flag: "🇺🇸", age: 28, online: true, avatar: "assets/avatars/avatar-3.svg", native: "en", tags: ["游戏", "英语"] },
  { id: "m4", publicId: "100004", name: "Camille", country: "法国", flag: "🇫🇷", age: 27, online: false, avatar: "assets/avatars/avatar-4.svg", native: "fr", tags: ["聊天", "法语"] },
  { id: "m5", publicId: "100005", name: "Felix", country: "德国", flag: "🇩🇪", age: 30, online: true, avatar: "assets/avatars/avatar-5.svg", native: "de", tags: ["游戏", "德语"] },
  { id: "m6", publicId: "100006", name: "Bia", country: "巴西", flag: "🇧🇷", age: 22, online: true, avatar: "assets/avatars/avatar-1.svg", native: "pt", tags: ["唱歌", "葡萄牙语"] },
  { id: "m7", publicId: "100007", name: "Kai", country: "澳大利亚", flag: "🇦🇺", age: 28, online: false, avatar: "assets/avatars/avatar-2.svg", native: "en", tags: ["视频互动", "英语"] },
  { id: "m8", publicId: "100008", name: "Nora", country: "挪威", flag: "🇳🇴", age: 26, online: true, avatar: "assets/avatars/avatar-3.svg", native: "en", tags: ["一起看直播", "英语"] },
  { id: "m9", publicId: "100009", name: "Ravi", country: "印度", flag: "🇮🇳", age: 27, online: true, avatar: "assets/avatars/avatar-4.svg", native: "en", tags: ["游戏", "英语"] },
  { id: "m10", publicId: "100010", name: "Elena", country: "西班牙", flag: "🇪🇸", age: 23, online: false, avatar: "assets/avatars/avatar-5.svg", native: "es", tags: ["音乐", "西班牙语"] },
];

const defaultSocialState = {
  friends: ["m2", "m3", "m6"],
  incomingRequests: ["m7", "m8"],
  sentRequests: [],
  blocked: [],
  currentClanId: null,
  clans: [
    {
      id: "c1",
      name: "Global Gamers",
      intro: "跨国组队开黑，赢下每一局",
      avatar: "assets/avatars/avatar-3.svg",
      tags: ["游戏", "聊天"],
      current: 8,
      max: 20,
      joinMode: "direct",
      owner: "Leo",
      chatMessages: [],
      members: [
        { id: "m3", name: "Leo", country: "美国", flag: "🇺🇸", online: true, owner: true },
        { id: "m5", name: "Felix", country: "德国", flag: "🇩🇪", online: true, owner: false },
        { id: "m7", name: "Kai", country: "澳大利亚", flag: "🇦🇺", online: false, owner: false },
      ],
      applications: [],
    },
    {
      id: "c2",
      name: "K-pop Choir",
      intro: "一起唱歌、一起追星、一起直播",
      avatar: "assets/avatars/avatar-2.svg",
      tags: ["唱歌", "直播"],
      current: 12,
      max: 30,
      joinMode: "approval",
      owner: "Mia",
      chatMessages: [],
      members: [
        { id: "m2", name: "Mia", country: "韩国", flag: "🇰🇷", online: true, owner: true },
        { id: "m1", name: "Yuki", country: "日本", flag: "🇯🇵", online: true, owner: false },
        { id: "m6", name: "Bia", country: "巴西", flag: "🇧🇷", online: true, owner: false },
      ],
      applications: [],
    },
    {
      id: "c3",
      name: "Language Cafe",
      intro: "用聊天练习外语，认识世界各地朋友",
      avatar: "assets/avatars/avatar-4.svg",
      tags: ["聊天"],
      current: 5,
      max: 15,
      joinMode: "direct",
      owner: "Camille",
      chatMessages: [],
      members: [
        { id: "m4", name: "Camille", country: "法国", flag: "🇫🇷", online: false, owner: true },
      ],
      applications: [],
    },
  ],
};

let socialState = loadSocialState();
let friendTargetId = null;
let confirmCallback = null;
let clanAvatar = "assets/avatars/avatar-1.svg";
let editingClanId = null;

function loadSocialState() {
  try {
    const saved = JSON.parse(localStorage.getItem("chatlink-social-state"));
    if (saved) return saved;
  } catch {
    // 首次打开或数据损坏时使用默认 mock 数据
  }
  return JSON.parse(JSON.stringify(defaultSocialState));
}

function saveSocialState() {
  localStorage.setItem("chatlink-social-state", JSON.stringify(socialState));
}

function profileById(id) {
  return socialProfiles.find((profile) => profile.id === id);
}

function isBlocked(id) {
  return socialState.blocked.includes(id);
}

function isBlockedByName(name) {
  return socialProfiles.some((profile) => profile.name === name && isBlocked(profile.id));
}

function getFriendProfiles() {
  return socialState.friends.map(profileById).filter(Boolean);
}

function renderFriends() {
  const list = document.getElementById("friendList");
  list.innerHTML = getFriendProfiles().map((friend) => `
    <div class="social-row">
      <div class="social-avatar" data-open-friend-detail="${friend.id}" style="cursor:pointer"><img src="${friend.avatar}" alt="${friend.name}">${friend.online ? '<i class="online-dot"></i>' : ""}</div>
      <div class="social-main">
        <h3>${friend.flag} ${friend.name}</h3>
        <p>ID: ${friend.publicId} · ${translateSource(friend.country)} · ${friend.online ? translateSource("在线") : translateSource("离线")} · ${friend.tags.map(translateSource).join("、")}</p>
      </div>
      <div class="social-actions">
        <button class="social-button" data-invite-friend="${friend.id}">${translateSource("邀请入房")}</button>
        <button class="social-button danger" data-block-friend="${friend.id}">${translateSource("拉黑")}</button>
      </div>
    </div>
  `).join("") || emptyState(translateSource("暂无好友"));
}

function renderRequests() {
  const incoming = document.getElementById("incomingRequests");
  incoming.innerHTML = socialState.incomingRequests.map((id) => {
    const profile = profileById(id);
    return profile ? `
      <div class="social-row">
        <div class="social-avatar"><img src="${profile.avatar}" alt="${profile.name}"></div>
        <div class="social-main"><h3>${profile.flag} ${profile.name}</h3><p>${translateSource("请求添加你为好友")}</p></div>
        <div class="social-actions">
          <button class="social-button" data-accept-request="${id}">${translateSource("同意")}</button>
          <button class="social-button danger" data-reject-request="${id}">${translateSource("拒绝")}</button>
        </div>
      </div>
    ` : "";
  }).join("") || emptyState(translateSource("暂无申请"));

  const sent = document.getElementById("sentRequests");
  sent.innerHTML = socialState.sentRequests.map((id) => {
    const profile = profileById(id);
    return profile ? `
      <div class="social-row">
        <div class="social-avatar"><img src="${profile.avatar}" alt="${profile.name}"></div>
        <div class="social-main"><h3>${profile.flag} ${profile.name}</h3><p>${translateSource("等待对方处理")}</p></div>
        <div class="social-actions">
          <button class="social-button" data-sim-accept="${id}">${translateSource("模拟同意")}</button>
          <button class="social-button danger" data-sim-reject="${id}">${translateSource("模拟拒绝")}</button>
        </div>
      </div>
    ` : "";
  }).join("") || emptyState(translateSource("暂无已发出的申请"));
}

function renderBlocked() {
  const list = document.getElementById("blockedList");
  list.innerHTML = socialState.blocked.map((id) => {
    const profile = profileById(id);
    return profile ? `
      <div class="social-row">
        <div class="social-avatar"><img src="${profile.avatar}" alt="${profile.name}"></div>
        <div class="social-main"><h3>${profile.flag} ${profile.name}</h3><p>${translateSource("已拉黑")}</p></div>
        <div class="social-actions"><button class="social-button" data-unblock="${id}">${translateSource("解除拉黑")}</button></div>
      </div>
    ` : "";
  }).join("") || emptyState(translateSource("黑名单为空"));
}

function renderFriendSearch(query = "") {
  const normalized = query.trim().toLowerCase();
  const results = !normalized
    ? []
    : socialProfiles.filter((profile) =>
        profile.name.toLowerCase().includes(normalized) || profile.publicId === normalized
      ).filter((profile) => !socialState.friends.includes(profile.id) && !isBlocked(profile.id));
  document.getElementById("friendSearchResults").innerHTML = results.map((profile) => `
    <div class="social-row">
      <div class="social-avatar"><img src="${profile.avatar}" alt="${profile.name}">${profile.online ? '<i class="online-dot"></i>' : ""}</div>
      <div class="social-main"><h3>${profile.flag} ${profile.name}</h3><p>ID: ${profile.publicId} · ${translateSource(profile.country)}</p></div>
      <div class="social-actions"><button class="social-button" data-open-friend="${profile.id}">${translateSource("添加好友")}</button></div>
    </div>
  `).join("") || emptyState(translateSource("未找到用户"));
}

function emptyState(text) {
  return `<div class="social-row"><div class="social-main"><p>${text}</p></div></div>`;
}

function openFriendAdd(profileId) {
  const profile = profileById(profileId);
  if (!profile || isBlocked(profileId)) return;
  friendTargetId = profileId;
  document.getElementById("friendAddTarget").innerHTML = `
    <img src="${profile.avatar}" alt="${profile.name}">
    <div><h3>${profile.flag} ${profile.name}</h3><p>${translateSource(profile.country)} · ${profile.age} ${translateSource("岁")}</p></div>
  `;
  document.getElementById("friendMessage").value = "";
  document.getElementById("friendAddModal").classList.remove("hidden");
}

function showUserInfo(profileId) {
  const profile = profileById(profileId);
  if (!profile) return;
  document.getElementById("userInfoContent").innerHTML = `
    <img src="${profile.avatar}" alt="${profile.name}">
    <h3>${profile.flag} ${profile.name}</h3>
    <p>ID: ${profile.publicId} · ${translateSource(profile.country)} · ${profile.age} ${translateSource("岁")}<br>${profile.online ? translateSource("在线") : translateSource("离线")} · ${profile.tags.map(translateSource).join("、")}</p>
  `;
  document.getElementById("userInfoAdd").dataset.friendId = profile.id;
  document.getElementById("userInfoModal").classList.remove("hidden");
}

function openFriendDetail(friendId) {
  const friend = profileById(friendId);
  if (!friend) return;
  document.getElementById("friendSideAvatar").src = friend.avatar;
  document.getElementById("friendSideTitle").textContent = `${friend.flag} ${friend.name}`;
  document.getElementById("friendSideMeta").textContent =
    `ID: ${friend.publicId} · ${translateSource(friend.country)} · ${friend.age} ${translateSource("岁")} · ${friend.online ? translateSource("在线") : translateSource("离线")}`;
  document.getElementById("friendSideChat").dataset.friendId = friend.id;
  const moments = window.getUserMoments?.(friend.id) ?? [];
  document.getElementById("friendSideMoments").innerHTML = moments.map((moment) => `
    <div class="moment-card"><p class="moment-text">${moment.text}</p></div>
  `).join("") || `<div class="social-row"><p>${translateSource("暂无动态")}</p></div>`;
  document.getElementById("friendSidePanel").hidden = false;
}

function sendFriendRequest() {
  if (!friendTargetId) return;
  const message = document.getElementById("friendMessage").value.trim();
  socialState.sentRequests.push(friendTargetId);
  saveSocialState();
  trackEvent("friend_request_sent", { targetId: friendTargetId, hasMessage: Boolean(message) });
  document.getElementById("friendAddModal").classList.add("hidden");
  showToast(message ? translateSource("好友申请已发送") : translateSource("好友申请已发送"));
  renderRequests();
}

function blockFriend(id) {
  confirmAction(translateSource("拉黑好友"), translateSource("拉黑后将无法互见消息，也无法互相匹配"), () => {
    socialState.friends = socialState.friends.filter((friendId) => friendId !== id);
    if (!socialState.blocked.includes(id)) socialState.blocked.push(id);
    saveSocialState();
    trackEvent("friend_blocked", { targetId: id });
    renderFriends();
    renderBlocked();
    hideBlockedContent();
  });
}

function hideBlockedContent() {
  document.querySelectorAll("[data-friend-id]").forEach((element) => {
    element.hidden = isBlocked(element.dataset.friendId);
  });
}

function inviteFriendToVoice(id) {
  const friend = profileById(id);
  if (!friend) return;
  document.getElementById("friendInviteModal").classList.add("hidden");
  showToast(`${translateSource("已邀请")} ${friend.name}`);
  trackEvent("friend_invited", { friendId: id });
  setTimeout(() => enterVoiceRoom(buildVoiceUser(friend)), 1200);
}

function buildVoiceUser(profile) {
  return {
    id: profile.id,
    name: profile.name,
    country: profile.country,
    flag: profile.flag,
    gender: profile.gender ?? "女",
    age: profile.age,
    activity: profile.tags?.[0] ?? "闲聊",
    avatar: profile.avatar,
    native: profile.native,
    message: {
      original: "Hey! Can you hear me?",
      "zh-CN": "嘿，你能听到我吗？",
      "zh-TW": "嘿，你能聽到我嗎？",
      en: "Hey! Can you hear me?",
      ar: "مرحبًا، هل تسمعني؟",
      ja: "ねえ、聞こえますか？",
      ko: "저기, 제 목소리 들리나요?",
    },
  };
}

function renderClans() {
  document.getElementById("clanList").innerHTML = socialState.clans.map((clan) => `
    <article class="clan-card">
      <div class="clan-card-head">
        <img src="${clan.avatar}" alt="${clan.name}">
        <div><h3>${clan.name}</h3><p>${clan.intro}</p></div>
      </div>
      <p>${clan.tags.map(translateSource).join(" · ")} · ${clan.current}/${clan.max} ${translateSource("人")}</p>
      <div class="social-actions"><button class="social-button" data-join-clan="${clan.id}">${clan.joinMode === "direct" ? translateSource("加入") : translateSource("申请加入")}</button></div>
    </article>
  `).join("");
}

function renderMyClan() {
  const container = document.getElementById("myClanContent");
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) {
    container.innerHTML = emptyState(translateSource("你还没有加入战队"));
    return;
  }
  const isOwner = clan.owner === "我";
  const memberRows = clan.members.map((member) => `
    <div class="social-row">
      <div class="social-avatar"><span class="clan-member-letter">${member.name[0]}</span>${member.online ? '<i class="online-dot"></i>' : ""}</div>
      <div class="social-main"><h3>${member.flag} ${member.name} ${member.owner ? `· ${translateSource("队长")}` : ""} ${member.admin ? `· ${translateSource("管理员")}` : ""}</h3><p>${translateSource(member.country)}</p></div>
      ${isOwner && !member.owner ? `<div class="social-actions"><button class="social-button" data-toggle-admin="${member.id}">${member.admin ? translateSource("取消管理员") : translateSource("设为管理员")}</button><button class="social-button" data-transfer-clan="${member.id}">${translateSource("转让")}</button><button class="social-button danger" data-kick-member="${member.id}">${translateSource("踢出")}</button></div>` : ""}
    </div>
  `).join("");

  const applications = (clan.applications || []).map((id) => {
    const profile = profileById(id);
    return profile ? `
      <div class="social-row">
        <div class="social-avatar"><img src="${profile.avatar}" alt="${profile.name}"></div>
        <div class="social-main"><h3>${profile.flag} ${profile.name}</h3><p>${translateSource("申请加入战队")}</p></div>
        <div class="social-actions"><button class="social-button" data-approve-app="${id}">${translateSource("同意")}</button><button class="social-button danger" data-reject-app="${id}">${translateSource("拒绝")}</button></div>
      </div>
    ` : "";
  }).join("");

  container.innerHTML = `
    <div class="clan-card"><div class="clan-card-head"><img src="${clan.avatar}" alt="${clan.name}"><div><h3>${clan.name}</h3><p>${clan.intro}</p></div></div><p>${clan.current}/${clan.max} ${translateSource("人")}</p></div>
    <h2>${translateSource("战队成员")}</h2><div class="social-list">${memberRows}</div>
    ${isOwner ? `<h2>${translateSource("入队申请")}</h2><div class="social-list">${applications || emptyState(translateSource("暂无申请"))}</div>` : ""}
    <div class="social-actions" style="margin-top:16px">
      <button class="social-button" data-invite-friend-clan>${translateSource("邀请好友入队")}</button>
      <button class="social-button" data-open-clan-chat>${translateSource("进入战队聊天房")}</button>
      ${isOwner ? `<button class="social-button" data-edit-clan>${translateSource("修改战队信息")}</button><button class="social-button danger" data-disband-clan>${translateSource("解散战队")}</button>` : `<button class="social-button danger" data-leave-clan>${translateSource("退出战队")}</button>`}
    </div>
  `;
}

function joinClan(clanId) {
  const clan = socialState.clans.find((item) => item.id === clanId);
  if (!clan) return;
  if (socialState.currentClanId) {
    showToast(translateSource("你已加入战队，不能同时加入多个战队"));
    return;
  }
  if (socialState.blocked.length && clan.members.some((member) => socialState.blocked.includes(member.id))) {
    showToast(translateSource("该战队包含黑名单用户，无法加入"));
    return;
  }
  if (clan.joinMode === "approval") {
    clan.applications.push("m1");
    saveSocialState();
    showToast(translateSource("入队申请已提交"));
    return;
  }
  socialState.currentClanId = clan.id;
  clan.current += 1;
  clan.members.push({ id: "self", name: "我", country: "中国", flag: "🇨🇳", online: true, owner: false });
  saveSocialState();
  trackEvent("clan_joined", { clanId: clan.id });
  showToast(translateSource("已加入战队"));
  renderClans();
  renderMyClan();
}

function createClan(event) {
  event.preventDefault();
  trackEvent("clan_create_attempt");
  if (socialState.currentClanId) {
    showToast(translateSource("你已加入战队，不能同时加入多个战队"));
    return;
  }
  const name = document.getElementById("clanName").value.trim();
  const intro = document.getElementById("clanIntro").value.trim();
  const tags = [...document.querySelectorAll("#clanTagOptions input:checked")].map((input) => input.value);
  const max = Number(document.getElementById("clanMaxSize").value);
  const joinMode = document.querySelector('input[name="clanJoinMode"]:checked').value;
  if (!name || !intro) {
    showToast(translateSource("请填写战队名称和简介"));
    return;
  }
  const clan = {
    id: `clan_${Date.now().toString(36)}`,
    name,
    intro,
    avatar: clanAvatar,
    tags,
    current: 1,
    max,
    joinMode,
    owner: "我",
    chatMessages: [],
    members: [{ id: "self", name: "我", country: "中国", flag: "🇨🇳", online: true, owner: true }],
    applications: ["m5", "m8"],
  };
  socialState.clans.push(clan);
  socialState.currentClanId = clan.id;
  saveSocialState();
  trackEvent("clan_created", { clanId: clan.id });
  showToast(translateSource("战队创建成功"));
  document.getElementById("clanCreateForm").reset();
  renderClans();
  renderMyClan();
  switchClanTab("my");
}

function switchFriendTab(name) {
  document.querySelectorAll("[data-friend-tab]").forEach((tab) => tab.classList.toggle("active", tab.dataset.friendTab === name));
  document.getElementById("friendListPanel").hidden = name !== "list";
  document.getElementById("friendRequestsPanel").hidden = name !== "requests";
  document.getElementById("friendBlockPanel").hidden = name !== "block";
}

function switchClanTab(name) {
  document.querySelectorAll("[data-clan-tab]").forEach((tab) => tab.classList.toggle("active", tab.dataset.clanTab === name));
  document.getElementById("myClanPanel").hidden = name !== "my";
  document.getElementById("clanListPanel").hidden = name !== "list";
  document.getElementById("clanCreatePanel").hidden = name !== "create";
}

function confirmAction(title, description, callback) {
  confirmCallback = callback;
  document.getElementById("confirmTitle").textContent = title;
  document.getElementById("confirmDescription").textContent = description;
  document.getElementById("confirmModal").classList.remove("hidden");
}

function renderPartnerIds() {
  document.querySelectorAll(".partner-card").forEach((card) => {
    const profile = profileById(card.dataset.friendId);
    if (!profile) return;
    const age = card.querySelector(".partner-age");
    if (age && !age.querySelector(".partner-id")) {
      const id = document.createElement("span");
      id.className = "partner-id";
      id.textContent = `ID: ${profile.publicId}`;
      age.appendChild(id);
    }
  });
}

function setupSocialEvents() {
  document.getElementById("openFriends").addEventListener("click", () => { renderFriends(); renderRequests(); renderBlocked(); renderFriendSearch(); showPage("friends"); });
  document.getElementById("openClan").addEventListener("click", () => { renderClans(); renderMyClan(); trackEvent("clan_page_open"); showPage("clan"); });
  document.getElementById("friendsBack").addEventListener("click", () => showPage("lobby"));
  document.getElementById("clanBack").addEventListener("click", () => showPage("lobby"));
  document.getElementById("friendSideClose").addEventListener("click", () => document.getElementById("friendSidePanel").hidden = true);
  document.getElementById("friendSideChat").addEventListener("click", () => {
    const friendId = document.getElementById("friendSideChat").dataset.friendId;
    if (friendId) openChat(friendId);
  });

  document.querySelectorAll("[data-friend-tab]").forEach((tab) => tab.addEventListener("click", () => switchFriendTab(tab.dataset.friendTab)));
  document.querySelectorAll("[data-clan-tab]").forEach((tab) => tab.addEventListener("click", () => switchClanTab(tab.dataset.clanTab)));

  document.addEventListener("click", (event) => {
    const friendDetail = event.target.closest("[data-open-friend-detail]");
    if (friendDetail) { openFriendDetail(friendDetail.dataset.openFriendDetail); return; }
    const addFriend = event.target.closest("[data-open-friend]");
    if (addFriend) { openFriendAdd(addFriend.dataset.openFriend); return; }
    const invite = event.target.closest("[data-invite-friend]");
    if (invite) { document.getElementById("inviteFriendList").innerHTML = getFriendProfiles().filter((f) => f.online && !isBlocked(f.id)).map((f) => `<div class="social-row" data-friend-id="${f.id}"><div class="social-avatar"><img src="${f.avatar}">${f.online ? '<i class="online-dot"></i>' : ""}</div><div class="social-main"><h3>${f.flag} ${f.name}</h3><p>${translateSource("在线")}</p></div><button class="social-button" data-invite-voice="${f.id}">${translateSource("邀请")}</button></div>`).join("") || emptyState(translateSource("没有在线好友")); document.getElementById("friendInviteModal").classList.remove("hidden"); return; }
    const block = event.target.closest("[data-block-friend]");
    if (block) { blockFriend(block.dataset.blockFriend); return; }
    const accept = event.target.closest("[data-accept-request]");
    if (accept) { const id = accept.dataset.acceptRequest; socialState.incomingRequests = socialState.incomingRequests.filter((x) => x !== id); if (!socialState.friends.includes(id)) socialState.friends.push(id); saveSocialState(); renderRequests(); renderFriends(); return; }
    const reject = event.target.closest("[data-reject-request]");
    if (reject) { socialState.incomingRequests = socialState.incomingRequests.filter((x) => x !== reject.dataset.rejectRequest); saveSocialState(); renderRequests(); return; }
    const unblock = event.target.closest("[data-unblock]");
    if (unblock) { socialState.blocked = socialState.blocked.filter((x) => x !== unblock.dataset.unblock); saveSocialState(); renderBlocked(); hideBlockedContent(); return; }
    const simAccept = event.target.closest("[data-sim-accept]");
    if (simAccept) { const id = simAccept.dataset.simAccept; socialState.sentRequests = socialState.sentRequests.filter((x) => x !== id); if (!socialState.friends.includes(id)) socialState.friends.push(id); saveSocialState(); renderRequests(); renderFriends(); return; }
    const simReject = event.target.closest("[data-sim-reject]");
    if (simReject) { socialState.sentRequests = socialState.sentRequests.filter((x) => x !== simReject.dataset.simReject); saveSocialState(); renderRequests(); return; }
    const joinClanBtn = event.target.closest("[data-join-clan]");
    if (joinClanBtn) { joinClan(joinClanBtn.dataset.joinClan); return; }
    const inviteVoice = event.target.closest("[data-invite-voice]");
    if (inviteVoice) { inviteFriendToVoice(inviteVoice.dataset.inviteVoice); return; }
    const kick = event.target.closest("[data-kick-member]");
    if (kick) { confirmAction(translateSource("踢出成员"), translateSource("确认将该成员移出战队？"), () => { const clan = socialState.clans.find((c) => c.id === socialState.currentClanId); clan.members = clan.members.filter((m) => m.id !== kick.dataset.kickMember); clan.current = clan.members.length; saveSocialState(); renderMyClan(); }); return; }
    const transfer = event.target.closest("[data-transfer-clan]");
    if (transfer) { confirmAction(translateSource("转让队长"), translateSource("确认将队长转让给该成员？"), () => { const clan = socialState.clans.find((c) => c.id === socialState.currentClanId); clan.members.forEach((m) => { m.owner = m.id === transfer.dataset.transferClan; }); clan.owner = clan.members.find((m) => m.owner).name; saveSocialState(); renderMyClan(); }); return; }
    const disband = event.target.closest("[data-disband-clan]");
    if (disband) { confirmAction(translateSource("解散战队"), translateSource("确认解散当前战队？此操作不可撤销"), () => { const disbandedId = socialState.currentClanId; socialState.clans = socialState.clans.filter((c) => c.id !== disbandedId); socialState.currentClanId = null; saveSocialState(); trackEvent("clan_disbanded", { clanId: disbandedId }); renderClans(); renderMyClan(); }); return; }
    const leave = event.target.closest("[data-leave-clan]");
    if (leave) { confirmAction(translateSource("退出战队"), translateSource("确认退出当前战队？"), () => { const clan = socialState.clans.find((c) => c.id === socialState.currentClanId); clan.members = clan.members.filter((m) => m.id !== "self"); clan.current = clan.members.length; socialState.currentClanId = null; saveSocialState(); trackEvent("clan_left", { clanId: clan?.id ?? null }); renderClans(); renderMyClan(); }); return; }
    const startRoom = event.target.closest("[data-start-clan-room]");
    if (startRoom) { openClanInvite(); return; }
    const editClan = event.target.closest("[data-edit-clan]");
    if (editClan) { startEditClan(); return; }
    const approveApp = event.target.closest("[data-approve-app]");
    if (approveApp) { approveClanApplication(approveApp.dataset.approveApp); return; }
    const rejectApp = event.target.closest("[data-reject-app]");
    if (rejectApp) { rejectClanApplication(rejectApp.dataset.rejectApp); return; }
    const toggleAdmin = event.target.closest("[data-toggle-admin]");
    if (toggleAdmin) { toggleClanAdmin(toggleAdmin.dataset.toggleAdmin); return; }
    const openClanChat = event.target.closest("[data-open-clan-chat]");
    if (openClanChat) { openClanChatRoom(); return; }
    const inviteFriendClan = event.target.closest("[data-invite-friend-clan]");
    if (inviteFriendClan) { openClanFriendInvite(); return; }
    const inviteFriendToClan = event.target.closest("[data-clan-invite-friend]");
    if (inviteFriendToClan) { inviteFriendIntoClan(inviteFriendToClan.dataset.clanInviteFriend); return; }
  });

  document.getElementById("friendAddSend").addEventListener("click", sendFriendRequest);
  document.getElementById("friendAddClose").addEventListener("click", () => document.getElementById("friendAddModal").classList.add("hidden"));
  document.getElementById("friendAddCancel").addEventListener("click", () => document.getElementById("friendAddModal").classList.add("hidden"));
  document.getElementById("userInfoClose").addEventListener("click", () => document.getElementById("userInfoModal").classList.add("hidden"));
  document.getElementById("userInfoAdd").addEventListener("click", () => {
    const id = document.getElementById("userInfoAdd").dataset.friendId;
    document.getElementById("userInfoModal").classList.add("hidden");
    if (id) openFriendAdd(id);
  });
  document.getElementById("friendInviteClose").addEventListener("click", () => document.getElementById("friendInviteModal").classList.add("hidden"));
  document.getElementById("clanInviteClose").addEventListener("click", () => document.getElementById("clanInviteModal").classList.add("hidden"));
  document.getElementById("confirmCancel").addEventListener("click", () => { confirmCallback = null; document.getElementById("confirmModal").classList.add("hidden"); });
  document.getElementById("confirmOk").addEventListener("click", () => { document.getElementById("confirmModal").classList.add("hidden"); const cb = confirmCallback; confirmCallback = null; cb?.(); });
  document.getElementById("clanCreateForm").addEventListener("submit", createClan);
  document.getElementById("clanInviteStart").addEventListener("click", startClanRoom);
  document.getElementById("clanFriendInviteClose").addEventListener("click", () => document.getElementById("clanFriendInviteModal").classList.add("hidden"));
  document.getElementById("clanChatBack").addEventListener("click", () => { renderMyClan(); showPage("clan"); });
  document.getElementById("clanChatSend").addEventListener("click", sendClanMessage);
  const clanVoiceButton = document.getElementById("clanChatVoiceButton");
  clanVoiceButton.addEventListener("pointerdown", (event) => { event.preventDefault(); window.startVoiceHold(clanVoiceButton, addClanVoiceMessage); });
  clanVoiceButton.addEventListener("click", (event) => {
    if (event.detail === 0) {
      window.startVoiceHold(clanVoiceButton, addClanVoiceMessage);
      setTimeout(() => window.finishVoiceHold(), 1000);
    }
  });
  document.getElementById("clanChatInput").addEventListener("keydown", (event) => { if (event.key === "Enter") sendClanMessage(); });
  document.getElementById("clanChatSearch").addEventListener("input", (event) => renderClanChat(event.target.value));
  document.getElementById("friendSearchInput").addEventListener("input", (event) => renderFriendSearch(event.target.value));
  document.getElementById("voiceAvatarButton").addEventListener("click", () => {
    if (currentMatchedUser?.id) openFriendAdd(currentMatchedUser.id);
  });
  setupClanCreateForm();
  renderPartnerIds();
}

function setupClanCreateForm() {
  const avatarPicker = document.getElementById("clanAvatarPicker");
  const avatars = ["avatar-1", "avatar-2", "avatar-3", "avatar-4", "avatar-5"].map((name) => `assets/avatars/${name}.svg`);
  avatarPicker.innerHTML = avatars.map((src, index) => `<button type="button" class="clan-avatar-option ${index === 0 ? "selected" : ""}" data-avatar="${src}"><img src="${src}" alt="战队头像"></button>`).join("");
  avatarPicker.addEventListener("click", (event) => {
    const option = event.target.closest("[data-avatar]");
    if (!option) return;
    clanAvatar = option.dataset.avatar;
    avatarPicker.querySelectorAll(".clan-avatar-option").forEach((item) => item.classList.toggle("selected", item === option));
  });
  const tagOptions = ["游戏", "唱歌", "聊天", "直播", "影视", "运动"];
  document.getElementById("clanTagOptions").innerHTML = tagOptions.map((tag) => `<label class="choice-chip"><input type="checkbox" name="clanTags" value="${tag}"><span>${translateSource(tag)}</span></label>`).join("");
  const maxSelect = document.getElementById("clanMaxSize");
  maxSelect.innerHTML = [10, 20, 30, 50, 100].map((n) => `<option value="${n}">${n} ${translateSource("人")}</option>`).join("");
}

function startEditClan() {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  editingClanId = clan.id;
  document.getElementById("clanName").value = clan.name;
  document.getElementById("clanIntro").value = clan.intro;
  clanAvatar = clan.avatar;
  document.getElementById("clanMaxSize").value = String(clan.max);
  const mode = document.querySelector(`input[name="clanJoinMode"][value="${clan.joinMode}"]`);
  if (mode) mode.checked = true;
  switchClanTab("create");
}

function openClanInvite() {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  const onlineMembers = clan.members.filter((member) => member.online && !isBlocked(member.id));
  document.getElementById("clanInviteList").innerHTML = onlineMembers.map((member) => `
    <div class="social-row"><div class="social-avatar"><span>${member.name[0]}</span><i class="online-dot"></i></div><div class="social-main"><h3>${member.flag} ${member.name}</h3><p>${translateSource("在线")}</p></div></div>
  `).join("") || emptyState(translateSource("没有在线成员"));
  document.getElementById("clanInviteModal").classList.remove("hidden");
}

function openClanFriendInvite() {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  const memberIds = clan.members.map((member) => member.id);
  const eligible = getFriendProfiles().filter((friend) => !memberIds.includes(friend.id) && !isBlocked(friend.id));
  document.getElementById("clanFriendInviteList").innerHTML = eligible.map((friend) => `
    <div class="social-row">
      <div class="social-avatar"><img src="${friend.avatar}" alt="${friend.name}">${friend.online ? '<i class="online-dot"></i>' : ""}</div>
      <div class="social-main"><h3>${friend.flag} ${friend.name}</h3><p>ID: ${friend.publicId} · ${translateSource(friend.country)}</p></div>
      <div class="social-actions"><button class="social-button" data-clan-invite-friend="${friend.id}">${translateSource("邀请")}</button></div>
    </div>
  `).join("") || emptyState(translateSource("没有可邀请的好友"));
  document.getElementById("clanFriendInviteModal").classList.remove("hidden");
}

function inviteFriendIntoClan(friendId) {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  const friend = profileById(friendId);
  if (!clan || !friend) return;
  if (clan.joinMode === "approval") {
    clan.applications.push(friendId);
  } else {
    clan.members.push({ id: friend.id, name: friend.name, country: friend.country, flag: friend.flag, online: friend.online, owner: false });
    clan.current = clan.members.length;
  }
  saveSocialState();
  renderMyClan();
  document.getElementById("clanFriendInviteModal").classList.add("hidden");
  showToast(translateSource("已邀请好友加入战队"));
}

function approveClanApplication(profileId) {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  const profile = profileById(profileId);
  if (!profile) return;
  clan.applications = clan.applications.filter((id) => id !== profileId);
  if (!clan.members.some((member) => member.id === profileId) && clan.members.length < clan.max) {
    clan.members.push({ id: profile.id, name: profile.name, country: profile.country, flag: profile.flag, online: profile.online, owner: false, admin: false });
    clan.current = clan.members.length;
  }
  saveSocialState();
  renderMyClan();
  showToast(translateSource("已同意入队申请"));
}

function rejectClanApplication(profileId) {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  clan.applications = clan.applications.filter((id) => id !== profileId);
  saveSocialState();
  renderMyClan();
  showToast(translateSource("已拒绝入队申请"));
}

function toggleClanAdmin(memberId) {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  const member = clan.members.find((item) => item.id === memberId);
  if (!member) return;
  member.admin = !member.admin;
  saveSocialState();
  renderMyClan();
  showToast(member.admin ? translateSource("已设为管理员") : translateSource("已取消管理员"));
}

function startClanRoom() {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  const target = clan.members.find((member) => member.online && !isBlocked(member.id) && member.id !== "self");
  const profile = profileById(target?.id) ?? socialProfiles[0];
  document.getElementById("clanInviteModal").classList.add("hidden");
  showToast(translateSource("已向在线成员发送战队房间邀请"));
  trackEvent("clan_room_started", { clanId: clan.id, invitees: clan.members.filter((m) => m.online).length });
  setTimeout(() => enterVoiceRoom(buildVoiceUser(profile)), 1200);
}

const clanChatSeed = [
  { name: "Leo", flag: "🇺🇸", original: "Anyone up for a game?", translations: { "zh-CN": "有人要一起玩游戏吗？", en: "Anyone up for a game?" } },
  { name: "Felix", flag: "🇩🇪", original: "Ich bin bereit!", translations: { "zh-CN": "我准备好了！", en: "I'm ready!" } },
  { name: "Yuki", flag: "🇯🇵", original: "一緒にやりましょう！", translations: { "zh-CN": "一起玩吧！", en: "Let's play together!" } },
];

function seedClanChat(clan) {
  if (clan.chatMessages?.length) return;
  const now = Date.now();
  clan.chatMessages = clanChatSeed.map((message, index) => ({
    ...message,
    id: `seed_${index}`,
    timestamp: now - (clanChatSeed.length - index) * 60000,
  }));
}

function renderClanChat(query = "") {
  const container = document.getElementById("clanChatMessages");
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  seedClanChat(clan);
  const normalized = query.trim().toLowerCase();
  const messages = normalized
    ? clan.chatMessages.filter((message) =>
        message.original.toLowerCase().includes(normalized) ||
        Object.values(message.translations ?? {}).some((value) => value.toLowerCase().includes(normalized))
      )
    : clan.chatMessages;

  container.innerHTML = messages.map((message) => {
    const time = new Date(message.timestamp).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
    if (message.voice) {
      return `<div class="clan-message translated">
        <span class="clan-message-label">${message.flag ?? ""} ${message.name ?? translateSource("我")} · ${time}</span>
        <div class="voice-bubble"><div class="voice-msg"><button type="button" data-play-voice="${message.id}">🔊</button><span class="voice-wave"><i></i><i></i><i></i><i></i></span><small>${message.duration ?? 1}″</small></div></div>
      </div>`;
    }
    return `
    <div class="clan-message original">
      <span class="clan-message-label">${message.flag ?? ""} ${message.name ?? translateSource("我")} · ${time}</span>
      <div class="voice-bubble">${message.original}</div>
    </div>
    <div class="clan-message translated">
      <span class="clan-message-label">${translateSource("AI 翻译 Agent")} · ${time}</span>
      <div class="voice-bubble">${message.translations?.[currentLanguage] ?? message.translations?.en ?? message.original}</div>
    </div>
  `;
  }).join("") || emptyState(translateSource("暂无聊天记录"));
}

function addClanVoiceMessage({ audioUrl, duration }) {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  clan.chatMessages.push({ id: `clan_voice_${Date.now()}`, name: "我", flag: "🇨🇳", voice: true, duration, audioUrl, timestamp: Date.now() });
  saveSocialState();
  renderClanChat(document.getElementById("clanChatSearch").value);
}

function openClanChatRoom() {
  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  document.getElementById("clanChatTitle").textContent = clan.name;
  document.getElementById("clanChatSubtitle").textContent = translateSource("公共聊天房");
  document.getElementById("clanChatInput").value = "";
  document.getElementById("clanChatSearch").value = "";
  document.getElementById("clanRiskAlert").className = "risk-alert";
  renderClanChat();
  showPage("clanChat");
}

async function sendClanMessage() {
  const text = document.getElementById("clanChatInput").value.trim();
  if (!text) return;
  const risk = reviewRisk(text);
  const alert = document.getElementById("clanRiskAlert");
  if (risk.level === "high") {
    reportRisk(text, "high");
    alert.className = "risk-alert high";
    alert.textContent = translateSource("内容不符合社区规范，请修改");
    return;
  }
  alert.className = `risk-alert ${risk.level === "low" ? "low" : ""}`;
  alert.textContent = risk.level === "low" ? translateSource("该内容可能引起不适，请谨慎发送") : "";

  const clan = socialState.clans.find((item) => item.id === socialState.currentClanId);
  if (!clan) return;
  seedClanChat(clan);
  const timestamp = Date.now();
  clan.chatMessages.push({
    id: `msg_${timestamp}`,
    name: "我",
    flag: "🇨🇳",
    original: text,
    translations: { "zh-CN": text, en: text },
    timestamp,
  });
  document.getElementById("clanChatInput").value = "";

  const translation = await translateText(text, "en");
  clan.chatMessages.push({
    id: `agent_${timestamp}`,
    name: translateSource("AI 翻译 Agent"),
    flag: "",
    original: translation || text,
    translations: { "zh-CN": translation || text, en: translation || text },
    timestamp,
  });
  saveSocialState();
  renderClanChat(document.getElementById("clanChatSearch").value);
  const container = document.getElementById("clanChatMessages");
  container.scrollTop = container.scrollHeight;
}

setupSocialEvents();
window.showUserInfo = showUserInfo;
window.findProfileById = profileById;
window.findProfileByQuery = (query) => {
  const normalized = String(query).trim().toLowerCase();
  return socialProfiles.find((profile) => profile.publicId === normalized || profile.name.toLowerCase() === normalized);
};
window.searchProfiles = (query) => {
  const normalized = String(query).trim().toLowerCase();
  if (!normalized) return [];
  return socialProfiles.filter((profile) =>
    profile.name.toLowerCase().includes(normalized) ||
    profile.publicId.includes(normalized)
  ).slice(0, 5);
};
