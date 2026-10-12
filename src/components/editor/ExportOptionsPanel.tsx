import { Show, type JSX } from "solid-js";
import X from "lucide-solid/icons/x";
import type { ExportOptions } from "../../lib/tauri";
import { IconButton } from "../ui/Button";
import { Select } from "../ui/Select";

interface ExportOptionsPanelProps {
  options: ExportOptions;
  onChange: (options: ExportOptions) => void;
  onClose: () => void;
}

export default function ExportOptionsPanel(props: ExportOptionsPanelProps) {
  const patch = (next: Partial<ExportOptions>) =>
    props.onChange({ ...props.options, ...next });

  return (
    <>
      <div class="fixed inset-0 z-20" onClick={props.onClose} />
      <div class="absolute top-[calc(100%-2px)] right-3 z-30 w-[300px] rounded-xl border border-line bg-surface p-3 shadow-2xl">
      <div class="mb-3 flex items-center justify-between">
        <span class="text-caption font-medium tracking-wide text-fg-subtle uppercase">
          Export settings
        </span>
        <IconButton
          label="Close export settings"
          size="icon-sm"
          variant="ghost"
          onClick={props.onClose}
        >
          <X class="h-3.5 w-3.5" />
        </IconButton>
      </div>

      <div class="grid grid-cols-2 gap-x-3 gap-y-3">
        <Field label="Mode">
          <Select
            value={props.options.mode}
            onChange={(event) =>
              patch({ mode: event.currentTarget.value as ExportOptions["mode"] })
            }
          >
            <option value="copy">Stream copy</option>
            <option value="encode">Re-encode</option>
          </Select>
        </Field>

        <Show when={props.options.mode === "encode"}>
          <>
            <Field label="Codec">
              <Select
                value={props.options.codec}
                onChange={(event) =>
                  patch({
                    codec: event.currentTarget.value as ExportOptions["codec"],
                  })
                }
              >
                <option value="h264">H.264</option>
                <option value="h265">H.265</option>
              </Select>
            </Field>
            <Field label="Bitrate">
              <Select
                value={props.options.bitrate}
                onChange={(event) =>
                  patch({ bitrate: event.currentTarget.value })
                }
              >
                <option value="auto">Auto (CRF)</option>
                <option value="4000k">4 Mbps</option>
                <option value="8000k">8 Mbps</option>
                <option value="16000k">16 Mbps</option>
              </Select>
            </Field>
            <Field label="Frame rate">
              <Select
                value={props.options.frameRate ?? "source"}
                onChange={(event) =>
                  patch({
                    frameRate:
                      event.currentTarget.value === "source"
                        ? null
                        : Number(event.currentTarget.value),
                  })
                }
              >
                <option value="source">Source</option>
                <option value="24">24 fps</option>
                <option value="30">30 fps</option>
                <option value="60">60 fps</option>
              </Select>
            </Field>
            <Field label="Resolution">
              <Select
                value={props.options.resolution}
                onChange={(event) =>
                  patch({ resolution: event.currentTarget.value })
                }
              >
                <option value="original">Original</option>
                <option value="2160p">2160p</option>
                <option value="1440p">1440p</option>
                <option value="1080p">1080p</option>
                <option value="720p">720p</option>
                <option value="480p">480p</option>
              </Select>
            </Field>
          </>
        </Show>
      </div>

      <p class="mt-3 text-caption text-fg-subtle">
        {props.options.mode === "encode"
          ? "Re-encoding is slower but lets you change codec, quality, frame rate, and resolution."
          : "Stream copy is lossless and near-instant — no re-encoding."}
      </p>
      </div>
    </>
  );
}

function Field(props: { label: string; children: JSX.Element }) {
  return (
    <label class="flex flex-col gap-1">
      <span class="text-caption text-fg-subtle">{props.label}</span>
      {props.children}
    </label>
  );
}
