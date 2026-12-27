import { GAME_CONFIG, order, VOLLEY, WEAPONS, type Weapon } from "./config";

function fullRack() {
  const magazine = (type: Weapon) => ({ loaded: WEAPONS[type].capacity, reserve: WEAPONS[type].reserve });
  return Object.fromEntries(order.map((type) => [type, magazine(type)])) as Record<Weapon, { loaded: number; reserve: number }>;
}

export class Arsenal {
  rack = fullRack();
  weapon: Weapon = "pistol";
  ready = 0;
  reloadAt = 0;
  queued = 0;
  next = 0;

  get spec() {
    return WEAPONS[this.weapon];
  }
  get ammo() {
    return this.rack[this.weapon];
  }

  /** A new street: a few rounds for every gun, then each magazine is topped up from its reserve. */
  supply(index: number) {
    this.queued = this.reloadAt = this.ready = 0;
    for (const key of order) {
      const spec = WEAPONS[key],
        ammo = this.rack[key];
      ammo.reserve += spec.bonus[Math.min(index, spec.bonus.length - 1)];
      const fill = Math.min(spec.capacity - ammo.loaded, ammo.reserve);
      ammo.loaded += fill;
      ammo.reserve = Math.min(spec.reserve, ammo.reserve - fill);
    }
  }

  reward(streak: number) {
    if (!streak || streak % GAME_CONFIG.rewardEvery) return "";
    const key = this.weapon === "shotgun" && streak % (GAME_CONFIG.rewardEvery * 2) ? "pistol" : this.weapon;
    const ammo = this.rack[key],
      spec = WEAPONS[key];
    const gain = Math.min(spec.reward, spec.reserve - ammo.reserve);
    ammo.reserve += gain;
    return gain ? "+" + gain + " " + spec.name : "Chaos streak!";
  }

  reload(now: number) {
    if (this.reloadAt || this.queued || !this.ammo.reserve || this.ammo.loaded === this.spec.capacity) return false;
    this.reloadAt = now + this.spec.reload;
    return true;
  }

  trigger(now: number, delay: number) {
    if (this.queued || this.reloadAt || now < this.ready || !this.ammo.loaded) return false;
    this.queued = Math.min(this.weapon === "burst" ? VOLLEY.rounds : 1, this.ammo.loaded);
    this.next = now + delay;
    this.ready = this.next + this.spec.delay;
    return true;
  }

  step(now: number, fire: () => void) {
    if (this.reloadAt && now >= this.reloadAt) {
      const count = Math.min(this.spec.capacity - this.ammo.loaded, this.ammo.reserve);
      this.ammo.loaded += count;
      this.ammo.reserve -= count;
      this.reloadAt = 0;
    }
    while (this.queued && now >= this.next) {
      this.queued--;
      this.next += VOLLEY.interval;
      this.ammo.loaded--;
      fire();
    }
  }
}
