/**
 * Baggona Panchanga — Dedicated "Janmaverse Studio" Generator Page
 *
 * Standalone menu option (`janmaverse_studio`) for admins / priests:
 * 1. Auto-fills from active generated Kundli (`useKundliViewerStore`)
 * 2. Searchable Database Vault (`getAllKundlisFromFirestore`)
 * 3. Manual new user entry with optional Birth Time bands (`Exact`, `Morning`, `Afternoon`, `Evening`, `Night`, `Date Only`)
 * 4. 7-Language selector (`kn`, `hi`, `te`, `ta`, `ml`, `mr`, `en`)
 * 5. Tier selector (`₹199 Single` / `₹299 Duo`) + `paid` unlock toggle for issuing paid links
 * 6. Calls `issueEncryptedJourneyLink()` (server-side AES-256-GCM JWE via `/api/verify-payment?action=issue_journey`)
 *    and supports Copy Link, Open Locked Link, WhatsApp Share, and instant Live Preview!
 */

import React, { useEffect, useMemo, useState } from "react";
import { useAppStore } from "../stores/appStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import { getAllKundlisFromFirestore, type KundliHistoryDoc } from "../db/firestoreDb";
import {
  ALL_REELS_LANGS,
  BIRTH_TIME_BANDS,
  CITY_COORDINATE_PRESETS,
  normalizeReelsLang,
  resolveEffectiveBirthTime,
  type BirthTimePrecision,
  type ReelsLang
} from "../features/bhavishyaAudioStory/bhavishyaReelsToken";
import {
  issueEncryptedJourneyLink,
  sanitizePlainText,
  type IssuedJourneyLink,
  type JanmaverseSeed
} from "../features/janmaverse/janmaverseSecurity";
import { buildJanmaverseData, type JanmaverseData } from "../features/janmaverse/janmaverseEngine";
import { JanmaverseExperience } from "../features/janmaverse/JanmaverseExperience";

export default function JanmaverseStudioPage(): JSX.Element {
  const activeSession = useKundliViewerStore((s) => s.session);
  const appLanguage = useAppStore((s) => s.language);

  const [name, setName] = useState<string>(() => activeSession?.input.name || "");
  const [dob, setDob] = useState<string>(
    () => activeSession?.birthDateYmd || activeSession?.input.birthDate || ""
  );
  const [timePrecision, setTimePrecision] = useState<BirthTimePrecision>(() =>
    activeSession?.birthTimeHm || activeSession?.input.birthTime ? "exact" : "morning"
  );
  const [exactTime, setExactTime] = useState<string>(
    () => activeSession?.birthTimeHm || activeSession?.input.birthTime || "08:55"
  );
  const [place, setPlace] = useState<string>(
    () => activeSession?.placeLabel || activeSession?.homePlaceName || "Gokarna"
  );
  const [lat, setLat] = useState<number>(() => activeSession?.input.latitude || 14.5479);
  const [lng, setLng] = useState<number>(() => activeSession?.input.longitude || 74.3188);
  const [gender, setGender] = useState<"M" | "F">(() =>
    String(activeSession?.input.gender || "").toLowerCase().startsWith("f") ? "F" : "M"
  );
  const [lang, setLang] = useState<ReelsLang>(() => normalizeReelsLang(appLanguage));
  const [tier, setTier] = useState<"single" | "duo">("single");
  const [paid, setPaid] = useState<boolean>(false);
  const [upliftingOnly, setUpliftingOnly] = useState<boolean>(true);
  const [sourceTag, setSourceTag] = useState<string>(() =>
    activeSession ? `Auto-filled from active Kundli (${activeSession.input.name})` : "Manual / Vault input"
  );

  // Database Vault
  const [dbRecords, setDbRecords] = useState<KundliHistoryDoc[]>([]);
  const [dbSearch, setDbSearch] = useState<string>("");
  const [loadingDb, setLoadingDb] = useState<boolean>(false);

  // Output Link & Live Preview
  const [issuing, setIssuing] = useState<boolean>(false);
  const [issued, setIssued] = useState<IssuedJourneyLink | null>(null);
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [previewData, setPreviewData] = useState<JanmaverseData | null>(null);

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
  }, [activeSession]);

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
    setSourceTag(`Loaded from Database Vault (${rec.name})`);
    setIssued(null);
  };

  const filteredVault = useMemo(() => {
    const q = dbSearch.trim().toLowerCase();
    if (!q) return dbRecords.slice(0, 10);
    return dbRecords
      .filter((r) => `${r.name || ""} ${r.placeName || ""} ${r.birthDate || ""}`.toLowerCase().includes(q))
      .slice(0, 10);
  }, [dbRecords, dbSearch]);

  const buildSeed = (): JanmaverseSeed | null => {
    const cleanName = sanitizePlainText(name);
    if (!cleanName) {
      setErrorMsg("Please enter a name.");
      return null;
    }
    if (!dob || !/^\d{4}-\d{2}-\d{2}$/.test(dob)) {
      setErrorMsg("Please choose a valid Date of Birth.");
      return null;
    }
    setErrorMsg(null);
    return {
      name: cleanName.slice(0, 40),
      dob,
      timeHm: resolveEffectiveBirthTime(timePrecision, exactTime).timeHm,
      timePrecision,
      gender,
      lang,
      lat,
      lng,
      place: sanitizePlainText(place || "Gokarna").slice(0, 36) || "Gokarna",
      tier,
      paid,
      upliftingOnly
    };
  };

  const handleGenerateEncryptedLink = async () => {
    const seed = buildSeed();
    if (!seed) return;
    setIssuing(true);
    setErrorMsg(null);
    try {
      const result = await issueEncryptedJourneyLink(seed);
      setIssued(result);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not issue encrypted JWE link. Check JOURNEY_JWE_SECRET in Vercel."
      );
    } finally {
      setIssuing(false);
    }
  };

  const handleLaunchPreview = () => {
    const seed = buildSeed();
    if (!seed) return;
    try {
      setPreviewData(buildJanmaverseData(seed));
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Could not build Janmaverse preview.");
    }
  };

  const handleCopy = async () => {
    if (!issued?.url) return;
    try {
      await navigator.clipboard.writeText(issued.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // noop
    }
  };

  const handleWhatsAppShare = () => {
    if (!issued?.url) return;
    const msg = `🌌 Your personalized Baggona Janmaverse interactive 3D life journey is ready! Open your private link:\n${issued.url}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Studio Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#120929] via-[#1C1140] to-[#0B162C] border border-purple-400/35 p-6 text-white shadow-2xl space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-400/20 border border-purple-300/40 text-[11px] font-bold tracking-wider text-purple-200">
          🌌 GEN Z 3D LIFE-JOURNEY STUDIO
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
          Janmaverse Link Studio (₹199 / ₹299)
        </h1>
        <p className="text-xs sm:text-sm text-purple-100/80 max-w-2xl leading-relaxed">
          Create encrypted, untraceable <code className="text-amber-200">/j/&lt;JWE&gt;</code>{" "}
          interactive 6-Act cosmic journeys powered by real Vedic calculations across all 7 languages.
          External visitors see zero menus, zero sidebars, and zero admin routes.
        </p>
        <div className="text-[11px] text-emerald-300 font-semibold pt-1">● {sourceTag}</div>
      </div>

      {/* Database Vault Picker */}
      <div className="rounded-2xl bg-[#110C22]/85 border border-white/15 p-4 text-white space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-sm font-bold">1. Load Saved Devotee from Database Vault</div>
          <button
            type="button"
            onClick={loadVaultRecords}
            disabled={loadingDb}
            className="px-3.5 py-1.5 rounded-xl bg-amber-400/20 border border-amber-300/40 text-amber-200 text-xs font-bold hover:bg-amber-400/30 transition"
          >
            {loadingDb ? "Loading..." : "Load Vault"}
          </button>
        </div>

        {dbRecords.length > 0 && (
          <div className="space-y-2">
            <input
              type="text"
              value={dbSearch}
              onChange={(e) => setDbSearch(e.target.value)}
              placeholder="Search name, city, or DOB..."
              className="w-full px-3 py-2 rounded-xl bg-black/35 border border-white/15 text-xs text-white"
            />
            <div className="flex flex-wrap gap-2">
              {filteredVault.map((rec, i) => (
                <button
                  key={rec.id || i}
                  type="button"
                  onClick={() => applyDbRecord(rec)}
                  className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-purple-500/30 border border-white/15 text-[11px] font-semibold transition"
                >
                  {rec.name} · {rec.birthDate}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Main Seed Builder Form */}
      <div className="rounded-3xl bg-[#0F0B1F]/90 border border-white/15 p-5 sm:p-6 text-white space-y-5 shadow-xl">
        <h2 className="text-base font-extrabold">2. Traveler Details & Language</h2>

        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-white/80">Name</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Vinayak"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-white/80">Date of Birth</span>
            <input
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
            />
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-white/80">Birth Time Band (Optional)</span>
            <select
              value={timePrecision}
              onChange={(e) => setTimePrecision(e.target.value as BirthTimePrecision)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
            >
              {BIRTH_TIME_BANDS.map((b) => (
                <option key={b.id} value={b.id} className="bg-[#120A2A]">
                  {b.labels.en} ({b.rangeLabel})
                </option>
              ))}
            </select>
          </label>

          {timePrecision === "exact" ? (
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-white/80">Exact Birth Time (HH:mm)</span>
              <input
                type="time"
                value={exactTime}
                onChange={(e) => setExactTime(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
              />
            </label>
          ) : (
            <label className="space-y-1 block">
              <span className="text-xs font-semibold text-white/80">Gender</span>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as "M" | "F")}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
              >
                <option value="M" className="bg-[#120A2A]">Male</option>
                <option value="F" className="bg-[#120A2A]">Female</option>
              </select>
            </label>
          )}

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-white/80">Birth Place</span>
            <input
              type="text"
              value={place}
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
              list="janmaverse-cities"
              placeholder="Gokarna"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
            />
            <datalist id="janmaverse-cities">
              {CITY_COORDINATE_PRESETS.map((c) => (
                <option key={c.name} value={c.name} />
              ))}
            </datalist>
          </label>

          <label className="space-y-1 block">
            <span className="text-xs font-semibold text-white/80">Language (7 Scripts)</span>
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value as ReelsLang)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/35 border border-white/15 text-sm text-white"
            >
              {ALL_REELS_LANGS.map((l) => (
                <option key={l.code} value={l.code} className="bg-[#120A2A]">
                  {l.nativeLabel} ({l.code})
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Tier & Safety Flags */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={() => setTier("single")}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold ${
              tier === "single"
                ? "border-amber-300 bg-amber-400/20 text-amber-100"
                : "border-white/15 bg-white/5 text-white/70"
            }`}
          >
            Single · ₹199
          </button>
          <button
            type="button"
            onClick={() => setTier("duo")}
            className={`px-3.5 py-2 rounded-xl border text-xs font-bold ${
              tier === "duo"
                ? "border-pink-300 bg-pink-500/20 text-pink-100"
                : "border-white/15 bg-white/5 text-white/70"
            }`}
          >
            Duo Pack · ₹299
          </button>

          <label className="flex items-center gap-2 text-xs text-white/85 ml-2 cursor-pointer">
            <input
              type="checkbox"
              checked={paid}
              onChange={(e) => setPaid(e.target.checked)}
              className="accent-emerald-400"
            />
            Mark Paid (skip paywall)
          </label>

          <label className="flex items-center gap-2 text-xs text-white/85 cursor-pointer">
            <input
              type="checkbox"
              checked={upliftingOnly}
              onChange={(e) => setUpliftingOnly(e.target.checked)}
              className="accent-purple-400"
            />
            Light & Uplifting default
          </label>
        </div>

        {errorMsg && (
          <div className="rounded-xl bg-red-500/20 border border-red-400/40 px-4 py-2.5 text-xs text-red-100">
            {errorMsg}
          </div>
        )}

        <div className="flex flex-wrap gap-3 pt-2">
          <button
            type="button"
            data-testid="janmaverse-generate-link-btn"
            onClick={handleGenerateEncryptedLink}
            disabled={issuing}
            className="flex-1 min-w-[200px] py-3 px-5 rounded-2xl bg-gradient-to-r from-purple-400 via-pink-400 to-amber-300 text-[#0B0616] font-extrabold text-sm shadow-lg"
          >
            {issuing ? "Encrypting JWE..." : "🔐 Generate Encrypted /j/ Link"}
          </button>

          <button
            type="button"
            data-testid="janmaverse-preview-btn"
            onClick={handleLaunchPreview}
            className="py-3 px-5 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/25 text-sm font-bold"
          >
            ▶ Live Preview
          </button>
        </div>

        {issued && (
          <div className="rounded-2xl bg-emerald-950/50 border border-emerald-400/40 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-extrabold text-emerald-200">
                {issued.isEncryptedJwe
                  ? "✅ AES-256-GCM JWE Encrypted Link Ready"
                  : "🧪 Localhost Preview Link Ready"}
              </span>
            </div>

            {issued.notice && (
              <p className="text-[11px] text-amber-200/90">{issued.notice}</p>
            )}

            <div className="text-[11px] break-all bg-black/40 border border-white/15 rounded-xl p-3 font-mono text-emerald-100">
              {issued.url}
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="px-4 py-2 rounded-xl bg-emerald-400 text-[#06121A] font-extrabold text-xs"
              >
                {copied ? "✓ Copied!" : "Copy Link"}
              </button>
              <a
                href={issued.url}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-white/15 border border-white/20 text-xs font-bold"
              >
                Open Locked View ↗
              </a>
              <button
                type="button"
                onClick={handleWhatsAppShare}
                className="px-4 py-2 rounded-xl bg-[#25D366]/25 border border-[#25D366]/50 text-[#A7F3D0] text-xs font-bold"
              >
                Share on WhatsApp
              </button>
            </div>
          </div>
        )}
      </div>

      {previewData && (
        <JanmaverseExperience
          data={previewData}
          isPublicLocked={false}
          onClose={() => setPreviewData(null)}
        />
      )}
    </div>
  );
}
