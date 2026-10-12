import { Show } from "solid-js";
import Download from "lucide-solid/icons/download";
import RotateCcw from "lucide-solid/icons/rotate-ccw";
import Scissors from "lucide-solid/icons/scissors";
import Settings from "lucide-solid/icons/settings";
import X from "lucide-solid/icons/x";
import type { ExportOptions } from "../../lib/tauri";
import { Button, IconButton } from "../ui/Button";
import { ThemeToggle } from "../ui/ThemeToggle";
import ExportOptionsPanel from "./ExportOptionsPanel";

interface TopbarProps {
  hasVideo: boolean;
  title: string;
  extension: string;
  meta: string[];
  exporting: boolean;
  canExport: boolean;
  optionsOpen: boolean;
  options: ExportOptions;
  onToggleOptions: () => void;
  onOptionsChange: (options: ExportOptions) => void;
  onReset: () => void;
  onCancel: () => void;
  onExport: () => void;
}

export default function Topbar(props: TopbarProps) {
  return (
    <header class="relative z-20 flex h-[52px] shrink-0 items-center gap-3 border-b border-line bg-surface/50 px-4">
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/15 text-accent">
          <Scissors class="h-4 w-4" />
        </div>
        <div class="flex min-w-0 flex-col leading-tight">
          <div class="flex items-center gap-2">
            <span class="truncate text-body font-medium text-fg">
              {props.title}
            </span>
            <Show when={props.hasVideo && props.extension}>
              <span class="shrink-0 rounded-sm border border-line px-1 text-[10px] font-medium text-fg-subtle">
                {props.extension}
              </span>
            </Show>
          </div>
          <Show
            when={props.hasVideo && props.meta.length > 0}
            fallback={
              <span class="text-caption text-fg-subtle">
                {props.hasVideo ? "" : "No video loaded"}
              </span>
            }
          >
            <span class="truncate font-mono text-caption text-fg-subtle">
              {props.meta.join("  ·  ")}
            </span>
          </Show>
        </div>
      </div>

      <div class="relative z-30 flex shrink-0 items-center gap-1.5">
        <ThemeToggle />
        <Show when={props.hasVideo}>
          <div class="mx-1 h-5 w-px bg-line" />
          <Button
            variant="ghost"
            size="sm"
            onClick={props.onReset}
            disabled={props.exporting}
          >
            <RotateCcw class="h-3.5 w-3.5" /> Reset
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={props.onCancel}
            disabled={props.exporting}
          >
            <X class="h-3.5 w-3.5" /> Close
          </Button>
          <div class="mx-1 h-5 w-px bg-line" />
          <IconButton
            label="Export settings"
            variant={props.optionsOpen ? "secondary" : "ghost"}
            onClick={props.onToggleOptions}
            disabled={props.exporting}
          >
            <Settings class="h-4 w-4" />
          </IconButton>
        </Show>
        <Button
          variant="primary"
          onClick={props.onExport}
          disabled={!props.canExport || props.exporting}
        >
          <Download class="h-3.5 w-3.5" />
          {props.exporting ? "Exporting…" : "Export"}
        </Button>
      </div>

      <Show when={props.optionsOpen}>
        <ExportOptionsPanel
          options={props.options}
          onChange={props.onOptionsChange}
          onClose={props.onToggleOptions}
        />
      </Show>
    </header>
  );
}
