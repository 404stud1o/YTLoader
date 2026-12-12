/* YTLoader by 404 Studio.
   Flow per file: GET {host}/api/v2/download (format, url, apikey) creates a job
   and returns its progress_url; that URL is polled until progress reaches 1000,
   then download_url is the file. A job is only charged when its link is ready.
   A new job is never sent again on its own (each send is a new, billable job),
   only when the user presses Try Again. */
import { t, setLang, getLang, applyI18n, LANGS } from "./i18n.js";

const CFG = window.YTL_CONFIG;
const $ = (sel, el = document) => el.querySelector(sel);

const store = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem("ytl." + key); return v === null ? fallback : v; }
    catch { return fallback; }
  },
  set(key, value) {
    try { value === null ? localStorage.removeItem("ytl." + key) : localStorage.setItem("ytl." + key, value); }
    catch { /* storage unavailable: the choice still applies for this visit */ }
  }
};

/* ---------- options ---------- */
const QUALITIES = [
  { value: "360", main: "360p", sub: "SD" },
  { value: "480", main: "480p", sub: "SD" },
  { value: "720", main: "720p", sub: "HD" },
  { value: "1080", main: "1080p", sub: "FHD" },
  { value: "1440", main: "1440p", sub: "2K" },
  { value: "4k", main: "4K", sub: "UHD" }
];
const AUDIO = Object.keys(CFG.audio);
const audioSub = key => {
  const a = CFG.audio[key];
  if (key === "flac" || key === "wav") return t("lossless");
  return a.bitrate ? `${a.bitrate} kbps` : t("source");
};

const pick = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);
const state = {
  mode: pick(store.get("mode"), ["video", "audio"], "video"),
  container: pick(store.get("container"), Object.keys(CFG.video), "mp4"),
  quality: pick(store.get("quality"), QUALITIES.map(q => q.value), "1080"),
  afmt: pick(store.get("afmt"), AUDIO, "mp3"),
  videoId: null
};

function radioGroup(el, items, current, onPick) {
  el.replaceChildren(...items.map(item => {
    const b = document.createElement("button");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.dataset.value = item.value;
    b.disabled = !!item.disabled;
    b.setAttribute("aria-checked", String(item.value === current));
    const main = document.createElement("span");
    main.className = "c-main";
    main.textContent = item.main;
    b.append(main);
    if (item.sub) {
      const sub = document.createElement("span");
      sub.className = "c-sub";
      sub.textContent = item.sub;
      b.append(sub);
    }
    b.addEventListener("click", () => onPick(item.value));
    return b;
  }));
}

function setChecked(el, current) {
  el.querySelectorAll("[role=radio]").forEach(b => b.setAttribute("aria-checked", String(b.dataset.value === current)));
}

function renderOptions() {
  setChecked($("#mode"), state.mode);
  $("#video-opts").hidden = state.mode !== "video";
  $("#audio-opts").hidden = state.mode !== "audio";

  const offered = CFG.video[state.container];
  if (!offered[state.quality]) {
    // keep the nearest size the container offers, preferring the larger one
    const avail = QUALITIES.map(q => q.value).filter(v => offered[v]);
    const idx = QUALITIES.findIndex(q => q.value === state.quality);
    state.quality = avail.find(v => QUALITIES.findIndex(q => q.value === v) >= idx) || avail[avail.length - 1];
  }
  setChecked($("#container"), state.container);
  radioGroup($("#quality"), QUALITIES.map(q => ({ ...q, disabled: !offered[q.value] })), state.quality, v => {
    state.quality = v; store.set("quality", v); renderOptions();
  });
  $("#video-hint").textContent = t(state.container === "webm" ? "webmHint" : "mp4Hint");

  radioGroup($("#afmt"), AUDIO.map(k => ({ value: k, main: k.toUpperCase(), sub: audioSub(k) })), state.afmt, v => {
    state.afmt = v; store.set("afmt", v); renderOptions();
  });
}

$("#mode").addEventListener("click", e => {
  const b = e.target.closest("[role=radio]");
  if (!b) return;
  state.mode = b.dataset.value; store.set("mode", state.mode); renderOptions();
});
$("#container").addEventListener("click", e => {
  const b = e.target.closest("[role=radio]");
  if (!b) return;
  state.container = b.dataset.value; store.set("container", state.container); renderOptions();
});

/* ---------- link field ---------- */
const ID_RE = /^[\w-]{11}$/;

export function parseYouTube(raw) {
  const s = (raw || "").trim();
  if (!s) return null;
  if (ID_RE.test(s)) return s;
  let u;
  try { u = new URL(/^https?:\/\//i.test(s) ? s : "https://" + s); } catch { return null; }
  const host = u.hostname.toLowerCase().replace(/^(www\.|m\.|music\.)/, "");
  let id = null;
  if (host === "youtu.be") id = u.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v");
    else {
      const m = u.pathname.match(/^\/(?:shorts|live|embed|v)\/([\w-]{11})/);
      if (m) id = m[1];
    }
  }
  return id && ID_RE.test(id) ? id : null;
}
const watchUrl = id => `https://www.youtube.com/watch?v=${id}`;
const thumbUrl = id => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

const titles = new Map();      // videoId -> title, from oEmbed or the API
async function lookupTitle(id) {
  if (titles.has(id)) return titles.get(id);
  try {
    const res = await fetch(`https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(watchUrl(id))}`);
    if (res.ok) {
      const data = await res.json();
      if (data.title) { titles.set(id, data.title); return data.title; }
    }
  } catch { /* oEmbed is a nicety: the API sends the title too */ }
  return null;
}

const urlInput = $("#url");
let urlMsgKey = "";
function showUrlMsg(key, kind = "") {
  urlMsgKey = key;
  const el = $("#url-msg");
  el.textContent = key ? t(key) : "";
  el.className = "field-msg" + (kind ? " " + kind : "");
  $("#url-field").classList.toggle("bad", kind === "err");
}

async function onUrlChange() {
  const raw = urlInput.value;
  const id = parseYouTube(raw);
  state.videoId = id;
  $("#preview").hidden = !id;
  if (!raw.trim()) { showUrlMsg(""); return; }
  if (!id) { showUrlMsg("urlBad", "err"); return; }
  showUrlMsg("");
  $("#pv-img").src = thumbUrl(id);
  $("#pv-id").textContent = id;
  $("#pv-title").textContent = titles.get(id) || t("ytVideo");
  const title = await lookupTitle(id);
  if (title && state.videoId === id) $("#pv-title").textContent = title;
}
let urlTimer = 0;
urlInput.addEventListener("input", () => { clearTimeout(urlTimer); urlTimer = setTimeout(onUrlChange, 250); });
urlInput.addEventListener("change", onUrlChange);

$("#paste").addEventListener("click", async () => {
  try {
    urlInput.value = (await navigator.clipboard.readText()).trim();
    onUrlChange();
  } catch {
    showUrlMsg("pasteDenied", "err");
    urlInput.focus();
  }
});

/* ---------- API key ---------- */
const savedKey = () => store.get("apikey", "");
const apiKey = () => savedKey() || CFG.apiKey || "";
const keyDlg = $("#key-dlg");
function syncKeyDot() { $("#key-dot").hidden = !!apiKey(); }
function openKeyDialog() {
  $("#key-input").value = savedKey();
  $("#key-source").textContent = t(savedKey() ? "keySourceLocal" : CFG.apiKey ? "keySourceConfig" : "keySourceNone");
  keyDlg.showModal();
}
$("#key-btn").addEventListener("click", openKeyDialog);
$("#key-form").addEventListener("submit", () => {
  store.set("apikey", $("#key-input").value.trim() || null);
  syncKeyDot();
  setFormMsg("");
});
$("#key-clear").addEventListener("click", () => {
  store.set("apikey", null);
  $("#key-input").value = "";
  syncKeyDot();
  keyDlg.close();
});
keyDlg.addEventListener("click", e => { if (e.target === keyDlg) keyDlg.close(); });

/* ---------- jobs ---------- */
const jobs = [];
let nextJobId = 1;
const isTrue = v => v === true || v === 1 || v === "1" || v === "true";

async function readJson(res) {
  try { return await res.json(); } catch { return null; }
}

function apiError(status, data) {
  const msg = String(data?.message || data?.text || data?.error || "");
  const code = String(data?.error_code || data?.code || "");
  if (status === 401 || code === "invalid_api_key" || code === "api_key_required") return { key: "errKey" };
  if (status === 403 || /origin/i.test(msg)) return { key: "errOrigin" };
  if (data?.top_up_url || /balance/i.test(msg)) return { key: "errBalance", link: data?.top_up_url || "https://video-download-api.com/" };
  if (/duration|too long|180 min/i.test(msg)) return { key: "errDuration" };
  return { key: "errGeneric", detail: msg };
}

function describe(job) {
  if (job.kind === "video") {
    const q = QUALITIES.find(x => x.value === job.quality);
    return { badge: `${job.container.toUpperCase()} ${q.main}`, meta: `${job.container.toUpperCase()} · ${q.main} · ${job.videoId}` };
  }
  return { badge: job.afmt.toUpperCase(), meta: `${job.afmt.toUpperCase()} · ${audioSub(job.afmt)} · ${job.videoId}` };
}

function makeButton(labelKey, icon, cls, onClick) {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "btn" + (cls ? " " + cls : "");
  b.innerHTML = `<svg class="i" aria-hidden="true"><use href="icons.svg#${icon}"/></svg><span></span>`;
  b.lastChild.textContent = t(labelKey);
  b.addEventListener("click", onClick);
  return b;
}

function render(job) {
  const el = job.el;
  const d = describe(job);
  const running = job.state === "starting" || job.state === "converting";
  if (job.state === "ready" && Date.now() > job.expires) job.state = "expired";

  el.className = "job" + (running ? " running" : job.state === "ready" ? " done" : job.state === "error" ? " error" : "");
  $(".thumb img", el).src = job.thumb || thumbUrl(job.videoId);
  $(".badge", el).textContent = d.badge;
  $(".job-name", el).textContent = job.title || titles.get(job.videoId) || t("ytVideo");
  $(".job-name", el).title = $(".job-name", el).textContent;
  $(".job-meta", el).textContent = d.meta;
  const rm = $(".remove", el);
  rm.title = t("remove");
  rm.setAttribute("aria-label", t("remove"));

  const bar = $(".bar", el);
  const p = job.progress || 0;
  bar.classList.toggle("indeterminate", job.state === "starting" || (job.state === "converting" && p === 0));
  $("i", bar).style.transform = `scaleX(${p / 1000})`;

  const msg = $(".job-msg", el);
  const actions = $(".actions", el);
  const note = $(".job-note", el);
  msg.replaceChildren();
  actions.replaceChildren();
  note.textContent = "";

  if (job.state === "starting") msg.textContent = t("starting");
  else if (job.state === "converting") msg.textContent = p > 0 ? t("converting", { p: Math.round(p / 10) }) : t("waiting");
  else if (job.state === "ready") {
    const a = document.createElement("a");
    a.className = "btn light";
    a.href = job.downloadUrl;
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("download", "");
    a.innerHTML = `<svg class="i" aria-hidden="true"><use href="icons.svg#download"/></svg><span></span>`;
    a.lastChild.textContent = t("download");
    const copy = makeButton("copyLink", "content_copy", "", async () => {
      try {
        await navigator.clipboard.writeText(job.downloadUrl);
        copy.lastChild.textContent = t("copied");
        setTimeout(() => { copy.lastChild.textContent = t("copyLink"); }, 1500);
      } catch { /* clipboard blocked: the Download button still works */ }
    });
    actions.append(a, copy);
    const at = new Date(job.expires).toLocaleTimeString(getLang(), { hour: "2-digit", minute: "2-digit" });
    note.textContent = t("expiresAt", { t: at });
  } else if (job.state === "expired") {
    msg.textContent = t("expired");
    actions.append(makeButton("retry", "download", "", () => retry(job)));
  } else if (job.state === "error") {
    const err = job.error || { key: "errGeneric" };
    msg.append(t(err.key));
    if (err.link) {
      const a = document.createElement("a");
      a.href = err.link;
      a.target = "_blank";
      a.rel = "noopener";
      a.textContent = t("topUp");
      msg.append(" ", a);
    }
    if (err.detail) note.textContent = err.detail;
    if (err.key === "errKey" || err.key === "errOrigin") actions.append(makeButton("apiKey", "key", "", openKeyDialog));
    actions.append(makeButton("retry", "download", "", () => retry(job)));
  }
  syncClear();
}

function fail(job, error) {
  clearTimeout(job.timer);
  job.state = "error";
  job.error = error;
  render(job);
}

async function start(job) {
  Object.assign(job, { state: "starting", progress: 0, misses: 0, error: null, downloadUrl: null, startedAt: Date.now() });
  render(job);

  const q = new URLSearchParams({ format: job.format, url: watchUrl(job.videoId), apikey: apiKey() });
  if (job.bitrate) q.set("audio_quality", String(job.bitrate));
  let res, data;
  try {
    res = await fetch(`${CFG.host}/api/v2/download?${q}`, { headers: { Accept: "application/json" } });
    data = await readJson(res);
  } catch {
    if (!job.removed) fail(job, { key: "errNetwork" });
    return;
  }
  if (job.removed) return;
  if (!res.ok || !data || !isTrue(data.success)) { fail(job, apiError(res.status, data)); return; }

  job.title = data.title || data.info?.title || job.title;
  if (job.title) titles.set(job.videoId, job.title);
  job.thumb = data.thumbnail_url || data.info?.image || job.thumb;
  job.progressUrl = data.progress_url
    ? new URL(data.progress_url, CFG.host).href
    : `${CFG.host}/ajax/progress?id=${encodeURIComponent(data.id)}`;
  job.state = "converting";
  render(job);
  poll(job);
}

async function poll(job) {
  if (job.removed) return;
  if (Date.now() - job.startedAt > CFG.timeoutMin * 60000) { fail(job, { key: "errTimeout" }); return; }
  let data = null;
  try {
    const res = await fetch(job.progressUrl, { headers: { Accept: "application/json" } });
    data = res.ok ? await readJson(res) : null;
  } catch { data = null; }
  if (job.removed) return;

  if (data) {
    job.misses = 0;
    const p = Math.min(Number(data.progress) || 0, 1000);
    job.progress = Math.max(job.progress, p);
    if (p >= 1000) {
      if (isTrue(data.success) && data.download_url) {
        job.downloadUrl = data.download_url;
        job.state = "ready";
        job.expires = Date.now() + 60 * 60000;
        render(job);
        // swap the Download button for Try Again once the link has expired
        job.timer = setTimeout(() => render(job), job.expires - Date.now() + 1000);
      } else fail(job, apiError(200, data));
      return;
    }
  } else {
    // polling is free and safe to repeat; only give up after a run of misses
    job.misses += 1;
    if (job.misses > 10) { fail(job, { key: "errNetwork" }); return; }
  }
  render(job);
  job.timer = setTimeout(() => poll(job), CFG.pollMs);
}

function retry(job) {
  clearTimeout(job.timer);
  if (!apiKey()) { openKeyDialog(); return; }
  start(job);
}

function removeJob(job) {
  job.removed = true;
  clearTimeout(job.timer);
  job.el.remove();
  jobs.splice(jobs.indexOf(job), 1);
  syncClear();
}

function syncClear() {
  $("#clear").hidden = !jobs.some(j => j.state === "ready" || j.state === "error" || j.state === "expired");
}
$("#clear").addEventListener("click", () => {
  jobs.filter(j => j.state === "ready" || j.state === "error" || j.state === "expired").forEach(removeJob);
});

function addJob() {
  const job = { id: nextJobId, videoId: state.videoId, kind: state.mode, title: titles.get(state.videoId) || null };
  nextJobId += 1;
  if (job.kind === "video") {
    Object.assign(job, { container: state.container, quality: state.quality, format: CFG.video[state.container][state.quality], bitrate: null });
  } else {
    Object.assign(job, { afmt: state.afmt, format: CFG.audio[state.afmt].format, bitrate: CFG.audio[state.afmt].bitrate });
  }
  const dupe = jobs.find(j => j.videoId === job.videoId && j.format === job.format && (j.state === "starting" || j.state === "converting"));
  if (dupe) { setFormMsg("dupe"); return; }

  job.el = $("#job-tpl").content.firstElementChild.cloneNode(true);
  $(".remove", job.el).addEventListener("click", () => removeJob(job));
  jobs.unshift(job);
  $("#jobs").prepend(job.el);
  start(job);
}

/* ---------- form ---------- */
let formMsgKey = "";
function setFormMsg(key) {
  formMsgKey = key;
  const el = $("#form-msg");
  el.textContent = key ? t(key) : "";
  el.classList.toggle("err", !!key);
}

$("#form").addEventListener("submit", async e => {
  e.preventDefault();
  clearTimeout(urlTimer);
  await onUrlChange();
  if (!state.videoId) {
    setFormMsg(urlInput.value.trim() ? "" : "needLink");
    if (!urlInput.value.trim()) showUrlMsg("");
    urlInput.focus();
    return;
  }
  if (!apiKey()) { setFormMsg("needKey"); openKeyDialog(); return; }
  setFormMsg("");
  addJob();
});

/* ---------- language, theme ---------- */
function relabel() {
  applyI18n();
  renderOptions();
  if (urlMsgKey) $("#url-msg").textContent = t(urlMsgKey);
  if (formMsgKey) $("#form-msg").textContent = t(formMsgKey);
  if (state.videoId && !titles.get(state.videoId)) $("#pv-title").textContent = t("ytVideo");
  jobs.forEach(render);
  $("#lang-label").textContent = LANG_NAMES[getLang()];
  $("#lang-short").textContent = LANG_SHORT[getLang()];
  langItems.forEach(item => item.setAttribute("aria-selected", String(item.dataset.lang === getLang())));
}

/* language menu: flag pill and a listbox, the same behaviour as the QR Generator */
const LANG_NAMES = { "en-GB": "English (UK)", "zh-HK": "繁體中文（香港）" };
const LANG_SHORT = { "en-GB": "EN", "zh-HK": "繁" };
const langButton = $("#lang-button");
const langList = $("#lang-list");
const langItems = [...langList.querySelectorAll("[role=option]")];
let langActive = 0;

function setActiveLang(index) {
  langActive = (index + langItems.length) % langItems.length;
  langItems.forEach((item, i) => item.classList.toggle("is-active", i === langActive));
  langList.setAttribute("aria-activedescendant", langItems[langActive].id);
}
function openLangMenu() {
  langList.hidden = false;
  langButton.setAttribute("aria-expanded", "true");
  setActiveLang(Math.max(0, langItems.findIndex(item => item.dataset.lang === getLang())));
  langList.focus({ preventScroll: true });
}
function closeLangMenu(returnFocus) {
  if (langList.hidden) return;
  langList.hidden = true;
  langButton.setAttribute("aria-expanded", "false");
  if (returnFocus) langButton.focus({ preventScroll: true });
}
function chooseLang(index) {
  const next = langItems[index].dataset.lang;
  closeLangMenu(true);
  if (next === getLang()) return;
  store.set("lang", next);
  setLang(next);
  relabel();
}

langButton.addEventListener("click", () => (langList.hidden ? openLangMenu() : closeLangMenu(true)));
langButton.addEventListener("keydown", e => {
  if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); openLangMenu(); }
});
langList.addEventListener("keydown", e => {
  if (e.key === "ArrowDown") setActiveLang(langActive + 1);
  else if (e.key === "ArrowUp") setActiveLang(langActive - 1);
  else if (e.key === "Home") setActiveLang(0);
  else if (e.key === "End") setActiveLang(langItems.length - 1);
  else if (e.key === "Enter" || e.key === " ") chooseLang(langActive);
  else if (e.key === "Escape") closeLangMenu(true);
  else if (e.key === "Tab") { closeLangMenu(false); return; }
  else return;
  e.preventDefault();
});
langItems.forEach((item, i) => {
  item.addEventListener("click", () => chooseLang(i));
  item.addEventListener("pointermove", () => { if (langActive !== i) setActiveLang(i); });
});
document.addEventListener("pointerdown", e => { if (!$("#lang-menu").contains(e.target)) closeLangMenu(false); });

const themeToggle = $("#theme-toggle");
const syncTheme = () => themeToggle.setAttribute("aria-checked", String(window.Theme.effective() === "dark"));
window.addEventListener("themechange", syncTheme);
themeToggle.addEventListener("click", () => { themeToggle.classList.add("animate"); window.Theme.toggle(); });

/* ---------- start ---------- */
function initialLang() {
  const saved = store.get("lang");
  if (LANGS.includes(saved)) return saved;
  const prefs = navigator.languages || [navigator.language || ""];
  return prefs.some(l => /^zh/i.test(l)) ? "zh-HK" : "en-GB";
}
setLang(initialLang());
relabel();
syncTheme();
syncKeyDot();

// ?url=… (or ?v=…) fills the link, so the page can be opened from a share
const params = new URLSearchParams(location.search);
const shared = params.get("url") || params.get("v") || params.get("text");
if (shared) { urlInput.value = shared; onUrlChange(); }
