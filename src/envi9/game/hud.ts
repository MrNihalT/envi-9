import { comboMultiplier, GAME_CONFIG as C, SNIPER } from "./config";
import { isFlank, type Game, type Hud } from "./state";

/** What the player sees in numbers and words. React is only told when a value changes. */
export function createHud(g: Game, incoming: () => boolean) {
  /** The HUD's current values, written into `hud` (reused between frames; React is only given copies). */
  function snapshot(hud = {} as Hud): Hud {
    const warning = g.enemies.find((e) => e.state === "warn" || e.state === "salvo");
    const banner =
      g.runAt >= 0
        ? g.index === 1 && g.clock - g.runAt > C.run / 2
          ? "Police inbound!"
          : g.clearLine
        : g.clock - g.since < C.opening
          ? "Wave " + String(g.index + 1).padStart(2, "0") + " · " + g.encounter.title
          : "";
    const cover = g.shelter;
    hud.score = g.score;
    hud.lives = g.lives;
    hud.combo = g.combo;
    hud.multiplier = comboMultiplier(g.combo);
    hud.level = g.index + 1;
    hud.down = g.down;
    hud.total = g.encounter.roster.length;
    hud.weapon = g.weapon;
    hud.loaded = g.arsenal.ammo.loaded;
    hud.reserve = g.arsenal.ammo.reserve;
    hud.reload = Math.max(0, Math.ceil((g.arsenal.reloadAt - g.clock) / 100));
    hud.street = g.encounter.title;
    hud.durability = cover.hp;
    hud.capacity = cover.capacity;
    hud.cover = g.covered ? cover.name : g.hiding ? "Exposed" : "Open";
    hud.warning = warning
      ? isFlank(warning.lane)
        ? (warning.lane < 0 ? "Left flank" : "Right flank") + " · Move!"
        : ["Left", "Centre", "Right"][warning.lane + 1] + (g.covered ? " · Cover under fire!" : cover.hp ? " · Take cover!" : " · Move!")
      : incoming()
        ? "Incoming!"
        : "";
    hud.banner = banner;
    hud.running = g.runAt >= 0;
    hud.scope = g.scoped;
    hud.focus = Math.ceil((g.focus / SNIPER.hold) * 60) / 60;
    return hud;
  }
  const next = {} as Hud,
    last = {} as Hud;
  return {
    snapshot,
    emit() {
      snapshot(next);
      let changed = false;
      for (const key in next) if (next[key as keyof Hud] !== last[key as keyof Hud]) changed = true;
      if (!changed) return;
      Object.assign(last, next);
      g.callbacks.onHud({ ...next });
    },
  };
}
