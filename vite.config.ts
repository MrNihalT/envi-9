import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import fs from "fs";

/**
 * Exposes public/envi9/sponsors/sponsors.json as `virtual:sponsors`. Vite refuses JavaScript imports from the
 * public directory, but organizers edit the list beside the logos, so it is read from there at build time
 * and reloaded in dev when it changes.
 */
function sponsorsJson(): Plugin {
  const file = path.resolve(__dirname, "public/envi9/sponsors/sponsors.json");
  const id = "virtual:sponsors", resolved = "\0" + id;
  return {
    name: "envi9-sponsors-json",
    resolveId: source => (source === id ? resolved : null),
    load(source) {
      if (source !== resolved) return null;
      this.addWatchFile(file);
      const text = fs.readFileSync(file, "utf8").trim();
      return `export default ${text ? JSON.stringify(JSON.parse(text)) : "[]"};`;
    },
    handleHotUpdate({ file: changed, server }) {
      if (path.resolve(changed) !== file) return;
      const module = server.moduleGraph.getModuleById(resolved);
      if (module) server.moduleGraph.invalidateModule(module);
      server.ws.send({ type: "full-reload" });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  publicDir: "public/envi9",
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react(), sponsorsJson()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
