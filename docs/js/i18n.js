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
    audioHint: "Always at the source quality. <b>M4A</b>, <b>AAC</b> and <b>OPUS</b> are YouTube's own audio, untouched. <b>FLAC</b> and <b>WAV</b> are lossless copies of the best stream, and <b>MP3</b> and <b>OGG</b> are encoded at 320 kbps so nothing more is lost",
    mp4Hint: "MP4 plays on any device. 1440p and 4K use AV1, which newer devices play. Everything is downloaded and joined in your browser, so big files take a while",
    webmHint: "WEBM is VP9 video with Opus audio, at every size",
    go: "Prepare Download",
    results: "Downloads",
    linksExpire: "Made in your browser",
    clearDone: "Clear Finished",
    empty: "Files you prepare appear here, ready to save",
    viewGithub: "View on GitHub",
    report: "Report or Suggest an Issue",
    credits: "Streams through public <a href=\"https://invidious.io/\" target=\"_blank\" rel=\"noopener\">Invidious</a> servers, joined and converted in your browser with <a href=\"https://ffmpegwasm.netlify.app/\" target=\"_blank\" rel=\"noopener\">ffmpeg.wasm</a>. With your own key, <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">Video Download API</a> takes over when they're unavailable. Only save videos you own or have permission to download. Icons from <a href=\"https://github.com/google/material-design-icons\" target=\"_blank\" rel=\"noopener\">Material Symbols</a>",
    keyHint: "Optional. YTLoader works without a key, using free public servers. If none of them can make a file, a key from <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">video-download-api.com</a> is used instead. It is kept in this browser only",
    keySourceConfig: "Using the site's built-in key. A key saved here replaces it in this browser",
    keySourceLocal: "Using the key saved in this browser",
    keySourceNone: "No key: free servers only",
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
    finding: "Finding the video's streams",
    downloading: "Downloading, {p}%",
    loadingConverter: "Loading the converter (about 30 MB, only the first time)",
    joining: "Joining video and audio, {p}%",
    via: "Through {host}",
    madeHere: "Made in your browser through {host}. It stays here until you close this tab",
    usedApi: "The free servers couldn't make this one, so your API key was used.",
    errNoServers: "No free server is listed right now. Add an API key, or try again later",
    errNoStreams: "None of the free servers could find this video right now",
    errFormat: "This video isn't available at that format or quality",
    errDownload: "The download from the free server was interrupted",
    errTooBig: "This file is too big to join in the browser. Pick a lower quality, or add an API key",
    errConvert: "Your browser couldn't finish converting this file",
    errConverterLoad: "The converter couldn't be loaded. Check your connection",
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
    audioHint: "一律保持原始音質。<b>M4A</b>、<b>AAC</b> 及 <b>OPUS</b> 是 YouTube 原有的音訊，不作改動；<b>FLAC</b> 及 <b>WAV</b> 是最佳串流的無損版本；<b>MP3</b> 及 <b>OGG</b> 以 320 kbps 編碼，不會再損失音質",
    mp4Hint: "MP4 可在任何裝置播放。1440p 及 4K 使用 AV1 編碼，較新的裝置均可播放。所有檔案都在你的瀏覽器內下載及合併，大型檔案需時較長",
    webmHint: "WEBM 為 VP9 影片配 Opus 音訊，所有畫質均可選擇",
    go: "準備下載",
    results: "下載項目",
    linksExpire: "在你的瀏覽器內製作",
    clearDone: "清除已完成項目",
    empty: "準備好的檔案會在這裏出現，隨時可以儲存",
    viewGithub: "在 GitHub 查看",
    report: "回報問題或提出建議",
    credits: "串流經由公開的 <a href=\"https://invidious.io/\" target=\"_blank\" rel=\"noopener\">Invidious</a> 伺服器取得，並以 <a href=\"https://ffmpegwasm.netlify.app/\" target=\"_blank\" rel=\"noopener\">ffmpeg.wasm</a> 在你的瀏覽器內合併及轉換。如設有你自己的金鑰，伺服器無法使用時會改由 <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">Video Download API</a> 處理。請只下載你擁有或已獲准下載的影片。圖示來自 <a href=\"https://github.com/google/material-design-icons\" target=\"_blank\" rel=\"noopener\">Material Symbols</a>",
    keyHint: "可選。YTLoader 無需金鑰，會使用免費的公開伺服器。如所有伺服器都無法製作檔案，便會改用 <a href=\"https://video-download-api.com/\" target=\"_blank\" rel=\"noopener\">video-download-api.com</a> 的金鑰。金鑰只會儲存在此瀏覽器",
    keySourceConfig: "正在使用網站內置的金鑰。在此儲存的金鑰會在此瀏覽器取代它",
    keySourceLocal: "正在使用此瀏覽器儲存的金鑰",
    keySourceNone: "未設定金鑰：只使用免費伺服器",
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
    finding: "正在尋找影片串流",
    downloading: "下載中，{p}%",
    loadingConverter: "正在載入轉換工具（約 30 MB，只需首次載入）",
    joining: "正在合併影片及音訊，{p}%",
    via: "經由 {host}",
    madeHere: "已在你的瀏覽器內經由 {host} 製作，關閉此分頁前會一直保留",
    usedApi: "免費伺服器無法製作此檔案，因此已使用你的 API 金鑰。",
    errNoServers: "目前沒有可用的免費伺服器。請加入 API 金鑰，或稍後再試",
    errNoStreams: "所有免費伺服器目前都找不到此影片",
    errFormat: "此影片沒有提供這個格式或畫質",
    errDownload: "從免費伺服器下載時中斷了",
    errTooBig: "檔案太大，無法在瀏覽器內合併。請選擇較低畫質，或加入 API 金鑰",
    errConvert: "你的瀏覽器未能完成轉換此檔案",
    errConverterLoad: "無法載入轉換工具，請檢查網絡連線",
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
