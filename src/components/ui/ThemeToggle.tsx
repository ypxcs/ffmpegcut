import { Show } from "solid-js";
import Monitor from "lucide-solid/icons/monitor";
import Moon from "lucide-solid/icons/moon";
import Sun from "lucide-solid/icons/sun";
import { Button } from "./Button";
import { cycleTheme, themePreference } from "../../lib/theme";

function label(): string {
  const preference = themePreference();
  if (preference === "system") return "Theme: system";
  if (preference === "dark") return "Theme: dark";
  return "Theme: light";
}

export function ThemeToggle() {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={cycleTheme}
      aria-label={label()}
      title={label()}
    >
      <Show
        when={themePreference() === "system"}
        fallback={
          themePreference() === "dark" ? (
            <Moon class="h-4 w-4" />
          ) : (
            <Sun class="h-4 w-4" />
          )
        }
      >
        <Monitor class="h-4 w-4" />
      </Show>
    </Button>
  );
}
