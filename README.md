# YTLoader by 404 Studio

A YouTube downloader web app. Paste a link, choose a format, and save the video or its audio. Free to use: the files are made in your own browser.

- **Video:** MP4 at 360p, 480p, 720p, 1080p, 1440p, and 4K, plus WEBM at 4K
- **Audio:** MP3, M4A, AAC, OPUS, OGG, FLAC, and WAV, at the source quality
- British English and Traditional Chinese (Hong Kong), light and dark themes
- Several files can be prepared at once; each one shows its own progress

Live at **https://404stud1o.github.io/YTLoader/** (GitHub Pages, served from `docs/`).

## How It Works

YTLoader tries a free route first and only falls back to a paid API when a visitor has added their own key.

### Free route (no key, no cost)

1. The app asks a public [Invidious](https://invidious.io/) server for the video's own YouTube streams:
   `GET {server}/api/v1/videos/{id}?local=true`. `local=true` makes the server pass the streams through itself, so the
   browser is allowed to read them. Servers in `free.invidious` (in `docs/js/config.js`) are tried first, then every
   instance on [Invidious's public list](https://api.invidious.io/) that has `"api": true`, then any Piped API servers in
   `free.piped`. If one server can't find or send a video, the next one is tried.
2. The chosen streams are downloaded in 8 MB pieces, video and audio side by side. One file is made at a time, so the
   volunteer-run servers aren't hammered.
3. [ffmpeg.wasm](https://ffmpegwasm.netlify.app/) joins or converts them in the browser. Nothing is uploaded. The
   converter (about 30 MB) is loaded from jsDelivr the first time it's needed.

| Choice | Streams used | In the browser |
| --- | --- | --- |
| MP4 360p to 1080p | YouTube's H.264 video + AAC audio | joined, nothing re-encoded |
| MP4 1440p and 4K | YouTube's AV1 video + AAC audio (YouTube has no H.264 above 1080p) | joined, nothing re-encoded |
| WEBM, any size | VP9 video + Opus audio | joined, nothing re-encoded |
| M4A, AAC, OPUS | YouTube's own audio | copied as it is |
| FLAC, WAV | the best audio stream | decoded losslessly |
| MP3, OGG | the best audio stream | encoded at 320 kbps |

If YouTube doesn't have the exact size, the next size down is used and the file name says which.

Limits: the file is built in the browser's memory, so downloads over 900 MB (`free.maxMB`, video and audio together)
aren't attempted; long 4K videos need the API. Speed depends on the server (about 0.5 MB/s from yt.chocolatemoo53.com
in December 2026). Public servers come and go; if none answers, the free route can't make the file.

### Paid fallback: Video Download API

Only used when the free route fails and a key is set. The app calls [Video Download API](https://video-download-api.com/),
the service behind the embeds on [Loader.fo's API page](https://loader.fo/api-documentation):

1. `GET https://p.savenow.to/api/v2/download?format=…&url=…&apikey=…` creates a job and returns its `progress_url`
2. The app polls `progress_url` every 2 s until `progress` reaches 1000
3. `download_url` is the finished file. Links expire after about an hour

A job is only charged once its link is ready. The app never resends a job on its own, since each request is a new job;
it only does so when you press Try Again. The API only makes WEBM at 4K, so the lower WEBM sizes have no fallback.

## API Key (optional)

The free route needs no key. For the fallback, get a key from [video-download-api.com](https://video-download-api.com/)
(25 free test downloads, then pay as you go).

- **Each visitor uses their own key:** leave `apiKey` empty in `docs/js/config.js`. The key button in the header saves a key in that browser only.
- **One key for the whole site:** restrict the key to `https://404stud1o.github.io` in the API dashboard first, then put it in `apiKey`. Anything in `config.js` is public once it's on GitHub Pages.

## Run Locally

```
cd docs
python -m http.server 8000
```

Then open http://localhost:8000. A domain-restricted key won't work from localhost, so use the key button with an unrestricted test key. Some Invidious servers only answer their allowed sites, so the free route may also need testing on the live page.

## Files

```
docs/
  index.html        page
  app.css           styles (the AmbientClean look, with flat option buttons)
  icons.svg         Material Symbols Rounded, weight 300
  assets/           logo
  js/config.js      free servers, converter, API host and key, format codes, bitrates
  js/app.js         link parsing, options, jobs; the paid API fallback and its polling
  js/free.js        free route: servers, stream choice, chunked downloads, ffmpeg.wasm recipes
  vendor/ffmpeg/    ffmpeg.wasm's own script (@ffmpeg/ffmpeg 0.12.15, MIT), kept here because it starts a worker
  js/i18n.js        en-GB and zh-HK strings
  js/theme.js       light and dark theme, shared with the other 404 Studio apps
```

Only download videos you own or have permission to save.
