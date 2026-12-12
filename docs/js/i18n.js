/* British English and Traditional Chinese (Hong Kong). Elements opt in with
   data-i18n (text), data-i18n-html (trusted markup from this file only) and
   data-i18n-attr="attr:key; attr:key". {name} in a string is filled from vars. */

const STRINGS = {
  "en-GB": {
    tagline: "Paste a YouTube link, pick a format, and save the video or its audio",
    apiKey: "API Key",
    language: "Language",
    darkTheme: "Dark Theme",
    stepLink: "YouTube Link",
    urlPlaceholder: "https://www.youtube.com/watch?v=…",
    paste: "Paste",
    stepType: "Video or Audio",
    video: "Video",
    audio: "Audio",
    stepVideo: "Container and Quality",
    container: "Container",
    quality: "Quality",
    stepAudio: "Audio Format",
    audioHint: "Always at the source quality. <b>M4A</b> and <b>OPUS</b> are YouTube's own audio, <b>FLAC</b> and <b>WAV</b> are lossless, and the others are encoded at 320 kbps so nothing more is lost",
    mp4Hint: "MP4 plays on any device. 4K comes from YouTube's best stream, so it can take a few minutes",
    webmHint: "The API only makes WEBM at 4K. For the lower sizes, pick MP4",
    go: "Prepare Download",
    results: "Downloads",
    linksExpire: "Links last about an hour",
    clearDone: "Clear Finished",
    empty: "Files you prepare appear here, ready to save",
    viewGithub: "View on GitHub",
    report: "Report or Suggest an Issue",
    credits: "Downloads by <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">Video Download API</a>, the service behind <a href=\"https://loader.fo/\" target=\"_blank\" rel=\"noopener\">Loader.fo</a>. Only save videos you own or have permission to download. Icons from <a href=\"https://github.com/google/material-design-icons\" target=\"_blank\" rel=\"noopener\">Material Symbols</a>",
    keyHint: "Downloads need a key from <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">video-download-api.com</a>. It is kept in this browser only",
    keySourceConfig: "Using the site's built-in key. A key saved here replaces it in this browser",
    keySourceLocal: "Using the key saved in this browser",
    keySourceNone: "No key yet",
    clear: "Clear",
    save: "Save",
    urlBad: "That doesn't look like a YouTube video link",
    urlFound: "Video found",
    pasteDenied: "The browser didn't allow reading the clipboard, so paste it in yourself",
    needLink: "Paste a YouTube link first",
    needKey: "Add your API key first",
    dupe: "That one is already being prepared",
    ytVideo: "YouTube Video",
    source: "Source",
    lossless: "Lossless",
    starting: "Sending to the API",
    waiting: "Waiting in the queue",
    converting: "Converting, {p}%",
    ready: "Ready",
    download: "Download",
    copyLink: "Copy Link",
    copied: "Copied",
    retry: "Try Again",
    remove: "Remove",
    expiresAt: "Link expires around {t}",
    expired: "This link has expired. Try again for a fresh one",
    errNetwork: "Couldn't reach the API. Check your connection, or the API may be blocking this site",
    errKey: "The API key is missing or not valid",
    errOrigin: "This API key isn't allowed on this site. Add this address to the key's allowed domains",
    errBalance: "Not enough API balance.",
    topUp: "Top Up",
    errDuration: "Videos over 3 hours can't be converted",
    errTimeout: "This is taking too long, so it stopped checking",
    errGeneric: "The API couldn't make this file"
  },
  "zh-HK": {
    tagline: "貼上 YouTube 連結，選好格式，即可下載影片或音訊",
    apiKey: "API 金鑰",
    language: "語言",
    darkTheme: "深色主題",
    stepLink: "YouTube 連結",
    urlPlaceholder: "https://www.youtube.com/watch?v=…",
    paste: "貼上",
    stepType: "影片或音訊",
    video: "影片",
    audio: "音訊",
    stepVideo: "封裝格式及畫質",
    container: "封裝格式",
    quality: "畫質",
    stepAudio: "音訊格式",
    audioHint: "一律保持原始音質。<b>M4A</b> 及 <b>OPUS</b> 是 YouTube 原有的音訊，<b>FLAC</b> 及 <b>WAV</b> 為無損格式，其餘格式以 320 kbps 編碼，不會再損失音質",
    mp4Hint: "MP4 可在任何裝置播放。4K 取自 YouTube 最高畫質的串流，可能需時數分鐘",
    webmHint: "此 API 只提供 4K 的 WEBM，較低畫質請選擇 MP4",
    go: "準備下載",
    results: "下載項目",
    linksExpire: "連結約一小時後失效",
    clearDone: "清除已完成項目",
    empty: "準備好的檔案會在這裏出現，隨時可以儲存",
    viewGithub: "在 GitHub 查看",
    report: "回報問題或提出建議",
    credits: "下載服務由 <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">Video Download API</a> 提供，即 <a href=\"https://loader.fo/\" target=\"_blank\" rel=\"noopener\">Loader.fo</a> 背後的服務。請只下載你擁有或已獲准下載的影片。圖示來自 <a href=\"https://github.com/google/material-design-icons\" target=\"_blank\" rel=\"noopener\">Material Symbols</a>",
    keyHint: "下載需要 <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">video-download-api.com</a> 的金鑰。金鑰只會儲存在此瀏覽器",
    keySourceConfig: "正在使用網站內置的金鑰。在此儲存的金鑰會在此瀏覽器取代它",
    keySourceLocal: "正在使用此瀏覽器儲存的金鑰",
    keySourceNone: "尚未設定金鑰",
    clear: "清除",
    save: "儲存",
    urlBad: "這看來不是 YouTube 影片連結",
    urlFound: "已找到影片",
    pasteDenied: "瀏覽器不允許讀取剪貼簿，請自行貼上",
    needLink: "請先貼上 YouTube 連結",
    needKey: "請先加入 API 金鑰",
    dupe: "此項目已在準備中",
    ytVideo: "YouTube 影片",
    source: "原始",
    lossless: "無損",
    starting: "正在傳送至 API",
    waiting: "排隊中",
    converting: "轉換中，{p}%",
    ready: "已準備好",
    download: "下載",
    copyLink: "複製連結",
    copied: "已複製",
    retry: "重試",
    remove: "移除",
    expiresAt: "連結約於 {t} 失效",
    expired: "此連結已失效，請重試以取得新連結",
    errNetwork: "無法連接 API。請檢查網絡連線，或 API 可能封鎖了此網站",
    errKey: "API 金鑰缺失或無效",
    errOrigin: "此 API 金鑰不可在此網站使用，請將此網址加入金鑰的許可網域",
    errBalance: "API 餘額不足。",
    topUp: "增值",
    errDuration: "超過 3 小時的影片無法轉換",
    errTimeout: "處理時間過長，已停止查詢",
    errGeneric: "API 無法製作此檔案"
  }
};

export const LANGS = Object.keys(STRINGS);
let lang = "en-GB";

export const getLang = () => lang;

export function setLang(next) {
  lang = STRINGS[next] ? next : "en-GB";
  document.documentElement.lang = lang;
  applyI18n();
}

export function t(key, vars = {}) {
  let s = STRINGS[lang][key] ?? STRINGS["en-GB"][key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
  return s;
}

export function applyI18n(root = document) {
  root.querySelectorAll("[data-i18n]").forEach(el => { el.textContent = t(el.dataset.i18n); });
  root.querySelectorAll("[data-i18n-html]").forEach(el => { el.innerHTML = t(el.dataset.i18nHtml); });
  root.querySelectorAll("[data-i18n-attr]").forEach(el => {
    for (const pair of el.dataset.i18nAttr.split(";")) {
      const [attr, key] = pair.split(":").map(s => s.trim());
      if (attr && key) el.setAttribute(attr, t(key));
    }
  });
}
