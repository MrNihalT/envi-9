import { ArrowUp } from "lucide-react";
import { useMemo } from "react";
import type { Hud } from "./engine";
import { CELL, distance, gateOpen, heading, route, TASKS, wrapAngle } from "./model";

export default function ObjectivePointer({ hud, kind }: { hud: Hud; kind: string }) {
  const target = TASKS.find(task => task.kind === kind)!;
  const tileX = Math.round(hud.player.x / CELL) * CELL;
  const tileZ = Math.round(hud.player.z / CELL) * CELL;
  const gate = gateOpen(hud);
  const waypoint = useMemo(() => {
    const origin = { x: tileX, z: tileZ };
    return route(origin, target, gate).find(point => distance(origin, point) > .25) ?? target;
  }, [tileX, tileZ, target, gate]);
  const radians = wrapAngle(hud.yaw - heading(hud.player, waypoint));
  const abs = Math.abs(radians);
  const direction = abs < Math.PI / 4 ? "ahead" : abs > Math.PI * .75 ? "behind" : radians > 0 ? "right" : "left";
  const reached = distance(hud.player, target) < 1.65;
  return <span className="ld-objective-pointer" role="img" aria-label={reached ? "Objective within reach" : `Route turns ${direction}`}>
    {reached ? <span aria-hidden="true">◆</span> : <ArrowUp size={16} aria-hidden="true" style={{ transform: `rotate(${radians}rad)` }} />}
  </span>;
}
