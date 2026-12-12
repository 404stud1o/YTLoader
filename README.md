# YTLoader by 404 Studio

A YouTube downloader web app. Paste a link, choose a format, and save the video or its audio.

- **Video:** MP4 at 360p, 480p, 720p, 1080p, 1440p, and 4K, plus WEBM at 4K
- **Audio:** MP3, M4A, AAC, OPUS, OGG, FLAC, and WAV, at the source quality
- British English and Traditional Chinese (Hong Kong), light and dark themes
- Several files can be prepared at once; each one shows its own progress

Live at **https://404stud1o.github.io/YTLoader/** (GitHub Pages, served from `docs/`).

## How It Works

The app calls [Video Download API](https://video-download-api.com/), the service behind the embeds on [Loader.fo's API page](https://loader.fo/api-documentation). The embeds there are ad-supported iframes with no format choice, so YTLoader uses the JSON API directly:

1. `GET https://p.savenow.to/api/v2/download?format=…&url=…&apikey=…` creates a job and returns its `progress_url`
2. The app polls `progress_url` every 2 s until `progress` reaches 1000
3. `download_url` is the finished file. Links expire after about an hour

A job is only charged once its link is ready. The app never resends a job on its own, since each request is a new job; it only does so when you press Try Again.

| Choice | API `format` | Notes |
| --- | --- | --- |
| MP4 360p to 1440p | `360`, `480`, `720`, `1080`, `1440` | |
| MP4 4K | `mp44k` | |
| WEBM 4K | `4k` | The API offers no WEBM below 4K |
| MP3, AAC, OGG | `mp3`, `aac`, `ogg` | `audio_quality=320` so the re-encode adds no loss |
| M4A, OPUS | `m4a`, `opus` | YouTube's own audio streams |
| FLAC, WAV | `flac`, `wav` | Lossless |

The format codes and bitrates are all in `docs/js/config.js`.

## API Key

Downloads need a key from [video-download-api.com](https://video-download-api.com/) (25 free test downloads, then pay as you go).

- **Each visitor uses their own key:** leave `apiKey` empty in `docs/js/config.js`. The key button in the header saves a key in that browser only.
- **One key for the whole site:** restrict the key to `https://404stud1o.github.io` in the API dashboard first, then put it in `apiKey`. Anything in `config.js` is public once it's on GitHub Pages.

## Run Locally

```
cd docs
python -m http.server 8000
```

Then open http://localhost:8000. A domain-restricted key won't work from localhost, so use the key button with an unrestricted test key.

## Files

```
docs/
  index.html        page
  app.css           styles (the AmbientClean look, with flat option buttons)
  icons.svg         Material Symbols Rounded, weight 300
  assets/           logo
  js/config.js      API host, key, format codes, bitrates
  js/app.js         link parsing, options, jobs and polling
  js/i18n.js        en-GB and zh-HK strings
  js/theme.js       light and dark theme, shared with the other 404 Studio apps
```

Only download videos you own or have permission to save.
