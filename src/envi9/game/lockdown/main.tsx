import { lazy, Suspense, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { levelFor, type Contract } from "./model";
import { limitFor } from "./score";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./lockdown.css";

const Mission = lazy(() => import("./Mission"));

/** Until the night picker arrives, development builds can open any night. */
const night = import.meta.env.DEV ? Number(localStorage.getItem("envi9-lockdown-night")) || 1 : 1;

function Briefing({ onPlay }: { onPlay: (contract: Contract) => void }) {
  const [contract, setContract] = useState<Contract>("story");
  const limit = limitFor(levelFor(night), contract);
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
        <ol className="ld-brief-tasks">
          <li>Find the Cell 09 key in Records</li>
          {contract === "blackout" && <li>Restore the power relay in Maintenance</li>}
          <li>Unlock Cell 09 and lead Harley to the garage</li>
        </ol>
        <div className="ld-difficulty" role="group" aria-label="Difficulty">
          <button type="button" aria-pressed={contract === "story"} onClick={() => setContract("story")}>Standard</button>
          <button type="button" aria-pressed={contract === "blackout"} onClick={() => setContract("blackout")}>Blackout</button>
        </div>
        <p className="ld-contract">{Math.floor(limit / 60)}:{String(limit % 60).padStart(2, "0")} · {contract === "story" ? "Checkpoint after finding the key" : "Darker rooms and a faster patrol"}</p>
        <button className="ld-primary" type="button" onClick={() => onPlay(contract)}>Play game <span aria-hidden="true">↗</span></button>
        <p className="ld-controls-hint"><span>Desktop · WASD + mouse</span><span>Mobile · left stick + drag to look</span></p>
      </div>
    </section>
  </main>;
}

function LockdownPage() {
  const [game, setGame] = useState<{ contract: Contract; audio: AudioContext | null } | null>(null);
  useEffect(() => {
    const audio = game?.audio;
    return () => { if (audio) void audio.close().catch(() => undefined); };
  }, [game]);

  function play(contract: Contract) {
    // iOS and Android can require an active gesture. Unlock audio before the 3D import.
    let audio: AudioContext | null = null;
    try {
      if (localStorage.getItem("envi9-lockdown-muted") !== "1") {
        audio = new AudioContext();
        void audio.resume().catch(() => undefined);
      }
    } catch { /* The on-screen cues still work. */ }
    setGame({ contract, audio });
  }
  function back() {
    setGame(null);
  }
  if (!game) return <Briefing onPlay={play}/>;
  return <Suspense fallback={<main className="ld-load"><div><p role="status">Opening Arkham’s doors…</p><button type="button" onClick={back}>Return to briefing</button></div></main>}>
    <Mission contract={game.contract} night={night} audioContext={game.audio} onBriefing={back} />
  </Suspense>;
}

const root = createRoot(document.getElementById("root")!);
root.render(<LockdownPage/>);
import.meta.hot?.dispose(() => root.unmount());
