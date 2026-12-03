export type FilterId = "all" | "studio" | "personal" | "university";
export type ProjectCategory = Exclude<FilterId, "all">;
export type ProjectSize = "lg" | "sm" | "wide";

export interface ContactRequest {
  project: string;
  token: number;
}

export interface VatsPart {
  label: string;
  chance: number;
}

export interface ProjectGalleryShot {
  src: string;
  alt: string;
  label?: string;
  focus?: string;
}

export interface CodeNote {
  path: string;
  language: string;
  label?: string;
  note: string;
  snippet: string;
}

export interface ProjectCardData {
  size: ProjectSize;
  status: ProjectCategory;
  year: string;
  cta: string;
  description: string;
  tags: string[];
  meta: string[];
  metaLink?: {
    href: string;
    label: string;
  };
  hit:
    | { kind: "link"; href: string; label: string }
    | { kind: "button"; label: string };
}

export interface Project {
  id: string;
  title: string;
  card: ProjectCardData;
  eyebrow: string;
  status: string;
  year: string;
  image: string;
  imageAlt: string;
  imageFocus: string;
  gallery: ProjectGalleryShot[];
  lead: string;
  facts: Array<[string, string]>;
  body: string[];
  highlights: string[];
  tags: string[];
  devlog: boolean;
  url?: string;
  build?: {
    url: string;
    label: string;
  };
  codeIntro?: string;
  code?: CodeNote[];
  vats?: {
    head: VatsPart;
    torso: VatsPart;
  };
}

export type DevlogSegment = string | { code: string };

export interface DevlogEntry {
  id: string;
  label: string;
  title: string;
  tag: string;
  source: string;
  paragraphs: DevlogSegment[][];
}

export interface RadioStation {
  id: string;
  name: string;
  frequency: string;
  meta: string;
  signal: string;
  src: string;
}

export type CareerStopKind = "home" | "study" | "studio" | "current";

export interface CareerRouteProject {
  id: string;
  label: string;
}

export interface CareerRouteStop {
  id: string;
  step: string;
  place: string;
  mapLabel: string;
  region: string;
  coords: string;
  role: string;
  org: string;
  period: string;
  status: string;
  kind: CareerStopKind;
  note: string;
  x: number;
  y: number;
  labelSide: "left" | "right" | "top" | "bottom";
  projects?: CareerRouteProject[];
}
