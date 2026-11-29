export interface QuickLink {
  label: string;
  href: string;
}

export interface ContactLink extends QuickLink {
  text: string;
}

export type Field = [label: string, value: string];

export interface BugReport {
  summary: string;
  fields: Field[];
  video: string;
  poster: string;
}

export interface QA {
  title: string;
  studio: string;
  role: string;
  dates: string;
  href: string;
  intro: string;
  bug: BugReport;
}

export interface CardBase {
  title: string;
  img?: string;
  repo?: string;
  desc?: string;
  part?: string | null;
  aside?: string;
  warn?: string;
  pixel?: boolean;
  logo?: boolean;
  fit?: boolean;
  crisp?: boolean;
}

export interface Game extends CardBase {
  role: string | null;
  engine: string;
  event: string;
  href: string;
  color?: string;
}

export interface WebProject extends CardBase {
  stack: string;
  note: string;
  site?: string;
}

interface PhotoBase {
  file: string;
  w: number;
  h: number;
  details: Field[];
}

export interface ImagePhoto extends PhotoBase {
  img: string;
}

export interface VideoPhoto extends PhotoBase {
  video: string;
  poster: string;
}

export type Photo = ImagePhoto | VideoPhoto;

export interface Portfolio {
  name: string;
  tagline: string;
  blurb: string;
  quick: QuickLink[];
  links: ContactLink[];
  qa: QA;
  games: Game[];
  web: WebProject[];
  photos: Photo[];
  footer: string;
}
