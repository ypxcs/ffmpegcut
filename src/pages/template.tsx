import { createSignal, For, type JSX } from "solid-js";
import Download from "lucide-solid/icons/download";
import Plus from "lucide-solid/icons/plus";
import Scissors from "lucide-solid/icons/scissors";
import Star from "lucide-solid/icons/star";
import Wand2 from "lucide-solid/icons/wand-sparkles";
import { Button, IconButton } from "../components/ui/Button";
import { Select } from "../components/ui/Select";
import { Toggle } from "../components/ui/Toggle";
import { Progress } from "../components/ui/Progress";
import { ThemeToggle } from "../components/ui/ThemeToggle";
import Timeline from "../components/Timeline";

const SWATCHES = [
  "--ff-bg",
  "--ff-surface",
  "--ff-surface-raised",
  "--ff-surface-overlay",
  "--ff-fg",
  "--ff-fg-muted",
  "--ff-fg-subtle",
  "--ff-fg-disabled",
  "--ff-line",
  "--ff-line-strong",
  "--ff-accent",
  "--ff-accent-hover",
  "--ff-accent-press",
  "--ff-success",
  "--ff-danger",
  "--ff-range-fill",
  "--ff-range-handle",
];

export default function Template() {
  const [on, setOn] = createSignal(true);
  const [mode, setMode] = createSignal("copy");

  return (
    <main class="mx-auto flex max-w-3xl flex-col gap-8 p-6">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-2">
          <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-accent/15 text-accent">
            <Scissors class="h-4 w-4" />
          </div>
          <div class="flex flex-col leading-tight">
            <span class="text-headline font-medium">Style guide</span>
            <span class="text-caption text-fg-subtle">
              ffmpegcut design tokens & primitives
            </span>
          </div>
        </div>
        <div class="flex items-center gap-2">
          <ThemeToggle />
          <a class="text-caption text-fg-muted hover:text-fg" href="/">
            &larr; Back to editor
          </a>
        </div>
      </div>

      <Section title="Buttons">
        <Row label="md">
          <Button variant="primary">Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger">Danger</Button>
          <Button variant="primary" disabled>
            Disabled
          </Button>
          <IconButton label="Icon">
            <Star class="h-4 w-4" />
          </IconButton>
        </Row>
        <Row label="sm">
          <Button variant="primary" size="sm">
            Primary
          </Button>
          <Button variant="secondary" size="sm">
            Secondary
          </Button>
          <Button variant="ghost" size="sm">
            Ghost
          </Button>
          <IconButton label="Icon" size="icon-sm">
            <Star class="h-3.5 w-3.5" />
          </IconButton>
        </Row>
        <Row label="lg">
          <Button variant="primary" size="lg">
            <Download class="h-4 w-4" /> Export
          </Button>
          <Button variant="secondary" size="lg">
            <Plus class="h-4 w-4" /> Add segment
          </Button>
          <Button variant="ghost" size="lg">
            <Wand2 class="h-4 w-4" /> Auto
          </Button>
        </Row>
      </Section>

      <Section title="Controls">
        <Row label="toggle">
          <Toggle
            checked={on()}
            onChange={setOn}
            label="Snap to keyframes"
          />
          <Toggle
            checked={false}
            onChange={() => {}}
            label="Disabled"
            disabled
          />
        </Row>
        <Row label="select">
          <div class="w-44">
            <Select
              value={mode()}
              onChange={(e) => setMode(e.currentTarget.value)}
            >
              <option value="copy">Stream copy</option>
              <option value="encode">Re-encode</option>
            </Select>
          </div>
        </Row>
      </Section>

      <Section title="Progress">
        <Field label="determinate · 42%">
          <Progress value={0.42} />
        </Field>
        <Field label="determinate · 80%">
          <Progress value={0.8} />
        </Field>
        <Field label="indeterminate">
          <Progress indeterminate />
        </Field>
      </Section>

      <Section title="Timeline">
        <Timeline
          duration={60}
          start={12}
          end={42}
          currentTime={27}
          frameRate={24}
          segments={[{ id: "a", start: 8, end: 18 }]}
          onChange={() => {}}
          onSeek={() => {}}
        />
      </Section>

      <Section title="Type ramp">
        <p class="text-headline">Headline · 16px</p>
        <p class="text-callout">Callout · 14px</p>
        <p class="text-body">Body · 13px</p>
        <p class="text-caption">Caption · 11px</p>
        <p class="text-body text-fg-muted">Muted text</p>
        <p class="text-body text-fg-subtle">Subtle text</p>
        <p class="text-body text-fg-disabled">Disabled text</p>
        <p class="font-mono text-caption text-fg-muted">00:00:00.000 · mono</p>
      </Section>

      <Section title="Spacing scale">
        <div class="flex items-end gap-3">
          <For each={[1, 2, 3, 4, 5, 6, 8, 10, 12]}>
            {(n) => (
              <div class="flex flex-col items-center gap-1">
                <div
                  class="rounded-sm bg-accent"
                  style={{ width: `${n * 4}px`, height: "16px" }}
                />
                <span class="font-mono text-caption text-fg-subtle">{n}</span>
              </div>
            )}
          </For>
        </div>
      </Section>

      <Section title="Color tokens">
        <div class="flex flex-col gap-2">
          <For each={SWATCHES}>
            {(token) => (
              <div class="flex items-center gap-2">
                <div
                  class="h-6 w-16 rounded-sm border border-line"
                  style={{ "background-color": `var(${token})` }}
                />
                <span class="font-mono text-caption text-fg-muted">{token}</span>
              </div>
            )}
          </For>
        </div>
      </Section>
    </main>
  );
}

function Section(props: { title: string; children: JSX.Element }) {
  return (
    <section class="flex flex-col gap-3">
      <div class="flex items-center gap-2">
        <h2 class="text-body font-medium tracking-wide text-fg-subtle uppercase">
          {props.title}
        </h2>
        <span class="h-px flex-1 bg-line" />
      </div>
      {props.children}
    </section>
  );
}

function Row(props: { label: string; children: JSX.Element }) {
  return (
    <div class="flex items-center gap-3">
      <span class="w-16 shrink-0 font-mono text-caption text-fg-subtle">
        {props.label}
      </span>
      <div class="flex flex-wrap items-center gap-2">{props.children}</div>
    </div>
  );
}

function Field(props: { label: string; children: JSX.Element }) {
  return (
    <div class="flex flex-col gap-1.5">
      <span class="font-mono text-caption text-fg-subtle">{props.label}</span>
      {props.children}
    </div>
  );
}
