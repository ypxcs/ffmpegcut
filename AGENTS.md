# AGENTS.md

> Source of truth for ffmpegcut — context for AI coding agents. See `README.md` for user-facing docs.

---

## Project

- Tauri 2 + Solid + TS desktop app, macOS + Windows.
- Cuts video with bundled ffmpeg, stream copy by default (no re-encoding) with optional re-encode export.
- UI: header (filename + metadata line, theme toggle, Reset/Close, settings gear, Export), preview stage + collapsible segments rail side-by-side, full-width timeline dock below with a two-handle in/out range, empty state with "Add video" button. Drag-and-drop open, dark/light/system theming, keyboard shortcuts. Styled with Tailwind CSS v4 utilities + `ui/` primitives (see Architecture).
- Non-goals: thumbnails, zoom, multi-track.
- Platforms: aarch64 macOS (Apple Silicon) for release builds; Windows buildable from source.

## Stack

- Tauri 2 (Rust) · Solid 1.9 + TS · @solidjs/router 0.16 · Vite 6 · bun · ffmpeg as Tauri sidecar.
- Tailwind CSS v4 (`@tailwindcss/vite`, CSS-first `@theme`) · `tailwind-variants` for primitives · `lucide-solid` icons.

## Repo layout

- `index.html`, `package.json`, `vite.config.ts`, `tsconfig*.json`, `bun.lock` — root configs.
- `public/`, `src/` — Solid frontend. Entry: `src/index.tsx` → `App.tsx` (Router) → `pages/{Home,template}.tsx`.
  - `src/styles/app.css` — the only global stylesheet: `@import "tailwindcss"`, the `--ff-*` token `:root`/`[data-theme]` blocks, the `@theme inline` Tailwind mapping, and base styles. `template.tsx` is the living style guide.
  - `src/components/ui/` — primitives (`Button`/`IconButton` via `tailwind-variants`, `Select`, `Toggle`, `Progress`, `ThemeToggle`).
  - `src/components/editor/` — `Topbar`, `Preview`, `SegmentsRail`, `ExportOptionsPanel`.
  - `src/components/Timeline.tsx` — the interactive timeline.
  - `src/lib/` — command wrappers (`tauri.ts`), formatters (`format.ts`), theme state (`theme.ts`), class merge (`cn.ts`).
- `src-tauri/` — Rust backend. `src/{main,lib}.rs`, `video_server.rs`, `Cargo.toml`, `tauri.conf.json`, `capabilities/default.json`. Sidecar ffmpeg+ffprobe in `binaries/`.

## Commands

- `bun install` — install JS deps.
- `bun run tauri dev` — run app in dev.
- `bun run tauri build` — build release bundle.
- `bun run build` — frontend-only build → `dist/`.
- `cargo check` (in `src-tauri/`) — fast Rust type check.

## Architecture

- **Tauri commands** (in `src-tauri/src/lib.rs`): file pickers (`pick_video`, `pick_output_path`), metadata (`get_duration`, `get_frame_rate` via separate ffprobe calls, `get_keyframes` probes keyframe packet timestamps via ffprobe and caches per-path, `get_file_size` via `std::fs::metadata`), export (`cut_video` single-segment stream copy unused, `cut_video_segments` via concat demuxer with inpoint/outpoint; takes an `ExportOptions` struct — `mode` `"copy"` (default, stream copy) or `"encode"` (H.264/H.265, bitrate or CRF, optional `-r` fps and `-vf scale` resolution, audio re-encoded to AAC); streams `-progress pipe:1` and emits `"export-progress"` events (percentage of total segment duration) while running), video URL (`get_video_url` returns `http://localhost:{port}/?path={encoded}`), preview generation (`generate_preview` remuxes "difficult" formats like MKV/AVI/WMV into MP4/AAC via ffmpeg sidecar; cached; tracks in-flight remux; cancels previous on new request), preview cancel (`cancel_preview` kills in-flight remux & cleans up temp file), export cancel (`cancel_export` kills the in-flight export ffmpeg child and deletes the concat temp file + partial output; tracked via `ExportProcess` managed state `(CommandChild, concat_path, output_path)`).
- **Video serving**: embedded Axum HTTP server (`video_server.rs`) on `localhost:0` (random port). Handles byte-range `Range` headers for `<video>` seeking, maps file extensions to MIME types, runs as tokio background task. `get_video_url` command returns the local URL with percent-encoded path. CSP set to `null` (WKWebView requirement). Replaced the asset protocol (`convertFileSrc`) because of its 2 GB file limit.
- **Preview remuxing**: `generate_preview` command spawns ffmpeg sidecar with `-c:v copy` (video always stream-copied — identical quality; **no** `-movflags +faststart`, so it's a single write pass and the range server lets the player fetch `moov` from the tail) and audio stream-copied when the first audio stream is already AAC/MP3, otherwise transcoded to `-c:a aac -ac 2 -b:a 192k`. A single `ffprobe -show_streams -show_format` pass yields both the progress duration and the audio codec; files with no audio stream omit the audio map/codec args. Only runs for formats in `NEEDS_REMUX` list (mkv, avi, wmv, flv, ts, m2ts, mts). Directly playable formats (mp4, mov, webm, m4v) skip remux and pass through as-is. Managed state: `PreviewCache` (HashMap of original path → remuxed path), `PreviewProcess` (tracks in-flight ffmpeg child + output path). Previous remux is killed when a new one starts for a different file. Parses `out_time=` from ffmpeg stdout to emit `"preview-progress"` events (percentage `u8`) to the frontend. Cleanup: `on_window_event CloseRequested` drains `PreviewCache`, kills any in-flight preview process, and also kills any in-flight export ffmpeg child, removing its concat temp file + partial output; additionally `cleanup_stale_temp_files()` runs at startup to scavenge orphaned `ffmpegcut_preview_*.mp4` / `ffmpegcut_concat_*.txt` left by a crash, skipping any embedding the current pid.
- **Timeline** (`src/components/Timeline.tsx`): two-handle range slider with track scrubbing (drag the track to seek) and keyboard-nudgeable handles (arrow keys step one frame, Shift+arrow steps 1s), `segments`/`highlightId` props, `onChange`/`onSeek` callbacks, frame-rate snap when fps set, MM:SS:FF time format, exports `Segment { id, start, end }`. Optional `keyframes: number[]` + `snapToKeyframes: boolean` props: when enabled, `valueFromEvent` snaps the raw handle drag to the nearest keyframe, falling back to frame snap when no keyframe data exists. Toggle is the `ui/Toggle` primitive in `Home.tsx`, default on, disabled when the file has no keyframe data. `highlightId` links a rail row hover to its clip block.
- **Export settings popover** (`editor/ExportOptionsPanel.tsx`): the gear button in the header anchors a popover — Mode (Stream copy / Re-encode) and, when Re-encode, Codec (H.264/H.265), Bitrate (Auto-CRF / 4 / 8 / 16 Mbps), Frame rate (Source / 24 / 30 / 60), Resolution (Original / 2160p / 1440p / 1080p / 720p / 480p). Closing it (outside click, Escape, or the gear) resets all options to defaults (stream copy, H.264, auto, source fps, original). During any export a status strip under the header shows `Exporting…` (stream copy, near-instant) or `Exporting… {pct}% · ~{time} left` (re-encode) with a Cancel button (`cancel_export`); the strip is `role="status"`/`aria-live="polite"` and "Export complete"/"Export failed" auto-dismisses after 4s.
- **Size estimates**: each segment row and a total line in the segments panel show estimated output size. Computed frontend-only in `Home.tsx` (`estimateBytes()` + `totalEstimate` memo) from source file size/duration + export options: stream copy ≈ source bitrate × duration; re-encode with fixed bitrate ≈ (video+audio bitrate)/8 × duration × 1.03; re-encode with CRF ≈ source bitrate scaled by resolution × fps (rough, content-dependent).
- **State**: local signals in `Home.tsx` (segments list, current selection, metadata, export options, rail collapsed, hovered segment, drag-active). `Home.tsx` composes `editor/Topbar`, `editor/Preview`, `editor/SegmentsRail` plus the timeline dock; keep state local until proven otherwise.
- **Theming**: `src/lib/theme.ts` exposes `dark`/`light`/`system` (default system), persisted to `localStorage` key `ffmpegcut.theme` and applied as `data-theme` on `<html>`; an inline script in `index.html` applies it before first paint to avoid a flash. `--ff-*` variables in `styles/app.css` are the source of truth; `@theme inline` maps them to Tailwind utilities (`bg-surface`, `text-fg-muted`, `rounded-pill`, `text-caption`, `ease-standard`, …).
- **Icons & primitives**: use `lucide-solid` icons (no unicode glyphs) and the `components/ui/*` primitives; `src/lib/cn.ts` re-exports `cn` for class merging.
- **Open a file**: native `pick_video` dialog or drag-and-drop (`getCurrentWebview().onDragDropEvent`, handled in `Home.tsx`); both funnel into `loadVideo(path)`.
- **Keyboard shortcuts** (handled in `Home.tsx`): Space play/pause, ←/→ frame step (Shift = 1s), I/O set in/out at the playhead, Esc closes export settings.
- **Window**: single `"main"` window, title `ffmpegcut`, 900x700 default, 840x620 min, CSP null.

## Conventions

- No code comments unless asked.
- Tauri commands live in `lib.rs`; keep `main.rs` minimal.
- Style with Tailwind utilities + the `ui/` primitives; add tokens in `styles/app.css` (`--ff-*` + `@theme inline`), not per-component CSS. Use `cn()` when merging classes and avoid dynamic class-name construction (keep computed values like timeline percentages in inline `style`). `template.tsx` is the living style guide.
- Check `bun.lock` / `Cargo.toml` before adding deps; run `bun install` / `cargo add` to update.
