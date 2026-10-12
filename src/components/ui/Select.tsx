import { splitProps, type ComponentProps } from "solid-js";
import ChevronDown from "lucide-solid/icons/chevron-down";
import { cn } from "../../lib/cn";

export function Select(props: ComponentProps<"select">) {
  const [local, rest] = splitProps(props, ["class", "children"]);
  return (
    <div class="relative inline-flex w-full items-center">
      <select
        class={cn(
          "h-7 w-full cursor-pointer appearance-none rounded-md border border-line bg-surface-raised pl-2 pr-6 text-caption text-fg",
          "hover:border-line-strong",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          "disabled:cursor-not-allowed disabled:opacity-40",
          local.class,
        )}
        {...rest}
      >
        {local.children}
      </select>
      <ChevronDown
        class="pointer-events-none absolute right-1.5 h-3.5 w-3.5 text-fg-subtle"
        aria-hidden="true"
      />
    </div>
  );
}
