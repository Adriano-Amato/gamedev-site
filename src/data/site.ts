import type { RadioStation } from "../types";

export const CONTACT_EMAIL = "adrianoamato23@proton.me";

export const navItems = [
  { id: "work", index: "01", label: "Work" },
  { id: "about", index: "02", label: "About" },
  { id: "devlog", index: "03", label: "Devlog" },
  { id: "contact", index: "04", label: "Contact" },
] as const;

export const radioStations: RadioStation[] = [
  {
    id: "galaxy-news",
    name: "Galaxy News Radio",
    frequency: "101.7",
    meta: "Three Dog · Capital Wasteland",
    signal: "▮▮▮",
    src: "assets/audio/Galaxy News Radio - Full Broadcast with Three Dog.mp3",
  },
  {
    id: "diamond-city",
    name: "Diamond City Radio",
    frequency: "92.4",
    meta: "Travis Miles · Commonwealth",
    signal: "▮▮▯",
    src: "assets/audio/Fallout 4 - Full Diamond City Radio Playlist.mp3",
  },
  {
    id: "mojave",
    name: "Mojave Radio",
    frequency: "88.1",
    meta: "Mr. New Vegas · Mojave Wasteland",
    signal: "▮▮▯",
    src: "assets/audio/Fallout New Vegas - Mojave Radio with Mr. New Vegas.mp3",
  },
];

export const sectionIds: string[] = ["work", "about", "devlog", "contact"];
