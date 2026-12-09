export const LEVELS = ["A1", "A2", "B1", "B2"] as const;
export type Level = (typeof LEVELS)[number];
export type Grade = "again" | "hard" | "good" | "easy";
export type Screen = "home" | "words" | "write" | "speak" | "talk" | "errors" | "settings";

export const SCHEMA = 1;

export type Settings = {
  level: Level;
  aiEnabled: boolean;
  speechRate: number;
  autoSpeak: boolean;
  theme: "paper" | "night";
  dailyGoalMinutes: number;
};

export type Card = {
  id: string;
  en: string;
  it: string;
  example: string;
  level: Level;
  ease: number;
  interval: number;
  due: number;
  reps: number;
  lapses: number;
  firstSeen?: number;
  source: "seed" | "user" | "saved";
};

export type Stats = {
  minutes: number;
  streak: number;
  lastDay: string;
  days: Record<string, number>;
  writeDone: number;
  talkTurns: number;
  reviews: number;
  speakDone: number;
};

export type Writing = {
  id: string;
  at: number;
  promptId: string;
  text: string;
  offlineScore: number;
};

export type Snapshot = {
  schema: number;
  settings: Settings;
  cards: Card[];
  stats: Stats;
  writings: Writing[];
  drafts: Record<string, string>;
  errors: TutorErrorEntry[];
};

export type TutorError = { original: string; correction: string; rule: string };

export type TutorErrorEntry = {
  id: string;
  at: number;
  source: "write" | "speak" | "talk";
  original: string;
  correction: string;
  rule: string;
  context: string;
  done: boolean;
};

export type TutorResult = {
  ok: true;
  cached: boolean;
  score: number | null;
  corrected: string;
  translation: string;
  praise: string;
  tips: string[];
  errors: TutorError[];
  reply: string;
};

export type TutorResponse = TutorResult | { ok: false; error: string };
