/* YTLoader free route: no API key, no cost.
   1. Ask a public Invidious (or Piped) server for the video's own YouTube streams.
   2. Download the chosen streams in chunks, straight from that server.
   3. Join video and audio, or convert the audio, in this browser with ffmpeg.wasm.
   Nothing is uploaded anywhere. The paid Video Download API in app.js is only the fallback. */
import { FFmpeg } from "../vendor/ffmpeg/index.js";

const CFG = window.YTL_CONFIG.free;
const MB = 1048576;
const sleep = ms => new Promise(r => setTimeout(r, ms));

export class FreeError extends Error {
  constructor(key, detail = "", retryable = false) {
    super(key);
    this.key = key;          // i18n key for the message shown to the visitor
    this.detail = detail;    // technical detail, shown small under the message
    this.retryable = retryable; // true: another server may still work
  }
}

async function fetchJson(url, ms = 15000) {
  const res = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(ms) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}
const hostOf = url => { try { return new URL(url).host; } catch { return url; } };

/* ---------- servers ---------- */
const LIST_KEY = "ytl.freeServers";

// Invidious keeps a public list of instances; the ones with "api": true allow apps like this one
async function listedInvidious() {
  try {
    const cached = JSON.parse(sessionStorage.getItem(LIST_KEY) || "null");
    if (cached && Date.now() - cached.at < 3600000) return cached.list;
  } catch { /* no session storage: just fetch the list again */ }
  let list = [];
  try {
    const data = await fetchJson(CFG.instanceList, 10000);
    list = data.filter(([, d]) => d && d.type === "https" && d.api === true && d.uri).map(([, d]) => d.uri.replace(/\/+$/, ""));
  } catch { /* the list is a bonus: the servers in config.js are tried anyway */ }
  try { sessionStorage.setItem(LIST_KEY, JSON.stringify({ at: Date.now(), list })); } catch { /* fine */ }
  return list;
}

async function servers() {
  const inv = [...new Set([...CFG.invidious, ...(await listedInvidious())].map(u => u.replace(/\/+$/, "")))];
  return [
    ...inv.map(url => ({ type: "invidious", url })),
    ...CFG.piped.map(url => ({ type: "piped", url: url.replace(/\/+$/, "") }))
  ];
}

/* ---------- streams, in one shape whichever server answered ----------
   { kind: "video" | "audio", container: "mp4" | "webm", codec, height, fps, bitrate, size, url, original } */
function fromInvidious(data, base) {
  const streams = [];
  for (const f of data.adaptiveFormats || []) {
    const mime = String(f.type || "");
    const kind = mime.startsWith("video/") ? "video" : mime.startsWith("audio/") ? "audio" : null;
    if (!kind || !f.url) continue;
    streams.push({
      kind,
      container: mime.includes("webm") ? "webm" : "mp4",
      codec: (mime.match(/codecs="([^"]+)"/) || [])[1] || f.encoding || "",
      height: kind === "video" ? parseInt(f.qualityLabel || f.resolution || "0", 10) || 0 : 0,
      fps: Number(f.fps) || 0,
      bitrate: Number(f.bitrate) || 0,
      size: Number(f.clen) || 0,
      url: new URL(f.url, base).href,
      // skip dubbed tracks and YouTube's "stable volume" (DRC) copies when the original is there
      original: !(f.audioTrack && f.audioTrack.audioIsDefault === false) && !/xtags=[^&]*drc/i.test(f.url)
    });
  }
  return { title: data.title || "", streams };
}

function fromPiped(data) {
  const streams = [];
  for (const s of data.videoStreams || []) {
    if (!s.videoOnly || !s.url) continue;
    streams.push({
      kind: "video",
      container: /webm/i.test(`${s.format} ${s.mimeType}`) ? "webm" : "mp4",
      codec: s.codec || "",
      height: s.height || parseInt(s.quality, 10) || 0,
      fps: s.fps || 0,
      bitrate: s.bitrate || 0,
      size: Number(s.contentLength) || 0,
      url: s.url,
      original: true
    });
  }
  for (const s of data.audioStreams || []) {
    if (!s.url) continue;
    streams.push({
      kind: "audio",
      container: /webm|opus/i.test(`${s.format} ${s.mimeType}`) ? "webm" : "mp4",
      codec: s.codec || "",
      height: 0,
      fps: 0,
      bitrate: s.bitrate || 0,
      size: Number(s.contentLength) || 0,
      url: s.url,
      original: !s.audioTrackType || s.audioTrackType === "ORIGINAL"
    });
  }
  return { title: data.title || "", streams };
}

async function lookup(server, id) {
  if (server.type === "piped") {
    const data = await fetchJson(`${server.url}/streams/${id}`);
    if (data.error) throw new Error(data.message || data.error);
    return fromPiped(data);
  }
  // local=true: the server passes the streams through itself, so the browser may read them
  const data = await fetchJson(`${server.url}/api/v1/videos/${id}?local=true`);
  if (data.error) throw new Error(data.error);
  return fromInvidious(data, server.url);
}

/* ---------- choosing streams ---------- */
const isAvc = c => /^avc1/i.test(c);
const isAv1 = c => /^av01/i.test(c);
const isVp9 = c => /^vp0?9/i.test(c);

// The largest size at or below the one asked for. MP4 is H.264 where YouTube has it (up to 1080p) and AV1 above;
// WEBM is VP9. Then the higher frame rate, then the higher bitrate.
function pickVideo(streams, container, height) {
  const ok = streams.filter(s => s.kind === "video" && s.container === container && s.height && s.height <= height
    && (container === "webm" ? isVp9(s.codec) : isAvc(s.codec) || isAv1(s.codec)));
  if (!ok.length) return null;
  const top = Math.max(...ok.map(s => s.height));
  return ok.filter(s => s.height === top)
    .sort((a, b) => (isAvc(b.codec) - isAvc(a.codec)) || (b.fps - a.fps) || (b.bitrate - a.bitrate))[0];
}

// The best audio of one container (or of any, when container is null), the original track first
function pickAudio(streams, container = null) {
  const all = streams.filter(s => s.kind === "audio" && (!container || s.container === container));
  const pool = all.some(s => s.original) ? all.filter(s => s.original) : all;
  return pool.sort((a, b) => b.bitrate - a.bitrate)[0] || null;
}

/* ---------- downloading ---------- */
async function fetchRange(url, start, end, signal) {
  for (let attempt = 0; ; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { Range: `bytes=${start}-${end}` }, signal });
      if (res.status !== 206 && res.status !== 200) {
        // refused outright (e.g. 403): this server won't hand out the stream, so the next server may
        throw new FreeError("errDownload", `HTTP ${res.status}`, start === 0);
      }
      return { status: res.status, data: new Uint8Array(await res.arrayBuffer()) };
    } catch (e) {
      if (signal.aborted) throw e;
      if (e instanceof FreeError && (e.retryable || attempt >= 2)) throw e;
      if (attempt >= 2) throw new FreeError("errDownload", String(e.message || e), start === 0);
      await sleep(1500 * (attempt + 1));
    }
  }
}

// Downloads one stream in chunks (servers and YouTube both slow down very long single requests)
async function download(stream, onBytes, signal) {
  const size = stream.size;
  const step = CFG.chunkMB * MB;
  if (!size) {
    const { data } = await fetchRange(stream.url, 0, "", signal);
    onBytes(data.length);
    return data;
  }
  let buf;
  try { buf = new Uint8Array(size); } catch { throw new FreeError("errTooBig"); }
  for (let start = 0; start < size; start += step) {
    const end = Math.min(start + step, size) - 1;
    const { status, data } = await fetchRange(stream.url, start, end, signal);
    if (status === 200) { onBytes(data.length - start); return data; } // the server sent the whole file at once
    buf.set(data.subarray(0, end - start + 1), start);
    onBytes(Math.min(data.length, end - start + 1));
  }
  return buf;
}

/* ---------- ffmpeg.wasm: loaded once, one conversion at a time ---------- */
let ffmpeg = null;
let loading = null;
let queue = Promise.resolve();
const logs = [];

async function blobURL(url, type) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return URL.createObjectURL(new Blob([await res.arrayBuffer()], { type }));
}

export const converterReady = () => !!ffmpeg;

async function getFFmpeg() {
  if (ffmpeg) return ffmpeg;
  if (!loading) {
    loading = (async () => {
      const f = new FFmpeg();
      f.on("log", ({ message }) => { logs.push(message); if (logs.length > 30) logs.shift(); });
      const [coreURL, wasmURL] = await Promise.all([
        blobURL(`${CFG.ffmpegCore}/ffmpeg-core.js`, "text/javascript"),
        blobURL(`${CFG.ffmpegCore}/ffmpeg-core.wasm`, "application/wasm")
      ]);
      await f.load({ coreURL, wasmURL });
      ffmpeg = f;
      return f;
    })().catch(e => { loading = null; throw new FreeError("errConverterLoad", String(e.message || e)); });
  }
  return loading;
}

function convert(inputs, args, outName, onProgress) {
  const run = queue.then(async () => {
    const f = await getFFmpeg();
    const onP = ({ progress }) => onProgress(Math.max(0, Math.min(1, progress || 0)));
    f.on("progress", onP);
    logs.length = 0;
    try {
      for (const [name, data] of inputs) await f.writeFile(name, data);
      const code = await f.exec([...args, outName]);
      if (code !== 0) throw new FreeError("errConvert", logs.slice(-3).join(" ").slice(0, 300));
      return await f.readFile(outName);
    } catch (e) {
      if (e instanceof FreeError) throw e;
      // usually out of memory on a very large file
      throw new FreeError("errConvert", String(e.message || e));
    } finally {
      f.off("progress", onP);
      for (const [name] of inputs) await f.deleteFile(name).catch(() => {});
      await f.deleteFile(outName).catch(() => {});
    }
  });
  queue = run.catch(() => {});
  return run;
}

/* ---------- recipes ---------- */
// src: which stream the audio comes from. "mp4" = YouTube's AAC, "webm" = YouTube's Opus, "best" = whichever is better
const AUDIO = {
  m4a: { src: "mp4", ext: "m4a", mime: "audio/mp4", args: () => ["-c", "copy", "-movflags", "+faststart"] },
  aac: { src: "mp4", ext: "aac", mime: "audio/aac", args: () => ["-c", "copy"] },
  opus: { src: "webm", ext: "opus", mime: "audio/ogg", args: () => ["-c", "copy"] },
  mp3: { src: "best", ext: "mp3", mime: "audio/mpeg", args: kbps => ["-c:a", "libmp3lame", "-b:a", `${kbps || 320}k`] },
  ogg: { src: "best", ext: "ogg", mime: "audio/ogg", args: () => ["-c:a", "libvorbis", "-q:a", "9"] },
  flac: { src: "best", ext: "flac", mime: "audio/flac", args: () => ["-c:a", "flac"] },
  wav: { src: "best", ext: "wav", mime: "audio/wav", args: () => ["-c:a", "pcm_s16le"] }
};

async function build(job, info, server, hooks) {
  const picks = [];
  let args;
  let ext;
  let mime;
  let height = 0;

  if (job.kind === "video") {
    const want = job.quality === "4k" ? 2160 : Number(job.quality);
    const v = pickVideo(info.streams, job.container, want);
    const a = pickAudio(info.streams, job.container === "webm" ? "webm" : "mp4") || pickAudio(info.streams);
    if (!v || !a) throw new FreeError("errFormat", "", true);
    height = v.height;
    picks.push([`v.${v.container}`, v], [`a.${a.container}`, a]);
    // MP4 takes YouTube's AAC as it is; Opus audio in an MP4 is only re-encoded if no AAC was offered
    const audioCodec = job.container === "mp4" && a.container !== "mp4" ? ["-c:a", "aac", "-b:a", "192k"] : ["-c:a", "copy"];
    args = ["-i", picks[0][0], "-i", picks[1][0], "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy", ...audioCodec,
      ...(job.container === "mp4" ? ["-movflags", "+faststart"] : [])];
    ext = job.container;
    mime = job.container === "webm" ? "video/webm" : "video/mp4";
  } else {
    const r = AUDIO[job.afmt];
    const a = r.src === "best" ? pickAudio(info.streams, "webm") || pickAudio(info.streams) : pickAudio(info.streams, r.src);
    if (!a) throw new FreeError("errFormat", "", true);
    picks.push([`a.${a.container}`, a]);
    args = ["-i", picks[0][0], "-vn", ...r.args(job.bitrate), "-metadata", `title=${info.title || ""}`];
    ext = r.ext;
    mime = r.mime;
  }

  const total = picks.reduce((n, [, s]) => n + (s.size || 0), 0);
  if (total > CFG.maxMB * MB) throw new FreeError("errTooBig", `${Math.round(total / MB)} MB`);

  let got = 0;
  hooks.stage("downloading", 0);
  const datas = await Promise.all(picks.map(([, s]) => download(s, n => {
    got += n;
    hooks.stage("downloading", total ? Math.min(got / total, 1) : 0);
  }, hooks.signal)));
  if (hooks.signal.aborted) throw new DOMException("Removed", "AbortError");

  hooks.stage(converterReady() ? "converting" : "loadingConverter", 0);
  const out = await convert(picks.map(([name], i) => [name, datas[i]]), args, `out.${ext}`, p => hooks.stage("converting", p));
  return { blob: new Blob([out], { type: mime }), ext, height, via: hostOf(server.url) };
}

/* ---------- entry point ---------- */
// hooks: { signal, info({ title, via }), stage(name, fraction) }
export async function makeFile(job, hooks) {
  hooks.stage("finding", 0);
  const list = await servers();
  let last = new FreeError("errNoServers");
  for (const server of list) {
    if (hooks.signal.aborted) throw new DOMException("Removed", "AbortError");
    let info;
    try {
      info = await lookup(server, job.videoId);
    } catch (e) {
      last = new FreeError("errNoStreams", `${hostOf(server.url)}: ${e.message || e}`);
      continue;
    }
    hooks.info({ title: info.title, via: hostOf(server.url) });
    try {
      return await build(job, info, server, hooks);
    } catch (e) {
      if (e instanceof FreeError && e.retryable) {
        last = new FreeError(e.key, e.detail ? `${hostOf(server.url)}: ${e.detail}` : "");
        continue;
      }
      throw e;
    }
  }
  throw last;
}
