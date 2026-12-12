# ffmpeg.wasm (@ffmpeg/ffmpeg 0.12.15)

The ESM build of [@ffmpeg/ffmpeg](https://github.com/ffmpegwasm/ffmpeg.wasm), unchanged, MIT licence.
It is kept here (not loaded from a CDN) because it starts a Web Worker from its own folder, and browsers only
allow that from the page's own site.

The FFmpeg core itself (`@ffmpeg/core` 0.12.10, single-threaded, about 31 MB, GPL-2.0-or-later) is loaded from
jsDelivr the first time a file is converted; see `ffmpegCore` in `js/config.js`.
