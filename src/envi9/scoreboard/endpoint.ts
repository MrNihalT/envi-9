/**
 * The deployed scoreboard Worker. This is the only place the URL is written: the browser client uses it as the
 * production default and vite.config.ts uses it as the dev-proxy target. Override either with
 * VITE_SCOREBOARD_API_BASE. Kept free of `import.meta.env` so the Vite config can import it.
 */
export const PRODUCTION_SCOREBOARD_API = "https://envi-9-scoreboard-api.shamiltp073.workers.dev";
