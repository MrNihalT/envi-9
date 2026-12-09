/** Provided by the sponsors plugin in vite.config.ts from public/envi9/sponsors/sponsors.json. */
declare module "virtual:sponsors" {
  const sponsors: { name: string; logo: string; tier?: string; url?: string }[];
  export default sponsors;
}
