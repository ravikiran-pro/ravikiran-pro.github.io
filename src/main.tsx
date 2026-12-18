import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "@fontsource-variable/archivo/wdth.css";
import "./index.css";
import App from "./App.tsx";

const container = document.getElementById("root")!;
const app = (
  <StrictMode>
    <App />
  </StrictMode>
);
// The build prerenders the page into #root (scripts/prerender.mjs). Hydrating keeps those nodes, so the
// first paint is the real page; `npm run dev` serves an empty #root and renders from scratch.
if (container.firstElementChild) {
  hydrateRoot(container, app, {
    onRecoverableError: (error) => {
      if (import.meta.env.DEV || (window as { __hydrationDebug?: boolean }).__hydrationDebug) console.warn("hydration:", error);
    },
  });
} else {
  createRoot(container).render(app);
}
