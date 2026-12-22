/** Virtual modules provided by the publicJson plugin in vite.config.ts from JSON files in public/envi9. */
declare module "virtual:sponsors" {
  const sponsors: { name: string; logo: string; tier?: string; url?: string }[];
  export default sponsors;
}

declare module "virtual:contacts" {
  const contacts: { name: string; role?: string; email?: string; phone?: string; image?: string }[];
  export default contacts;
}

declare module "virtual:developers" {
  const developers: {
    name: string; role?: string; email?: string; phone?: string; image?: string;
    bio?: string; skills?: string[]; links?: Record<string, string>;
  }[];
  export default developers;
}
