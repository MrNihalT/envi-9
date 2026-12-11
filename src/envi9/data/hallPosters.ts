/** Newly supplied artwork used only in the asylum event hall and its event details. */
export type HallPoster = { src: string; label: string; width: number; height: number; visibleFraction?: number };

export const hallPosters: Record<string, HallPoster[]> = {
  "star-of-envi": [
    { src: "/posters/star-of-envi-poster.jpeg", label: "Star of ENVI poster", width: 1080, height: 1350 },
    { src: "/posters/star-of-envi-rules.jpeg", label: "Star of ENVI rules and guidelines", width: 1080, height: 1350 },
  ],
  "escape-room": [
    { src: "/posters/escape-room-poster.jpeg", label: "Jester’s Judgement poster", width: 1131, height: 1600 },
  ],
  "efootball-tournament": [
    { src: "/posters/efootball-poster.jpeg", label: "Efootball Tournament poster", width: 1131, height: 1600 },
  ],
  debate: [
    { src: "/posters/debate-poster.jpeg", label: "Glitch in Gotham debate poster", width: 1131, height: 1600 },
  ],
};
