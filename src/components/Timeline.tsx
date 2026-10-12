import { createSignal, createMemo, For, Show } from "solid-js";
import { cn } from "../lib/cn";

export interface Segment {
  id: string;
  start: number;
  end: number;
}

interface TimelineProps {
  duration: number;
  start: number;
  end: number;
  currentTime: number;
  onChange: (start: number, end: number) => void;
  disabled?: boolean;
  frameRate?: number;
  onSeek?: (time: number) => void;
  segments?: Segment[];
  keyframes?: number[];
  snapToKeyframes?: boolean;
  highlightId?: string | null;
}

function formatTime(s: number, fps?: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  const prefix = h > 0 ? `${h}:${m.toString().padStart(2, "0")}` : `${m}`;
  if (fps && fps > 0) {
    const frame = Math.round((s % 1) * fps);
    return `${prefix}:${sec.toString().padStart(2, "0")}:${frame
      .toString()
      .padStart(2, "0")}`;
  }
  return `${prefix}:${sec.toString().padStart(2, "0")}`;
}

export default function Timeline(props: TimelineProps) {
  let trackRef!: HTMLDivElement;
  const [dragHandle, setDragHandle] = createSignal<"start" | "end" | null>(
    null,
  );
  const [dragValue, setDragValue] = createSignal(0);

  const displayStart = createMemo(() =>
    props.disabled ? 0 : dragHandle() === "start" ? dragValue() : props.start,
  );
  const displayEnd = createMemo(() =>
    props.disabled ? 0 : dragHandle() === "end" ? dragValue() : props.end,
  );
  const rangeStart = createMemo(() =>
    props.disabled || props.duration === 0
      ? 0
      : displayStart() / props.duration,
  );
  const rangeEnd = createMemo(() =>
    props.disabled || props.duration === 0 ? 0 : displayEnd() / props.duration,
  );
  const playheadPercent = createMemo(() =>
    props.disabled || props.duration === 0
      ? null
      : (props.currentTime / props.duration) * 100,
  );

  const valueFromEvent = (event: PointerEvent, snapKeyframes = true): number => {
    const rect = trackRef.getBoundingClientRect();
    const ratio = Math.max(
      0,
      Math.min(1, (event.clientX - rect.left) / rect.width),
    );
    const value = ratio * props.duration;
    if (
      snapKeyframes &&
      props.snapToKeyframes &&
      props.keyframes &&
      props.keyframes.length > 0
    ) {
      return props.keyframes.reduce((best, keyframe) =>
        Math.abs(keyframe - value) < Math.abs(best - value) ? keyframe : best,
      );
    }
    if (props.frameRate && props.frameRate > 0) {
      return Math.round(value * props.frameRate) / props.frameRate;
    }
    return Math.round(value * 100) / 100;
  };

  const onPointerDown = (handle: "start" | "end") => (event: PointerEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture(event.pointerId);
    setDragHandle(handle);
    setDragValue(valueFromEvent(event));

    const onMove = (moveEvent: PointerEvent) => {
      const raw = valueFromEvent(moveEvent);
      if (dragHandle() === "start") {
        setDragValue(Math.min(raw, props.end));
      } else {
        setDragValue(Math.max(raw, props.start));
      }
      props.onSeek?.(raw);
    };

    const onUp = (upEvent: PointerEvent) => {
      const raw = valueFromEvent(upEvent);
      const currentHandle = dragHandle();
      setDragHandle(null);

      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);

      if (currentHandle === "start") {
        const clamped = Math.max(0, Math.min(raw, props.end));
        if (clamped !== props.start) props.onChange(clamped, props.end);
      } else if (currentHandle === "end") {
        const clamped = Math.min(props.duration, Math.max(raw, props.start));
        if (clamped !== props.end) props.onChange(props.start, clamped);
      }
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
  };

  const onTrackPointerDown = (event: PointerEvent) => {
    if (props.disabled) return;
    const el = event.currentTarget as HTMLElement;
    el.setPointerCapture(event.pointerId);
    const seek = (pointerEvent: PointerEvent) =>
      props.onSeek?.(valueFromEvent(pointerEvent, false));
    seek(event);
    const onMove = (moveEvent: PointerEvent) => seek(moveEvent);
    const onUp = () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
  };

  const nudge = (handle: "start" | "end", direction: number, big: boolean) => {
    const step = big
      ? 1
      : props.frameRate && props.frameRate > 0
        ? 1 / props.frameRate
        : 0.04;
    if (handle === "start") {
      const next = Math.max(0, Math.min(props.start + direction * step, props.end));
      if (next !== props.start) {
        props.onChange(next, props.end);
        props.onSeek?.(next);
      }
    } else {
      const next = Math.min(
        props.duration,
        Math.max(props.end + direction * step, props.start),
      );
      if (next !== props.end) {
        props.onChange(props.start, next);
        props.onSeek?.(next);
      }
    }
  };

  const onHandleKeyDown = (handle: "start" | "end", event: KeyboardEvent) => {
    let direction = 0;
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") direction = -1;
    else if (event.key === "ArrowRight" || event.key === "ArrowUp")
      direction = 1;
    else return;
    event.preventDefault();
    nudge(handle, direction, event.shiftKey);
  };

  return (
    <div class="flex flex-col gap-1.5">
      <div
        ref={trackRef}
        class={cn(
          "relative h-9 w-full touch-none overflow-hidden rounded-md bg-surface-raised select-none",
          props.disabled && "pointer-events-none opacity-40",
        )}
        onPointerDown={onTrackPointerDown}
      >
        <For each={props.segments ?? []}>
          {(seg) => (
            <div
              class={cn(
                "pointer-events-none absolute inset-y-0 z-[1] rounded-[3px] bg-accent/25 ring-1 ring-accent/50 ring-inset",
                props.highlightId === seg.id && "bg-accent/40 ring-accent",
              )}
              style={{
                left: `${(seg.start / props.duration) * 100}%`,
                right: `${(1 - seg.end / props.duration) * 100}%`,
              }}
            />
          )}
        </For>

        <Show when={!props.disabled}>
          <div
            class="pointer-events-none absolute inset-y-0 z-[2] bg-range"
            style={{
              left: `${rangeStart() * 100}%`,
              right: `${(1 - rangeEnd()) * 100}%`,
            }}
          />
        </Show>

        <div
          role="slider"
          tabindex={props.disabled ? undefined : 0}
          aria-label="Start handle"
          aria-valuemin={0}
          aria-valuemax={props.duration}
          aria-valuenow={Math.round(displayStart())}
          class="group absolute inset-y-0 z-[4] w-3.5 -translate-x-1/2 cursor-ew-resize touch-none outline-none"
          style={{ left: `${rangeStart() * 100}%` }}
          onPointerDown={onPointerDown("start")}
          onKeyDown={(event) => onHandleKeyDown("start", event)}
        >
          <span class="pointer-events-none absolute inset-y-1 left-1/2 w-1.5 -translate-x-1/2 rounded-full bg-range-handle shadow-sm transition-all duration-100 group-hover:w-2 group-focus-visible:ring-2 group-focus-visible:ring-accent" />
        </div>

        <div
          role="slider"
          tabindex={props.disabled ? undefined : 0}
          aria-label="End handle"
          aria-valuemin={0}
          aria-valuemax={props.duration}
          aria-valuenow={Math.round(displayEnd())}
          class="group absolute inset-y-0 z-[4] w-3.5 -translate-x-1/2 cursor-ew-resize touch-none outline-none"
          style={{ left: `${rangeEnd() * 100}%` }}
          onPointerDown={onPointerDown("end")}
          onKeyDown={(event) => onHandleKeyDown("end", event)}
        >
          <span class="pointer-events-none absolute inset-y-1 left-1/2 w-1.5 -translate-x-1/2 rounded-full bg-range-handle shadow-sm transition-all duration-100 group-hover:w-2 group-focus-visible:ring-2 group-focus-visible:ring-accent" />
        </div>

        <Show when={playheadPercent() != null}>
          <div
            class="pointer-events-none absolute inset-y-0 z-[6] w-0.5 -translate-x-1/2 bg-accent"
            style={{ left: `${playheadPercent()}%` }}
          />
        </Show>
      </div>

      <div class="flex items-center justify-between">
        <span class="font-mono text-caption text-fg-subtle">00:00</span>
        <span class="font-mono text-caption text-fg-muted">
          {formatTime(displayStart(), props.frameRate)} —{" "}
          {formatTime(displayEnd(), props.frameRate)}
        </span>
        <span class="font-mono text-caption text-fg-subtle">
          {formatTime(props.duration, props.frameRate)}
        </span>
      </div>

      <Show when={props.frameRate && props.frameRate > 0}>
        <span class="self-center font-mono text-[9px] text-fg-disabled">
          HH:MM:SS:FF
        </span>
      </Show>
    </div>
  );
}
