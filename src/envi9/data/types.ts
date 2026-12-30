export interface Envi9Event {
  id: string;
  title: string;
  kind: string;
  category: "Build" | "Battle" | "Create" | "Explore";
  description: string;
  day: 1 | 2 | null;
  preEvent?: boolean;
  preEventDate?: string;
  time: string;
  venue: string;
  fee: string;
  poster: string;
  /** Legacy poster preview or lightweight organizer poster in public/envi9/images/events/posters. */
  eventPoster?: string;
  /** true = kept in events.json but not shown anywhere on the site. */
  hidden?: boolean;
  preview?: boolean;
  /** Playing-card art for the festival info cards; focus is a CSS object-position. */
  card?: { src: string; focus: string };
  /** Organizer artwork: first image is the event poster, subsequent images are guidelines. */
  hallPosters?: { src: string; previewSrc?: string; label: string; width: number; height: number; visibleFraction?: number }[];
  /** /comic artwork for event cards, panels and case-file headers; focus is a CSS object-position. */
  comic?: { art?: { src: string; focus: string } };
  rules: string[];
  objectives?: string[];
  eligibility?: string;
  participation?: string;
  teamSize?: string;
  maxParticipants?: string;
  prizePool?: string;
  registrationDeadline?: string;
  registrationUrl?: string;
  organizer?: string;
  contact?: string;
  /** Event coordinators with a phone number each (shown in the event dialog and the /comic case file); `whatsapp` is a wa.me chat link. */
  coordinators?: { name: string; phone: string; whatsapp?: string }[];
  payment?: {
    qrSrc: string;
    upiId: string;
    payeeName: string;
  };
}
