// 个人动态模块：
// - 权限校验优先级：拉黑 > 本条屏蔽名单 > 可见范围
// - 发布时先经过风控 Agent 模拟审核，再写入本地动态流
// - AI 翻译按钮调用翻译主 Agent，按需翻译，不自动翻译

const momentsKey = "chatlink-moments";
const viewerId = "me";
let moments = loadMoments();
let momentsTab = "friends";
let commentMomentId = null;
let publishMedia = [];
let publishVideo = null;

function loadMoments() {
  try {
    const saved = JSON.parse(localStorage.getItem(momentsKey));
    if (saved) return saved;
  } catch {
    // 首次进入时使用种子数据
  }
  const now = Date.now();
  return [
    {
      id: "seed_1",
      authorId: "m3",
      text: "Hello from New York! Who wants to play a game tonight?",
      images: ["assets/avatars/avatar-3.svg"],
      video: null,
      visibility: "public",
      excludeIds: [],
      likes: ["m2", "m6"],
      likedByMe: false,
      comments: [{ id: "c1", authorId: "m2", text: "Let's go! 🎮" }],
      createdAt: now - 3600000,
    },
    {
      id: "seed_2",
      authorId: "m2",
      text: "分享一首好听的歌给大家 🎵",
      images: [],
      video: null,
      visibility: "friends",
      excludeIds: [],
      likes: [],
      likedByMe: false,
      comments: [],
      createdAt: now - 7200000,
    },
    {
      id: "seed_3",
      authorId: "me",
      text: "今天加入了新战队，认识了很多新朋友！",
      images: ["assets/avatars/avatar-1.svg"],
      video: null,
      visibility: "public",
      excludeIds: [],
      likes: ["m3"],
      likedByMe: false,
      comments: [{ id: "c2", authorId: "m3", text: "欢迎加入！" }],
      createdAt: now - 10800000,
    },
    {
      id: "seed_4",
      authorId: "m6",
      text: "Só um ensaio para a live de hoje 🎤",
      images: [],
      video: null,
      visibility: "private",
      excludeIds: [],
      likes: [],
      likedByMe: false,
      comments: [],
      createdAt: now - 14400000,
    },
  ];
}

function saveMoments() {
  localStorage.setItem(momentsKey, JSON.stringify(moments));
}

function currentUser() {
  const account = getCurrentAccount?.() ?? {};
  return {
    id: viewerId,
    name: account.nickname || "我",
    flag: "🇨🇳",
    country: "中国",
    avatar: account.avatar || "assets/avatars/avatar-1.svg",
  };
}

function authorFor(id) {
  return id === viewerId ? currentUser() : profileById(id);
}

function canViewMoment(moment) {
  const isAuthor = moment.authorId === viewerId;
  if (!isAuthor) {
    const author = profileById(moment.authorId);
    if (author && isBlocked(author.id)) return false;
  }
  if (moment.excludeIds?.includes(viewerId)) return false;
  if (moment.visibility === "private" && !isAuthor) return false;
  if (moment.visibility === "friends" && !isAuthor && !socialState.friends.includes(moment.authorId)) return false;
  return true;
}

function switchMomentsTab(tab) {
  momentsTab = tab;
  document.querySelectorAll("[data-moments-tab]").forEach((button) => button.classList.toggle("active", button.dataset.momentsTab === tab));
  renderMoments();
}

function renderMoments() {
  const list = moments
    .filter((moment) => (momentsTab === "mine" ? moment.authorId === viewerId : true))
    .filter(canViewMoment)
    .sort((a, b) => b.createdAt - a.createdAt);
  document.getElementById("momentsFeed").innerHTML = list.map(renderMomentCard).join("") || `<div class="social-row"><p>${translateSource("暂无动态")}</p></div>`;
}

function renderMomentCard(moment) {
  const author = authorFor(moment.authorId);
  if (!author) return "";
  const isAuthor = moment.authorId === viewerId;
  const time = new Date(moment.createdAt).toLocaleString("zh-CN", { hour12: false });
  const media = [...(moment.images ?? [])].map((src) => `<img src="${src}" alt="">`).join("") + (moment.video ? `<video src="${moment.video}" controls></video>` : "");
  const showInteractions = moment.visibility !== "private";
  const likers = (moment.likes ?? []).map((id) => authorFor(id)?.name ?? "?").filter(Boolean).join("、");
  const comments = (moment.comments ?? []).map((comment) => {
    const commentAuthor = authorFor(comment.authorId);
    return `<div class="moment-comment"><strong>${commentAuthor?.name ?? "?"}</strong>：${comment.text}${comment.authorId === viewerId ? ` <button class="social-button danger" data-delete-comment="${comment.id}">${translateSource("删除")}</button>` : ""}</div>`;
  }).join("");
  return `
    <article class="moment-card" data-moment-id="${moment.id}">
      <div class="moment-head">
        <img src="${author.avatar}" alt="${author.name}">
        <div class="moment-author">
          <h3>${author.flag ?? ""} ${author.name}</h3>
          <p>${author.id === viewerId ? translateSource("中国") : translateSource(author.country)} · ${time}${moment.visibility === "public" ? ` · ${translateSource("公开")}` : moment.visibility === "friends" ? ` · ${translateSource("仅好友可见")}` : moment.visibility === "private" ? ` · ${translateSource("仅自己可见")}` : ` · ${translateSource("不给指定人看")}`}</p>
        </div>
        ${isAuthor ? `<button class="social-button danger" data-delete-moment="${moment.id}">${translateSource("删除")}</button>` : ""}
      </div>
      <p class="moment-text">${moment.text}</p>
      ${media ? `<div class="moment-media">${media}</div>` : ""}
      ${showInteractions ? `
        <div class="moment-actions">
          <button class="social-button ${moment.likedByMe ? "liked" : ""}" data-like-moment="${moment.id}">${translateSource("点赞")} ${moment.likes.length}</button>
          <button class="social-button" data-translate-moment="${moment.id}">${translateSource("AI 翻译")}</button>
        </div>
        ${likers ? `<div class="moment-like-line">${translateSource("点赞的人")}：${likers}</div>` : ""}
        <div class="moment-comments">${comments}</div>
        <div class="moment-comment-composer">
          <input id="commentInput_${moment.id}" type="text" maxlength="160" placeholder="${translateSource("写评论…")}">
          <button type="button" data-send-comment="${moment.id}">${translateSource("发送")}</button>
        </div>` : ""}
      <div id="momentTranslation_${moment.id}"></div>
    </article>
  `;
}

function toggleLike(momentId) {
  const moment = moments.find((item) => item.id === momentId);
  if (!moment || !canViewMoment(moment) || moment.visibility === "private") return;
  moment.likedByMe = !moment.likedByMe;
  if (moment.likedByMe && !moment.likes.includes(viewerId)) moment.likes.push(viewerId);
  if (!moment.likedByMe) moment.likes = moment.likes.filter((id) => id !== viewerId);
  saveMoments();
  renderMoments();
}

function openComments(momentId) {
  commentMomentId = momentId;
  renderComments();
  document.getElementById("commentModal").classList.remove("hidden");
}

function renderComments() {
  const moment = moments.find((item) => item.id === commentMomentId);
  if (!moment) return;
  document.getElementById("commentList").innerHTML = moment.comments.map((comment) => {
    const author = authorFor(comment.authorId);
    return `<div class="comment-row"><strong>${author?.name ?? "?"}</strong><p>${comment.text}</p>${comment.authorId === viewerId ? `<button class="social-button danger" data-delete-comment="${comment.id}">${translateSource("删除")}</button>` : ""}</div>`;
  }).join("") || `<p>${translateSource("暂无评论")}</p>`;
}

function addComment() {
  const moment = moments.find((item) => item.id === commentMomentId);
  const text = document.getElementById("commentInput").value.trim();
  if (!moment || !text) return;
  moment.comments.push({ id: `comment_${Date.now()}`, authorId: viewerId, text });
  document.getElementById("commentInput").value = "";
  saveMoments();
  renderComments();
  renderMoments();
}

function sendCommentInline(momentId) {
  const moment = moments.find((item) => item.id === momentId);
  const input = document.getElementById(`commentInput_${momentId}`);
  const text = input?.value.trim();
  if (!moment || !text) return;
  moment.comments.push({ id: `comment_${Date.now()}`, authorId: viewerId, text });
  input.value = "";
  saveMoments();
  renderMoments();
}

function deleteComment(commentId) {
  const moment = moments.find((item) => item.id === commentMomentId);
  if (!moment) return;
  moment.comments = moment.comments.filter((comment) => comment.id !== commentId);
  saveMoments();
  renderComments();
  renderMoments();
}

async function translateMoment(momentId) {
  const moment = moments.find((item) => item.id === momentId);
  const target = document.getElementById(`momentTranslation_${momentId}`);
  if (!moment || !target) return;
  target.className = "moment-translation";
  target.textContent = translateSource("翻译中…");
  const translation = await translateText(moment.text, currentLanguage);
  target.textContent = translation || moment.text;
}

function deleteMoment(momentId) {
  moments = moments.filter((item) => item.id !== momentId);
  saveMoments();
  renderMoments();
  showToast(translateSource("动态已删除"));
}

function openPublishMoment() {
  publishMedia = [];
  publishVideo = null;
  document.getElementById("momentText").value = "";
  document.getElementById("momentMediaPreview").innerHTML = "";
  document.getElementById("momentVisibility").value = "public";
  document.getElementById("momentExcludeWrap").hidden = true;
  document.getElementById("momentPublishStatus").textContent = "";
  const excludeList = document.getElementById("momentExcludeList");
  excludeList.innerHTML = getFriendProfiles().map((friend) => `<label class="choice-chip"><input type="checkbox" name="momentExclude" value="${friend.id}"><span>${friend.name}</span></label>`).join("");
  document.getElementById("publishMomentModal").classList.remove("hidden");
}

function previewPublishMedia() {
  const container = document.getElementById("momentMediaPreview");
  container.innerHTML = [
    ...publishMedia.map((src) => `<img src="${src}" alt="">`),
    publishVideo ? `<video src="${publishVideo}" controls></video>` : "",
  ].join("");
}

function submitMoment(event) {
  event.preventDefault();
  const text = document.getElementById("momentText").value.trim();
  if (!text && !publishMedia.length && !publishVideo) {
    document.getElementById("momentPublishStatus").textContent = translateSource("请填写文字或上传图片/视频");
    return;
  }
  document.getElementById("momentPublishStatus").textContent = translateSource("内容安全审核中");
  setTimeout(() => {
    const visibility = document.getElementById("momentVisibility").value;
    const excludeIds = [...document.querySelectorAll('input[name="momentExclude"]:checked')].map((input) => input.value);
    moments.push({
      id: `moment_${Date.now().toString(36)}`,
      authorId: viewerId,
      text,
      images: publishMedia,
      video: publishVideo,
      visibility,
      excludeIds,
      likes: [],
      likedByMe: false,
      comments: [],
      createdAt: Date.now(),
    });
    saveMoments();
    trackEvent("moment_published", { visibility, mediaCount: publishMedia.length + (publishVideo ? 1 : 0) });
    document.getElementById("publishMomentModal").classList.add("hidden");
    renderMoments();
    showToast(translateSource("动态发布成功"));
  }, 900);
}

function setupMoments() {
  document.getElementById("openMoments").addEventListener("click", () => { renderMoments(); showPage("moments"); });
  document.getElementById("momentsBack").addEventListener("click", () => showPage("lobby"));
  document.getElementById("publishMomentTop").addEventListener("click", openPublishMoment);
  document.querySelectorAll("[data-moments-tab]").forEach((button) => button.addEventListener("click", () => switchMomentsTab(button.dataset.momentsTab)));

  document.addEventListener("click", (event) => {
    const like = event.target.closest("[data-like-moment]");
    if (like) { toggleLike(like.dataset.likeMoment); return; }
    const comment = event.target.closest("[data-comment-moment]");
    if (comment) { openComments(comment.dataset.commentMoment); return; }
    const sendComment = event.target.closest("[data-send-comment]");
    if (sendComment) { sendCommentInline(sendComment.dataset.sendComment); return; }
    const translate = event.target.closest("[data-translate-moment]");
    if (translate) { translateMoment(translate.dataset.translateMoment); return; }
    const del = event.target.closest("[data-delete-moment]");
    if (del) { deleteMoment(del.dataset.deleteMoment); return; }
    const delComment = event.target.closest("[data-delete-comment]");
    if (delComment) { deleteComment(delComment.dataset.deleteComment); return; }
  });

  document.getElementById("publishMomentClose").addEventListener("click", () => document.getElementById("publishMomentModal").classList.add("hidden"));
  document.getElementById("publishMomentCancel").addEventListener("click", () => document.getElementById("publishMomentModal").classList.add("hidden"));
  document.getElementById("publishMomentForm").addEventListener("submit", submitMoment);
  document.getElementById("momentVisibility").addEventListener("change", (event) => {
    document.getElementById("momentExcludeWrap").hidden = event.target.value !== "exclude";
  });
  document.getElementById("momentImageInput").addEventListener("change", (event) => {
    [...event.target.files].forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => { publishMedia.push(reader.result); previewPublishMedia(); };
      reader.readAsDataURL(file);
    });
  });
  document.getElementById("momentVideoInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (file) { publishVideo = URL.createObjectURL(file); previewPublishMedia(); }
  });
  document.getElementById("commentSend").addEventListener("click", addComment);
  document.getElementById("commentInput").addEventListener("keydown", (event) => { if (event.key === "Enter") addComment(); });
  document.getElementById("commentClose").addEventListener("click", () => document.getElementById("commentModal").classList.add("hidden"));

  const profileButton = document.getElementById("openProfile");
  const profileMenu = document.getElementById("profileMenu");
  profileButton.addEventListener("click", (event) => {
    event.stopPropagation();
    profileMenu.hidden = !profileMenu.hidden;
  });
  document.addEventListener("click", () => { profileMenu.hidden = true; });
  profileMenu.addEventListener("click", (event) => {
    event.stopPropagation();
    const action = event.target.closest("[data-profile-menu]")?.dataset.profileMenu;
    profileMenu.hidden = true;
    if (action === "home") openProfileEditor();
    if (action === "publish") openPublishMoment();
  });
}

setupMoments();
window.getUserMoments = (authorId) => moments.filter((moment) => moment.authorId === authorId && canViewMoment(moment));
