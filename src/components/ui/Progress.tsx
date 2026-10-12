import { Show } from "solid-js";
import { cn } from "../../lib/cn";

export interface ProgressProps {
  value?: number | null;
  indeterminate?: boolean;
  class?: string;
}

export function Progress(props: ProgressProps) {
  const pct = () => Math.max(0, Math.min(1, props.value ?? 0));
  return (
    <div
      class={cn(
        "relative h-1 w-full overflow-hidden rounded-pill bg-surface-raised",
        props.class,
      )}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={props.indeterminate ? undefined : Math.round(pct() * 100)}
    >
      <Show
        when={props.indeterminate}
        fallback={
          <div
            class="h-full rounded-pill bg-accent transition-[width] duration-150 ease-standard"
            style={{ width: `${pct() * 100}%` }}
          />
        }
      >
        <div
          class="h-full w-[30%] rounded-pill bg-accent"
          style={{
            animation: "ff-progress-indeterminate 1.2s var(--ff-ease-standard) infinite",
          }}
        />
      </Show>
    </div>
  );
}
