/**
 * The loading screen's 50 design styles. Each id maps to a `.mv-s-<id>` rule in styles/intro-multiverse.css that
 * sets the background, the logo filter and the lettering of "ENVI 9".
 *
 * The order is not the catalogue order: frames run from dark to light and back to dark by measured screen
 * brightness, so consecutive frames differ only slightly and the sequence never flickers between extremes
 * (WCAG 2.3.1 counts a flash only for a pair of opposing changes of 10% or more of full luminance).
 */
export interface IntroStyle {
  id: string;
  name: string;
}

export const INTRO_STYLES: IntroStyle[] = [
  { id: "cybercore", name: "Cybercore" },
  { id: "tenebrism", name: "Tenebrism" },
  { id: "filigree", name: "Filigree" },
  { id: "gothic", name: "Gothic" },
  { id: "victorian", name: "Victorian" },
  { id: "modular", name: "Modular Typography" },
  { id: "deco", name: "Art Deco" },
  { id: "acanthus", name: "Acanthus" },
  { id: "utilitarian", name: "Utilitarian" },
  { id: "graffiti", name: "Graffiti" },
  { id: "wildwest", name: "South West / Wild West" },
  { id: "vaporwave", name: "Vaporwave" },
  { id: "surrealism", name: "Surrealism" },
  { id: "nouveau", name: "Art Nouveau" },
  { id: "frutiger", name: "Neo Frutiger Aero" },
  { id: "popart", name: "Pop Art" },
  { id: "mixedmedia", name: "Mixed Media" },
  { id: "japandi", name: "Japandi" },
  { id: "midcentury", name: "Mid-Century" },
  { id: "scrapbook", name: "Scrapbook" },
  { id: "bauhaus", name: "Bauhaus" },
  { id: "shabby", name: "Shabby Chic" },
  { id: "ethereal", name: "Ethereal" },
  { id: "sketch", name: "Conceptual Sketch" },
  { id: "bento", name: "Bento Box" },
  { id: "rebus", name: "Rebus" },
  { id: "memphis", name: "Memphis" },
  { id: "lightacademia", name: "Light Academia" },
  { id: "kawaii", name: "Kawaii" },
  { id: "coquette", name: "Coquette" },
  { id: "pointillism", name: "Pointillism" },
  { id: "neoclassical", name: "Neoclassical" },
  { id: "nautical", name: "Nautical" },
  { id: "neobrutalism", name: "Neo-Brutalism" },
  { id: "cottagecore", name: "Farmhouse / Cottagecore" },
  { id: "anthropomorphic", name: "Anthropomorphic" },
  { id: "brutalism", name: "Brutalism" },
  { id: "kitsch", name: "Kitsch" },
  { id: "wabisabi", name: "Wabi Sabi" },
  { id: "glass", name: "Glassmorphism" },
  { id: "y2k", name: "Y2K" },
  { id: "bohemian", name: "Bohemian" },
  { id: "aurora", name: "Aurora" },
  { id: "pixel", name: "Pixel Art" },
  { id: "steampunk", name: "Steampunk" },
  { id: "baroque", name: "Baroque" },
  { id: "mysticwestern", name: "Mystical Western" },
  { id: "darkacademia", name: "Dark Magic Academia" },
  { id: "synthwave", name: "Synthwave" },
  { id: "luxury", name: "Luxury Typography" },
];

/** Families declared in intro-multiverse.css (public/envi9/fonts/intro), plus the site fonts the styles use. */
export const INTRO_FONTS = [
  "mv Unifraktur", "mv PressStart", "mv GreatVibes", "mv Rye", "mv Limelight", "mv Monoton", "mv BungeeShade",
  "mv Fredoka", "mv Federant", "mv Pirata", "mv VT323", "mv Caveat", "mv Playfair", "mv Cormorant", "mv MajorMono",
  "mv Righteous", "mv Syncopate", "mv Shrikhand", "mv CinzelDeco", "mv Stencil", "mv Josefin", "mv Bangers",
  "mv ComicNeue", "mv Marker", "mv SpaceMono", "mv WetPaint", "mv SpecialElite",
].map(family => `1em "${family}"`).concat(['400 1em "Fraunces"', '900 1em "Fraunces"', '400 1em "Anton"', '700 1em "Cinzel"', '400 1em "Barlow"', '800 1em "Barlow Condensed"']);
