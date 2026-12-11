import { createRoot } from "react-dom/client";
import { SpeedInsights } from "@vercel/speed-insights/react";
import { Analytics } from "@vercel/analytics/react";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/barlow/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "lenis/dist/lenis.css";
import "./index.css";
import App from "./App";

createRoot(document.getElementById("root")!).render(
  <>
    <App />
    {import.meta.env.PROD && <SpeedInsights />}
    {import.meta.env.PROD && <Analytics />}
  </>,
);
