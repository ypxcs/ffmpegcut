<p align="center">
  <img src="src-tauri/icons/128x128@2x.png" width="96" alt="ffmpegcut icon">
</p>

<h1 align="center">ffmpegcut</h1>

<p align="center">Cut video clips fast — lossless by default.</p>

<p align="center">
  <img src="https://img.shields.io/badge/Tauri-2.0-FFC131?style=for-the-badge&logo=tauri&logoColor=yellow" alt="Tauri">
  <img src="https://img.shields.io/badge/Solid-1.9-2C4F7C?style=for-the-badge&logo=solid&logoColor=white" alt="Solid">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Vite-6.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite">
  <img src="https://img.shields.io/badge/Bun-000?style=for-the-badge&logo=bun&logoColor=lightpink" alt="Bun">
  <img src="https://img.shields.io/badge/Rust-000?style=for-the-badge&logo=rust&logoColor=orange" alt="Rust">
  <img src="https://img.shields.io/badge/FFmpeg-007808?style=for-the-badge&logo=ffmpeg&logoColor=white" alt="FFmpeg">
</p>

## Preview

<img src="preview/preview_s.png" alt="ffmpegcut preview">

## Features

- Two-handle timeline with frame-accurate snapping
- Playback controls under the timeline: play/pause, frame step, keyframe step, and set in/out at the playhead
- Drag-and-drop or native file dialog to open a video
- Keyboard shortcuts: Space play/pause, ← / → frame-step (Shift = 1s), I/O set in/out
- Dark-only UI, and a collapsible segments rail synced with the timeline
- Multiple cuts in one pass — add as many segments as you want, export once
- Stream-copy output (no quality loss, very fast), or optional re-encode (H.264/H.265, bitrate, fps, resolution) with a progress line and cancel
- Live per-segment and total output size estimates
- Single app for macOS and Windows, with `ffmpeg` bundled

## Platform support

- **macOS**: Apple Silicon (aarch64) only.
- **Windows**: buildable from source (not wired up in CI yet).

## Requirements

- **bun** and the **Rust** toolchain + [Tauri 2 prerequisites](https://tauri.app/start/prerequisites/)
- **macOS**: Xcode Command Line Tools · **Windows**: MSVC Build Tools + WebView2

`ffmpeg`/`ffprobe` are bundled as sidecars under `src-tauri/binaries/` — no separate install.

## Run in development

```sh
bun install
bun run tauri dev
```

## Build a release bundle

### macOS (automated)

Run the **release** workflow (Actions → *release* → *Run workflow*); it builds, ad-hoc signs, and attaches `ffmpegcut-macos-aarch64.app.zip`.

**First launch:** the app is ad-hoc signed (not notarized), so allow it once — right-click the app → **Open** → **Open**, or **System Settings → Privacy & Security → Open Anyway**.

### Locally

```sh
bun run tauri build
```

### Windows

Place `ffmpeg`/`ffprobe` (e.g. from [BtbN FFmpeg-Builds](https://github.com/BtbN/FFmpeg-Builds/releases), `win64-gpl`) in `src-tauri/binaries/`, then `bun run tauri build`. Unsigned → SmartScreen warns on first launch.

## How it works

Open a video, set an in/out range on the timeline, add more segments with **+ Add segment**, then **Export** — ffmpeg cuts every segment in a single `concat` stream-copy pass. Use the gear to re-encode instead.

## License

MIT — see [LICENSE](./LICENSE). Covers ffmpegcut's own source only, not the bundled ffmpeg/ffprobe binaries.

## Credits

> Bundles unmodified `ffmpeg`/`ffprobe` static binaries built by [osxexperts.net](https://www.osxexperts.net/) from [FFmpeg release/6.1](https://github.com/FFmpeg/FFmpeg/tree/release/6.1) (GPL v2+, with libx264/libx265). Invoked as separate sidecar processes, so the GPL does not extend to ffmpegcut's source; redistributors must still provide the corresponding FFmpeg source. FFmpeg is a trademark of Fabrice Bellard — see [ffmpeg.org](https://ffmpeg.org/). Not affiliated with the FFmpeg project.
