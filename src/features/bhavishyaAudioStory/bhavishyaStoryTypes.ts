/**
 * Baggona Panchanga — Bhavishya Audio-Story Mode Types
 * Read-only interactive companion to Premium PDF V1 (`BhavishyaV1Payload`).
 */

import type { VoiceLangCode } from "../audio/priestVoiceCloudService";

export type StoryMode = "full" | "express";

export type StoryCardKind =
  | "intro"
  | "soul_mirror"
  | "narrative"
  | "secret_reveal"
  | "yoga"
  | "dosha_flip"
  | "gochara"
  | "timeline_month"
  | "compass"
  | "prescriptions"
  | "ashirvada";

export interface StoryMetricBar {
  label: string;
  percent: number;
  color: string;
}

export interface StoryBadgeItem {
  label: string;
  value: string;
  tone?: "gold" | "emerald" | "amber" | "slate";
}

export interface StorySentence {
  id: string;
  text: string;
  isExpressHighlight?: boolean;
}

export interface StoryCard {
  id: string;
  chapterKey: string;
  chapterTitle: string;
  kind: StoryCardKind;
  heading: string;
  subheading?: string;
  icon: string;
  sentences: StorySentence[];
  // Optional structured visuals drawn straight from BhavishyaV1Payload (zero alteration)
  metricBars?: StoryMetricBar[];
  badges?: StoryBadgeItem[];
  remedyText?: string; // For Dosha / Gochara flip cards
  remedySentences?: StorySentence[];
  rawParagraphs: string[];
  estimatedSeconds: number;
}

export interface StoryDeck {
  devoteeName: string;
  priestName?: string;
  language: VoiceLangCode;
  cards: StoryCard[];
  totalFullSeconds: number;
  totalExpressSeconds: number;
}
