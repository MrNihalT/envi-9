/** Archive media supplied from the old ENVI site. Captions describe only visible content. */
export type ArchiveCard = {
  src: string;
  alt: string;
  caption: string;
  label: string;
} & (
  | { kind: "photo"; width: number; height: number }
  | { kind: "video"; poster: string; preview: string }
);

export const pastEvents: ArchiveCard[] = [
  { kind: "photo", src: "/card/envipr1.webp", alt: "A singer and costumed performer on a red-lit stage", caption: "On stage", label: "Photo", width: 1080, height: 618 },
  { kind: "video", src: "/card/envi-abt7.1.mp4", preview: "/card/previews/envi-abt7.1.mp4", poster: "/card/envi-abt7.1.webp", alt: "Short film from a previous ENVI festival", caption: "Archive reel 01", label: "Video" },
  { kind: "photo", src: "/card/envipr2.webp", alt: "ENVI team members wearing festival shirts outdoors", caption: "The crew", label: "Photo", width: 899, height: 1599 },
  { kind: "video", src: "/card/envi-abt7.2.mp4", preview: "/card/previews/envi-abt7.2.mp4", poster: "/card/envi-abt7.2.webp", alt: "Short film from a previous ENVI festival", caption: "Archive reel 02", label: "Video" },
  { kind: "photo", src: "/card/envipr3.webp", alt: "Three costumed festival participants standing together outdoors", caption: "Between events", label: "Photo", width: 790, height: 474 },
  { kind: "video", src: "/card/envi-abt7.3.mp4", preview: "/card/previews/envi-abt7.3.mp4", poster: "/card/envi-abt7.3.webp", alt: "Short film from a previous ENVI festival", caption: "Archive reel 03", label: "Video" },
  { kind: "photo", src: "/card/envipr4.webp", alt: "Illuminated ENVI 7 festival installation", caption: "The grounds", label: "Photo", width: 1080, height: 1175 },
  { kind: "video", src: "/card/envi-abt7.4.mp4", preview: "/card/previews/envi-abt7.4.mp4", poster: "/card/envi-abt7.4.webp", alt: "Film from a previous ENVI festival", caption: "Archive reel 04", label: "Video" },
  { kind: "photo", src: "/past-events/envi-5.webp", alt: "Close-up of a guitarist performing", caption: "Live music", label: "Photo", width: 1078, height: 720 },
  { kind: "video", src: "/card/envi-abt7.5.mp4", preview: "/card/previews/envi-abt7.5.mp4", poster: "/card/envi-abt7.5.webp", alt: "Film from a previous ENVI festival", caption: "Archive reel 05", label: "Video" },
  { kind: "photo", src: "/card/envipr6.webp", alt: "Audience in blue concert light with one arm raised", caption: "The crowd", label: "Photo", width: 1080, height: 1458 },
  { kind: "video", src: "/card/envi-abt7.6.mp4", preview: "/card/previews/envi-abt7.6.mp4", poster: "/card/envi-abt7.6.webp", alt: "Film from a previous ENVI festival", caption: "Archive reel 06", label: "Video" },
];
