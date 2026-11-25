export type EasterEggKind = "quote" | "reaction";
export type EasterEggTone = "liked" | "disliked";

export interface EasterEgg {
  id: string;
  /** Short terminal code shown in the morale archive. */
  code: string;
  kind: EasterEggKind;
  quote: string;
  speaker: string;
  source: string;
  /** Shown in the archive until the program has been played. */
  hint: string;
  /** Optional flavour line under the quote. */
  note?: string;
  /** Reaction programs use this to pick the notification styling. */
  tone?: EasterEggTone;
}

/* Add a new entry here and it appears in the morale archive automatically.
   Quote entries become holotapes; reaction entries become survey buttons. */
export const easterEggs: EasterEgg[] = [
  {
    id: "lottery",
    code: "LOTTERY",
    kind: "quote",
    quote: "Who won the lottery? I did!",
    speaker: "Oliver Swanick",
    source: "Fallout: New Vegas",
    hint: "Close this archive, then tap the Vault Boy in the header five times.",
    note: "The luckiest man in Nipton. Briefly.",
  },
  {
    id: "mojave",
    code: "MOJAVE",
    kind: "quote",
    quote:
      "Patrolling the Mojave almost makes you wish for a nuclear winter.",
    speaker: "NCR Trooper",
    source: "Fallout: New Vegas",
    hint:
      "Close this archive, then enter the Konami sequence: up, up, down, down, left, right, left, right, B, A.",
    note: "Heard roughly nine hundred times on the road to Novac.",
  },
  {
    id: "okie-dokie",
    code: "OKIE DOKIE",
    kind: "quote",
    quote: "Okie dokie!",
    speaker: "Lucy MacLean",
    source: "Fallout (TV series)",
    hint: "Close this archive, then type Lucy's two-word catchphrase in full.",
    note: "Usually followed by something going horribly wrong.",
  },
  {
    id: "everyone-liked",
    code: "LIKED",
    kind: "reaction",
    quote: "[Everyone liked that]",
    speaker: "Companion affinity",
    source: "Fallout 4",
    hint: "Choose one of the survey responses in this archive.",
    tone: "liked",
  },
  {
    id: "everyone-disliked",
    code: "DISLIKED",
    kind: "reaction",
    quote: "[Everyone disliked that]",
    speaker: "Companion affinity",
    source: "Fallout 4",
    hint: "Choose the other survey response in this archive.",
    tone: "disliked",
  },
];
