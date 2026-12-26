/** What the jester says on the back of each stat card. Bands follow the real value; the variant is stable per value. */
export type StatKey = "combo" | "hits" | "accuracy" | "headshots" | "wounded" | "escaped" | "best";
type Band = "low" | "mid" | "high";

const REMARKS: Record<StatKey, Record<Band, string[]>> = {
  combo: {
    low: ["One-hit wonders still count.", "The chain snapped early.", "Two in a row? A warm-up act."],
    mid: ["A tidy little run of luck.", "The crowd started counting.", "Now that's a rhythm."],
    high: ["A chain worth framing.", "The bells rang all night.", "Unbroken. Insufferable. Lovely."],
  },
  hits: {
    low: ["The targets felt safe tonight.", "Few shots found a home.", "Save some for the encore."],
    mid: ["Plenty of cards on the table.", "A respectable mess.", "They felt that one."],
    high: ["The whole street felt it.", "A full house of hits.", "Somebody call the cleaners."],
  },
  accuracy: {
    low: ["The sky took most of those.", "Aim is a rumour.", "Mostly confetti."],
    mid: ["Half charm, half chaos.", "Steady enough for a jester.", "More hits than misses. Barely."],
    high: ["Surgical. Suspiciously so.", "Every shot had an address.", "The bells approve."],
  },
  headshots: {
    low: ["Aim higher. The hats are up there.", "Not a single hat knocked off.", "Body shots all night."],
    mid: ["A few hats went flying.", "Eyes on the headline act.", "Some very surprised faces."],
    high: ["Every hat in town is ruined.", "Clean, cruel and top-heavy.", "The milliners send their thanks."],
  },
  wounded: {
    low: ["No limping tonight.", "Clean exits or no exits.", "The nurses got the night off."],
    mid: ["A few went home hopping.", "Some sore legs on this street.", "Plenty of slings tomorrow."],
    high: ["Half the street is on crutches.", "The ambulance has a waiting list.", "Winged, hobbled and humbled."],
  },
  escaped: {
    low: ["Nobody left the table.", "Not a single runaway.", "The doors stayed shut."],
    mid: ["A few slipped out the back.", "Some made a run for it.", "Loose ends. Tidy later."],
    high: ["Half the street got away.", "The exit was busy tonight.", "They'll tell stories about you."],
  },
  best: {
    low: ["Every legend starts somewhere.", "The bar is low. Leap it.", "Room to grow, jester."],
    mid: ["A name worth remembering.", "The deck respects this.", "Getting dangerous."],
    high: ["The house fears this number.", "Framed in the green room.", "That score has a fan club."],
  },
};

function band(key: StatKey, value: number): Band {
  switch (key) {
    case "combo":
      return value <= 2 ? "low" : value <= 8 ? "mid" : "high";
    case "hits":
      return value <= 5 ? "low" : value <= 25 ? "mid" : "high";
    case "accuracy":
      return value < 35 ? "low" : value < 70 ? "mid" : "high";
    case "headshots":
      return value === 0 ? "low" : value <= 5 ? "mid" : "high";
    case "wounded":
      return value === 0 ? "low" : value <= 5 ? "mid" : "high";
    case "escaped":
      return value === 0 ? "low" : value <= 4 ? "mid" : "high";
    case "best":
      return value < 1000 ? "low" : value < 5000 ? "mid" : "high";
  }
}

export function remarkFor(key: StatKey, value: number) {
  const options = REMARKS[key][band(key, value)];
  return options[Math.abs(Math.round(value) * 7 + key.length) % options.length];
}
