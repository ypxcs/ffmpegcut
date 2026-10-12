import { splitProps, type ComponentProps } from "solid-js";
import { tv } from "tailwind-variants";

export const button = tv({
  base: [
    "inline-flex items-center justify-center gap-2 rounded-md font-medium leading-none",
    "cursor-pointer select-none border whitespace-nowrap",
    "transition-colors duration-100 ease-standard",
    "disabled:cursor-not-allowed disabled:opacity-40",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
  ],
  variants: {
    variant: {
      primary:
        "border-transparent bg-accent text-on-accent hover:bg-accent-hover active:bg-accent-press",
      secondary:
        "border-line bg-transparent text-fg hover:border-line-strong hover:bg-surface-raised",
      ghost:
        "border-transparent bg-transparent text-fg-muted hover:bg-surface-raised hover:text-fg",
      danger:
        "border-transparent bg-transparent text-danger hover:bg-danger/15 hover:text-danger",
    },
    size: {
      sm: "h-5 px-2 text-caption",
      md: "h-7 px-3 text-body",
      lg: "h-8 px-4 text-callout",
      icon: "h-7 w-7 p-0",
      "icon-sm": "h-5 w-5 p-0",
    },
  },
  defaultVariants: { variant: "secondary", size: "md" },
});

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger";
export type ButtonSize = "sm" | "md" | "lg" | "icon" | "icon-sm";

export interface ButtonProps extends ComponentProps<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function Button(props: ButtonProps) {
  const [local, rest] = splitProps(props, ["variant", "size", "class"]);
  return (
    <button
      type="button"
      class={button({
        variant: local.variant,
        size: local.size,
        class: local.class,
      })}
      {...rest}
    />
  );
}

export interface IconButtonProps extends Omit<ButtonProps, "children"> {
  label: string;
  children: ComponentProps<"button">["children"];
}

export function IconButton(props: IconButtonProps) {
  const [local, rest] = splitProps(props, ["label", "size", "class", "children"]);
  return (
    <Button
      size={local.size ?? "icon"}
      aria-label={local.label}
      title={local.label}
      class={local.class}
      {...rest}
    >
      {local.children}
    </Button>
  );
}
