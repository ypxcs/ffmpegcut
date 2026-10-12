import {
  createSignal,
  createResource,
  createMemo,
  onMount,
  onCleanup,
  Show,
} from "solid-js";
import { listen } from "@tauri-apps/api/event";
import { getCurrentWebview } from "@tauri-apps/api/webview";
import Info from "lucide-solid/icons/info";
import Plus from "lucide-solid/icons/plus";
import X from "lucide-solid/icons/x";
import {
  pickVideo,
  pickOutputPath,
  getDuration,
  getFileSize,
  getFrameRate,
  getKeyframes,
  getVideoUrl,
  generatePreview,
  cancelPreview,
  cancelExport,
  cutVideoSegments,
  type ExportOptions,
} from "../lib/tauri";
import Timeline, { type Segment } from "../components/Timeline";
import Topbar from "../components/editor/Topbar";
import Preview from "../components/editor/Preview";
import SegmentsRail, {
  type SegmentRow,
} from "../components/editor/SegmentsRail";
import { Button, IconButton } from "../components/ui/Button";
import { Progress } from "../components/ui/Progress";
import { Toggle } from "../components/ui/Toggle";
import { cn } from "../lib/cn";
import {
  fileName,
  fileExt,
  formatDuration,
  deriveOutputName,
  formatFileSize,
  formatClock,
} from "../lib/format";

const DEFAULT_EXPORT_OPTIONS: ExportOptions = {
  mode: "copy",
  codec: "h264",
  bitrate: "auto",
  crf: 18,
  frameRate: null,
  resolution: "original",
};

export default function Home() {
  const [videoPath, setVideoPath] = createSignal<string | null>(null);
  const [duration, setDuration] = createSignal(0);
  const [currentTime, setCurrentTime] = createSignal(0);
  const [videoWidth, setVideoWidth] = createSignal(0);
  const [videoHeight, setVideoHeight] = createSignal(0);
  const [selectedStart, setSelectedStart] = createSignal(0);
  const [selectedEnd, setSelectedEnd] = createSignal(0);
  const [exporting, setExporting] = createSignal(false);
  const [exportStatus, setExportStatus] = createSignal<{
    message: string;
    isError: boolean;
  } | null>(null);
  let exportStatusTimer: ReturnType<typeof setTimeout> | undefined;
  const [showExportOptions, setShowExportOptions] = createSignal(false);
  const [exportOptions, setExportOptions] = createSignal<ExportOptions>({
    ...DEFAULT_EXPORT_OPTIONS,
  });
  const [fileSize, setFileSize] = createSignal<number | null>(null);
  const [frameRate, setFrameRate] = createSignal(0);
  const [keyframes, setKeyframes] = createSignal<number[]>([]);
  const [keyframeSnap, setKeyframeSnap] = createSignal(true);
  const [showKeyframeTip, setShowKeyframeTip] = createSignal(true);
  const [segments, setSegments] = createSignal<Segment[]>([]);
  const [previewProgress, setPreviewProgress] = createSignal<number | null>(
    null,
  );
  const [videoLoading, setVideoLoading] = createSignal(false);
  const [exportProgress, setExportProgress] = createSignal<number | null>(null);
  const [exportRemaining, setExportRemaining] = createSignal<number | null>(
    null,
  );
  const [railCollapsed, setRailCollapsed] = createSignal(false);
  const [hoveredSegment, setHoveredSegment] = createSignal<string | null>(null);
  const [dragActive, setDragActive] = createSignal(false);
  let exportStart = 0;
  let cancelRequested = false;
  let videoRef: HTMLVideoElement | undefined;
  let idCounter = 0;

  const [previewPath] = createResource(videoPath, (path) =>
    generatePreview(path),
  );
  const [videoUrl] = createResource(previewPath, (path) => getVideoUrl(path));

  const unlisten = listen<number>("preview-progress", (event) => {
    setPreviewProgress(event.payload);
  });
  const unlistenExport = listen<number>("export-progress", (event) => {
    const pct = event.payload;
    setExportProgress(pct);
    const elapsed = (Date.now() - exportStart) / 1000;
    if (pct > 0) {
      setExportRemaining((elapsed * (100 - pct)) / pct);
    }
  });
  onCleanup(() => {
    clearTimeout(exportStatusTimer);
    const fns = Promise.all([unlisten, unlistenExport]);
    return fns.then(([fn1, fn2]) => {
      fn1();
      fn2();
    });
  });

  const frameStep = () => (frameRate() > 0 ? 1 / frameRate() : 0.04);

  const loadVideo = async (path: string) => {
    setPreviewProgress(null);
    try {
      const dur = await getDuration(path);
      const size = await getFileSize(path);
      const fps = await getFrameRate(path);
      const kf = await getKeyframes(path).catch(() => []);
      setVideoPath(path);
      setDuration(dur);
      setSelectedStart(0);
      setSelectedEnd(dur);
      setFileSize(size);
      setFrameRate(fps);
      setKeyframes(kf);
      setCurrentTime(0);
    } catch (e) {
      alert(`Could not open video: ${e}`);
    }
  };

  const handleOpenVideo = async () => {
    setPreviewProgress(null);
    const path = await pickVideo();
    if (!path) return;
    await loadVideo(path);
  };

  const handleReset = () => {
    setSelectedStart(0);
    setSelectedEnd(duration());
    setSegments([]);
  };

  const handleCancel = async () => {
    await cancelPreview().catch(() => {});
    setVideoPath(null);
    setDuration(0);
    setCurrentTime(0);
    setVideoWidth(0);
    setVideoHeight(0);
    setSelectedStart(0);
    setSelectedEnd(0);
    setFileSize(null);
    setFrameRate(0);
    setKeyframes([]);
    setSegments([]);
    setPreviewProgress(null);
  };

  const handleExport = async () => {
    const input = videoPath();
    if (!input) return;

    const segs = segments();
    if (segs.length === 0) return;

    const output = await pickOutputPath(deriveOutputName(input));
    if (!output) return;

    setExporting(true);
    setExportStatus(null);
    setExportProgress(null);
    setExportRemaining(null);
    cancelRequested = false;
    exportStart = Date.now();
    try {
      const pairs: [number, number][] = segs.map((s) => [s.start, s.end]);
      await cutVideoSegments(input, output, pairs, exportOptions());
      if (!cancelRequested) showExportStatus("Export complete");
    } catch (e) {
      if (!cancelRequested) showExportStatus(`Export failed: ${e}`, true);
    } finally {
      setExporting(false);
      setExportProgress(null);
      setExportRemaining(null);
    }
  };

  const handleCancelExport = () => {
    cancelRequested = true;
    cancelExport().catch(() => {});
    showExportStatus("Export cancelled");
  };

  const showExportStatus = (message: string, isError = false) => {
    clearTimeout(exportStatusTimer);
    setExportStatus({ message, isError });
    exportStatusTimer = setTimeout(() => setExportStatus(null), 4000);
  };

  const toggleExportOptions = () => {
    if (showExportOptions()) {
      setShowExportOptions(false);
      setExportOptions({ ...DEFAULT_EXPORT_OPTIONS });
    } else {
      setShowExportOptions(true);
    }
  };

  const canExport = () => segments().length > 0;
  const canAddSegment = () => !!videoPath() && selectedStart() < selectedEnd();

  const addSegment = () => {
    if (!canAddSegment()) return;
    const id = String(++idCounter);
    setSegments((prev) =>
      [...prev, { id, start: selectedStart(), end: selectedEnd() }].sort(
        (a, b) => a.start - b.start,
      ),
    );
  };

  const removeSegment = (id: string) => {
    setSegments((prev) => prev.filter((s) => s.id !== id));
  };

  const estimateBytes = (start: number, end: number): number | null => {
    const fs = fileSize();
    const dur = duration();
    if (fs == null || dur <= 0) return null;
    const totalDur = Math.max(0, end - start);
    if (totalDur <= 0) return 0;

    const opts = exportOptions();
    if (opts.mode === "copy") {
      return (fs / dur) * totalDur;
    }

    if (opts.bitrate !== "auto") {
      const vbps = (parseInt(opts.bitrate) || 0) * 1000;
      const abps = 192000;
      return Math.round(((vbps + abps) / 8) * totalDur * 1.03);
    }

    let scaleFactor = 1;
    if (opts.resolution !== "original") {
      const srcH = videoHeight();
      const targetH = parseInt(opts.resolution) || srcH;
      if (srcH > 0) {
        const eff = Math.min(targetH, srcH);
        scaleFactor = (eff * eff) / (srcH * srcH);
      }
    }
    let fpsFactor = 1;
    const srcFps = frameRate();
    if (opts.frameRate && opts.frameRate > 0 && srcFps > 0) {
      fpsFactor = opts.frameRate / srcFps;
    }
    return Math.round((fs / dur) * totalDur * scaleFactor * fpsFactor);
  };

  const totalEstimate = createMemo(() => {
    const segs = segments();
    if (segs.length === 0) return null;
    let total = 0;
    for (const seg of segs) {
      const e = estimateBytes(seg.start, seg.end);
      if (e == null) return null;
      total += e;
    }
    return total;
  });

  const totalLabel = createMemo(() => {
    const total = totalEstimate();
    return total == null ? "—" : `~${formatFileSize(total)}`;
  });

  const rows = createMemo<SegmentRow[]>(() =>
    segments().map((seg) => {
      const estimate = estimateBytes(seg.start, seg.end);
      return {
        id: seg.id,
        range: `${formatDuration(seg.start, frameRate())} → ${formatDuration(
          seg.end,
          frameRate(),
        )}`,
        size: estimate == null ? null : `~${formatFileSize(estimate)}`,
      };
    }),
  );

  const meta = createMemo(() => {
    if (!videoPath()) return [] as string[];
    const items: string[] = [formatDuration(duration(), frameRate())];
    if (videoWidth() > 0 && videoHeight() > 0) {
      items.push(`${videoWidth()}×${videoHeight()}`);
    }
    if (fileSize() != null) items.push(formatFileSize(fileSize()!));
    if (frameRate() > 0) items.push(`${frameRate().toFixed(2)} fps`);
    return items;
  });

  const exportLabel = () => {
    const pct = exportProgress();
    if (pct == null) return "Exporting…";
    const remaining = exportRemaining();
    return remaining != null
      ? `Exporting… ${pct}% · ~${formatClock(remaining)} left`
      : `Exporting… ${pct}%`;
  };

  const registerVideo = (el: HTMLVideoElement) => {
    videoRef = el;
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null;
    if (
      target &&
      (target.tagName === "INPUT" ||
        target.tagName === "SELECT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable)
    ) {
      return;
    }
    if (!videoPath()) return;
    switch (event.key) {
      case " ": {
        event.preventDefault();
        if (!videoRef) return;
        if (videoRef.paused) void videoRef.play();
        else videoRef.pause();
        break;
      }
      case "ArrowLeft": {
        event.preventDefault();
        if (videoRef) {
          videoRef.currentTime = Math.max(
            0,
            videoRef.currentTime - (event.shiftKey ? 1 : frameStep()),
          );
        }
        break;
      }
      case "ArrowRight": {
        event.preventDefault();
        if (videoRef) {
          videoRef.currentTime = Math.min(
            duration(),
            videoRef.currentTime + (event.shiftKey ? 1 : frameStep()),
          );
        }
        break;
      }
      case "i":
      case "I":
        setSelectedStart(Math.min(currentTime(), selectedEnd()));
        break;
      case "o":
      case "O":
        setSelectedEnd(Math.max(currentTime(), selectedStart()));
        break;
      case "Escape":
        if (showExportOptions()) toggleExportOptions();
        break;
    }
  };

  onMount(() => {
    document.addEventListener("keydown", onKeyDown);
    let unlistenDrop: (() => void) | undefined;
    try {
      getCurrentWebview()
        .onDragDropEvent((event) => {
          const type = event.payload.type;
          if (type === "enter" || type === "over") {
            setDragActive(true);
          } else if (type === "drop") {
            setDragActive(false);
            const path = event.payload.paths[0];
            if (path) void loadVideo(path);
          } else if (type === "leave") {
            setDragActive(false);
          }
        })
        .then((fn) => {
          unlistenDrop = fn;
        })
        .catch(() => {});
    } catch {
      // Not running inside a Tauri webview (e.g. plain browser dev).
    }
    onCleanup(() => {
      document.removeEventListener("keydown", onKeyDown);
      unlistenDrop?.();
    });
  });

  return (
    <main class="relative flex h-full min-h-[620px] w-full min-w-[840px] flex-col bg-bg text-fg">
      <Topbar
        hasVideo={!!videoPath()}
        title={videoPath() ? fileName(videoPath()!) : "ffmpegcut"}
        extension={videoPath() ? fileExt(videoPath()!) : ""}
        meta={meta()}
        exporting={exporting()}
        canExport={canExport()}
        optionsOpen={showExportOptions()}
        options={exportOptions()}
        onToggleOptions={toggleExportOptions}
        onOptionsChange={(options) => setExportOptions(options)}
        onReset={handleReset}
        onCancel={handleCancel}
        onExport={handleExport}
      />

      <Show when={exporting() || exportStatus()}>
        <div
          class="flex h-8 shrink-0 items-center gap-3 border-b border-line bg-surface/40 px-4"
          role="status"
          aria-live="polite"
        >
          <Show when={exporting()}>
            <Progress
              value={(exportProgress() ?? 0) / 100}
              indeterminate={exportProgress() == null}
              class="max-w-[240px]"
            />
            <span class="font-mono text-caption text-fg-muted">
              {exportLabel()}
            </span>
            <Button
              variant="ghost"
              size="sm"
              class="ml-auto"
              onClick={handleCancelExport}
            >
              <X class="h-3.5 w-3.5" /> Cancel
            </Button>
          </Show>
          <Show when={exportStatus()}>
            <span
              class={cn(
                "text-caption",
                exportStatus()!.isError ? "text-danger" : "text-success",
              )}
            >
              {exportStatus()!.message}
            </span>
          </Show>
        </div>
      </Show>

      <div class="flex min-h-0 flex-1">
        <section class="flex min-w-0 flex-1 flex-col p-3">
          <Preview
            hasVideo={!!videoPath()}
            videoUrl={videoUrl()}
            remuxLoading={previewPath.loading}
            remuxError={
              previewPath.error ? String(previewPath.error) : undefined
            }
            remuxProgress={previewProgress()}
            videoLoading={videoLoading()}
            dragActive={dragActive()}
            registerVideo={registerVideo}
            onOpen={handleOpenVideo}
            onLoadedMetadata={(width, height) => {
              setVideoWidth(width);
              setVideoHeight(height);
            }}
            onTimeUpdate={setCurrentTime}
            setVideoLoading={setVideoLoading}
          />
        </section>
        <SegmentsRail
          rows={rows()}
          totalLabel={totalLabel()}
          collapsed={railCollapsed()}
          hoveredId={hoveredSegment()}
          disabled={exporting()}
          onToggleCollapse={() => setRailCollapsed((prev) => !prev)}
          onRemove={removeSegment}
          onHover={setHoveredSegment}
        />
      </div>

      <footer class="flex shrink-0 flex-col gap-3 border-t border-line bg-surface/30 px-4 py-3">
        <Show when={videoPath() && showKeyframeTip()}>
          <div class="flex items-start gap-2 rounded-md border border-line bg-surface-raised/40 px-2.5 py-1.5">
            <Info class="mt-px h-3.5 w-3.5 shrink-0 text-fg-subtle" />
            <span class="text-caption text-fg-subtle">
              Keyframes can be several seconds apart on some videos, so
              snapping only allows cuts at those points — turn it off for finer
              control.
            </span>
            <IconButton
              label="Dismiss tip"
              size="icon-sm"
              variant="ghost"
              class="ml-auto shrink-0"
              onClick={() => setShowKeyframeTip(false)}
            >
              <X class="h-3 w-3" />
            </IconButton>
          </div>
        </Show>

        <div class="flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <Toggle
              checked={keyframeSnap()}
              onChange={setKeyframeSnap}
              label="Snap to keyframes"
              disabled={
                !videoPath() || exporting() || keyframes().length === 0
              }
            />
            <Show when={keyframes().length === 0 && videoPath()}>
              <span class="text-caption text-fg-disabled">
                no keyframe data
              </span>
            </Show>
          </div>
          <div class="flex items-center gap-3">
            <span class="font-mono text-caption text-fg-subtle">
              {segments().length}{" "}
              {segments().length === 1 ? "segment" : "segments"}
            </span>
            <Button
              variant="secondary"
              size="sm"
              onClick={addSegment}
              disabled={!canAddSegment() || exporting()}
            >
              <Plus class="h-3.5 w-3.5" /> Add segment
            </Button>
          </div>
        </div>

        <Timeline
          duration={duration()}
          start={selectedStart()}
          end={selectedEnd()}
          currentTime={currentTime()}
          frameRate={frameRate()}
          keyframes={keyframes()}
          snapToKeyframes={keyframeSnap()}
          segments={segments()}
          highlightId={hoveredSegment()}
          onChange={(start, end) => {
            setSelectedStart(start);
            setSelectedEnd(end);
          }}
          onSeek={(time) => {
            if (videoRef) videoRef.currentTime = time;
          }}
          disabled={!videoPath() || duration() === 0}
        />

        <p class="text-caption text-fg-subtle">
          Some formats are converted for preview; these temporary files are
          deleted automatically when the app closes.
        </p>
      </footer>
    </main>
  );
}
