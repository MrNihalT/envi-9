/**
 * Archive media supplied from the old ENVI site, in screening order. The Archive room's picture house
 * (scene/archiveScreening.ts) and the archive carousel both read this list. Captions describe only visible content.
 * Replace a file by changing its paths here; photos stay on screen for `duration` ms (default 6500).
 */
export type ArchiveCard = {
  /** Stable identifier. */
  id: string;
  src: string;
  alt: string;
  caption: string;
  label: string;
} & (
  | { kind: "photo"; width: number; height: number; duration?: number }
  | { kind: "video"; poster: string }
);

export const pastEvents: ArchiveCard[] = [
  { id: "photo-01", kind: "photo", src: "/images/archive/envipr1.webp", alt: "A singer and costumed performer on a red-lit stage", caption: "On stage", label: "Photo", width: 1080, height: 618 },
  { id: "reel-01", kind: "video", src: "/video/archive/envi-abt7.1.mp4", poster: "/images/archive/envi-abt7.1.webp", alt: "Short film from a previous ENVI festival", caption: "Archive reel 01", label: "Video" },
  { id: "photo-02", kind: "photo", src: "/images/archive/envipr2.webp", alt: "ENVI team members wearing festival shirts outdoors", caption: "The crew", label: "Photo", width: 899, height: 1599 },
  { id: "reel-02", kind: "video", src: "/video/archive/envi-abt7.2.mp4", poster: "/images/archive/envi-abt7.2.webp", alt: "Short film from a previous ENVI festival", caption: "Archive reel 02", label: "Video" },
  { id: "photo-03", kind: "photo", src: "/images/archive/envipr3.webp", alt: "Three costumed festival participants standing together outdoors", caption: "Between events", label: "Photo", width: 790, height: 474 },
  { id: "reel-03", kind: "video", src: "/video/archive/envi-abt7.3.mp4", poster: "/images/archive/envi-abt7.3.webp", alt: "Short film from a previous ENVI festival", caption: "Archive reel 03", label: "Video" },
  { id: "photo-04", kind: "photo", src: "/images/archive/envipr4.webp", alt: "Illuminated ENVI 7 festival installation", caption: "The grounds", label: "Photo", width: 1080, height: 1175 },
  { id: "reel-04", kind: "video", src: "/video/archive/envi-abt7.4.mp4", poster: "/images/archive/envi-abt7.4.webp", alt: "Film from a previous ENVI festival", caption: "Archive reel 04", label: "Video" },
  { id: "photo-05", kind: "photo", src: "/images/archive/envi-5.webp", alt: "Close-up of a guitarist performing", caption: "Live music", label: "Photo", width: 1078, height: 720 },
  { id: "reel-05", kind: "video", src: "/video/archive/envi-abt7.5.mp4", poster: "/images/archive/envi-abt7.5.webp", alt: "Film from a previous ENVI festival", caption: "Archive reel 05", label: "Video" },
  { id: "photo-06", kind: "photo", src: "/images/archive/envipr6.webp", alt: "Audience in blue concert light with one arm raised", caption: "The crowd", label: "Photo", width: 1080, height: 1458 },
  { id: "reel-06", kind: "video", src: "/video/archive/envi-abt7.6.mp4", poster: "/images/archive/envi-abt7.6.webp", alt: "Film from a previous ENVI festival", caption: "Archive reel 06", label: "Video" },
];
