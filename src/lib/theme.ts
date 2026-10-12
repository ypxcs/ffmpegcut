import { createSignal } from "solid-js";

export type ThemePreference = "dark" | "light" | "system";

const STORAGE_KEY = "ffmpegcut.theme";
const QUERY = "(prefers-color-scheme: dark)";

function readPreference(): ThemePreference {
  if (typeof localStorage === "undefined") return "system";
  const value = localStorage.getItem(STORAGE_KEY);
  return value === "dark" || value === "light" || value === "system"
    ? value
    : "system";
}

export const [themePreference, setThemePreferenceSignal] =
  createSignal<ThemePreference>(readPreference());

function resolveTheme(preference: ThemePreference): "dark" | "light" {
  if (preference === "system") {
    return typeof window !== "undefined" && window.matchMedia(QUERY).matches
      ? "dark"
      : "light";
  }
  return preference;
}

export function applyTheme(preference: ThemePreference = themePreference()) {
  if (typeof document === "undefined") return;
  document.documentElement.setAttribute("data-theme", resolveTheme(preference));
}

export function setThemePreference(preference: ThemePreference) {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, preference);
  }
  setThemePreferenceSignal(preference);
  applyTheme(preference);
}

export function cycleTheme() {
  const order: ThemePreference[] = ["system", "dark", "light"];
  const index = order.indexOf(themePreference());
  setThemePreference(order[(index + 1) % order.length]);
}

export function initTheme(): () => void {
  applyTheme();
  if (typeof window === "undefined") return () => {};
  const media = window.matchMedia(QUERY);
  const onChange = () => {
    if (themePreference() === "system") applyTheme();
  };
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}
