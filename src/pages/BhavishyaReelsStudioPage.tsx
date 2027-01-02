/**
 * Baggona Panchanga — Dedicated "Bhavishya Reels Studio" Menu Page
 *
 * Separate top-level menu option (`bhavishya_reels_studio`) — NOT buried inside existing menus!
 * Seamlessly populates birth details from 3 sources:
 *   1. Active Generated Kundli (`useKundliViewerStore`) — auto-fills on page open!
 *   2. Saved Database Vault (`getAllKundlisFromFirestore`) — searchable 1-tap loader!
 *   3. Brand-new User manual form.
 *
 * Optional Birth Time Support:
 *   - Exact Time (HH:mm) OR Morning (6–12) / Afternoon (12–5) / Evening (5–9) / Night (9–6) / Date Only!
 *   - Transparently labels Lagna as Approximate / Chandra Kundali when exact time isn't known.
 *
 * Generates locked end-user URL (`/bhavishya-reels?t=bgn_rl_...`) with ZERO internal menus or leaks.
 */

import React, { useEffect, useMemo, useState } from "react";
import { useAppStore } from "../stores/appStore";
import { useKundliViewerStore, type KundliViewerSession } from "../stores/kundliViewerStore";
import { getAllKundlisFromFirestore, type KundliHistoryDoc } from "../db/firestoreDb";
import { calculateKundli } from "../core/KundliEngine";
import {
  prepareBhavishyaV1Data,
  type BhavishyaV1Payload
} from "../features/premiumPdf/bhavishyaV1Service";
import {
  DEFAULT_MASTER_CLOUD_VOICE,
  INBUILT_INDIC_PARLER_VOICE,
  getActiveSelectedVoiceId,
  listCloudPriestVoices,
  type CloudPriestVoiceProfile
} from "../features/audio/priestVoiceCloudService";
import {
  ALL_REELS_LANGS,
  BIRTH_TIME_BANDS,
  CITY_COORDINATE_PRESETS,
  buildBhavishyaReelsUrl,
  formatTimeDisplayForBand,
  generateReelId,
  getTimeBandMeta,
  normalizeReelsLang,
  resolveEffectiveBirthTime,
  type BirthTimePrecision,
  type BhavishyaReelsSeed,
  type ReelsLang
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

const LANG_CHOICES = ALL_REELS_LANGS.map((l) => ({ code: l.code, label: l.nativeLabel }));

export default function BhavishyaReelsStudioPage(): JSX.Element {
  const activeSession = useKundliViewerStore((s) => s.session);
  const appLanguage = useAppStore((s) => s.language);
  const geminiApiKey = useAppStore((s) => s.geminiApiKey);

  // Source Form State — auto-fills from active Kundli if already generated!
  const [name, setName] = useState<string>(() => activeSession?.input.name || "");
  const [priestName, setPriestName] = useState<string>("Shreeram Pandit");
  const [dob, setDob] = useState<string>(() => activeSession?.birthDateYmd || activeSession?.input.birthDate || "");
  const [timePrecision, setTimePrecision] = useState<BirthTimePrecision>(() =>
    activeSession?.birthTimeHm || activeSession?.input.birthTime ? "exact" : "morning"
  );
  const [exactTime, setExactTime] = useState<string>(() => activeSession?.birthTimeHm || activeSession?.input.birthTime || "08:55");
  const [place, setPlace] = useState<string>(() => activeSession?.placeLabel || activeSession?.homePlaceName || "Gokarna");
  const [lat, setLat] = useState<number>(() => activeSession?.input.latitude || 14.5479);
  const [lng, setLng] = useState<number>(() => activeSession?.input.longitude || 74.3188);
  const [gender, setGender] = useState<"M" | "F">(() =>
    String(activeSession?.input.gender || "").toLowerCase().startsWith("f") ? "F" : "M"
  );
  const [maritalStatus, setMaritalStatus] = useState<string>(() => activeSession?.input.maritalStatus || "unspecified");
  const [lang, setLang] = useState<ReelsLang>(() => normalizeReelsLang(appLanguage));
  const [sourceTag, setSourceTag] = useState<string>(() =>
    activeSession ? "Auto-filled from your active generated Kundli" : "Manual / Database input"
  );

  // Database Vault Picker
  const [dbRecords, setDbRecords] = useState<KundliHistoryDoc[]>([]);
  const [dbSearch, setDbSearch] = useState<string>("");
  const [loadingDb, setLoadingDb] = useState<boolean>(false);

  // Cloud Priest Voices
  const [voices, setVoices] = useState<CloudPriestVoiceProfile[]>([
    DEFAULT_MASTER_CLOUD_VOICE,
    INBUILT_INDIC_PARLER_VOICE
  ]);
  const [selectedVoiceId, setSelectedVoiceId] = useState<string>(getActiveSelectedVoiceId());

  // Output Link & Live Preview State
  const [generatedUrl, setGeneratedUrl] = useState<string>("");
  const [activePreviewSeed, setActivePreviewSeed] = useState<BhavishyaReelsSeed | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [previewPhase, setPreviewPhase] = useState<"idle" | "intro" | "reels">("idle");
  const [previewPayload, setPreviewPayload] = useState<BhavishyaV1Payload | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Live check-then-convert previews for Devotee Name, Priest Name, and Birth Place
  const localizedDevoteeName = useMemo(
    () => (name.trim() ? localizeProperNameForReels(name, lang, "devotee") : ""),
    [name, lang]
  );
  const localizedPriestName = useMemo(
    () => localizeProperNameForReels(priestName, lang, "priest"),
    [priestName, lang]
  );
  const localizedPlaceName = useMemo(
    () => localizeProperNameForReels(place, lang, "place"),
    [place, lang]
  );

  // Sync automatically if user generates a Kundli and navigates here later
  useEffect(() => {
    if (!activeSession) return;
    setName((prev) => prev || activeSession.input.name || "");
    setDob((prev) => prev || activeSession.birthDateYmd || activeSession.input.birthDate || "");
    if (activeSession.birthTimeHm || activeSession.input.birthTime) {
      setExactTime(activeSession.birthTimeHm || activeSession.input.birthTime);
    }
    setPlace(activeSession.placeLabel || activeSession.homePlaceName || "Gokarna");
    setLat(activeSession.input.latitude || 14.5479);
    setLng(activeSession.input.longitude || 74.3188);
    setGender(String(activeSession.input.gender || "").toLowerCase().startsWith("f") ? "F" : "M");
    setSourceTag(`Auto-filled from active Kundli (${activeSession.input.name})`);
  }, [activeSession]);

  useEffect(() => {
    void listCloudPriestVoices().then((list) => {
      setVoices(list);
      setSelectedVoiceId((prev) => prev || list[0]?.voiceId || DEFAULT_MASTER_CLOUD_VOICE.voiceId);
    });
  }, []);

  const loadVaultRecords = async () => {
    setLoadingDb(true);
    try {
      const list = await getAllKundlisFromFirestore();
      setDbRecords(list.slice(0, 60));
    } catch {
      setDbRecords([]);
    } finally {
      setLoadingDb(false);
    }
  };

  const applyDbRecord = (rec: KundliHistoryDoc) => {
    setName(rec.name || "");
    setDob(rec.birthDate || "");
    if (rec.birthTime && /^\d{2}:\d{2}/.test(rec.birthTime)) {
      setTimePrecision("exact");
      setExactTime(rec.birthTime.slice(0, 5));
    } else {
      setTimePrecision("date_only");
    }
    setPlace(rec.placeName || "Gokarna");
    if (typeof rec.latitude === "number" && Number.isFinite(rec.latitude)) setLat(rec.latitude);
    if (typeof rec.longitude === "number" && Number.isFinite(rec.longitude)) setLng(rec.longitude);
    setGender(String(rec.gender || "").toLowerCase().startsWith("f") ? "F" : "M");
    if (rec.maritalStatus) setMaritalStatus(rec.maritalStatus);
    setSourceTag(`Loaded from Database Vault (${rec.name})`);
    setGeneratedUrl("");
  };

  const filteredVault = useMemo(() => {
    const q = dbSearch.trim().toLowerCase();
    if (!q) return dbRecords.slice(0, 12);
    return dbRecords
      .filter((r) =>
        `${r.name || ""} ${r.placeName || ""} ${r.birthDate || ""}`.toLowerCase().includes(q)
      )
      .slice(0, 12);
  }, [dbRecords, dbSearch]);

  const buildSeed = (assignFreshReelId = false): BhavishyaReelsSeed | null => {
    if (!name.trim()) {
      setFormError("Please enter the devotee name.");
      return null;
    }
    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setFormError("Please choose a valid Date of Birth.");
      return null;
    }
    setFormError(null);
    const resolved = resolveEffectiveBirthTime(timePrecision, exactTime);
    const finalName = localizeProperNameForReels(name, lang, "devotee");
    const finalPriest = localizeProperNameForReels(priestName, lang, "priest");
    const finalPlace = localizeProperNameForReels(place, lang, "place");
    const chosenVoice = selectedVoiceId || DEFAULT_MASTER_CLOUD_VOICE.voiceId;
    return {
      reelId: assignFreshReelId ? generateReelId() : activePreviewSeed?.reelId || generateReelId(),
      name: finalName,
      priestName: finalPriest,
      dob,
      timeHm: resolved.timeHm,
      timePrecision,
      gender,
      lang,
      lat,
      lng,
      place: finalPlace,
      voiceId: chosenVoice,
      maritalStatus
    };
  };

  const handleGenerateLockedLink = () => {
    const seed = buildSeed(true);
    if (!seed) return;
    setActivePreviewSeed(seed);
    const url = buildBhavishyaReelsUrl(seed);
    setGeneratedUrl(url);
    setCopied(false);
  };

  const handlePreviewReels = async () => {
    const seed = buildSeed(false);
    if (!seed) return;
    setActivePreviewSeed(seed);
    setPreviewPayload(null);
    setPreviewPhase("intro");

    try {
      const kInput = {
        name: seed.name,
        birthDate: seed.dob,
        birthTime: seed.timeHm,
        latitude: seed.lat,
        longitude: seed.lng,
        gender: seed.gender === "F" ? ("Female" as const) : ("Male" as const),
        maritalStatus: seed.maritalStatus || "unspecified"
      };
      const result = calculateKundli(kInput);
      const sess: KundliViewerSession = {
        result,
        input: kInput,
        birthDateYmd: seed.dob,
        birthTimeHm: seed.timeHm,
        homePlaceName: seed.place,
        placeLabel: seed.place,
        dasha: [],
        dailyPrediction: ""
      };
      const v1Lang = seed.lang === "ml" || seed.lang === "mr" ? "en" : seed.lang;
      const prepared = await prepareBhavishyaV1Data(
        sess,
        v1Lang,
        geminiApiKey,
        { maritalStatus: seed.maritalStatus || "unspecified" },
        () => {}
      );
      setPreviewPayload(prepared);
      // Warm Marathi/Malayalam translation cache in background while the 3D Warp Intro plays!
      if (seed.lang === "ml" || seed.lang === "mr") {
        const warmDeck = buildBhavishyaStoryDeck(prepared, seed.lang, seed.priestName);
        void localizeStoryDeckIfNeeded(warmDeck, seed.lang, undefined, {
          priestName: seed.priestName,
          lagna: prepared.translations.lagnaValue,
          moonRashi: prepared.translations.moonValue,
          nakshatra: prepared.translations.nakshatraValue,
          dasha: prepared.translations.dashaPlanetValue,
          bhukti: prepared.translations.bhuktiPlanetValue,
          geminiApiKey
        }).catch(() => {});
      }
    } catch (err) {
      setPreviewPhase("idle");
      setFormError(err instanceof Error ? err.message : "Could not prepare Reels preview.");
    }
  };

  const handleCopy = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback already displays URL visibly
    }
  };

  const bandMeta = getTimeBandMeta(timePrecision);

  return (
    <div className="space-y-6 pb-10 font-sanctuary-body">
      {/* Studio Hero Header */}
      <section className="rounded-3xl border-2 border-[#D4AF37]/60 bg-gradient-to-br from-[#201604] via-[#3A280A] to-[#121626] p-6 text-white shadow-xl space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/60 px-3 py-0.5 text-[11px] font-bold text-[#FFE59A]">
            🎬 NEW • Instagram Reels &amp; YouTube Shorts Studio
          </span>
          <a
            href="/voice-studio"
            className="rounded-full bg-white/10 hover:bg-white/20 border border-amber-300/40 px-3 py-1 text-[11px] font-bold text-[#FFE59A]"
          >
            🎙️ Priest Voice Studio
          </a>
        </div>
        <h1 className="font-sanctuary-display text-2xl sm:text-3xl font-extrabold text-[#FFF4D2]">
          Bhavishya Reels Studio
        </h1>
        <p className="text-xs sm:text-sm text-amber-100/85 max-w-2xl leading-relaxed">
          Generate a lightning-fast <strong>3D Space-Warp Intro → Janma Patrika → Vertical Reels Audio-Story</strong> powered by exact Premium PDF V1 data (read-only). Share a <strong>locked end-user URL</strong> with zero menus or access to the rest of the system.
        </p>
        <p className="text-[11px] font-medium text-emerald-300">✦ {sourceTag}</p>
      </section>

      {formError && (
        <div className="rounded-xl border border-red-300 bg-red-50 px-4 py-3 text-xs font-semibold text-red-900">
          {formError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Generator Form (New User / Active Kundli / Optional Time Bands) */}
        <section className="lg:col-span-7 rounded-3xl border border-sanctuary-outline-variant bg-[#FFFDF8] p-5 sm:p-6 shadow-sanctuary-card space-y-4">
          <h2 className="font-sanctuary-display text-lg font-bold text-[#231A0E]">
            1. Devotee Details (Time Optional!)
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#4A3512]">Devotee Name *</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Vinayak Keremarkande"
                data-testid="reels-name-input"
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3.5 py-2.5 text-sm text-[#231A0E]"
              />
              {localizedDevoteeName && (
                <p className="text-[11px] font-semibold text-emerald-700" data-testid="reels-localized-name-preview">
                  ✓ {lang.toUpperCase()}: {localizedDevoteeName}
                </p>
              )}
            </label>
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#4A3512]">Priest Name</span>
              <input
                type="text"
                value={priestName}
                onChange={(e) => setPriestName(e.target.value)}
                placeholder="e.g., Shreeram Pandit"
                data-testid="reels-priest-name-input"
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3.5 py-2.5 text-sm text-[#231A0E]"
              />
              <p className="text-[11px] font-semibold text-emerald-700" data-testid="reels-localized-priest-preview">
                ✓ {lang.toUpperCase()}: {localizedPriestName}
              </p>
            </label>
            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-bold text-[#4A3512]">Date of Birth *</span>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                data-testid="reels-dob-input"
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3.5 py-2.5 text-sm text-[#231A0E]"
              />
            </label>
          </div>

          {/* Optional Birth Time: Exact OR Morning / Afternoon / Evening / Night / Date Only */}
          <div className="space-y-2 rounded-2xl border border-amber-300/70 bg-[#FFF9EB] p-3.5">
            <span className="block text-xs font-bold text-[#735C00]">
              Birth Time (Optional — Pick Exact or Approximate Window)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {BIRTH_TIME_BANDS.map((band) => {
                const active = timePrecision === band.id;
                return (
                  <button
                    key={band.id}
                    type="button"
                    data-testid={`time-band-${band.id}`}
                    onClick={() => setTimePrecision(band.id)}
                    className={`rounded-xl border px-2.5 py-2 text-left text-[11px] font-bold transition cursor-pointer ${
                      active
                        ? "border-[#8E6508] bg-[#2E1F05] text-[#FFE8A3] shadow-sm"
                        : "border-amber-200 bg-white text-[#3A280A] hover:bg-amber-50"
                    }`}
                  >
                    <span className="block leading-tight">{band.labels[lang]}</span>
                    <span className={`text-[10px] font-normal ${active ? "text-amber-200/85" : "text-amber-800/70"}`}>
                      {band.rangeLabel}
                    </span>
                  </button>
                );
              })}
            </div>

            {timePrecision === "exact" && (
              <div className="pt-1">
                <input
                  type="time"
                  value={exactTime}
                  onChange={(e) => setExactTime(e.target.value)}
                  data-testid="reels-exact-time-input"
                  className="rounded-xl border border-sanctuary-outline-variant bg-white px-3 py-2 text-sm text-[#231A0E]"
                />
              </div>
            )}

            <p className="text-[11px] text-[#6E4F00] font-medium">
              ⓘ {bandMeta.accuracyNote[lang]}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="space-y-1 sm:col-span-2">
              <span className="text-xs font-bold text-[#4A3512]">Birth Place</span>
              <input
                type="text"
                value={place}
                list="reels-city-presets"
                onChange={(e) => {
                  const val = e.target.value;
                  setPlace(val);
                  const hit = CITY_COORDINATE_PRESETS.find(
                    (c) => c.name.toLowerCase() === val.trim().toLowerCase()
                  );
                  if (hit) {
                    setLat(hit.lat);
                    setLng(hit.lng);
                  }
                }}
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3.5 py-2 text-sm text-[#231A0E]"
              />
              <datalist id="reels-city-presets">
                {CITY_COORDINATE_PRESETS.map((c) => (
                  <option key={c.name} value={c.name} />
                ))}
              </datalist>
            </label>

            <label className="space-y-1">
              <span className="text-xs font-bold text-[#4A3512]">Gender</span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value === "F" ? "F" : "M")}
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3 py-2 text-sm text-[#231A0E]"
              >
                <option value="M">Male</option>
                <option value="F">Female</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1">
              <span className="text-xs font-bold text-[#4A3512]">Reel Language</span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value as ReelsLang)}
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3 py-2 text-sm text-[#231A0E]"
              >
                {LANG_CHOICES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1">
              <span className="text-xs font-bold text-[#4A3512]">Locked Priest Voice ID</span>
              <select
                value={selectedVoiceId}
                onChange={(e) => setSelectedVoiceId(e.target.value)}
                data-testid="reels-voice-select"
                className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3 py-2 text-sm text-[#231A0E]"
              >
                {voices.map((v) => (
                  <option key={v.voiceId} value={v.voiceId}>
                    🎙️ {v.name}
                  </option>
                ))}
              </select>
              {lang === "mr" && (
                <p className="text-[11px] font-medium text-amber-800">
                  🔊 Marathi auto-routes to live Marathi neural voice (with Sri Shreeram Pandit &amp; inbuilt fallback).
                </p>
              )}
            </label>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="button"
              data-testid="reels-generate-link-btn"
              onClick={handleGenerateLockedLink}
              className="flex-1 min-h-[48px] rounded-2xl bg-gradient-to-r from-[#8E6508] via-[#B8860B] to-[#8E6508] hover:brightness-110 text-white font-extrabold text-sm px-5 py-3 shadow-md cursor-pointer"
            >
              🔗 Generate Locked End-User Link
            </button>
            <button
              type="button"
              data-testid="reels-preview-btn"
              onClick={() => { void handlePreviewReels(); }}
              className="min-h-[48px] rounded-2xl bg-[#2E1F05] hover:bg-[#442F0A] text-[#FFE8A3] border border-[#D4AF37] font-extrabold text-sm px-5 py-3 shadow-md cursor-pointer"
            >
              🚀 Preview 3D + Reels
            </button>
          </div>

          {generatedUrl && (
            <div
              data-testid="reels-generated-link-box"
              className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 space-y-2.5"
            >
              <p className="text-xs font-extrabold text-emerald-900">
                🔒 Locked Public Reels URL Ready (ZERO menus, ZERO system access!)
              </p>
              <input
                type="text"
                readOnly
                value={generatedUrl}
                className="w-full rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-mono text-slate-800"
              />
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => { void handleCopy(); }}
                  className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 text-xs font-bold cursor-pointer"
                >
                  {copied ? "✓ Copied!" : "📋 Copy Link"}
                </button>
                <a
                  href={generatedUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-white border border-emerald-400 text-emerald-900 px-3.5 py-2 text-xs font-bold"
                >
                  ↗ Open Locked Link
                </a>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(REELS_EXTRA_I18N[lang].whatsappShareMsg(localizedDevoteeName || name, generatedUrl))}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl bg-[#25D366] text-slate-950 px-3.5 py-2 text-xs font-extrabold"
                >
                  📲 Share on WhatsApp
                </a>
              </div>
            </div>
          )}
        </section>

        {/* Right: Database Vault Picker */}
        <section className="lg:col-span-5 rounded-3xl border border-sanctuary-outline-variant bg-[#FFFDF8] p-5 sm:p-6 shadow-sanctuary-card space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-sanctuary-display text-lg font-bold text-[#231A0E]">
              2. Pick from Database Vault
            </h2>
            <button
              type="button"
              onClick={() => { void loadVaultRecords(); }}
              className="rounded-full border border-sanctuary-gold bg-amber-50 hover:bg-amber-100 px-3 py-1 text-xs font-bold text-[#735C00] cursor-pointer"
            >
              {loadingDb ? "Loading…" : "🔄 Load Saved"}
            </button>
          </div>

          <input
            type="search"
            value={dbSearch}
            onChange={(e) => setDbSearch(e.target.value)}
            placeholder="Search devotee name, place, or DOB…"
            className="w-full rounded-xl border border-sanctuary-outline-variant bg-white px-3 py-2 text-xs text-[#231A0E]"
          />

          {filteredVault.length === 0 ? (
            <p className="text-xs text-sanctuary-ink-muted py-6 text-center leading-relaxed">
              Click <strong>🔄 Load Saved</strong> to pick any saved Kundli from Firestore, or type a new user on the left.
            </p>
          ) : (
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {filteredVault.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => applyDbRecord(rec)}
                  className="w-full text-left rounded-xl border border-amber-200 bg-white hover:bg-amber-50 p-3 transition cursor-pointer"
                >
                  <p className="text-sm font-bold text-[#231A0E] truncate">{rec.name}</p>
                  <p className="text-[11px] font-mono text-[#735C00]">
                    {rec.birthDate} • {rec.birthTime || "No Time"} • {rec.placeName}
                  </p>
                </button>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* In-Studio Preview (exact same 3D Warp Intro -> Reels flow the end user sees!) */}
      {previewPhase === "intro" && (
        <ReelsWarpIntro3D
          devoteeName={localizedDevoteeName || name}
          priestName={localizedPriestName}
          dobFormatted={localizeDobDisplay(dob, lang)}
          timeLabel={formatTimeDisplayForBand(timePrecision, exactTime, lang)}
          isApproximateTime={bandMeta.isApproximate}
          place={localizedPlaceName}
          lagna={localizeRashiLabel(previewPayload?.translations.lagnaValue, lang)}
          moonRashi={localizeRashiLabel(previewPayload?.translations.moonValue, lang)}
          nakshatra={localizeNakshatraLabel(previewPayload?.translations.nakshatraValue, lang)}
          pada={previewPayload?.translations.padaValue ? Number(previewPayload.translations.padaValue) : undefined}
          runningDasha={localizePlanetLabel(previewPayload?.translations.dashaPlanetValue, lang)}
          language={lang}
          isPayloadReady={Boolean(previewPayload)}
          onStartReels={() => setPreviewPhase("reels")}
        />
      )}

      {previewPhase === "reels" && (
        <BhavishyaAudioStoryPlayer
          isOpen
          payload={previewPayload}
          language={lang}
          gender={gender}
          ageYears={previewPayload?.ageYears}
          initialVoiceId={activePreviewSeed?.voiceId || selectedVoiceId}
          reelId={activePreviewSeed?.reelId}
          priestName={localizedPriestName}
          seed={activePreviewSeed || undefined}
          geminiApiKey={geminiApiKey}
          isApproximateTime={bandMeta.isApproximate}
          autoPlayOnOpen
          onReplayIntro={() => setPreviewPhase("intro")}
          onClose={() => setPreviewPhase("idle")}
        />
      )}
    </div>
  );
}
