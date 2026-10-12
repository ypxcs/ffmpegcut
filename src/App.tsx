import "./styles/app.css";
import { Router } from "@solidjs/router";
import { onMount, onCleanup } from "solid-js";
import { routes } from "./routes.tsx";
import { initTheme } from "./lib/theme";

export default function App() {
  onMount(() => {
    const dispose = initTheme();
    onCleanup(dispose);
  });

  return <Router>{routes}</Router>;
}
