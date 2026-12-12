/* YTLoader settings. Classic script, loaded before the app.

   Free route (used first, no key, no cost): YouTube's own streams through public
   Invidious / Piped servers, joined or converted in the visitor's browser.

   Paid fallback: apiKey is a video-download-api.com key, only used when the free
   route fails. Leave it empty to have each visitor paste their own (kept in their
   browser). If you put your own key here, restrict it to https://404stud1o.github.io
   in the API dashboard first: anything in this file is public once it's on GitHub Pages. */
window.YTL_CONFIG = {
  free: {
    // Invidious servers to try first. Each must allow its API to be used by other sites
    invidious: ["https://yt.chocolatemoo53.com"],
    // Invidious's public list; the instances marked "api": true are tried after the ones above
    instanceList: "https://api.invidious.io/instances.json?sort_by=type,health",
    // Piped API servers, tried last, e.g. "https://pipedapi.kavin.rocks" (none were working in December 2026)
    piped: [],
    // ffmpeg.wasm core (single-threaded), loaded the first time a file is joined or converted
    ffmpegCore: "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/esm",
    // Streams are downloaded in pieces of this size, in MB
    chunkMB: 8,
    // Largest download the browser is asked to join, in MB (video + audio). Bigger files need the API
    maxMB: 900
  },

  host: "https://p.savenow.to",
  apiKey: "",

  // How often to ask the API how a job is going, in milliseconds
  pollMs: 2000,
  // Give up on a job that hasn't finished after this long, in minutes
  timeoutMin: 45,

  // Video: the paid API's format code for each container and quality.
  // The API only makes WEBM at 4K, so the lower WEBM sizes are free route only.
  video: {
    mp4: { "360": "360", "480": "480", "720": "720", "1080": "1080", "1440": "1440", "4k": "mp44k" },
    webm: { "4k": "4k" }
  },

  // Audio: the paid API's format code, and the bitrate (kbps) for re-encodes.
  // null keeps the source: M4A, AAC and OPUS are YouTube's own audio, copied as
  // they are, and FLAC and WAV are lossless. MP3 and OGG are encoded at the top
  // bitrate so nothing is lost on top of YouTube's own compression.
  audio: {
    mp3: { format: "mp3", bitrate: 320 },
    m4a: { format: "m4a", bitrate: null },
    aac: { format: "aac", bitrate: null },
    opus: { format: "opus", bitrate: null },
    ogg: { format: "ogg", bitrate: 320 },
    flac: { format: "flac", bitrate: null },
    wav: { format: "wav", bitrate: null }
  }
};
