import { Show } from "solid-js";
import Film from "lucide-solid/icons/film";
import FolderOpen from "lucide-solid/icons/folder-open";
import { Button } from "../ui/Button";
import { Progress } from "../ui/Progress";
import { cn } from "../../lib/cn";

interface PreviewProps {
  hasVideo: boolean;
  videoUrl?: string;
  remuxLoading: boolean;
  remuxError?: string;
  remuxProgress: number | null;
  videoLoading: boolean;
  dragActive: boolean;
  registerVideo: (el: HTMLVideoElement) => void;
  onOpen: () => void;
  onLoadedMetadata: (width: number, height: number) => void;
  onTimeUpdate: (time: number) => void;
  onPlay: () => void;
  onPause: () => void;
  setVideoLoading: (loading: boolean) => void;
}

export default function Preview(props: PreviewProps) {
  return (
    <div
      class={cn(
        "relative flex min-h-0 flex-1 items-center justify-center overflow-hidden border bg-black",
        props.dragActive
          ? "border-accent ring-2 ring-accent/50"
          : "border-line",
      )}
    >
      <Show
        when={props.hasVideo}
        fallback={<EmptyState onOpen={props.onOpen} />}
      >
        <Show
          when={!props.remuxLoading && !props.remuxError}
          fallback={
            <RemuxState
              error={props.remuxError}
              progress={props.remuxProgress}
            />
          }
        >
          <video
            class="h-full w-full object-contain"
            src={props.videoUrl}
            controls
            ref={(el) => props.registerVideo(el)}
            onLoadStart={() => props.setVideoLoading(true)}
            onCanPlay={() => props.setVideoLoading(false)}
            onError={() => props.setVideoLoading(false)}
            onLoadedMetadata={(event) =>
              props.onLoadedMetadata(
                event.currentTarget.videoWidth,
                event.currentTarget.videoHeight,
              )
            }
            onTimeUpdate={(event) =>
              props.onTimeUpdate(event.currentTarget.currentTime)
            }
            onPlay={() => props.onPlay()}
            onPause={() => props.onPause()}
            onEnded={() => props.onPause()}
          />
        </Show>
      </Show>

      <Show when={props.videoLoading && props.hasVideo}>
        <div class="absolute inset-0 z-10 flex items-center justify-center bg-black/70">
          <span class="font-mono text-caption text-white/60">Loading…</span>
        </div>
      </Show>
    </div>
  );
}

function EmptyState(props: { onOpen: () => void }) {
  return (
    <div class="flex flex-col items-center gap-4 px-6 text-center">
      <div class="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 text-white/50">
        <Film class="h-7 w-7" />
      </div>
      <div class="flex flex-col gap-1">
        <span class="text-callout font-medium text-white/90">
          No video loaded
        </span>
        <span class="text-caption text-white/50">
          Drop a video anywhere, or
        </span>
      </div>
      <Button variant="primary" size="lg" onClick={props.onOpen}>
        <FolderOpen class="h-4 w-4" /> Add video
      </Button>
    </div>
  );
}

function RemuxState(props: { error?: string; progress: number | null }) {
  return (
    <div class="flex w-full max-w-sm flex-col items-center gap-3 px-6 text-center">
      <Show
        when={props.error}
        fallback={
          <>
            <span class="text-caption text-white/70">Preparing preview…</span>
            <Progress
              value={(props.progress ?? 0) / 100}
              indeterminate={props.progress == null}
              class="bg-white/15"
            />
            <span class="font-mono text-caption text-white/40">
              {props.progress != null ? `${props.progress}%` : "working"}
            </span>
          </>
        }
      >
        <span class="text-caption text-danger">
          Couldn't preview this file
        </span>
        <span class="text-caption text-white/40">{props.error}</span>
      </Show>
    </div>
  );
}
