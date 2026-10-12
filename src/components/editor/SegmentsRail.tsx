import { For, Show } from "solid-js";
import ChevronLeft from "lucide-solid/icons/chevron-left";
import ChevronRight from "lucide-solid/icons/chevron-right";
import X from "lucide-solid/icons/x";
import { IconButton } from "../ui/Button";
import { cn } from "../../lib/cn";

export interface SegmentRow {
  id: string;
  range: string;
  size: string | null;
}

interface SegmentsRailProps {
  rows: SegmentRow[];
  totalLabel: string;
  collapsed: boolean;
  hoveredId: string | null;
  disabled: boolean;
  onToggleCollapse: () => void;
  onRemove: (id: string) => void;
  onHover: (id: string | null) => void;
}

export default function SegmentsRail(props: SegmentsRailProps) {
  return (
    <aside
      class={cn(
        "flex shrink-0 flex-col border-l border-line bg-surface/40 transition-[width] duration-150 ease-standard",
        props.collapsed ? "w-11" : "w-[280px]",
      )}
    >
      <div
        class={cn(
          "flex h-9 shrink-0 items-center border-b border-line px-2",
          props.collapsed ? "justify-center" : "justify-between",
        )}
      >
        <Show when={!props.collapsed}>
          <span class="pl-1 text-caption font-medium tracking-wide text-fg-subtle uppercase">
            Segments
            <span class="ml-1.5 font-mono text-fg-disabled">
              {props.rows.length}
            </span>
          </span>
        </Show>
        <IconButton
          label={props.collapsed ? "Expand segments" : "Collapse segments"}
          size="icon-sm"
          variant="ghost"
          onClick={props.onToggleCollapse}
        >
          {props.collapsed ? (
            <ChevronLeft class="h-4 w-4" />
          ) : (
            <ChevronRight class="h-4 w-4" />
          )}
        </IconButton>
      </div>

      <Show when={!props.collapsed}>
        <div class="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-2">
          <Show
            when={props.rows.length > 0}
            fallback={
              <div class="flex flex-1 flex-col items-center justify-center gap-2 px-4 text-center">
                <span class="text-caption text-fg-subtle">
                  Drag the timeline handles to set a range, then add a segment.
                </span>
              </div>
            }
          >
            <For each={props.rows}>
              {(row) => (
                <div
                  class={cn(
                    "group flex items-center gap-2 rounded-md border px-2 py-1.5 transition-colors",
                    props.hoveredId === row.id
                      ? "border-accent/60 bg-accent/10"
                      : "border-line bg-surface-raised/50",
                  )}
                  onMouseEnter={() => props.onHover(row.id)}
                  onMouseLeave={() => props.onHover(null)}
                >
                  <span class="truncate font-mono text-caption text-fg-muted">
                    {row.range}
                  </span>
                  <span class="ml-auto shrink-0 font-mono text-caption text-fg-subtle">
                    {row.size ?? "—"}
                  </span>
                  <IconButton
                    label={`Remove segment ${row.range}`}
                    size="icon-sm"
                    variant="ghost"
                    disabled={props.disabled}
                    class="shrink-0 opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                    onClick={() => props.onRemove(row.id)}
                  >
                    <X class="h-3.5 w-3.5" />
                  </IconButton>
                </div>
              )}
            </For>
          </Show>
        </div>

        <div class="flex shrink-0 items-center justify-between border-t border-line px-3 py-2">
          <span class="text-caption text-fg-subtle">Total</span>
          <span class="font-mono text-caption text-fg-muted">
            {props.totalLabel}
          </span>
        </div>
      </Show>
    </aside>
  );
}
