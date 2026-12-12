/* YTLoader settings. Classic script, loaded before the app.
   apiKey: a video-download-api.com key. Leave it empty to have each visitor
   paste their own (kept in their browser). If you put your own key here,
   restrict it to https://404stud1o.github.io in the API dashboard first:
   anything in this file is public once it's on GitHub Pages. */
window.YTL_CONFIG = {
  host: "https://p.savenow.to",
  apiKey: "",

  // How often to ask the API how a job is going, in milliseconds
  pollMs: 2000,
  // Give up on a job that hasn't finished after this long, in minutes
  timeoutMin: 45,

  // Video: API format code for each container and quality.
  // The API only makes WEBM at 4K (and 8K); the lower WEBM sizes stay disabled.
  video: {
    mp4: { "360": "360", "480": "480", "720": "720", "1080": "1080", "1440": "1440", "4k": "mp44k" },
    webm: { "4k": "4k" }
  },

  // Audio: API format code, and the bitrate (kbps) to ask for.
  // null leaves the bitrate to the API: M4A and OPUS are YouTube's own streams,
  // FLAC and WAV are lossless. The lossy re-encodes ask for the top bitrate so
  // nothing is lost on top of YouTube's own compression.
  audio: {
    mp3: { format: "mp3", bitrate: 320 },
    m4a: { format: "m4a", bitrate: null },
    aac: { format: "aac", bitrate: 320 },
    opus: { format: "opus", bitrate: null },
    ogg: { format: "ogg", bitrate: 320 },
    flac: { format: "flac", bitrate: null },
    wav: { format: "wav", bitrate: null }
  }
};
