const $ = (selector) => document.querySelector(selector);
const panel = $("#panel");
const panelBody = $("#panelBody");
const storage = {
  get(key, fallback) {
    try { return localStorage.getItem(key) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) {
    try { localStorage.setItem(key, value); return true; }
    catch { return false; }
  }
};
const validTime = (value) => /^([01]\d|2[0-3]):[0-5]\d$/.test(value);
const savedTime = storage.get("doudouTime", "07:00");
const state = {
  time: validTime(savedTime) ? savedTime : "07:00",
  on: storage.get("doudouOn", "false") === "true",
  pose: "sit",
  mood: "心情不错",
  message: "豆豆正在等你来陪它。",
  saved: true
};

// Crop windows refer to the unchanged, original artwork, in source pixels.
const master = {src:"./豆豆狗狗角色设定集.png",width:1199,height:1312};
const furniture = {src:"./豆豆的家·场景元素拆分.png",width:1536,height:1024};
const poses = {
  sit: {box:[486,82,220,267],label:"豆豆坐着"},
  happy: {box:[731,493,226,184],label:"豆豆露出满足的表情"},
  play: {box:[946,797,239,199],label:"豆豆陪你玩球"},
  sleep: {box:[19,799,244,198],label:"豆豆睡觉"},
  treat: {box:[32,491,237,188],label:"豆豆开心的表情"}
};
const objects = [
  ["床",[206,286,257,178]], ["狗窝",[563,339,199,117]],
  ["地毯",[819,345,209,115]], ["床头柜",[51,574,130,120]],
  ["书架",[212,521,135,174]], ["窗户",[989,81,192,159]],
  ["台灯",[630,571,94,99]], ["闹钟",[749,578,78,84]],
  ["小球",[1318,579,83,83]], ["绿植",[181,801,126,151]]
];

function crop(sheet, box, label) {
  const [x,y,w,h] = box;
  const style = "aspect-ratio:"+w+"/"+h;
  const imageStyle = "width:"+(sheet.width/w*100)+"%;height:"+(sheet.height/h*100)+"%;left:"+(-x/w*100)+"%;top:"+(-y/h*100)+"%";
  return '<div class="art-crop" style="'+style+'"><img src="'+sheet.src+'" alt="'+label+'" style="'+imageStyle+'" decoding="async"></div>';
}
function petArt() {
  const pose = poses[state.pose];
  return crop(master, pose.box, pose.label);
}
function furnitureGallery() {
  return '<div class="furniture-grid">'+objects.map(([label,box])=>'<figure class="furniture-item">'+crop(furniture,box,label)+'<figcaption>'+label+'</figcaption></figure>').join("")+'</div>';
}
function refresh() {
  $("#alarmText").textContent = state.time;
  $("#alarmOn").checked = state.on;
  $("#repeatText").textContent = state.saved
    ? (state.on ? "已启用设置 · 不会实际响铃" : "闹钟设置已关闭")
    : "未能保存到浏览器 · 不会响铃";
  $("#mood").textContent = state.message;
  $("#moodShort").textContent = state.mood;
}
function show(html) {
  panelBody.innerHTML = html;
  if (panel.open) return;
  if (typeof panel.showModal === "function") panel.showModal();
  else panel.setAttribute("open", "");
}
function closePanel() {
  if (!panel.open && !panel.hasAttribute("open")) return;
  if (typeof panel.close === "function") panel.close();
  else panel.removeAttribute("open");
}
const playMessages = {
  "摸摸豆豆": ["happy","汪！豆豆蹭了蹭你的手～","超开心"],
  "陪玩球": ["play","豆豆陪你玩起了小球！","想玩耍"],
  "喂零食": ["treat","豆豆开心地收到了零食～","超开心"],
  "陪睡觉": ["sleep","豆豆安静地睡着啦。","睡觉中"]
};
function play(action) {
  const next = playMessages[action];
  if (!next) return;
  [state.pose, state.message, state.mood] = next;
  refresh();
  const feedback = $("#tabFeedback");
  if (feedback) feedback.textContent = state.message;
  const stage = $("#petStage");
  if (stage) stage.innerHTML = petArt();
  const dog = $("#dog");
  dog.classList.remove("is-petted");
  void dog.offsetWidth;
  dog.classList.add("is-petted");
  clearTimeout(play.heartTimer);
  play.heartTimer = setTimeout(()=>dog.classList.remove("is-petted"),900);
}

const main = $("main");
const homeSections = Array.from(main.children);
const tabPage = document.createElement("section");
tabPage.className = "info";
tabPage.style.cssText = "margin:16px 0;min-height:240px;padding:16px";
tabPage.hidden = true;
main.append(tabPage);
let currentTab = "home";
function navigate(tab) {
  currentTab = tab;
  document.querySelectorAll(".nav button").forEach(item => {
    item.classList.toggle("active", item.dataset.tab === tab);
    if(item.dataset.tab === tab) item.setAttribute("aria-current","page");
    else item.removeAttribute("aria-current");
  });
  homeSections.forEach((section,index) => section.hidden = tab !== "home" && !(tab === "decorate" && index === 0));
  tabPage.hidden = tab === "home";
  tabPage.innerHTML = "";
  if(tab === "alarm") tabPage.innerHTML = `<h2>闹钟设置</h2><p><label>起床时间 <input id="time" type="time" value="${state.time}" required></label></p><p><label><input type="checkbox" id="pageAlarmOn" ${state.on?"checked":""}> 启用网页设置</label></p><button id="saveAlarm" class="dialog-primary">保存设置</button><p class="hint">网页演示仅保存时间与开关，不会在 iPhone 锁屏、后台或前台响铃。请继续使用手机系统闹钟。</p><p id="tabFeedback" role="status"></p>`;
  if(tab === "decorate") tabPage.innerHTML = '<h2>布置房间</h2><p>温馨卧室</p><h3>原稿家具</h3>'+furnitureGallery()+'<p class="hint">展示已确认的原始家具。暂不支持拖拽、替换或保存摆放。</p>';
  if(tab === "dog") {
    tabPage.innerHTML = '<h2>豆豆</h2><div id="petStage" class="pet-stage">'+petArt()+'</div><p id="tabFeedback" role="status"></p><div class="chips"><button data-play="摸摸豆豆">♡ 摸摸豆豆</button><button data-play="陪玩球">⚽ 陪玩球</button><button data-play="喂零食">🦴 喂零食</button><button data-play="陪睡觉">☾ 陪睡觉</button></div>';
    $("#tabFeedback").textContent = state.message;
  }
  window.scrollTo(0,0);
}
document.querySelectorAll("[data-tab]").forEach(button => {
  button.addEventListener("click",()=>navigate(button.dataset.tab));
});
document.addEventListener("click",event=>{
  const target = event.target.closest("button");
  if (!target) return;
  if (target.id === "saveAlarm") {
    const input = $("#time");
    if (!input || !validTime(input.value)) { input?.focus(); return; }
    state.time = input.value;
    state.on = $("#pageAlarmOn").checked;
    const savedTime = storage.set("doudouTime", state.time);
    const savedOn = storage.set("doudouOn", String(state.on));
    state.saved = savedTime && savedOn;
    refresh();
    $("#tabFeedback").textContent = state.saved ? "设置已在此浏览器保存。" : "保存失败：浏览器存储不可用。";
  }
  if (target.dataset.play) play(target.dataset.play);
});
$("#alarmOn").addEventListener("change",event=>{
  state.on = event.target.checked;
  state.saved = storage.set("doudouOn", String(state.on));
  refresh();
});
$("#dog").addEventListener("click",()=>play("摸摸豆豆"));
$("#reminderButton").addEventListener("click",()=>{
  show("<h2>提醒</h2><p>此网页不提供系统通知或响铃。起床提醒请使用 iPhone 系统闹钟。</p>");
});
$("#settingsButton").addEventListener("click",()=>{
  show("<h2>设置</h2><p>豆豆的家 · 原始美术互动演示</p><p class='hint'>闹钟设置仅保存在当前浏览器。清除 Safari 网站数据后会被清除。</p>");
});
$("#closePanel").addEventListener("click",closePanel);
panel.addEventListener("click",event=>{ if(event.target===panel) closePanel(); });
refresh();
if ("serviceWorker" in navigator) {
  window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
}
