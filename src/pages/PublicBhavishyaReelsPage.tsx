/**
 * Baggona Panchanga — Standalone Locked Public Bhavishya Reels Endpoint (/bhavishya-reels?t=bgn_rl_...)
 *
 * STRICT END-USER ISOLATION:
 * - NO sidebar, NO header navigation, NO Back-to-App link, NO Voice Studio link, NO Admin access.
 * - Immediately fires the lightning-fast 3D Panchanga Warp Intro while preparing the exact read-only
 *   Premium PDF V1 payload (`prepareBhavishyaV1Data`).
 * - Clicking "▶ Start Reels" unlocks mobile WebAudio and launches the vertical Instagram Reels /
 *   YouTube Shorts experience locked strictly to the assigned Priest Voice ID!
 */

import React, { useEffect, useMemo, useState } from "react";
import { calculateKundli } from "../core/KundliEngine";
import type { KundliViewerSession } from "../stores/kundliViewerStore";
import {
  prepareBhavishyaV1Data,
  type BhavishyaV1Payload
} from "../features/premiumPdf/bhavishyaV1Service";
import {
  decodeBhavishyaReelsToken,
  deriveStableReelId,
  extractReelsTokenFromUrl,
  formatTimeDisplayForBand,
  getTimeBandMeta,
  type BhavishyaReelsSeed
} from "../features/bhavishyaAudioStory/bhavishyaReelsToken";
import { ReelsWarpIntro3D } from "../features/bhavishyaAudioStory/ReelsWarpIntro3D";
import { BhavishyaAudioStoryPlayer } from "../features/bhavishyaAudioStory/BhavishyaAudioStoryPlayer";
import {
  REELS_EXTRA_I18N,
  localizeDobDisplay,
  localizeNakshatraLabel,
  localizePlanetLabel,
  localizeProperNameForReels,
  localizeRashiLabel
} from "../features/bhavishyaAudioStory/reelsLocalization";
import {
  buildBhavishyaStoryDeck,
  localizeStoryDeckIfNeeded
} from "../features/bhavishyaAudioStory/bhavishyaStoryAdapter";

export default function PublicBhavishyaReelsPage(): JSX.Element {
  const seed: BhavishyaReelsSeed | null = useMemo(() => {
    const raw = extractReelsTokenFromUrl();
    return raw ? decodeBhavishyaReelsToken(raw) : null;
  }, []);

  const [payload, setPayload] = useState<BhavishyaV1Payload | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [phase, setPhase] = useState<"intro" | "reels">("intro");
  const [autoPlayRequested, setAutoPlayRequested] = useState<boolean>(false);

  const isApprox = seed ? getTimeBandMeta(seed.timePrecision).isApproximate : false;
  const activeLang = seed?.lang || "en";
  const extraUi = REELS_EXTRA_I18N[activeLang] || REELS_EXTRA_I18N.en;
  const localizedDevotee = seed ? localizeProperNameForReels(seed.name, activeLang, "devotee") : "";
  const localizedPriest = seed ? localizeProperNameForReels(seed.priestName, activeLang, "priest") : "";
  const localizedPlace = seed ? localizeProperNameForReels(seed.place, activeLang, "place") : "";
  const stableReelId = useMemo(() => (seed ? deriveStableReelId(seed) : ""), [seed]);

  useEffect(() => {
    if (!seed) return;
    let cancelled = false;

    const run = async () => {
      try {
        const kundliInput = {
          name: seed.name,
          birthDate: seed.dob,
          birthTime: seed.timeHm,
          latitude: seed.lat,
          longitude: seed.lng,
          gender: seed.gender === "F" ? ("Female" as const) : ("Male" as const),
          maritalStatus: seed.maritalStatus || "unspecified",
          childrenStatus: seed.childrenStatus || "unspecified"
        };
        const result = calculateKundli(kundliInput);
        const sessionObj: KundliViewerSession = {
          result,
          input: kundliInput,
          birthDateYmd: seed.dob,
          birthTimeHm: seed.timeHm,
          homePlaceName: seed.place,
          placeLabel: seed.place,
          dasha: [],
          dailyPrediction: ""
        };
        // Read-only exact Premium PDF V1 engine (zero edits to V1!)
        // For ml/mr, prepare in English then BhavishyaAudioStoryPlayer translates losslessly into target script.
        const v1Lang = seed.lang === "ml" || seed.lang === "mr" ? "en" : seed.lang;
        const prepared = await prepareBhavishyaV1Data(
          sessionObj,
          v1Lang,
          "",
          {
            maritalStatus: seed.maritalStatus || "unspecified",
            childrenStatus: seed.childrenStatus || "unspecified"
          },
          () => {}
        );
        if (!cancelled) {
          setPayload(prepared);
          // Warm Marathi/Malayalam translation cache during the 3D Warp Intro for instant open!
          if (seed.lang === "ml" || seed.lang === "mr") {
            const warmDeck = buildBhavishyaStoryDeck(prepared, seed.lang, localizedPriest);
            void localizeStoryDeckIfNeeded(warmDeck, seed.lang, undefined, {
              priestName: localizedPriest,
              lagna: prepared.translations.lagnaValue,
              moonRashi: prepared.translations.moonValue,
              nakshatra: prepared.translations.nakshatraValue,
              dasha: prepared.translations.dashaPlanetValue,
              bhukti: prepared.translations.bhuktiPlanetValue
            }).catch(() => {});
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not generate your Panchanga Reel.");
        }
      }
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [seed]);

  if (!seed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F1F] text-[#FFF3C4] p-6 text-center font-sanctuary-body">
        <div className="max-w-sm rounded-3xl border border-[#D4AF37]/50 bg-[#151B30] p-7 space-y-3 shadow-2xl">
          <div className="text-3xl">🕉️</div>
          <h1 className="font-sanctuary-display text-xl font-bold">
            {extraUi.invalidTitle}
          </h1>
          <p className="text-xs text-amber-100/75 leading-relaxed">
            {extraUi.invalidMsg}
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0F1F] text-[#FFF3C4] p-6 text-center font-sanctuary-body">
        <div className="max-w-sm rounded-3xl border border-red-400/50 bg-[#1B1220] p-7 space-y-3 shadow-2xl">
          <div className="text-3xl">⚠️</div>
          <h1 className="font-sanctuary-display text-lg font-bold">{extraUi.errorTitle}</h1>
          <p className="text-xs text-red-200">{error}</p>
        </div>
      </div>
    );
  }

  const timeDisplay = formatTimeDisplayForBand(seed.timePrecision, seed.timeHm, seed.lang);

  if (phase === "intro") {
    return (
      <ReelsWarpIntro3D
        devoteeName={localizedDevotee}
        priestName={localizedPriest}
        dobFormatted={localizeDobDisplay(seed.dob, seed.lang)}
        timeLabel={timeDisplay}
        isApproximateTime={isApprox}
        place={localizedPlace}
        lagna={localizeRashiLabel(payload?.translations.lagnaValue, seed.lang)}
        moonRashi={localizeRashiLabel(payload?.translations.moonValue, seed.lang)}
        nakshatra={localizeNakshatraLabel(payload?.translations.nakshatraValue, seed.lang)}
        pada={payload?.translations.padaValue ? Number(payload.translations.padaValue) : undefined}
        runningDasha={localizePlanetLabel(payload?.translations.dashaPlanetValue, seed.lang)}
        language={seed.lang}
        isPayloadReady={Boolean(payload)}
        onStartReels={() => {
          setAutoPlayRequested(true);
          setPhase("reels");
        }}
      />
    );
  }

  return (
    <BhavishyaAudioStoryPlayer
      isOpen
      payload={payload}
      language={seed.lang}
      gender={seed.gender}
      ageYears={payload?.ageYears}
      initialVoiceId={seed.voiceId}
      reelId={stableReelId}
      priestName={localizedPriest}
      seed={{
        ...seed,
        reelId: stableReelId,
        name: localizedDevotee,
        priestName: localizedPriest,
        place: localizedPlace
      }}
      isPublicStandalone
      isApproximateTime={isApprox}
      autoPlayOnOpen={autoPlayRequested}
      onReplayIntro={() => {
        setAutoPlayRequested(false);
        setPhase("intro");
      }}
      onClose={() => {
        // Public standalone stays strictly inside the Reel sanctuary (never exposes internal routes!)
        setPhase("intro");
      }}
    />
  );
}
