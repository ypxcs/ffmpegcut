import { cn } from "../../lib/cn";

export interface ToggleProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  disabled?: boolean;
  class?: string;
}

export function Toggle(props: ToggleProps) {
  return (
    <label
      class={cn(
        "inline-flex cursor-pointer items-center gap-2 text-body text-fg-muted select-none",
        props.disabled && "cursor-not-allowed opacity-40",
        props.class,
      )}
    >
      <input
        type="checkbox"
        class="peer sr-only"
        checked={props.checked}
        disabled={props.disabled}
        onChange={(event) => props.onChange(event.currentTarget.checked)}
      />
      <span
        class={cn(
          "relative h-[18px] w-8 shrink-0 rounded-pill border border-line-strong bg-surface-overlay",
          "transition-colors duration-100 peer-checked:border-accent peer-checked:bg-accent",
          "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent",
          "after:absolute after:top-0.5 after:left-0.5 after:h-3 after:w-3 after:rounded-full after:bg-fg-muted",
          "after:transition-transform after:duration-100",
          "peer-checked:after:translate-x-3.5 peer-checked:after:bg-on-accent",
        )}
      />
      <span>{props.label}</span>
    </label>
  );
}
