/**
 * On/off switches for the Arkham scene's added 3D features. Set one to false to see the scene without it.
 * In the dev server the address bar can flip them without an edit: `/?arkham=-bloom,-groundMist` switches two off,
 * and `/?arkham=none,+bloom` leaves only one on. Visitors always get the values below.
 */
const defaults = {
  /** Finer moon shadows, plus soft contact shadows under pillars and behind frames. */
  softShadows: true,
  /** Stretches the moon's shadow over the whole hall, so moonlight no longer passes through the far roof. Needs softShadows. */
  farHallShadows: true,
  /** Baked darkening where walls, floor and pillars meet. Replaces the contact shadows under the pillars. */
  ambientOcclusion: true,
  /** Ivy and masks as true cutouts, with a second, shadow-casting ivy layer on the facade (desktop). */
  alphaCutouts: true,
  /** Worn stone, pitted iron, tarnished brass and wet path slabs in place of flat colours. */
  surfaceDetail: true,
  /** Real raised stones on the hall walls and real tiles on its floor (desktop). */
  hallRelief: true,
  /** Softer light beams in the wings, and hazy glow at the lanterns, candle rings and doorway. */
  lightBeams: true,
  /** Windows at three brightness levels, and lamps that read as light sources. */
  emissiveLights: true,
  /** Soft halos around lamps, windows, candles and the clock dial only (desktop). Replaces the lantern haze sprites. */
  bloom: true,
  /** Low mist drifting from the gate to the asylum door. */
  groundMist: true,
  /** Dust in the hall's lantern light, and embers above the gate lanterns (embers on desktop only). */
  particles: true,
  /** Puddles on the hall floor that mirror the posters, pillars and lanterns (desktop). */
  puddles: true,
  /** Leaves out the parts of the hall that the front door cannot show. Changes nothing on screen. */
  roomCulling: true,
  /** Draws loose spikes, vines and gate bars together. Changes nothing on screen. */
  mergedScenery: true,
  /** One tone curve for hall and courtyard, and equal exposure at the door between them. */
  sharedTone: true,
  /** Measures the first frames and picks one quality for both worlds. Off: the middle one. */
  qualityTiers: true,
  /** Smooth edges in the courtyard as well as in the hall. */
  edgeSmoothing: true,
  /** Something for iron, brass and wet stone to reflect, in both worlds. */
  surroundings: true,
  /** Cobbles and courtyard walls whose wetness, moss and soot follow the weather, and a hall floor that gets damp near the back door. */
  weatheredStone: true,
  /** Stains, rust, moss and one muddy trail that runs through the back door. */
  decals: true,
  /** Real depth between the cobbles (sharpest tier only). */
  parallaxCobbles: true,
  /** Fixed lantern light, moon shadows and corner shading in the courtyard, baked by scripts/bake-estate-light.mjs. Off: the old travelling lamps. */
  bakedCourtyard: true,
  /** A moving storm sky over the courtyard that clears into the front's sunset, and a thin cloud layer at the front. */
  stormSky: true,
  /** Moonlight through three barred windows, and the back door's shadow sweeping over the hall floor. */
  moonPatches: true,
  /** Fog that lies thicker over the ground, counted from the back door on, and creeps into the hall through it. */
  heightFog: true,
  /** Visible light: a cold wedge through the back door, moon shafts through the open windows, a warm wedge at the far door. */
  lightShafts: true,
  /** Rain and floating dust in the courtyard, both moved by the graphics chip, and the sound of it. */
  rain: true,
  /** Rings where drops land on standing water (not on phones). */
  ripples: true,
  /** Standing water in the courtyard that mirrors arches, lanterns and the far building (sharpest tier only). */
  yardMirror: true,
  /** One gust through the back door for cobwebs and dust, and trees that sway at the front. */
  wind: true,
  /** Flames that are never quite still, lanterns that gutter in the gust, and one that is failing. */
  flicker: true,
  /** Light coming through paper, wax and leaves. */
  translucency: true,
  /** Slight contrast and cool shadows in the shared tone curve, the same everywhere. */
  baseGrade: true,
  /** Eyes that take a moment to get used to the night behind the back door (not on phones). */
  eyeAdaptation: true,
  /** Each place's own colours, blended in the doorways (not on phones). */
  placeGrade: true,
  /** Soft halos around the courtyard's lanterns and windows, and the far door's crack of light (desktop). */
  yardBloom: true,
  /** A brief drift of red and blue at each threshold (sharpest tier only). */
  aberration: true,
  /** The room around an opening door goes soft (sharpest tier only). */
  focusPull: true,
  /** Fine noise in the dark gradients from the back door to the far one (not on phones). */
  filmGrain: true,
};

export type SceneFeature = keyof typeof defaults;

function read(): Record<SceneFeature, boolean> {
  const flags = { ...defaults };
  if (!import.meta.env.DEV || typeof location === "undefined") return flags;
  for (const entry of (new URLSearchParams(location.search).get("arkham") ?? "").split(",")) {
    // A "+" in a query string arrives as a space.
    const name = entry.replace(/^[-+ ]/, "");
    if (name === "none") (Object.keys(flags) as SceneFeature[]).forEach(key => { flags[key] = false; });
    else if (name in flags) flags[name as SceneFeature] = !entry.startsWith("-");
  }
  return flags;
}

export const FEATURES: Readonly<Record<SceneFeature, boolean>> = read();
