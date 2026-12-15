import { lazy, Suspense, useState } from "react";
import { createRoot } from "react-dom/client";
import type { Contract } from "./model";
import "@fontsource/bangers/latin-400.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "./lockdown.css";

const Mission = lazy(() => import("./Mission"));

function Briefing({ onPlay }: { onPlay: (contract: Contract) => void }) {
  const [contract, setContract] = useState<Contract>("story");
  return <main className="ld-brief">
    <header className="ld-heading">
      <a href="/#hall" className="ld-back">← Event wing</a>
      <span>ENVI 9 / ARCHIVE GAME</span>
    </header>
    <section className="ld-dossier" aria-labelledby="ld-title">
      <div className="ld-art"><img src="/asylum-archive-duo.webp" alt="A weathered portrait of Joker and Harley Quinn" width="1120" height="1400" /></div>
      <div className="ld-brief-copy">
        <p className="ld-eyebrow">Joker’s Last Laugh</p>
        <h1 id="ld-title">Lockdown</h1>
        <p className="ld-lede">Batman has Harley in an Arkham holding cell. You’re Joker. Get her out.</p>
        <ol className="ld-brief-tasks"><li>Find the keycard in Records</li><li>Unlock the power relay in Maintenance</li><li>Free Harley and reach the garage</li></ol>
        <div className="ld-difficulty" role="group" aria-label="Difficulty">
          <button type="button" aria-pressed={contract === "story"} onClick={() => setContract("story")}>Story</button>
          <button type="button" aria-pressed={contract === "blackout"} onClick={() => setContract("blackout")}>Blackout</button>
        </div>
        <p className="ld-contract">{contract === "story" ? "2:45 · Three decoys" : "2:10 · Darker rooms, faster patrol, two decoys"}</p>
        <button className="ld-primary" type="button" onClick={() => onPlay(contract)}>Play game <span aria-hidden="true">↗</span></button>
        <p className="ld-controls-hint"><span>Desktop · WASD + mouse</span><span>Mobile · left stick + drag to look</span></p>
      </div>
    </section>
  </main>;
}

function LockdownPage() {
  const [game, setGame] = useState<{ contract: Contract; audio: AudioContext | null } | null>(null);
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
    if (game?.audio) void game.audio.close().catch(() => undefined);
    setGame(null);
  }
  if (!game) return <Briefing onPlay={play}/>;
  return <Suspense fallback={<main className="ld-load"><div><p role="status">Opening Arkham’s doors…</p><button type="button" onClick={back}>Return to briefing</button></div></main>}>
    <Mission contract={game.contract} audioContext={game.audio} onBriefing={back} />
  </Suspense>;
}

createRoot(document.getElementById("root")!).render(<LockdownPage/>);
