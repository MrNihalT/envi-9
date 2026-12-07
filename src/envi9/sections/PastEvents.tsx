import { useEffect, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { Pause, Play, Spade } from "lucide-react";
import { pastEvents, type ArchiveCard } from "../data/pastEvents";
import { useArchiveCarousel } from "./useArchiveCarousel";

const total = pastEvents.length;
const displayNumber = (number: number) => String(number).padStart(2, "0");

function ArchiveCardFace({ card, index, featured, showVideo, playVideo }: {
  card: ArchiveCard;
  index: number;
  featured: boolean;
  showVideo: boolean;
  playVideo: boolean;
}) {
  return (
    <div className="archive-card" data-suit={index % 4} aria-hidden={featured ? undefined : true}>
      <span className="archive-card-corner" aria-hidden="true"><b>J</b><Spade fill="currentColor" /></span>
      <span className="archive-card-corner archive-card-corner-reverse" aria-hidden="true"><b>J</b><Spade fill="currentColor" /></span>
      <span className="archive-card-media">
        {card.kind === "photo" ? (
          <img src={card.src} alt={card.alt} width={card.width} height={card.height} loading="lazy" decoding="async" draggable={false} />
        ) : showVideo ? (
          <>
            <video
              ref={node => { if (node) node.defaultMuted = true; }}
              src={card.src}
              poster={card.poster}
              muted
              autoPlay={playVideo}
              controls
              controlsList="nofullscreen"
              playsInline
              preload="metadata"
              aria-label={`${card.caption}. ${card.alt}`}
            />
            <span className="archive-video-swipe" aria-hidden="true" />
          </>
        ) : (
          <img src={card.poster} alt="" loading="lazy" decoding="async" draggable={false} />
        )}
      </span>
      <span className="archive-card-mark" aria-hidden="true"><Spade size={10} /> ENVI · WILD CARD <Spade size={10} /></span>
    </div>
  );
}

export function PastEvents() {
  const reducedMotion = useReducedMotion() === true;
  const { stageRef, activeIndex, moving, dragging, center, step, gestures } = useArchiveCarousel(total, reducedMotion);
  const inView = useInView(stageRef, { amount: .32 });
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const activeCard = pastEvents[activeIndex];
  const autoplay = !reducedMotion && !paused;
  const visible = inView && pageVisible;

  useEffect(() => {
    const onVisibilityChange = () => setPageVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    if (!autoplay || !visible || moving || hovered) return;

    const video = activeCard.kind === "video" ? stageRef.current?.querySelector("video") : null;
    const advance = () => step(1);
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      // Give an inline film its running time, with a fallback for blocked or stalled playback.
      const delay = !video ? 4700 : video.ended ? 850 : !video.paused && Number.isFinite(video.duration)
        ? Math.max(4000, (video.duration - video.currentTime) * 1000 + 2200) : 9000;
      timer = window.setTimeout(advance, delay);
    };

    schedule();
    video?.addEventListener("playing", schedule);
    video?.addEventListener("ended", schedule);
    return () => {
      window.clearTimeout(timer);
      video?.removeEventListener("playing", schedule);
      video?.removeEventListener("ended", schedule);
    };
  }, [activeCard, autoplay, hovered, moving, stageRef, step, visible]);

  return (
    <section id="past-events" className="past-events" aria-labelledby="past-events-title">
      <div className="wrap archive-heading">
        <p className="kicker"><Spade size={14} fill="currentColor" aria-hidden="true" /> THE OLD DECK / ENVI ARCHIVE</p>
        <h2 id="past-events-title">Revisit a <em>moment.</em></h2>
      </div>
      <div
        role="group"
        aria-label="Past ENVI moments"
        aria-roledescription="carousel"
        className="archive-carousel"
        onPointerEnter={event => { if (event.pointerType === "mouse") setHovered(true); }}
        onPointerLeave={event => { if (event.pointerType === "mouse") setHovered(false); }}
        onFocusCapture={event => { if (event.target.matches(":focus-visible")) setPaused(true); }}
        onPointerDownCapture={event => {
          if (event.target instanceof HTMLVideoElement && event.target.getBoundingClientRect().bottom - event.clientY < 52) setPaused(true);
        }}
        onKeyDown={event => {
          if (event.target instanceof HTMLVideoElement || event.altKey || event.ctrlKey || event.metaKey || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
          event.preventDefault();
          setPaused(true);
          step(event.key === "ArrowLeft" ? -1 : 1);
        }}
      >
        <div className="wrap archive-carousel-top">
          <p id="archive-gesture-hint" className="archive-gesture-hint">
            <span className="archive-pointer-hint">Drag or scroll sideways to explore</span>
            <span className="archive-touch-hint">Swipe to explore</span>
            <span className="archive-keyboard-hint"> Use the left and right arrow keys to change moments.</span>
          </p>
          {!reducedMotion && (
            <button type="button" className="archive-playback" onClick={() => setPaused(value => !value)} aria-label={paused ? "Resume carousel" : "Pause carousel"}>
              {paused ? <Play size={15} aria-hidden="true" /> : <Pause size={15} aria-hidden="true" />}
              {paused ? "Resume" : "Pause"}
            </button>
          )}
        </div>
        <div
          {...gestures}
          ref={stageRef}
          className="archive-wheel"
          data-dragging={dragging}
          role="group"
          tabIndex={0}
          aria-label="Archive cards"
          aria-describedby="archive-gesture-hint archive-feature-title"
          data-lenis-prevent-wheel
          data-lenis-prevent-touch
          onDragStart={event => event.preventDefault()}
        >
          <ul className="archive-wheel-track" role="list" aria-label="Archive cards">
            {pastEvents.map((card, index) => {
              const featured = activeIndex === index;
              return (
                <li key={card.src} className="archive-wheel-card" data-start={index === 0 ? "" : undefined}>
                  <ArchiveCardFace card={card} index={index} featured={featured} showVideo={featured && visible} playVideo={!reducedMotion} />
                  {!featured && (
                    <button
                      type="button"
                      className="archive-card-pick"
                      tabIndex={-1}
                      aria-label={`Feature ${card.caption}, ${card.label}`}
                      onClick={() => {
                        stageRef.current?.focus({ preventScroll: true });
                        center(index);
                      }}
                    />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="wrap archive-feature" aria-live={autoplay ? "off" : "polite"} aria-atomic="true">
          <p>{activeCard.label} <span aria-hidden="true">/</span> {displayNumber(activeIndex + 1)} of {displayNumber(total)}</p>
          <h3 id="archive-feature-title">{activeCard.caption}</h3>
        </div>
      </div>
    </section>
  );
}
