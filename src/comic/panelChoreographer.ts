import {
  CURIOUS_OR_QUESTION_EMOTIONS,
  PANIC_OR_WORRIED_EMOTIONS,
  POSITIVE_OR_EMPOWERED_EMOTIONS,
  type ComicEmotion,
} from "./emotionActingEngine";
import type {
  ComicBookPage,
  ComicDialogueBubble,
  ComicPanel,
  FeaturedSubject,
  SubjectLayout,
} from "./schemas";

export type DialogueSentiment = "positive" | "curious" | "worried" | "neutral";

const POSITIVE_PATTERNS: RegExp[] = [
  /\b(understand|courage|confident|ready|happy|joy|love|paint|sing|dance|shine|proud|bless|peace|thank|clear|strength|victory|smile)\b/i,
  /(ಅರ್ಥವಾಯಿತು|ಧೈರ್ಯ|ಸಂತೋಷ|ಖುಷಿ|ಪ್ರೀತಿ|ಚಿತ್ರ|ಹಾಡು|ಶಕ್ತಿ|ಬಲ|ಸ್ಪಷ್ಟ|ನೆಮ್ಮದಿ|ಸಿದ್ಧ|ಗೆಲುವು)/i,
  /(समझ|साहस|धैर्य|खुश|प्रेम|प्रसन्न|आत्मविश्वास|शांति|शक्ति|तैयार|जीत)/i,
  /(समज|धैर्य|साहस|आनंद|प्रेम|शांती|बळ|तयार)/i,
  /(புரிந்த|தைரிய|மகிழ்ச்சி|அன்பு|சந்தோஷ|வலிமை|அமைதி|தயார்)/i,
  /(అర్థమైంది|ధైర్యం|సంతోష|ఆనంద|ప్రేమ|బలం|శాంతి|సిద్ధ|విజయం)/i,
  /(മനസ്സിലായി|ധൈര്യം|സന്തോഷം|സ്നേഹം|ശക്തി|സമാധാനം|തയ്യാർ|വിജയം)/i,
];

const CURIOUS_PATTERNS: RegExp[] = [
  /\?/,
  /\b(why|how|what|when|which|curious|wonder|show me|tell me)\b/i,
  /(ಏಕೆ|ಹೇಗೆ|ಯಾವಾಗ|ಏನು|ಕುತೂಹಲ|ತಿಳಿಸಿ|ತೋರಿಸಿ)/i,
  /(क्यों|कैसे|क्या|कब|कौन|बताइए)/i,
  /(का|कसे|काय|केव्हा|सांगा)/i,
  /(ஏன்|எப்படி|என்ன|எப்போது|சொல்லுங்கள்)/i,
  /(ఎందుకు|ఎలా|ఏమిటి|ఎప్పుడు|చెప్పండి)/i,
  /(എന്തുകൊണ്ട്|എങ്ങനെ|എന്ത്|എപ്പോൾ|പറയൂ)/i,
];

const WORRIED_PATTERNS: RegExp[] = [
  /\b(worry|worried|scared|fear|anxious|stressed|trouble|heavy|confused|struggle|storm|tears)\b/i,
  /(ಚಿಂತೆ|ಭಯ|ಆತಂಕ|ಗೊಂದಲ|ಒತ್ತಡ|ಕಷ್ಟ|ತಲ್ಲಣ|ದುಃಖ)/i,
  /(चिंता|डर|भय|परेशान|तनाव|मुश्किल|असमंजस)/i,
  /(भीती|चिंता|तणाव|अडचण|गोंधळ)/i,
  /(கவலை|பயம்|குழப்பம்|அழுத்தம்|சிரமம்)/i,
  /(ఆందోళన|భయం|గందరగోళం|ఒత్తిడి|కష్టం)/i,
  /(ഭയം|ആശങ്ക|സമ്മർദ്ദം|കുഴപ്പം|വിഷമം)/i,
];

export function classifyDialogueSentiment(text: string): DialogueSentiment {
  const clean = String(text || "").trim();
  if (!clean) return "neutral";
  if (POSITIVE_PATTERNS.some((rx) => rx.test(clean))) return "positive";
  if (CURIOUS_PATTERNS.some((rx) => rx.test(clean))) return "curious";
  if (WORRIED_PATTERNS.some((rx) => rx.test(clean))) return "worried";
  return "neutral";
}

function resolveHeroSubjects(panel: ComicPanel): FeaturedSubject[] {
  const out = panel.featuredSubjects.filter(
    (s) => s !== "guruji" && s !== "symbolic_parable"
  );
  if (!out.some((s) => s === "hero" || s === "hero_childhood" || s === "hero_youth")) {
    out.unshift("hero");
  }
  return out;
}

/**
 * Synchronizes `heroEmotion` & `gurujiEmotion` strictly with dialogue sentiment,
 * guarantees spoken speakers are physically present inside `featuredSubjects` & `subjectLayout`,
 * aligns bubble `position` + `tailDirection` with the exact left/right screen slot of each speaker,
 * and replaces misused thought bubbles with solid speech bubbles.
 */
export function enforcePanelSpeakerAndSentimentSync(
  panel: ComicPanel,
  pageNumber: number
): ComicPanel {
  const updated = { ...panel, dialogues: panel.dialogues.map((d) => ({ ...d })) };

  // 1. Symbolic no-character panel rule: strip character dialogue bubbles so Guruji/Hero NEVER float invisibly
  if (updated.subjectLayout === "symbolic_no_character") {
    updated.dialogues = [];
    updated.featuredSubjects = Array.from(
      new Set(
        updated.featuredSubjects.filter((s) => s === "symbolic_parable" || s === "living_graha")
      )
    );
    if (updated.featuredSubjects.length === 0) {
      updated.featuredSubjects = ["symbolic_parable"];
    }
    updated.heroEmotion = null;
    updated.gurujiEmotion = null;
    return updated;
  }

  // 2. Determine which speakers actually speak in this panel
  const hasHeroDialogue = updated.dialogues.some((d) => d.speakerRole === "hero");
  const hasGuruDialogue = updated.dialogues.some((d) => d.speakerRole === "guruji");

  const subjects = new Set<FeaturedSubject>(updated.featuredSubjects);
  if (hasHeroDialogue) {
    for (const hs of resolveHeroSubjects(updated)) subjects.add(hs);
    subjects.delete("symbolic_parable");
  }
  if (hasGuruDialogue) {
    subjects.add("guruji");
    subjects.delete("symbolic_parable");
  }

  const hasHeroSubject =
    subjects.has("hero") || subjects.has("hero_childhood") || subjects.has("hero_youth");
  const hasGuruSubject = subjects.has("guruji");

  // 3. Assign strict `subjectLayout` matching active characters (alternate left/right across pages cleanly)
  let layout: SubjectLayout;
  if (hasHeroSubject && hasGuruSubject) {
    layout =
      updated.subjectLayout === "guruji_left_hero_right" ||
      (updated.subjectLayout !== "hero_left_guruji_right" && (pageNumber + updated.panelIndex) % 2 === 1)
        ? "guruji_left_hero_right"
        : "hero_left_guruji_right";
  } else if (hasGuruSubject) {
    layout = "guruji_center";
  } else if (hasHeroSubject) {
    layout = "hero_center";
  } else {
    layout = "symbolic_no_character";
  }
  updated.subjectLayout = layout;
  updated.featuredSubjects = Array.from(subjects);

  // 4. Lock bubble screen-side position & pointer tail direction to speaker's exact slot
  const alignBubble = (b: ComicDialogueBubble): ComicDialogueBubble => {
    const bubbleType: ComicDialogueBubble["bubbleType"] =
      b.isInternalThought ? "thought" : b.bubbleType === "shout" ? "shout" : "speech";

    if (layout === "hero_left_guruji_right") {
      if (b.speakerRole === "guruji") {
        return { ...b, bubbleType, position: "top-right", tailDirection: "down-right" };
      }
      return { ...b, bubbleType, position: "top-left", tailDirection: "down-left" };
    }
    if (layout === "guruji_left_hero_right") {
      if (b.speakerRole === "guruji") {
        return { ...b, bubbleType, position: "top-left", tailDirection: "down-left" };
      }
      return { ...b, bubbleType, position: "top-right", tailDirection: "down-right" };
    }
    // Single centered speaker
    return { ...b, bubbleType, position: "top-center", tailDirection: "down-center" };
  };
  updated.dialogues = updated.dialogues.map(alignBubble);

  // 5. Strict Emotion-to-Dialogue Sentiment Sync (ban panic/worried face on positive/curious dialogue!)
  if (hasHeroSubject) {
    const heroText = updated.dialogues
      .filter((d) => d.speakerRole === "hero")
      .map((d) => d.text)
      .join(" ");
    const sentiment = classifyDialogueSentiment(heroText);
    const currentHeroEmo = updated.heroEmotion || "curious_wonder";

    if (sentiment === "positive") {
      if (!POSITIVE_OR_EMPOWERED_EMOTIONS.has(currentHeroEmo)) {
        updated.heroEmotion = updated.panelIndex % 2 === 0 ? "radiant_smile" : "breakthrough_awe";
      }
    } else if (sentiment === "curious") {
      if (PANIC_OR_WORRIED_EMOTIONS.has(currentHeroEmo)) {
        updated.heroEmotion = "curious_wonder";
      } else if (
        !CURIOUS_OR_QUESTION_EMOTIONS.has(currentHeroEmo) &&
        !POSITIVE_OR_EMPOWERED_EMOTIONS.has(currentHeroEmo)
      ) {
        updated.heroEmotion = "thoughtful_questioning";
      }
    } else if (sentiment === "worried" && !PANIC_OR_WORRIED_EMOTIONS.has(currentHeroEmo)) {
      updated.heroEmotion = "gentle_concern";
    }
  } else {
    updated.heroEmotion = null;
  }

  if (hasGuruSubject) {
    const guruText = updated.dialogues
      .filter((d) => d.speakerRole === "guruji")
      .map((d) => d.text)
      .join(" ");
    const guruSent = classifyDialogueSentiment(guruText);
    if (!updated.gurujiEmotion) {
      updated.gurujiEmotion =
        guruSent === "positive"
          ? "joyful_blessing"
          : guruSent === "worried"
            ? "solemn_focused_counsel"
            : "warm_compassion";
    }
  } else {
    updated.gurujiEmotion = null;
  }

  return updated;
}

/**
 * Enforces strict Thought-Bubble quota (max 3 genuine internal monologues across all interior pages)
 * and runs speaker/tail/sentiment sync across all pages.
 */
export function applyPanelChoreographerAcrossBook(pages: ComicBookPage[]): void {
  let thoughtCount = 0;
  for (const page of pages) {
    if (page.layoutTemplate === "splash_cover" || page.layoutTemplate === "back_cover_upsell" || page.pageNumber === 1) continue;
    page.panels = page.panels.map((p) => {
      const synced = enforcePanelSpeakerAndSentimentSync(p, page.pageNumber);
      synced.dialogues = synced.dialogues.map((d) => {
        if (d.bubbleType === "thought") {
          if (d.isInternalThought && thoughtCount < 3) {
            thoughtCount += 1;
            return d;
          }
          return { ...d, bubbleType: "speech", isInternalThought: false };
        }
        return d;
      });
      return synced;
    });
  }
}

export interface ChoreographerAuditReport {
  speakerMissingFromPanelCount: number;
  bubbleTailWrongSideCount: number;
  positiveDialogueWithPanicFaceCount: number;
  thoughtBubbleCount: number;
  violations: string[];
}

export function auditChoreographerCompliance(pages: ComicBookPage[]): ChoreographerAuditReport {
  let speakerMissingFromPanelCount = 0;
  let bubbleTailWrongSideCount = 0;
  let positiveDialogueWithPanicFaceCount = 0;
  let thoughtBubbleCount = 0;
  const violations: string[] = [];

  for (const page of pages) {
    if (page.layoutTemplate === "splash_cover" || page.layoutTemplate === "back_cover_upsell" || page.pageNumber === 1) continue;
    for (const p of page.panels) {
      const hasHero =
        p.featuredSubjects.includes("hero") ||
        p.featuredSubjects.includes("hero_childhood") ||
        p.featuredSubjects.includes("hero_youth");
      const hasGuru = p.featuredSubjects.includes("guruji");

      for (const d of p.dialogues) {
        if (d.bubbleType === "thought") thoughtBubbleCount += 1;

        if (d.speakerRole === "guruji" && (!hasGuru || p.subjectLayout === "hero_center" || p.subjectLayout === "symbolic_no_character")) {
          speakerMissingFromPanelCount += 1;
          violations.push(`Page ${page.pageNumber} ${p.panelId}: Guruji speaks without Guruji in panel`);
        }
        if (d.speakerRole === "hero" && (!hasHero || p.subjectLayout === "guruji_center" || p.subjectLayout === "symbolic_no_character")) {
          speakerMissingFromPanelCount += 1;
          violations.push(`Page ${page.pageNumber} ${p.panelId}: Hero speaks without Hero in panel`);
        }

        if (p.subjectLayout === "hero_left_guruji_right") {
          if (d.speakerRole === "hero" && d.tailDirection !== "down-left") {
            bubbleTailWrongSideCount += 1;
            violations.push(`Page ${page.pageNumber} ${p.panelId}: Hero tail ${d.tailDirection} != down-left`);
          }
          if (d.speakerRole === "guruji" && d.tailDirection !== "down-right") {
            bubbleTailWrongSideCount += 1;
            violations.push(`Page ${page.pageNumber} ${p.panelId}: Guruji tail ${d.tailDirection} != down-right`);
          }
        } else if (p.subjectLayout === "guruji_left_hero_right") {
          if (d.speakerRole === "guruji" && d.tailDirection !== "down-left") {
            bubbleTailWrongSideCount += 1;
            violations.push(`Page ${page.pageNumber} ${p.panelId}: Guruji tail ${d.tailDirection} != down-left`);
          }
          if (d.speakerRole === "hero" && d.tailDirection !== "down-right") {
            bubbleTailWrongSideCount += 1;
            violations.push(`Page ${page.pageNumber} ${p.panelId}: Hero tail ${d.tailDirection} != down-right`);
          }
        }

        if (d.speakerRole === "hero" && classifyDialogueSentiment(d.text) === "positive") {
          if (p.heroEmotion && PANIC_OR_WORRIED_EMOTIONS.has(p.heroEmotion)) {
            positiveDialogueWithPanicFaceCount += 1;
            violations.push(`Page ${page.pageNumber} ${p.panelId}: positive dialogue with worried emotion ${p.heroEmotion}`);
          }
        }
      }
    }
  }

  return {
    speakerMissingFromPanelCount,
    bubbleTailWrongSideCount,
    positiveDialogueWithPanicFaceCount,
    thoughtBubbleCount,
    violations,
  };
}
