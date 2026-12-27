import { ArrowUp } from "lucide-react";
import { useEffect, useRef } from "react";
import type { Game, Hud } from "./engine";
import { distance, heading, nextObjective, wrapAngle } from "./model";
import { createGuide } from "./planArt";
import type { Store } from "./store";

export default function ObjectivePointer({ store, game }: { store: Store<Hud>; game: () => Game | null }) {
  const node = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const guide = createGuide();
    const turn = () => {
      const run = game()?.live(), element = node.current;
      if (!run || !element) return;
      const target = run.level.stops.find(stop => stop.kind === nextObjective(run).kind);
      if (!target) return;
      const waypoint = guide(run).find(point => distance(run.player, point) > .6) ?? target;
      const radians = wrapAngle(run.yaw - heading(run.player, waypoint)), abs = Math.abs(radians);
      const reached = distance(run.player, target) < 1.65;
      const label = reached ? "Objective within reach" : `Route turns ${abs < Math.PI / 4 ? "ahead" : abs > Math.PI * .75 ? "behind" : radians > 0 ? "right" : "left"}`;
      if (element.getAttribute("aria-label") !== label) element.setAttribute("aria-label", label);
      element.toggleAttribute("data-reached", reached);
      element.style.setProperty("--turn", `${radians.toFixed(3)}rad`);
    };
    turn();
    return store.subscribe(turn);
  }, [store, game]);
  return <span className="ld-objective-pointer" role="img" aria-label="Route" ref={node}>
    <b aria-hidden="true">◆</b><ArrowUp size={16} aria-hidden="true" />
  </span>;
}
