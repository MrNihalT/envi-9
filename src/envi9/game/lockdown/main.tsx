import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { Lock } from "lucide-react";
import { levelFor, NIGHTS, tasksOf, type Contract } from "./model";
import { bestOf, earlierBest, readProgress, recordWin, writeProgress, type Progress } from "./progress";
import { limitFor } from "./score";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./lockdown.css";

const Mission = lazy(() => import("./Mission"));

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
const STEPS = { F: "Restore the power relay in", S: "Switch off the cameras in", K: "Find the Cell 09 key in" } as const;

function Briefing({ progress, onPlay }: { progress: Progress; onPlay: (contract: Contract, night: number) => void }) {
  const [contract, setContract] = useState<Contract>("story");
  const [night, setNight] = useState(progress.night);
  const level = levelFor(night), best = bestOf(progress, night, contract), earlier = night === 1 && !best ? earlierBest(contract) : 0;
  const room = (kind: string) => level.stops.find(stop => stop.kind === kind)?.room ?? "";
  return <main className="ld-brief">
    <header className="ld-heading">
      <a href="/#hall" className="ld-back">← Event wing</a>
      <span>ENVI 9 / ARCHIVE GAME</span>
    </header>
    <section className="ld-dossier" aria-labelledby="ld-title">
      <div className="ld-art"><img src="/images/story/asylum-archive-duo.webp" alt="A weathered portrait of Joker and Harley Quinn" width="1120" height="1400" /></div>
      <div className="ld-brief-copy">
        <p className="ld-eyebrow">Joker’s Last Laugh</p>
        <h1 id="ld-title">Lockdown</h1>
        <p className="ld-lede">Batman has Harley in an Arkham holding cell. You’re Joker. Get her out.</p>
        <div className="ld-nights" role="group" aria-label="Night">
          {NIGHTS.map(item => {
            const locked = item.night > progress.unlocked;
            return <button key={item.night} type="button" disabled={locked} aria-pressed={item.night === night} onClick={() => setNight(item.night)}
              aria-label={`Night ${item.night}, ${item.title}${locked ? ", locked" : ""}`}>{locked ? <Lock size={14} aria-hidden="true" /> : item.night}</button>;
          })}
        </div>
        <h2 className="ld-night"><span>Night {night}</span> {level.title}</h2>
        <p className="ld-idea">{level.idea}</p>
        <ol className="ld-brief-tasks">
          {tasksOf({ level, contract }).filter(kind => kind !== "G" && kind !== "X").map(kind => <li key={kind}>{STEPS[kind as keyof typeof STEPS]} {/^(Records|Maintenance)$/.test(room(kind)) ? "" : "the "}{room(kind)}</li>)}
          <li>Unlock Cell 09 and lead Harley to the garage</li>
        </ol>
        <div className="ld-difficulty" role="group" aria-label="Difficulty">
          <button type="button" aria-pressed={contract === "story"} onClick={() => setContract("story")}>Standard</button>
          <button type="button" aria-pressed={contract === "blackout"} onClick={() => setContract("blackout")}>Blackout</button>
        </div>
        <p className="ld-contract">{clock(limitFor(level, contract))} · {contract === "story" ? "Checkpoint after each task" : "Darker rooms, faster patrols, fewer gadgets, no checkpoints"}
          {best > 0 && <> · Best {best}</>}{earlier > 0 && <> · Best before the update {earlier}</>}</p>
        <button className="ld-primary" type="button" onClick={() => onPlay(contract, night)}>Play game <span aria-hidden="true">↗</span></button>
        <p className="ld-controls-hint"><span>Desktop · WASD + mouse</span><span>Mobile · left stick + drag to look</span></p>
      </div>
    </section>
  </main>;
}

type Session = { contract: Contract; night: number; id: number; audio: AudioContext | null };
function LockdownPage() {
  const [game, setGame] = useState<Session | null>(null);
  const [progress, setProgress] = useState(() => readProgress(NIGHTS.length));
  useEffect(() => {
    const audio = game?.audio;
    return () => { if (audio) void audio.close().catch(() => undefined); };
  }, [game]);
  function keep(next: Progress) { setProgress(next); writeProgress(next); }

  function play(contract: Contract, night: number) {
    // iOS and Android can require an active gesture. Unlock audio before the 3D import.
    let audio: AudioContext | null = null;
    try {
      if (localStorage.getItem("envi9-lockdown-muted") !== "1") {
        audio = new AudioContext();
        void audio.resume().catch(() => undefined);
      }
    } catch { /* The on-screen cues still work. */ }
    keep({ ...progress, night });
    setGame({ contract, night, id: (game?.id ?? 0) + 1, audio });
  }
  function back() {
    setGame(null);
  }
  if (!game) return <Briefing progress={progress} onPlay={play}/>;
  const { contract, night, id } = game;
  return <Suspense fallback={<main className="ld-load"><div><p role="status">Opening Arkham’s doors…</p><button type="button" onClick={back}>Return to briefing</button></div></main>}>
    <Mission key={id} contract={contract} night={night} audioContext={game.audio} best={bestOf(progress, night, contract)} onBriefing={back}
      onWin={(score, assisted) => keep(recordWin(progress, NIGHTS.length, night, contract, score, assisted))}
      onNext={night < NIGHTS.length ? () => play(contract, night + 1) : null} />
  </Suspense>;
}

const root = createRoot(document.getElementById("root")!);
root.render(<LockdownPage/>);
import.meta.hot?.dispose(() => root.unmount());
