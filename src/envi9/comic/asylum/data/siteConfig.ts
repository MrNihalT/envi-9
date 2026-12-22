import { festivalDateRange } from "../../../data/festival";

/**
 * Editable facts for the /comic Arkham edition. Only organizer-confirmed values belong here.
 * `null` means pending: the page shows a labeled placeholder and never invents a value.
 */
export const siteConfig = {
  festivalName: "ENVI 9",
  edition: "9",
  collegeName: "St. Joseph’s College (Autonomous)",
  departmentName: "Department of Computer Science",
  campus: "Devagiri",
  city: "Kozhikode (Calicut)",
  district: "Kozhikode",
  state: "Kerala",
  country: "India",
  postalCode: null as string | null,
  /**
   * ISO 8601 date-time with offset. Drives the countdown: the ENVI events day (Day 2, Jan 12), whose first
   * events in events.json start at 9:00 AM.
   */
  eventStart: "2027-01-12T09:00:00+05:30" as string | null,
  /** Human-readable dates and time, from the shared festival calendar and the Day 2 programme. */
  eventDates: festivalDateRange as string | null,
  eventTime: "ENVI events from 9:00 AM, Jan 12" as string | null,
  festivalDays: 2,
  /** Set to a real registration page to show REGISTER actions. */
  registrationUrl: null as string | null,
  /** Endpoint that accepts a JSON POST { name, email, phone, subject, message }. Never put secrets here. */
  contactEndpoint: null as string | null,
  /** Search text for the map and directions. Matches the venue already linked from the main site. */
  mapQuery: "St. Joseph's College Devagiri Calicut",
  parking: null as string | null,
  entryInstructions: null as string | null,
  directions: null as string | null,
  /** Organizer-replaceable intro transmission. */
  introDialogue: [
    "Well, well, well…",
    "You’ve finally arrived.",
    "The doors are unlocked.",
    "The experiments are ready.",
    "The games are about to begin.",
    "Welcome to the asylum.",
  ],
};

/** Social profiles. Empty until real links are supplied; the footer shows none rather than dead links. */
export const socialLinks: { label: string; href: string }[] = [];

const query = encodeURIComponent(siteConfig.mapQuery);
export const mapEmbedUrl = `https://maps.google.com/maps?q=${query}&z=16&output=embed`;
export const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}`;
