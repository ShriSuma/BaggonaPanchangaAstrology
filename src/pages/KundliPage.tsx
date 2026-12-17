import { format } from 'date-fns';
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import type { KundliInput, KundliOutput } from "../core/AstroTypes";
import { calculateKundliWithPlaceSun } from "../core/KundliEngine";
import { chartYogasWithPolarity, type YogaId } from "../core/KundliInsightsEngine";
import { getDailyPrediction } from "../core/PredictionEngine";
import { generateDashaTimeline, type DashaEntry } from "../core/DashaBhuktiEngine";
import { exportSvgAsPdf, exportSvgAsPng, exportElementAsPdf, exportElementAsPng, exportPanchangaWithDashaPdf, exportDashaPdf } from "../core/ExportUtils";
import { DashaPdfTemplate } from "../components/kundli/DashaPdfTemplate";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { calculateTraditionalBaggona } from "../core/TraditionalBaggonaEngine";
import { translateText } from "../utils/translator";
import JSZip from "jszip";
import { prepareBhavishyaV1Data, captureBhavishyaV1Pdf, type BhavishyaV1Payload } from "../features/premiumPdf/bhavishyaV1Service";
import { PdfTemplate } from "../components/RamanBhavishya/PdfTemplate";
import {
  prepareSampoornaMaster25Data,
  captureSampoornaMaster25Pdf,
  normalizeSevenLang,
  type SampoornaMaster25Payload,
  type SevenLang
} from "../services/sampoornaMaster25Service";
import { SampoornaMaster25PdfTemplate } from "../components/sampoornaMaster25/SampoornaMaster25PdfTemplate";
import { prepare5YearPredictionData, captureFiveYearPredictionPdf } from "../features/fiveYearPrediction/fiveYearPredictionService";
import { type FiveYearPredictionPayload } from "../features/fiveYearPrediction/fiveYearPredictionEngine";
import { FiveYearPredictionPdfTemplate } from "../components/fiveYearPrediction/FiveYearPredictionPdfTemplate";
import {
  prepareBalaBhavishyaData,
  captureBalaBhavishyaPdf,
  type PreparedBalaPdfBundle
} from "../features/balaBhavishya/balaBhavishyaService";
import { buildBalaQuestPortalUrl } from "../features/balaBhavishya/balaBhavishyaEngine";
import { BALA_CHARACTER_LABELS, normalizeBalaLang } from "../features/balaBhavishya/balaBhavishyaLocale";
import { BalaBhavishyaPdfTemplate } from "../components/balaBhavishya/BalaBhavishyaPdfTemplate";
import { type SixLang } from "../features/fiveYearPrediction/fiveYearLocale";
import { findBhuktiAtAge } from "../core/DashaBhuktiEngine";
import { ageDecimalYearsAt } from "../core/birthTime";
import { GRAHA_L5, RASHI_L5, pick, type GrahaKey } from "../features/premiumPdf/premiumPdfLocale";
import {
  buildPersonalizedMarriageText,
  buildPersonalizedChildrenText
} from "../components/RamanBhavishya/BhavishyaView";

const getMaster25ButtonLabel = (lang?: string) => {
  const l = (lang || "kn").toLowerCase();
  if (l.startsWith("kn")) return "ಸಂಪೂರ್ಣ ೨೫-ಅಧ್ಯಾಯಗಳ ಮಹಾ ವರದಿ (ವರ್ತಮಾನ + ಮುಂದಿನ ೫ ವರ್ಷಗಳು)";
  if (l.startsWith("hi")) return "संपूर्ण २५-अध्यायों की महा रिपोर्ट (वर्तमान + आगामी ५ वर्ष)";
  if (l.startsWith("mr")) return "संपूर्ण २५-अध्यायांचा महा अहवाल (वर्तमान + पुढील ५ वर्षे)";
  if (l.startsWith("te")) return "సంపూర్ణ 25-అధ్యాయాల మహా నివేదిక (వర్తమానం + రాబోయే 5 సంవత్సరాలు)";
  if (l.startsWith("ta")) return "முழுமையான 25-அத்தியாயங்கள் மகா அறிக்கை (தற்போது + அடுத்த 5 ஆண்டுகள்)";
  if (l.startsWith("ml")) return "സമ്പൂർണ്ണ 25-അധ്യായ മഹാ റിപ്പോർട്ട് (വർത്തമാനം + അടുത്ത 5 വർഷം)";
  return "Download Complete 25-Chapter Master Report (Present + Next 5 Years)";
};

const getMaster25ButtonSub = (lang?: string) => {
  const l = (lang || "kn").toLowerCase();
  if (l.startsWith("kn")) return "ವರ್ತಮಾನ ಗೋಚಾರ • ಬೃಗು ಬಿಂದು • ೫ ವರ್ಷಗಳ ಸಚಿತ್ರ ಭವಿಷ್ಯ • ಗೋಕರ್ಣ ರಕ್ಷಾ ಕವಚ";
  if (l.startsWith("hi")) return "वर्तमान गोचर • भृगु बिंदु • ५ वर्षों का विस्तृत भविष्यफल • गोकर्ण रक्षा कवच";
  if (l.startsWith("mr")) return "वर्तमान गोचर • भृगु बिंदू • ५ वर्षांचे सविस्तर भविष्य • गोकर्ण रक्षा कवच";
  if (l.startsWith("te")) return "ప్రస్తుత గోచారం • భృగు బిందు • 5 సంవత్సరాల భవిష్యత్ దర్శనం • గోకర్ణ రక్షా కవచం";
  if (l.startsWith("ta")) return "தற்போதைய கோச்சாரம் • பிருகு பிந்து • 5 ஆண்டு விரிவான எதிர்காலம் • கோகர்ண ஆசி";
  if (l.startsWith("ml")) return "വർത്തമാന ഗോചരം • ഭൃഗു ബിന്ദു • 5 വർഷത്തെ സമഗ്ര ഭാവിഫലം • ഗോകർണ്ണ ആശിസ്സ്";
  return "Current Transits • Bhrigu Bindu • 5-Year Future Horizon • Sri Kshetra Gokarna Blessing";
};

const toGrahaKey = (planet: any): GrahaKey => String(planet) as GrahaKey;
import type { KundliViewerSession } from "../stores/kundliViewerStore";
import { patrikaMetaForNakshatraIndex as import_patrikaMetaForNakshatraIndex } from "../core/nakshatraPatrikaMeta";
import { analytics } from "../core/analytics";
import { LifeGuidancePage } from "./LifeGuidancePage";
import { saveKundli, recordDailyHit } from "../db/indexedDb";
import { saveKundliToFirestore } from "../db/firestoreDb";
import { useAppStore } from "../stores/appStore";
import { useKundliViewerStore } from "../stores/kundliViewerStore";
import KundliChart from "../components/kundli/KundliChart";
import TraditionalSouthPatrika from "../components/kundli/TraditionalSouthPatrika";
import { DashaBhuktiExplorer, LifetimeDashaBar } from "../components/kundli/DashaLifetimeChart";
import { DashaVisualization } from "../components/kundli/DashaVisualization";
import DatePicker from "../components/DatePicker";
import BirthTimePicker from "../components/BirthTimePicker";
import LocationSelector, { type SelectedLocation } from "../components/LocationSelector";
import MapLocationPicker from "../components/MapLocationPicker";
import { GokarnaKundaliTemplate } from "../components/template/GokarnaKundaliTemplate";
import Card from "../components/ui/Card";
import GrahaSpinner from "../components/ui/GrahaSpinner";
import { buildNarrativeSummary, fetchKundliNarrative, NarrativeApiError } from "../services/kundliNarrativeApi";
import { localizeNarrativeText } from "../services/localizeContent";
import { BalaVidyaSuite } from "../components/kundli/BalaVidyaSuite";
import { KundliRemedyView } from "../components/kundli/KundliRemedyView";
import { KundliRemedyPdfTemplate } from "../components/kundli/KundliRemedyPdfTemplate";
import { Kundli30DayQrCard, type KundliQrProfile } from "../components/kundli/Kundli30DayQrCard";
import QRCode from "qrcode";
import {
  generateQrPayloadByTarget,
  calculateDeterministicRhythmDay,
  getSafeProductionOrigin
} from "../features/seva/icsCalendarGenerator";
import { calculateComprehensiveDoshas, type ComprehensiveDoshaReport } from "../core/ComprehensiveDoshaEngine";
import { KundliDoshaPdfTemplate } from "../components/kundli/KundliDoshaPdfTemplate";
import { getAllPriests, saveOrUpdatePriestProfile, type PriestProfile } from "../features/seva/sevaPriestDirectory";
import type { L5 } from "../features/seva/sevaLocale";
import { generateKundliRemedyReport, type KundliRemedyDiagnosis } from "../features/remedies/kundliRemedyEngine";
import { generateKundliRemedyWithAi } from "../features/remedies/kundliRemedyAiEngine";
import { generatePDFFromElement } from "../utils/pdfGenerator";
import { formatPickerDateLocalYmd } from "../core/birthTime";
import { GOTRA_OPTIONS, gotraI18nKey } from "../data/gotras";
import { formatNavamsaPada, formatRashiAmsha, patrikaNavamshaFromDegree } from "../core/localeNumbers";
import gotrasI18n from "../data/gotrasI18n.json";
import { resolveDevoteeDisplayName } from "../utils/transliterator";
import { GRAHA_7L, NAKSHATRA_7L, RASHI_7L, toNativeDigits7L } from "../services/sampoornaMaster25Locale7L";
import { isRoughIndiaRegion } from "../core/placeTime";
import { resolvePlaceFromPincode, GERMAN_MAJOR_CITIES } from "../services/locationApi";
import { useAuthStore, SUPER_ADMIN_USERNAMES } from "../features/auth/authStore";
import { DevoteeDatabaseSearchModal } from "../components/kundli/DevoteeDatabaseSearchModal";
import type { DevoteeProfile } from "../services/devoteeSearchService";
import { SpecialDivineConsultationModal } from "../components/consultation/SpecialDivineConsultationModal";
import { KundliReadingGurukulaModal } from "../components/kundli/KundliReadingGurukulaModal";
import {
  ComicStudioExperience,
  ComicStoryPdfTemplate,
  captureComicBookPdfWithProgress,
  generateFreshStoryComicAsync,
  getBrandPack7L,
  getComicLocale,
  type ComicBookSpec
} from "../features/comic";

const parseYmdToDate = (ymd: string): Date | null => {
  if (!ymd) return null;
  const trimmed = ymd.trim();
  const m = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/.exec(trimmed);
  if (m) {
    return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12, 0, 0, 0);
  }
  const dmy = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})/.exec(trimmed);
  if (dmy) {
    return new Date(Number(dmy[3]), Number(dmy[2]) - 1, Number(dmy[1]), 12, 0, 0, 0);
  }
  const parsed = new Date(trimmed);
  return isNaN(parsed.getTime()) ? null : parsed;
};

export default function KundliPage(): JSX.Element {
  const { t, i18n } = useTranslation();
  const appLanguage = useAppStore((s) => s.language);
  const chartStyle = useAppStore((s) => s.chartStyle);
  const setChartStyle = useAppStore((s) => s.setChartStyle);
  const defaultLat = useAppStore((s) => s.defaultLat);
  const defaultLng = useAppStore((s) => s.defaultLng);
  const placeLabelStore = useAppStore((s) => s.placeLabel);
  const pincodeStore = useAppStore((s) => s.pincode);
  const setDefaultLocation = useAppStore((s) => s.setDefaultLocation);
  const narrativeConsent = useAppStore((s) => s.narrativeConsent);
  const ayanamsaModel = useAppStore((s) => s.ayanamsaModel);
  const nodeType = useAppStore((s) => s.nodeType);
  const setPage = useAppStore((s) => s.setPage);
  const pageParams = useAppStore((s) => s.pageParams);
  const kundliSession = useKundliViewerStore((s) => s.session);
  const draftInput = useKundliViewerStore((s) => s.draftInput);
  const setSession = useKundliViewerStore((s) => s.setSession);
  const clearKundliSession = useKundliViewerStore((s) => s.clearSession);
  const svgHostRef = useRef<HTMLDivElement>(null);
  const exportContainerRef = useRef<HTMLDivElement>(null);
  const traditionalExportRef = useRef<HTMLDivElement>(null);
  const dashaExportRef = useRef<HTMLDivElement>(null);
  const [activeView, setActiveView] = useState<"jataka" | "dasha" | "remedy" | "lifeguidance" | "balavidya">("jataka");
  const [dashaViewType, setDashaViewType] = useState<"grid" | "visualization">("grid");

  const [pdfLanguage, setPdfLanguage] = useState<string>(i18n.language);
  const [remedyPdfLanguage, setRemedyPdfLanguage] = useState<string>(i18n.language || "kn");
  const [isGeneratingRemedyPdf, setIsGeneratingRemedyPdf] = useState(false);
  const [aiRemedyDiagnosis, setAiRemedyDiagnosis] = useState<KundliRemedyDiagnosis | null>(null);
  const [isGeneratingRemedyAi, setIsGeneratingRemedyAi] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const initialSession = useKundliViewerStore.getState().session;
  const initialDraft = useKundliViewerStore.getState().draftInput;

  const [dynamicValues, setDynamicValues] = useState<Record<string, string>>({});
  const [isGeneratingDashaPdf, setIsGeneratingDashaPdf] = useState(false);
  const [isGeneratingPremiumBundle, setIsGeneratingPremiumBundle] = useState(false);
  const [bundleProgress, setBundleProgress] = useState(0);
  const [bundleStageText, setBundleStageText] = useState("");
  const [isPackageSelectModalOpen, setIsPackageSelectModalOpen] = useState(false);
  const [bundleModalOpen, setBundleModalOpen] = useState(false);
  const [isSpecialConsultationOpen, setIsSpecialConsultationOpen] = useState(false);
  const [packageSelectedItems, setPackageSelectedItems] = useState({
    kundli: true,
    remedy: true,
    bhavishya: true,
    dosha: true,
    qrCalendar: true,
    fiveYear: true,
    master25: true,
    balaBhavishya: true,
    comicStory: true
  });
  const [priestsList, setPriestsList] = useState<PriestProfile[]>(() => getAllPriests());
  const [selectedPriestId, setSelectedPriestId] = useState<string>("chaitanya-pandit");
  const [priestNameInput, setPriestNameInput] = useState<string>(() => {
    const p = getAllPriests().find(pr => pr.id === "chaitanya-pandit");
    return p?.name.kn || "ವೇದಮೂರ್ತಿ ಚೈತನ್ಯ ಪಂಡಿತ್";
  });
  const [priestPhoneInput, setPriestPhoneInput] = useState<string>(() => {
    const p = getAllPriests().find(pr => pr.id === "chaitanya-pandit");
    return p?.phone || "9482109844";
  });

  const [bundleDownloadedPdfs, setBundleDownloadedPdfs] = useState<{
    panchanga?: { blob: Blob; fileName: string; url: string };
    remedy?: { blob: Blob; fileName: string; url: string };
    bhavishya?: { blob: Blob; fileName: string; url: string };
    dosha?: { blob: Blob; fileName: string; url: string };
    qrCalendar?: { blob: Blob; fileName: string; url: string };
    fiveYear?: { blob: Blob; fileName: string; url: string };
    master25?: { blob: Blob; fileName: string; url: string };
    balaBhavishya?: { blob: Blob; fileName: string; url: string };
    comicStory?: { blob: Blob; fileName: string; url: string };
    zip?: { blob: Blob; fileName: string; url: string };
  } | null>(null);
  const [kundliComicBook, setKundliComicBook] = useState<ComicBookSpec | null>(null);
  const [qrCardDataUrl, setQrCardDataUrl] = useState<string>("");
  const [premiumBhavishyaPayload, setPremiumBhavishyaPayload] = useState<BhavishyaV1Payload | null>(null);
  const premiumBhavishyaPdfRef = useRef<HTMLDivElement>(null);
  const [fiveYearBundlePayload, setFiveYearBundlePayload] = useState<FiveYearPredictionPayload | null>(null);
  const fiveYearBundlePdfRef = useRef<HTMLDivElement>(null);
  const [balaBundle, setBalaBundle] = useState<PreparedBalaPdfBundle | null>(null);
  const balaPdfRef = useRef<HTMLDivElement>(null);
  const [isGeneratingBalaPdf, setIsGeneratingBalaPdf] = useState(false);
  const [balaProgress, setBalaProgress] = useState(0);
  const [balaLinkCopied, setBalaLinkCopied] = useState(false);
  const [isGeneratingMaster25Pdf, setIsGeneratingMaster25Pdf] = useState(false);
  const [master25Progress, setMaster25Progress] = useState(0);
  const [master25ProgressMsg, setMaster25ProgressMsg] = useState("");
  const [master25Payload, setMaster25Payload] = useState<SampoornaMaster25Payload | null>(null);
  const master25PdfRef = useRef<HTMLDivElement>(null);

  // Lock body scroll and listen for Escape key when modals are open
  useEffect(() => {
    if (isPackageSelectModalOpen || bundleModalOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === "Escape") {
          if (isPackageSelectModalOpen) {
            setIsPackageSelectModalOpen(false);
          } else if (bundleModalOpen && !isGeneratingPremiumBundle) {
            setBundleModalOpen(false);
          }
        }
      };
      window.addEventListener("keydown", handleKeyDown);
      return () => {
        document.body.style.overflow = originalOverflow;
        window.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [isPackageSelectModalOpen, bundleModalOpen, isGeneratingPremiumBundle]);

  const [includePriestCalendar, setIncludePriestCalendar] = useState<boolean>(
    () => initialSession?.includePriestCalendar ?? initialDraft?.includePriestCalendar ?? false
  );
  const [form, setForm] = useState<KundliInput>(() => {
    if (initialSession) return initialSession.input;
    if (initialDraft?.input) return initialDraft.input;
    return {
      name: "",
      birthDate: "",
      birthTime: "",
      latitude: defaultLat,
      longitude: defaultLng,
      gothra: "",
      gender: "Male",
      maritalStatus: undefined,
      childrenStatus: ((initialSession as any)?.input as any)?.childrenStatus ?? ((initialDraft as any)?.input as any)?.childrenStatus ?? undefined,
      pincode: pincodeStore || undefined
    };
  });
  const [result, setResult] = useState<KundliOutput | null>(() => initialSession?.result ?? null);
  const [dailyPrediction, setDailyPrediction] = useState<string>(() => initialSession?.dailyPrediction ?? "");
  const [dasha, setDasha] = useState<DashaEntry[]>(() => initialSession?.dasha ?? []);
  const [error, setError] = useState("");
  const [savedId, setSavedId] = useState("");
  const [birthDatePicker, setBirthDatePicker] = useState<Date | null>(() => {
    if (initialSession?.birthDateYmd) return parseYmdToDate(initialSession.birthDateYmd);
    if (initialDraft?.birthDateYmd) return parseYmdToDate(initialDraft.birthDateYmd);
    return null;
  });
  const [birthTimeHm, setBirthTimeHm] = useState<string>(() => initialSession?.birthTimeHm ?? initialDraft?.birthTimeHm ?? "");
  const [locationCore, setLocationCore] = useState<string>(() => initialSession?.placeLabel ?? initialDraft?.placeLabel ?? placeLabelStore);
  const [homePlaceName, setHomePlaceName] = useState<string>(() => initialSession?.homePlaceName ?? initialDraft?.homePlaceName ?? "");
  const [mapOpen, setMapOpen] = useState(false);
  const [narrative, setNarrative] = useState("");
  const [narrativeLoading, setNarrativeLoading] = useState(false);
  const [narrativeError, setNarrativeError] = useState("");

  const combineUniquePlaceLabel = (homePlace: string, core: string): string => {
    const parts = [homePlace, core]
      .flatMap((chunk) => (chunk || "").split(/[·•]+/))
      .map((s) => s.trim())
      .filter(Boolean);
    const ordered: string[] = [];
    const seen = new Set<string>();
    for (const part of parts) {
      const baseKey = part.replace(/\s*\([^)]*\)\s*$/, "").toLowerCase().trim();
      if (!seen.has(baseKey)) {
        seen.add(baseKey);
        ordered.push(part);
      } else {
        const idx = ordered.findIndex((x) => x.replace(/\s*\([^)]*\)\s*$/, "").toLowerCase().trim() === baseKey);
        if (idx >= 0 && /\(\d{4,}\)/.test(part) && !/\(\d{4,}\)/.test(ordered[idx])) {
          ordered[idx] = part;
        }
      }
    }
    return ordered.join(" · ");
  };

  const placeDisplay = useMemo(
    () => combineUniquePlaceLabel(homePlaceName, locationCore),
    [homePlaceName, locationCore]
  );

  const [activePreviewTab, setActivePreviewTab] = useState<"marriage" | "children">("marriage");

  // Dynamic Real-Time Narrations updating immediately on option selection (3 paragraphs, 5-6 lines each)
  const liveMarriageNarration = useMemo(() => {
    const lagnaIdx = result?.lagnaRashi?.index ?? 0;
    const lagnaStr = result?.lagnaRashi ? pick(RASHI_L5[lagnaIdx], pdfLanguage) : pick(RASHI_L5[0], pdfLanguage);
    const moonIdx = result?.moonSign?.index ?? 3;
    const moonStr = pick(RASHI_L5[moonIdx], pdfLanguage);
    const birthDateYmd = birthDatePicker ? format(birthDatePicker, "yyyy-MM-dd") : (form.birthDate || "1993-03-16");
    const age = ageDecimalYearsAt(birthDateYmd, birthTimeHm || form.birthTime || "01:40", form.latitude || 14.5479, form.longitude || 74.3187, new Date());
    const currentBhuktiData = result ? findBhuktiAtAge(result, age) : null;
    const mahaLord = currentBhuktiData?.maha?.planet ? toGrahaKey(currentBhuktiData.maha.planet) : null;
    const bhuktiLord = currentBhuktiData?.bhukti ? toGrahaKey(currentBhuktiData.bhukti) : null;
    const dashaName = mahaLord && GRAHA_L5[mahaLord] ? pick(GRAHA_L5[mahaLord], pdfLanguage) : "Dasha";
    const bhuktiName = bhuktiLord && GRAHA_L5[bhuktiLord] ? pick(GRAHA_L5[bhuktiLord], pdfLanguage) : "Bhukti";
    const userGender = form.gender === "Female" ? "Female" : "Male";
    const status = (form.maritalStatus === "married" || form.maritalStatus === "unmarried" || form.maritalStatus === "general") ? form.maritalStatus : "general";
    return buildPersonalizedMarriageText(pdfLanguage, lagnaStr, moonStr, status as any, lagnaIdx, dashaName, bhuktiName, userGender);
  }, [result, pdfLanguage, form.maritalStatus, birthDatePicker, form.birthDate, birthTimeHm, form.birthTime, form.latitude, form.longitude, form.gender]);

  const liveChildrenNarration = useMemo(() => {
    const lagnaIdx = result?.lagnaRashi?.index ?? 0;
    const birthDateYmd = birthDatePicker ? format(birthDatePicker, "yyyy-MM-dd") : (form.birthDate || "1993-03-16");
    const age = ageDecimalYearsAt(birthDateYmd, birthTimeHm || form.birthTime || "01:40", form.latitude || 14.5479, form.longitude || 74.3187, new Date());
    const currentBhuktiData = result ? findBhuktiAtAge(result, age) : null;
    const mahaLord = currentBhuktiData?.maha?.planet ? toGrahaKey(currentBhuktiData.maha.planet) : null;
    const bhuktiLord = currentBhuktiData?.bhukti ? toGrahaKey(currentBhuktiData.bhukti) : null;
    const dashaName = mahaLord && GRAHA_L5[mahaLord] ? pick(GRAHA_L5[mahaLord], pdfLanguage) : "Dasha";
    const bhuktiName = bhuktiLord && GRAHA_L5[bhuktiLord] ? pick(GRAHA_L5[bhuktiLord], pdfLanguage) : "Bhukti";
    const status = (form.childrenStatus === "has_children" || form.childrenStatus === "no_children" || form.childrenStatus === "general") ? form.childrenStatus : "general";
    return buildPersonalizedChildrenText(pdfLanguage, status as any, lagnaIdx, dashaName, bhuktiName);
  }, [result, pdfLanguage, form.childrenStatus, birthDatePicker, form.birthDate, birthTimeHm, form.birthTime, form.latitude, form.longitude]);

  // Synchronize dynamic parameters injected by AI Pet or deep link
  useEffect(() => {
    if (pageParams?.tab && ["jataka", "dasha", "remedy", "lifeguidance", "balavidya"].includes(pageParams.tab)) {
      setActiveView(pageParams.tab as any);
    }
    if (pageParams?.name) {
      setForm((prev) => ({ ...prev, name: pageParams.name }));
    }
    if (pageParams?.date || pageParams?.dob) {
      const dStr = pageParams.date || pageParams.dob;
      const d = parseYmdToDate(dStr);
      if (d) {
        setBirthDatePicker(d);
        setForm((prev) => ({ ...prev, birthDate: dStr }));
      }
    }
    if (pageParams?.tob || pageParams?.time) {
      const tStr = pageParams.tob || pageParams.time;
      setBirthTimeHm(tStr);
      setForm((prev) => ({ ...prev, birthTime: tStr }));
    }
    if (pageParams?.city || pageParams?.location) {
      const cStr = pageParams.city || pageParams.location;
      setLocationCore(cStr);
      setHomePlaceName(cStr);
    }
    if (pageParams?.lang) {
      setPdfLanguage(pageParams.lang);
      setRemedyPdfLanguage(pageParams.lang);
    }
    if (pageParams?.offer === "family-pack" && pageParams?.relation && !pageParams?.name) {
      setResult(null);
      setForm((prev) => ({
        ...prev,
        name: "",
      }));
    }
  }, [pageParams]);

  useEffect(() => {
    const target = pageParams?.lang || appLanguage || i18n.language || "kn";
    setPdfLanguage(target);
    setRemedyPdfLanguage(target);
  }, [pageParams, appLanguage, i18n.language]);

  const pushPlaceToStore = (lat: number, lng: number, core: string, pin?: string) => {
    const label = combineUniquePlaceLabel(homePlaceName, core);
    void setDefaultLocation(lat, lng, label, pin && /^\d{6}$/.test(pin) ? pin : "");
  };

  const currentUser = useAuthStore((s) => s.currentUser);
  const role = useAuthStore((s) => s.role);
  const isSuperAdminOrBaggona = useMemo(() => {
    return Boolean(
      role === "superadmin" ||
      role === "priest" ||
      currentUser?.toLowerCase() === "baggona" ||
      (currentUser && SUPER_ADMIN_USERNAMES.some((u) => u.toLowerCase() === currentUser.toLowerCase() || u === currentUser))
    );
  }, [role, currentUser]);

  const [isDevoteeSearchModalOpen, setIsDevoteeSearchModalOpen] = useState(false);
  const [isGurukulaModalOpen, setIsGurukulaModalOpen] = useState(false);
  const [devoteeAutoFillToast, setDevoteeAutoFillToast] = useState<string>("");

  const handleOpenGurukulaPage = () => {
    if (result) {
      const activeSession = {
        name: form.name || (pdfLanguage === "kn" ? "ಜಾತಕರು" : "Devotee"),
        birthDate: birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : form.birthDate,
        birthTime: birthTimeHm.trim(),
        latitude: form.latitude,
        longitude: form.longitude,
        gender: form.gender
      };
      try {
        localStorage.setItem("baggona_gurukula_active_kundli", JSON.stringify(activeSession));
      } catch (e) {
        console.warn("Storage error:", e);
      }
    }
    useAppStore.getState().setPage("gurukula");
  };

  const handleSelectDevoteeFromDb = (devotee: DevoteeProfile) => {
    setIsDevoteeSearchModalOpen(false);

    // 1. Parse birth date
    const parsedDate = parseYmdToDate(devotee.birthDate);
    if (parsedDate) {
      setBirthDatePicker(parsedDate);
    }

    // 2. Format birth time (ensure HH:mm format for validation)
    let formattedTime = (devotee.birthTime || "").trim();
    const timeMatch = formattedTime.match(/(\d{1,2}):(\d{2})/);
    if (timeMatch) {
      formattedTime = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
    }
    setBirthTimeHm(formattedTime);

    // 3. Set place & coordinates
    const lat = devotee.latitude || defaultLat;
    const lng = devotee.longitude || defaultLng;
    const pin = devotee.pincode && /^\d{6}$/.test(devotee.pincode) ? devotee.pincode : undefined;
    const place = devotee.placeName || locationCore;

    setLocationCore(place);
    setHomePlaceName("");
    pushPlaceToStore(lat, lng, place, pin);

    if (pin) {
      lastResolvedPinRef.current = pin;
    }

    // 4. Gotra matching against GOTRA_OPTIONS
    let matchedGotra = devotee.gothra?.trim() || "";
    if (matchedGotra) {
      const found = GOTRA_OPTIONS.find((g) => g.toLowerCase() === matchedGotra.toLowerCase());
      if (found) {
        matchedGotra = found;
      }
    }

    // 5. Update form state
    setForm((f) => ({
      ...f,
      name: devotee.name,
      birthDate: parsedDate ? formatPickerDateLocalYmd(parsedDate) : devotee.birthDate,
      birthTime: formattedTime,
      latitude: lat,
      longitude: lng,
      pincode: pin,
      gothra: matchedGotra,
      gender: (devotee.gender as any) || "Male",
      maritalStatus: (devotee.maritalStatus as any) || undefined
    }));

    // 6. Toast feedback
    const isKnLang = Boolean(i18n?.language?.startsWith("kn"));
    const msg = isKnLang
      ? `✅ ${devotee.name} ಅವರ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ.`
      : `✅ Filled details for ${devotee.name}.`;
    setDevoteeAutoFillToast(msg);
    setTimeout(() => setDevoteeAutoFillToast(""), 8000);

    // 7. Smoothly scroll to the top of the form so the filled details & Generate button are in clear view
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") {
      try {
        window.scrollTo({ top: 0, behavior: "smooth" });
      } catch {}
    }
  };

  const [pinResolving, setPinResolving] = useState(false);
  const pinResolveGen = useRef(0);
  const [locationEpoch, setLocationEpoch] = useState(0);
  const lastResolvedPinRef = useRef<string>(kundliSession?.input?.pincode || initialDraft?.input?.pincode || "");

  /** When PIN changes, resolve village + lat/lng immediately without wiping form fields or resetting chart. */
  useEffect(() => {
    const pin = form.pincode?.trim() ?? "";
    if (!/^[1-9]\d{5}$/.test(pin)) {
      setPinResolving(false);
      return;
    }
    if (pin === lastResolvedPinRef.current) {
      return;
    }
    const gen = ++pinResolveGen.current;
    setLocationEpoch((e) => e + 1);
    setPinResolving(true);
    setLocationCore(`${pin} · ${t("location.loading")}`);
    void resolvePlaceFromPincode(pin)
      .then((place) => {
        if (gen !== pinResolveGen.current) return;
        if (!place) {
          if (typeof navigator !== "undefined" && !navigator.onLine) {
            const fallbackCore = "Gokarna (581326)";
            setForm((f) => ({
              ...f,
              latitude: 14.5479,
              longitude: 74.3188,
              pincode: "581326"
            }));
            setLocationCore(fallbackCore);
            lastResolvedPinRef.current = "581326";
            void setDefaultLocation(
              14.5479,
              74.3188,
              combineUniquePlaceLabel(homePlaceName, fallbackCore),
              "581326"
            );
            return;
          }
          setLocationCore(`${pin} · ${t("location.pinNotFound")}`);
          return;
        }
        const core = `${place.villageName} (${place.pincode})`;
        setForm((f) => ({
          ...f,
          latitude: place.lat,
          longitude: place.lng,
          pincode: place.pincode
        }));
        setLocationCore(core);
        lastResolvedPinRef.current = place.pincode;
        void setDefaultLocation(
          place.lat,
          place.lng,
          combineUniquePlaceLabel(homePlaceName, core),
          place.pincode
        );
      })
      .catch(() => {
        if (gen !== pinResolveGen.current) return;
        if (typeof navigator !== "undefined" && !navigator.onLine) {
          const fallbackCore = "Gokarna (581326)";
          setForm((f) => ({
            ...f,
            latitude: 14.5479,
            longitude: 74.3188,
            pincode: "581326"
          }));
          setLocationCore(fallbackCore);
          lastResolvedPinRef.current = "581326";
          void setDefaultLocation(
            14.5479,
            74.3188,
            combineUniquePlaceLabel(homePlaceName, fallbackCore),
            "581326"
          );
          return;
        }
        setLocationCore(`${pin} · ${t("location.pinNotFound")}`);
      })
      .finally(() => {
        if (gen === pinResolveGen.current) setPinResolving(false);
      });
  }, [form.pincode, setDefaultLocation, t]);

  const birthTimeZoneHint = useMemo(() => {
    const pin = form.pincode?.trim() ?? "";
    if (/^[1-9]\d{5}$/.test(pin) || isRoughIndiaRegion(form.latitude, form.longitude)) {
      return t("kundli.birthTimeIst");
    }
    return t("kundli.birthTimeLocal");
  }, [form.pincode, form.latitude, form.longitude, t]);

  /** Restore chart from session when store changes (e.g. returning to tab or sub-module navigation). */
  useEffect(() => {
    if (kundliSession) {
      lastResolvedPinRef.current = kundliSession.input.pincode || "";
      setForm(kundliSession.input);
      setResult(kundliSession.result);
      const bd = parseYmdToDate(kundliSession.birthDateYmd);
      if (bd) setBirthDatePicker(bd);
      setBirthTimeHm(kundliSession.birthTimeHm);
      const cleanedHome = (kundliSession.homePlaceName || "").trim();
      const restoredCore = combineUniquePlaceLabel("", kundliSession.placeLabel || "");
      setHomePlaceName(cleanedHome && restoredCore.toLowerCase().includes(cleanedHome.toLowerCase().replace(/\s*\([^)]*\)\s*$/, "")) ? "" : cleanedHome);
      setLocationCore(restoredCore);
      setDasha(kundliSession.dasha);
      setDailyPrediction(kundliSession.dailyPrediction);
      if (kundliSession.includePriestCalendar !== undefined) {
        setIncludePriestCalendar(kundliSession.includePriestCalendar);
      }
    }
  }, [kundliSession]);

  /** Persist draft inputs so unexpected browser refresh or incoming phone call doesn't wipe in-progress form inputs. */
  useEffect(() => {
    if (result) return;
    const ymd = birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : "";
    if (!form.name && !ymd && !birthTimeHm && !form.pincode) return;
    useKundliViewerStore.getState().setDraftInput({
      input: form,
      birthDateYmd: ymd,
      birthTimeHm,
      homePlaceName,
      placeLabel: locationCore,
      includePriestCalendar
    });
  }, [result, form, birthDatePicker, birthTimeHm, homePlaceName, locationCore, includePriestCalendar]);

  const [dictatingField, setDictatingField] = useState<"name" | "gothra" | "date" | "time" | null>(null);
  const startDictation = (field: "name" | "gothra" | "date" | "time") => {
    // @ts-ignore
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Speech recognition is not supported in this browser. Try Chrome or Safari.");
      return;
    }
    const recognition = new SpeechRecognition();
    // Default to Kannada if selected, else English (India) to catch Indian names/accents
    recognition.lang = i18n.language.startsWith('kn') ? 'kn-IN' : 'en-IN';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setDictatingField(field);
    recognition.onend = () => setDictatingField(null);
    recognition.onerror = () => setDictatingField(null);

    recognition.onresult = (event: any) => {
      const text = event.results[0][0].transcript.toLowerCase();
      console.log(`Dictated for ${field}:`, text);
      
      if (field === "name") {
        let foundName = text.trim();
        const nameMatch = text.match(/(?:name(?:\s+is)?|hesaru|ಹೆಸರು)\s+([a-z\u0C80-\u0CFF]+)/i);
        if (nameMatch) foundName = nameMatch[1];
        setForm(f => ({ ...f, name: foundName.charAt(0).toUpperCase() + foundName.slice(1) }));
        return;
      }
      
      if (field === "gothra") {
        let foundGothra = text.trim();
        const gothraMatch = text.match(/(?:gothra|ಗೋತ್ರ)\s+([a-z\u0C80-\u0CFF]+)|([a-z\u0C80-\u0CFF]+)\s+(?:gothra|ಗೋತ್ರ)/i);
        if (gothraMatch) foundGothra = gothraMatch[1] || gothraMatch[2];
        setForm(f => ({ ...f, gothra: foundGothra.charAt(0).toUpperCase() + foundGothra.slice(1) }));
        return;
      }

      if (field === "date") {
        let foundDate: Date | null = null;
        const knMonths = ["ಜನವರಿ", "ಫೆಬ್ರವರಿ", "ಮಾರ್ಚ್", "ಏಪ್ರಿಲ್", "ಮೇ", "ಜೂನ್", "ಜುಲೈ", "ಆಗಸ್ಟ್", "ಸೆಪ್ಟೆಂಬರ್", "ಅಕ್ಟೋಬರ್", "ನವೆಂಬರ್", "ಡಿಸೆಂಬರ್"];
        const enMonths = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december", "jan", "feb", "mar", "apr", "aug", "sep", "sept", "oct", "nov", "dec"];
        
        let realMonth = -1;
        for (let i = 0; i < knMonths.length; i++) {
          if (text.includes(knMonths[i])) { realMonth = i; break; }
        }
        if (realMonth === -1) {
          for (let i = 0; i < enMonths.length; i++) {
            if (text.includes(enMonths[i])) {
              realMonth = new Date(Date.parse(enMonths[i] +" 1, 2012")).getMonth();
              break;
            }
          }
        }

        if (realMonth !== -1) {
          const yearMatch = text.match(/\b(19|20)\d{2}\b/);
          const dayMatch = text.match(/\b(1st|2nd|3rd|\d{1,2}(th)?)\b/);
          
          if (yearMatch && dayMatch) {
            const dayNum = parseInt(dayMatch[0].replace(/\D/g, ''), 10);
            const yearNum = parseInt(yearMatch[0], 10);
            if (dayNum >= 1 && dayNum <= 31) {
              foundDate = new Date(yearNum, realMonth, dayNum, 12, 0, 0, 0);
            }
          }
        }
        if (foundDate) setBirthDatePicker(foundDate);
        return;
      }

      if (field === "time") {
        let foundTime = "";
        const pat1 = /(ಬೆಳಿಗ್ಗೆ|ಮಧ್ಯಾಹ್ನ|ಸಂಜೆ|ರಾತ್ರಿ|am|pm)\s*(\d{1,2})(?:\s*:?\s*|\s+)(\d{2})?/i;
        const pat2 = /\b(\d{1,2})(?:\s*:?\s*|\s+)(\d{2})?\s*(ಬೆಳಿಗ್ಗೆ|ಮಧ್ಯಾಹ್ನ|ಸಂಜೆ|ರಾತ್ರಿ|am|pm)/i;
        const pat3 = /\b(\d{1,2}):(\d{2})\b/i;

        let match = text.match(pat1);
        let hr = 0, mn = 0, marker = "";
        if (match) {
            marker = match[1].toLowerCase();
            hr = parseInt(match[2], 10);
            mn = match[3] ? parseInt(match[3], 10) : 0;
        } else {
            match = text.match(pat2);
            if (match) {
                hr = parseInt(match[1], 10);
                mn = match[2] ? parseInt(match[2], 10) : 0;
                marker = match[3].toLowerCase();
            } else {
                match = text.match(pat3);
                if (match) {
                    hr = parseInt(match[1], 10);
                    mn = parseInt(match[2], 10);
                }
            }
        }

        if (match) {
          const normMarker = marker.trim().toLowerCase();
          if (normMarker === "ರಾತ್ರಿ" || normMarker === "night") {
            if (hr === 12) {
              hr = 0; // "ರಾತ್ರಿ 12:45" -> 00:45 (Midnight)
            } else if (hr >= 1 && hr <= 3) {
              hr = hr; // 01:00 - 03:59 (AM)
            } else if (hr >= 4 && hr < 12) {
              hr += 12; // 16:00 - 23:59 (PM)
            }
          } else if (normMarker === "ಮಧ್ಯಾಹ್ನ" || normMarker === "afternoon" || normMarker === "ಸಂಜೆ" || normMarker === "evening" || normMarker === "pm") {
            if (hr < 12) hr += 12;
          } else if (normMarker === "ಬೆಳಿಗ್ಗೆ" || normMarker === "ಬೆಳಗ್ಗೆ" || normMarker === "morning" || normMarker === "am") {
            if (hr === 12) hr = 0;
          }
          
          if (hr >= 0 && hr <= 23 && mn >= 0 && mn <= 59) {
            foundTime = `${hr.toString().padStart(2, '0')}:${mn.toString().padStart(2, '0')}`;
          }
        }
        if (foundTime) setBirthTimeHm(foundTime);
      }
    };

    recognition.start();
  };

  /** Sync default place from settings when no active chart session (skip while PIN is resolving or if user entered a PIN). */
  useEffect(() => {
    if (kundliSession || pinResolving) return;
    const pin = form.pincode?.trim() ?? "";
    if (pin.length > 0) return;
    if (form.latitude !== defaultLat || form.longitude !== defaultLng) return;
    setLocationCore((prev) => (prev ? prev : placeLabelStore));
  }, [kundliSession, pinResolving, form.pincode, defaultLat, defaultLng, placeLabelStore]);

  const onGenerate = async () => {
    if (!form.name || !birthDatePicker || !birthTimeHm.trim()) {
      setError(t("kundli.requiredFields"));
      return;
    }
    if (!/^\d{1,2}:\d{2}$/.test(birthTimeHm.trim())) {
      setError(t("kundli.requiredFields"));
      return;
    }
    let pin = form.pincode?.trim() || "";
    let lat = form.latitude;
    let lng = form.longitude;
    const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

    if (!pin || !/^[1-9]\d{5}$/.test(pin)) {
      if (isOffline) {
        pin = "581326";
        lat = 14.5479;
        lng = 74.3188;
      } else {
        setError(t("kundli.pincodeRequired"));
        return;
      }
    }

    if (isOffline && (!lat || !lng)) {
      lat = 14.5479;
      lng = 74.3188;
    }

    const birthDate = formatPickerDateLocalYmd(birthDatePicker);
    const birthTime = birthTimeHm.trim();
    const payload: KundliInput = {
      ...form,
      latitude: lat,
      longitude: lng,
      pincode: pin,
      birthDate,
      birthTime
    };

    setError("");
    const output = await calculateKundliWithPlaceSun(payload, { ayanamsaModel, nodeType });
    setResult(output);
    const birthCtx = {
      birthDate,
      birthTime,
      latitude: form.latitude,
      longitude: form.longitude,
      ayanamsaModel
    };
    const dp = getDailyPrediction(output, new Date(), t, form.name, birthCtx);
    const dashaTimeline = generateDashaTimeline(output);
    const predText = [dp.summary, dp.dashaLine, dp.timingLine].filter(Boolean).join("\n\n");
    setDailyPrediction(predText);
    setDasha(dashaTimeline);
    setSession({
      result: output,
      input: payload,
      birthDateYmd: birthDate,
      birthTimeHm: birthTime,
      homePlaceName,
      placeLabel: combineUniquePlaceLabel(homePlaceName, locationCore),
      dasha: dashaTimeline,
      dailyPrediction: predText,
      includePriestCalendar
    });
    try {
      localStorage.setItem("baggona_kundli_session", JSON.stringify({
        name: form.name,
        birthDate: birthDate,
        birthTime: birthTime,
        gender: form.gender,
        maritalStatus: form.maritalStatus,
        nakshatraIndex: output.planets.find(p => p.name === "Moon")?.nakshatra.index,
        rashiIndex: output.planets.find(p => p.name === "Moon")?.rashi.index,
        pincode: form.pincode,
        latitude: form.latitude,
        longitude: form.longitude,
        includePriestCalendar
      }));
    } catch {
      // Ignore
    }
    const id = await saveKundli(payload, output);
    setSavedId(id);
    setNarrative("");
    setNarrativeError("");
    await analytics.track("kundli_generated");
    await recordDailyHit();

    // Cloud Firestore Sync with Discrete Columns
    const moonPlanet = output.planets.find((p) => p.name === "Moon");
    const nakshatraName = moonPlanet?.nakshatra?.english || "Ashwini";
    const nakshatraKn = moonPlanet?.nakshatra?.sanskrit || "";

    void saveKundliToFirestore({
      id,
      userId: "priest_shreeram",
      priestName: "Shreeram Pandit",
      name: payload.name || "Devotee",
      gender: payload.gender || form.gender,
      maritalStatus: payload.maritalStatus || form.maritalStatus,
      birthDate: payload.birthDate,
      birthTime: payload.birthTime,
      placeName: placeLabelStore || "Custom Location",
      latitude: payload.latitude,
      longitude: payload.longitude,
      pincode: payload.pincode,
      gothra: payload.gothra?.trim() || undefined,
      rashi: output.moonSign.english,
      rashiSanskrit: output.moonSign.sanskrit,
      nakshatra: nakshatraName,
      nakshatraSanskrit: nakshatraKn,
      pada: output.moonPada,
      lagnaRashi: output.lagnaRashi.english,
      sunSign: output.sunSign.english,
      planetsSummary: output.planets.map((pl) => ({
        name: pl.name,
        degree: pl.degree,
        rashi: pl.rashi.english,
        house: pl.house,
        isRetrograde: pl.isRetrograde
      })),
      kundliData: output,
      createdAt: new Date().toISOString()
    });
  };

  const summaryText = useMemo(() => {
    if (!result) return "";
    return t("kundli.shareSummary", {
      name: form.name,
      lagna: t(`rashis.${result.lagnaRashi.sanskrit}` as "rashis.Mesha"),
      moon: t(`rashis.${result.moonSign.sanskrit}` as "rashis.Mesha")
    });
  }, [form.name, result, t]);

  const chartYogas = useMemo(
    () => (result ? chartYogasWithPolarity(result) : []),
    [result]
  );

  const traditionalData = useMemo(() => {
    if (!birthDatePicker || !birthTimeHm.trim()) return null;
    return calculateTraditionalBaggona(
      birthDatePicker ? format(birthDatePicker, 'yyyy-MM-dd') : "",
      birthTimeHm,
      form.latitude,
      form.longitude,
      ayanamsaModel,
      form.pincode
    );
  }, [birthDatePicker, birthTimeHm, form.latitude, form.longitude, ayanamsaModel, form.pincode]);

  const isDayBirthComputed = useMemo(() => {
    if (!birthDatePicker) return true;
    const h = birthDatePicker.getHours();
    const m = birthDatePicker.getMinutes();
    const birthMins = h * 60 + m;

    let sunriseMins = 6 * 60;
    let sunsetMins = 18 * 60;

    if (traditionalData?.sunrise && traditionalData.sunrise.includes(":")) {
      const parts = traditionalData.sunrise.split(":");
      const sh = parseInt(parts[0] || "6", 10);
      const sm = parseInt(parts[1] || "0", 10);
      if (!isNaN(sh) && !isNaN(sm)) sunriseMins = sh * 60 + sm;
    }

    if (traditionalData?.sunset && traditionalData.sunset.includes(":")) {
      const parts = traditionalData.sunset.split(":");
      const sh = parseInt(parts[0] || "18", 10);
      const sm = parseInt(parts[1] || "0", 10);
      if (!isNaN(sh) && !isNaN(sm)) sunsetMins = sh * 60 + sm;
    }

    return birthMins >= sunriseMins && birthMins < sunsetMins;
  }, [birthDatePicker, traditionalData?.sunrise, traditionalData?.sunset]);

  const gotraDisplay = useMemo(() => {
    const v = (form.gothra ?? "").trim();
    if (!v) return "";
    const key = gotraI18nKey(v);
    const label = t(key as "gotras.Vasishtha");
    return label === key ? v : label;
  }, [form.gothra, t]);

  const pdfGotraDisplay = useMemo(() => {
    const v = (form.gothra ?? "").trim();
    if (!v) return "";
    const targetSeven = normalizeSevenLang(pdfLanguage);
    const i18nTable = gotrasI18n as Record<string, Record<string, string>>;
    const clean = v.replace(/gotra|ಗೋತ್ರ|గోత్రం|கோத்திரம்|गोत्र|ഗോത്രം/gi, "").trim();
    let matched = GOTRA_OPTIONS.find(
      (opt) => opt.toLowerCase() === clean.toLowerCase() || v.toLowerCase().includes(opt.toLowerCase())
    );
    if (!matched) {
      matched = GOTRA_OPTIONS.find((opt) => {
        const entry = i18nTable[opt];
        if (!entry) return false;
        return Object.values(entry).some((val) => {
          const valClean = val.replace(/gotra|ಗೋತ್ರ|గోత్రం|கோத்திரம்|गोत्र|ഗോത്രം/gi, "").trim().toLowerCase();
          return val.toLowerCase() === v.toLowerCase() || (clean && valClean === clean.toLowerCase());
        });
      });
    }
    if (matched) {
      if (targetSeven !== "mr" && targetSeven !== "ml") {
        const key = gotraI18nKey(matched);
        const trans = t(key as "gotras.Vasishtha", { lng: targetSeven });
        if (trans && trans !== key) return trans;
      }
      const entry = i18nTable[matched];
      if (entry) {
        if (targetSeven === "mr" && entry.hi) return entry.hi;
        if (entry[targetSeven]) return entry[targetSeven];
      }
      return resolveDevoteeDisplayName(matched, targetSeven);
    }
    return resolveDevoteeDisplayName(v, targetSeven);
  }, [form.gothra, pdfLanguage, t]);

  const remedyDiagnosis = useMemo(() => {
    if (!result || !birthDatePicker || !birthTimeHm.trim()) return null;
    const input: KundliInput = {
      birthDate: formatPickerDateLocalYmd(birthDatePicker),
      birthTime: birthTimeHm.trim(),
      latitude: form.latitude,
      longitude: form.longitude,
      name: form.name || "Devotee",
      gender: form.gender,
      gothra: pdfGotraDisplay || form.gothra,
      maritalStatus: form.maritalStatus
    };
    return generateKundliRemedyReport(result, input);
  }, [result, birthDatePicker, birthTimeHm, form.latitude, form.longitude, form.name, form.gender, form.gothra, pdfGotraDisplay, form.maritalStatus]);

  const effectiveRemedyDiagnosis = aiRemedyDiagnosis || remedyDiagnosis;

  useEffect(() => {
    setAiRemedyDiagnosis(null);
  }, [result, form.maritalStatus, form.name, form.gothra, pdfGotraDisplay]);

  // Trigger AI Narration for remedies with 10 retries
  useEffect(() => {
    if (activeView !== "remedy" || !result || !remedyDiagnosis) return;
    if (aiRemedyDiagnosis?.isAiGenerated && aiRemedyDiagnosis.aiNarrationText?.[remedyPdfLanguage]) return;

    let isMounted = true;
    setIsGeneratingRemedyAi(true);

    const input: KundliInput = {
      birthDate: formatPickerDateLocalYmd(birthDatePicker!),
      birthTime: birthTimeHm.trim(),
      latitude: form.latitude,
      longitude: form.longitude,
      name: form.name || "Devotee",
      gender: form.gender,
      gothra: pdfGotraDisplay || form.gothra,
      maritalStatus: form.maritalStatus
    };

    generateKundliRemedyWithAi({
      kundli: result,
      input,
      lang: remedyPdfLanguage,
      baseDiagnosis: remedyDiagnosis,
      maxAttempts: 10
    })
      .then((enriched) => {
        if (isMounted) {
          setAiRemedyDiagnosis(enriched);
          setIsGeneratingRemedyAi(false);
        }
      })
      .catch((err) => {
        console.warn("[KundliPage] Remedy AI generation error:", err);
        if (isMounted) {
          setIsGeneratingRemedyAi(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [activeView, result, remedyDiagnosis, remedyPdfLanguage]);

  const effectiveSession: KundliViewerSession | null = useMemo(() => {
    if (result && birthDatePicker && birthTimeHm.trim()) {
      const bdYmd = formatPickerDateLocalYmd(birthDatePicker);
      const btHm = birthTimeHm.trim();
      const dashaTimeline = dasha || generateDashaTimeline(result);
      return {
        ...(kundliSession || {}),
        result,
        input: {
          ...(kundliSession?.input || {}),
          ...form,
          birthDate: bdYmd,
          birthTime: btHm,
          name: form.name || "Devotee",
          gothra: pdfGotraDisplay || form.gothra,
          latitude: form.latitude,
          longitude: form.longitude
        },
        birthDateYmd: bdYmd,
        birthTimeHm: btHm,
        homePlaceName,
        placeLabel: combineUniquePlaceLabel(homePlaceName, locationCore),
        dasha: dashaTimeline,
        dailyPrediction: dailyPrediction || "",
        includePriestCalendar
      };
    }
    return kundliSession || null;
  }, [kundliSession, result, birthDatePicker, birthTimeHm, form, pdfGotraDisplay, dasha, homePlaceName, locationCore, dailyPrediction, includePriestCalendar]);

  const handleDownloadRemedyPdf = async (langToUse?: string, overridePriestName?: string, overridePriestPhone?: string) => {
    if (overridePriestName) setPriestNameInput(overridePriestName);
    if (overridePriestPhone) setPriestPhoneInput(overridePriestPhone);
    const chosenLang = langToUse || remedyPdfLanguage || "kn";
    setRemedyPdfLanguage(chosenLang);
    setIsGeneratingRemedyPdf(true);
    try {
      let diagToUse = effectiveRemedyDiagnosis;
      if (result && birthDatePicker && birthTimeHm.trim()) {
        if (!diagToUse?.isAiGenerated || !diagToUse?.aiNarrationText?.[chosenLang]) {
          const input: KundliInput = {
            birthDate: formatPickerDateLocalYmd(birthDatePicker),
            birthTime: birthTimeHm.trim(),
            latitude: form.latitude,
            longitude: form.longitude,
            name: form.name || "Devotee",
            gender: form.gender,
            gothra: pdfGotraDisplay || form.gothra,
            maritalStatus: form.maritalStatus
          };
          diagToUse = await generateKundliRemedyWithAi({
            kundli: result,
            input,
            lang: chosenLang,
            baseDiagnosis: diagToUse,
            maxAttempts: 10
          });
          setAiRemedyDiagnosis(diagToUse);
        }
      }
      await new Promise((r) => setTimeout(r, 400));
      const safeName = (form.name || "Kundli").replace(/[^a-zA-Z0-9_\u0C80-\u0CFF]/g, "_");
      await generatePDFFromElement(
        "kundli-remedy-pdf-container",
        `${safeName}_Kundli_Remedy_Report_${chosenLang}.pdf`
      );
    } catch (err) {
      console.error("Failed to generate Kundli Remedy PDF:", err);
    } finally {
      setIsGeneratingRemedyPdf(false);
    }
  };

  const qrCardProfile: KundliQrProfile = useMemo(() => {
    const targetSeven = normalizeSevenLang(pdfLanguage);
    const moon = result?.planets.find((p: any) => p.name === "Moon");
    const moonNakIdx = moon?.nakshatra?.index ?? 0;
    const moonRashiIdx = result?.moonSign?.index ?? moon?.rashi?.index ?? 0;
    const bdYmd = effectiveSession?.birthDateYmd || (birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : form.birthDate) || "";
    const btHm = effectiveSession?.birthTimeHm || birthTimeHm.trim() || form.birthTime || "12:00";
    const lat = typeof form.latitude === "number" ? form.latitude : 14.5479;
    const lng = typeof form.longitude === "number" ? form.longitude : 74.3188;

    const ageNow = bdYmd ? ageDecimalYearsAt(bdYmd, btHm, lat, lng, new Date()) : 0;
    const activeBhuktiInfo = result ? findBhuktiAtAge(result, ageNow) : null;
    const dashaTimeline = dasha && dasha.length > 0 ? dasha : (result ? generateDashaTimeline(result) : []);
    const activeMahaPlanet = String(activeBhuktiInfo?.maha?.planet || dashaTimeline?.[0]?.planet || "");
    const activeBhuktiPlanet = String(activeBhuktiInfo?.bhukti || activeMahaPlanet);

    const locPlanet = (p: string): string => {
      if (!p) return "";
      const key = p.charAt(0).toUpperCase() + p.slice(1).toLowerCase();
      return GRAHA_7L[key]?.[targetSeven] || p;
    };

    const lagnaLabel = result?.lagnaRashi ? (RASHI_7L[result.lagnaRashi.index]?.[targetSeven] || result.lagnaRashi.english) : "";
    const moonSignLabel = result?.moonSign ? (RASHI_7L[result.moonSign.index]?.[targetSeven] || result.moonSign.english) : "";
    const moonNakLabel = moon?.nakshatra ? (NAKSHATRA_7L[moon.nakshatra.index]?.[targetSeven] || moon.nakshatra.english) : "";
    const moonPadaNum = result?.moonPada ?? 1;
    const padaWordMap: Record<SevenLang, string> = {
      kn: "ಪಾದ",
      hi: "पाद",
      mr: "चरण",
      te: "పాదం",
      ta: "பாதம்",
      ml: "പാദം",
      en: "Pada"
    };

    return {
      name: resolveDevoteeDisplayName(form.name, targetSeven),
      birthDate: bdYmd,
      birthTime: btHm,
      lagnaSign: lagnaLabel,
      lagnaSanskrit: targetSeven === "en" ? (result?.lagnaRashi?.sanskrit || "") : "",
      moonSign: moonSignLabel,
      moonSanskrit: targetSeven === "en" ? (result?.moonSign?.sanskrit || "") : "",
      moonNakshatra: moonNakLabel,
      moonPada: `${padaWordMap[targetSeven]} ${toNativeDigits7L(moonPadaNum, targetSeven)}`,
      currentMahadasha: locPlanet(activeMahaPlanet),
      currentBhukti: locPlanet(activeBhuktiPlanet),
      moonNakshatraIndex: moonNakIdx,
      moonRashiIndex: moonRashiIdx
    };
  }, [form, result, dasha, effectiveSession, pdfLanguage, birthDatePicker, birthTimeHm]);

  // Pre-generate QR Code data URL for 30-day calendar whenever profile or priest details change
  useEffect(() => {
    if (!result) return;
    try {
      const nakIdx = qrCardProfile.moonNakshatraIndex ?? 0;
      const rashiIdx = qrCardProfile.moonRashiIndex ?? 0;
      const rhythmDays = Array.from({ length: 30 }, (_, i) => {
        const d = new Date();
        d.setDate(d.getDate() + i);
        const ymd = d.toISOString().slice(0, 10);
        return calculateDeterministicRhythmDay(ymd, nakIdx, rashiIdx);
      });

      const currentPriestName = priestNameInput || "Shreeram Pandit";
      const currentPriestPhone = priestPhoneInput || "9972339362";

      const qrPayload = generateQrPayloadByTarget("google", {
        days: rhythmDays,
        lang: pdfLanguage,
        panditName: currentPriestName,
        priestPhone: currentPriestPhone,
        overrideCalendarPhone: true,
        notificationTime: "07:00",
        personName: qrCardProfile.name,
        pincode: form.pincode || "581326",
        lat: typeof form.latitude === "number" ? form.latitude : 14.54,
        lng: typeof form.longitude === "number" ? form.longitude : 74.31,
        locationName: placeDisplay || homePlaceName.trim() || locationCore || "Gokarna",
        dob: qrCardProfile.birthDate,
        tob: qrCardProfile.birthTime,
        birthNakshatraIndex: nakIdx,
        birthRashiIndex: rashiIdx
      });

      QRCode.toDataURL(qrPayload, {
        errorCorrectionLevel: "L",
        margin: 2,
        width: 320,
        color: { dark: "#78350F", light: "#FFFFFF" }
      }).then((url) => setQrCardDataUrl(url)).catch(() => {});
    } catch {
      // Ignored
    }
  }, [result, qrCardProfile, pdfLanguage, priestNameInput, priestPhoneInput, placeDisplay, homePlaceName, locationCore, form.pincode, form.latitude, form.longitude]);

  const doshaReport: ComprehensiveDoshaReport | null = useMemo(() => {
    if (!effectiveSession?.result || !effectiveSession?.input) return null;
    return calculateComprehensiveDoshas(effectiveSession.result, effectiveSession.input, new Date());
  }, [effectiveSession]);

  const resolvePriestNameForLang = (p: PriestProfile, targetLang: string): string => {
    const base = normalizeSevenLang(targetLang);
    if (base === "mr") return p.name.hi || p.name.kn || p.name.en || "";
    if (base === "ml") return resolveDevoteeDisplayName(p.name.en || p.name.kn || "", "ml");
    const langKey = base as keyof L5;
    return p.name[langKey] || p.name.kn || p.name.en || "";
  };

  const handlePriestSelect = (id: string) => {
    setSelectedPriestId(id);
    if (id === "new_priest") {
      setPriestNameInput("");
      setPriestPhoneInput("");
    } else {
      const p = priestsList.find(pr => pr.id === id);
      if (p) {
        setPriestNameInput(resolvePriestNameForLang(p, pdfLanguage));
        setPriestPhoneInput(p.phone || "");
      }
    }
  };

  const handleLanguageChange = (newLang: string) => {
    setPdfLanguage(newLang);
    setRemedyPdfLanguage(newLang);
    if (selectedPriestId !== "new_priest") {
      const p = priestsList.find(pr => pr.id === selectedPriestId);
      if (p) {
        setPriestNameInput(resolvePriestNameForLang(p, newLang));
      }
    }
  };

  const savePriestToDatabase = async () => {
    const cleanName = priestNameInput.trim();
    const cleanPhone = priestPhoneInput.trim();
    if (!cleanName && !cleanPhone) return;

    try {
      const res = await saveOrUpdatePriestProfile({
        id: selectedPriestId === "new_priest" ? undefined : selectedPriestId,
        name: cleanName,
        phone: cleanPhone,
        lang: pdfLanguage
      });
      const updatedList = getAllPriests();
      setPriestsList(updatedList);
      if (res.profile?.id) {
        setSelectedPriestId(res.profile.id);
      }
    } catch (e) {
      console.warn("Failed to persist priest details:", e);
    }
  };

  const balaPortalShareUrl = useMemo(() => {
    if (!effectiveSession) return "";
    const langCode = normalizeBalaLang(pdfLanguage || i18n.language || "kn");
    return buildBalaQuestPortalUrl({
      n: form.name || effectiveSession.input.name || "Child",
      d: effectiveSession.birthDateYmd || form.birthDate || "2018-05-14",
      t: effectiveSession.birthTimeHm || form.birthTime || "08:30",
      g: form.gender === "Female" ? "F" : "M",
      l: langCode,
      lt: typeof form.latitude === "number" ? form.latitude : 14.5479,
      lg: typeof form.longitude === "number" ? form.longitude : 74.3188,
      p: homePlaceName.trim() || locationCore || "Gokarna",
      pr: priestNameInput || "Shreeram Pandit",
      pp: priestPhoneInput || "9972339362",
      sd: new Date().toISOString().slice(0, 10)
    });
  }, [effectiveSession, pdfLanguage, i18n.language, form.name, form.birthDate, form.birthTime, form.gender, form.latitude, form.longitude, homePlaceName, locationCore, priestNameInput, priestPhoneInput]);

  const handleCopyBalaPortalUrl = async () => {
    if (!balaPortalShareUrl) return;
    try {
      await navigator.clipboard.writeText(balaPortalShareUrl);
      setBalaLinkCopied(true);
      setTimeout(() => setBalaLinkCopied(false), 3000);
    } catch {
      window.prompt("Copy Locked 100-Day Child Quest Link:", balaPortalShareUrl);
    }
  };

  const handleDownloadBalaPdf = async () => {
    if (!result || !birthDatePicker || !birthTimeHm.trim() || isGeneratingBalaPdf) return;
    setIsGeneratingBalaPdf(true);
    setBalaProgress(15);
    try {
      const prepared = await prepareBalaBhavishyaData({
        session: effectiveSession,
        kundli: result,
        input: effectiveSession?.input,
        lang: pdfLanguage || i18n.language || "kn",
        placeLabel: homePlaceName.trim() || locationCore || "Gokarna",
        panditName: priestNameInput || "Shreeram Pandit",
        panditPhone: priestPhoneInput || "9972339362"
      });
      setBalaBundle(prepared);
      setBalaProgress(55);
      await new Promise((r) => setTimeout(r, 550));
      if (!balaPdfRef.current) {
        throw new Error("Child Future PDF container not mounted");
      }
      const safeName = (form.name || "Child").replace(/[^a-zA-Z0-9_\u0C80-\u0CFF]/g, "_");
      const fileName = `Baggona_Child_Future_100Day_Quest_${prepared.payload.lang}_${safeName}.pdf`;
      await captureBalaBhavishyaPdf(balaPdfRef.current, fileName, true, (pct) => setBalaProgress(pct));
    } catch (err) {
      console.error("[KundliPage] Child Future PDF error:", err);
      alert("Child Future PDF download failed. Please try again.");
    } finally {
      setIsGeneratingBalaPdf(false);
      setBalaProgress(0);
    }
  };

  const handleOpenPackageSelection = () => {
    if (!result || !birthDatePicker || !birthTimeHm.trim()) return;
    setIsPackageSelectModalOpen(true);
  };

  const comicLoc = useMemo(
    () => getComicLocale(pdfLanguage || i18n.language || "kn"),
    [pdfLanguage, i18n.language]
  );

  const comicBrandPack = useMemo(
    () => getBrandPack7L(pdfLanguage || i18n.language || "kn"),
    [pdfLanguage, i18n.language]
  );

  const comicInput: KundliInput = useMemo(() => ({
    ...(effectiveSession?.input ?? form),
    name: form.name || effectiveSession?.input?.name || "",
    birthDate: (birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : (effectiveSession?.birthDateYmd || form.birthDate)) || "1993-03-16",
    birthTime: (birthTimeHm.trim() || effectiveSession?.birthTimeHm || form.birthTime) || "12:00",
    latitude: typeof form.latitude === "number" ? form.latitude : 14.5479,
    longitude: typeof form.longitude === "number" ? form.longitude : 74.3188,
    gender: form.gender || effectiveSession?.input?.gender || "Male",
    maritalStatus: form.maritalStatus ?? effectiveSession?.input?.maritalStatus,
    childrenStatus: form.childrenStatus ?? effectiveSession?.input?.childrenStatus,
  }), [effectiveSession, form, birthDatePicker, birthTimeHm]);

  const handleConfirmPremiumBundleDownload = async () => {
    if (!result || !birthDatePicker || !birthTimeHm.trim() || isGeneratingPremiumBundle) return;

    const atLeastOne =
      packageSelectedItems.kundli ||
      packageSelectedItems.remedy ||
      packageSelectedItems.bhavishya ||
      packageSelectedItems.dosha ||
      packageSelectedItems.qrCalendar ||
      packageSelectedItems.fiveYear ||
      packageSelectedItems.master25 ||
      packageSelectedItems.balaBhavishya ||
      packageSelectedItems.comicStory;

    if (!atLeastOne) {
      alert(
        i18n.language.startsWith("kn")
          ? "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಂದು ದಾಖಲೆಯನ್ನು ಆಯ್ಕೆಮಾಡಿ."
          : "Please select at least one document to include in the package."
      );
      return;
    }

    setIsPackageSelectModalOpen(false);
    setIsGeneratingPremiumBundle(true);
    setBundleProgress(5);
    setBundleModalOpen(true);
    setBundleDownloadedPdfs(null);
    setRemedyPdfLanguage(pdfLanguage);

    // Save or update priest details in Firestore & LocalStorage if QR card is selected
    if (packageSelectedItems.qrCalendar) {
      await savePriestToDatabase();
    }

    const asciiName = resolveDevoteeDisplayName(form.name, "en") || form.name || "Devotee";
    const safeName = asciiName.replace(/[^a-zA-Z0-9_\u0900-\u0D7F]/g, "_") || "Devotee";
    const asciiPriest = resolveDevoteeDisplayName(priestNameInput, "en") || priestNameInput || "Shreeram_Pandit";
    const safePriest = asciiPriest.replace(/[^a-zA-Z0-9_\u0900-\u0D7F]/g, "_") || "Shreeram_Pandit";
    const todayStr = new Date().toISOString().slice(0, 10);
    const langNames: Record<string, string> = { kn: "Kannada", mr: "Marathi", ta: "Tamil", te: "Telugu", hi: "Hindi", ml: "Malayalam", en: "English" };
    const langName = langNames[pdfLanguage] || "Kannada";
    const rawBundleLang = ((pdfLanguage || i18n.language || "kn").slice(0, 2)).toLowerCase();
    const bundleSixLang: SixLang = (rawBundleLang === "ml" ? "en" : ["kn", "hi", "mr", "te", "ta", "en"].includes(rawBundleLang) ? rawBundleLang : "kn") as SixLang;
    const master25Lang: SevenLang = normalizeSevenLang(rawBundleLang);

    const zip = new JSZip();
    let pdf1Blob: Blob | null = null;
    let pdf2Blob: Blob | null = null;
    let pdf3Blob: Blob | null = null;
    let pdf4Blob: Blob | null = null;
    let pdf5Blob: Blob | null = null;
    let pdf6Blob: Blob | null = null;
    let pdf7Blob: Blob | null = null;
    let pdf8Blob: Blob | null = null;
    let pdf9Blob: Blob | null = null;

    const pdf1FileName = `1_Baggona_Janana_Kundali_${langName}_${safeName}.pdf`;
    const pdf2FileName = `2_Baggona_Daivika_Parihara_${langName}_${safeName}.pdf`;
    const pdf3FileName = `3_Baggona_Divya_Bhavishya_V1_${langName}_${safeName}.pdf`;
    const pdf4FileName = `4_Baggona_Kundli_Doshas_${langName}_${safeName}.pdf`;
    const pdf5FileName = `5_Baggona_30Day_Muhurtha_QR_${langName}_${safeName}.pdf`;
    const pdf6FileName = `6_Baggona_Next_5_Years_Report_${langName}_${safeName}.pdf`;
    const pdf7FileName = `7_Baggona_Sampoorna_25_Chapters_${langName}_${safeName}.pdf`;
    const pdf8FileName = `8_Baggona_Child_Future_100Day_Quest_${langName}_${safeName}.pdf`;
    const pdf9FileName = `9_Baggona_Comic_Destiny_${langName}_${safeName}.pdf`;

    try {
      // 1. Baggona Janana Kundali & Dasha PDF
      if (packageSelectedItems.kundli) {
        setBundleProgress(15);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೧/೭ ಜನನ ಕುಂಡಲಿ ಮತ್ತು ದಶಾ-ಭುಕ್ತಿ ಪಿಡಿಎಫ್ ರಚನೆ..."
            : pdfLanguage === "hi"
            ? "1/7 जन्म कुंडली एवं दशा-भुक्ति पीडीएफ निर्माण..."
            : "1/7 Generating Baggona Janana Kundali & Dasha PDF..."
        );

        const el = traditionalExportRef.current;
        const dashaEl = dashaExportRef.current;

        setDynamicValues({});
        await new Promise(r => setTimeout(r, 100));


        if (el && dashaEl) {
          const pdf1 = await exportPanchangaWithDashaPdf(el, dashaEl, pdf1FileName.replace(/\.pdf$/, ""), false);
          pdf1Blob = pdf1.output("blob");
        } else if (el) {
          const canvas = await html2canvas(el, { scale: 2, useCORS: true, backgroundColor: "#fffdf8", logging: false });
          const pngData = canvas.toDataURL("image/jpeg", 0.75);
          const pdf = new jsPDF({ orientation: "portrait", unit: "pt", format: "a4", compress: true });
          const pageW = pdf.internal.pageSize.getWidth();
          const pageH = pdf.internal.pageSize.getHeight();
          const margin = 36;
          const drawW = pageW - margin * 2;
          const drawH = (canvas.height * drawW) / canvas.width;
          pdf.addImage(pngData, "JPEG", margin, margin, drawW, Math.min(drawH, pageH - margin * 2));
          pdf1Blob = pdf.output("blob");
        }
      }

      // 2. Daivika Parihara Remedy PDF
      if (packageSelectedItems.remedy) {
        setBundleProgress(35);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೨/೭ ದೈವಿಕ ಪರಿಹಾರ ವರದಿ ಪಿಡಿಎಫ್ ಮುದ್ರಣ (ದೈವಿಕ ನಿರೂಪಣೆ ಪರಿಶೀಲನೆ)..."
            : pdfLanguage === "hi"
            ? "2/7 दैविक परिहार रिपोर्ट पीडीएफ मुद्रण (दैविक विवरण)..."
            : "2/7 Generating Daivika Parihara Remedy Report PDF (Divine Narration)..."
        );

        setRemedyPdfLanguage(pdfLanguage);
        let diagToUse = effectiveRemedyDiagnosis;
        if (result && birthDatePicker && birthTimeHm.trim()) {
          if (!diagToUse?.isAiGenerated || !diagToUse?.aiNarrationText?.[pdfLanguage]) {
            const input: KundliInput = {
              birthDate: formatPickerDateLocalYmd(birthDatePicker),
              birthTime: birthTimeHm.trim(),
              latitude: form.latitude,
              longitude: form.longitude,
              name: form.name || "Devotee",
              gender: form.gender,
              gothra: pdfGotraDisplay || form.gothra,
              maritalStatus: form.maritalStatus
            };
            diagToUse = await generateKundliRemedyWithAi({
              kundli: result,
              input,
              lang: pdfLanguage,
              baseDiagnosis: diagToUse,
              maxAttempts: 10
            });
            setAiRemedyDiagnosis(diagToUse);
          }
        }
        await new Promise((r) => setTimeout(r, 500));

        const pdf2 = await generatePDFFromElement("kundli-remedy-pdf-container", pdf2FileName, false);
        pdf2Blob = pdf2.output("blob");
      }

      // 3. Baggona Divya Bhavishya V1 PDF
      if (packageSelectedItems.bhavishya) {
        setBundleProgress(55);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೩/೭ ಬಗ್ಗೋಣ ದಿವ್ಯ ಭವಿಷ್ಯ V1 ಸಮಗ್ರ ೧೦-ಅಧ್ಯಾಯಗಳ ಗಣನೆ..."
            : pdfLanguage === "hi"
            ? "3/7 बग्गोण दिव्य भविष्य V1 संपूर्ण १०-अध्यायों का विश्लेषण..."
            : "3/7 Preparing Baggona Divya Bhavishya V1 (10 Chapters)..."
        );

        if (!effectiveSession) throw new Error("Kundli session not available");

        const geminiKey = useAppStore.getState().geminiApiKey || "";
        const bhavishyaPayload = await prepareBhavishyaV1Data(
          effectiveSession,
          pdfLanguage,
          geminiKey,
          {
            maritalStatus: form.maritalStatus || "general",
            childrenStatus: form.childrenStatus || "general"
          },
          (progress, stageText) => {
            const scaled = 55 + Math.floor((progress / 100) * 15);
            setBundleProgress(scaled);
            setBundleStageText(stageText);
          }
        );

        setPremiumBhavishyaPayload(bhavishyaPayload);
        await new Promise(r => setTimeout(r, 1200));

        if (!premiumBhavishyaPdfRef.current) {
          throw new Error("Bhavishya PDF container not found");
        }

        setBundleProgress(70);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "ಅಧಿಕೃತ ಭವಿಷ್ಯ ಮುದ್ರಣ ಪುಟಗಳ ವಿನ್ಯಾಸ..."
            : pdfLanguage === "hi"
            ? "आधिकारिक भविष्य मुद्रण पृष्ठ निर्माण..."
            : "Rendering High-Resolution Baggona Bhavishya V1 Document..."
        );

        const pdf3 = await captureBhavishyaV1Pdf(premiumBhavishyaPdfRef.current, pdf3FileName, false, {
          payload: bhavishyaPayload,
          lang: pdfLanguage
        });
        pdf3Blob = pdf3.output("blob");
      }

      // 4. Kundli Comprehensive Doshas PDF
      if (packageSelectedItems.dosha && doshaReport) {
        setBundleProgress(78);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೪/೭ ಕುಂಡಲಿ ಸಮಗ್ರ ದೋಷಗಳ ವರದಿ ಪಿಡಿಎಫ್ ಮುದ್ರಣ..."
            : pdfLanguage === "hi"
            ? "4/7 कुंडली समग्र दोष रिपोर्ट पीडीएफ मुद्रण..."
            : "4/7 Generating Kundli Comprehensive Doshas Report PDF..."
        );

        await new Promise(r => setTimeout(r, 500));
        const pdf4 = await generatePDFFromElement("kundli-doshas-pdf-container", pdf4FileName, false);
        pdf4Blob = pdf4.output("blob");
      }

      // 5. Next 30-Day Auspicious Calendar QR Card PDF
      if (packageSelectedItems.qrCalendar) {
        setBundleProgress(88);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೫/೭ ಮುಂದಿನ 30-ದಿನಗಳ ಮುಹೂರ್ತ QR ಕಾರ್ಡ್ ಮುದ್ರಣ..."
            : pdfLanguage === "hi"
            ? "5/7 अगले ३०-दिनों का मुहूर्त क्यूआर कार्ड निर्माण..."
            : "5/7 Generating 30-Day Auspicious Calendar QR Card PDF..."
        );

        try {
          const nakIdx = qrCardProfile.moonNakshatraIndex ?? 0;
          const rashiIdx = qrCardProfile.moonRashiIndex ?? 0;
          const rhythmDays = Array.from({ length: 30 }, (_, i) => {
            const d = new Date();
            d.setDate(d.getDate() + i);
            const ymd = d.toISOString().slice(0, 10);
            return calculateDeterministicRhythmDay(ymd, nakIdx, rashiIdx);
          });

          const currentPriestName = priestNameInput || "Shreeram Pandit";
          const currentPriestPhone = priestPhoneInput || "9972339362";

          const qrPayload = generateQrPayloadByTarget("google", {
            days: rhythmDays,
            lang: pdfLanguage,
            panditName: currentPriestName,
            priestPhone: currentPriestPhone,
            overrideCalendarPhone: true,
            notificationTime: "07:00",
            personName: qrCardProfile.name,
            pincode: form.pincode || "581326",
            lat: typeof form.latitude === "number" ? form.latitude : 14.54,
            lng: typeof form.longitude === "number" ? form.longitude : 74.31,
            locationName: placeDisplay || homePlaceName.trim() || locationCore || "Gokarna",
            dob: qrCardProfile.birthDate,
            tob: qrCardProfile.birthTime,
            birthNakshatraIndex: nakIdx,
            birthRashiIndex: rashiIdx
          });

          let qrData = "";
          try {
            qrData = await QRCode.toDataURL(qrPayload, {
              errorCorrectionLevel: "L",
              margin: 2,
              width: 320,
              color: { dark: "#78350F", light: "#FFFFFF" }
            });
          } catch (qrErr) {
            console.warn("[KundliPage] QR generation fallback:", qrErr);
            const fallback = `${getSafeProductionOrigin()}/daily?action=ics&lang=${pdfLanguage}&priestPhone=${encodeURIComponent(currentPriestPhone)}`;
            qrData = await QRCode.toDataURL(fallback, { errorCorrectionLevel: "L", margin: 2, width: 320 });
          }

          setQrCardDataUrl(qrData);
        } catch (e) {
          console.error("[KundliPage] Error generating QR data URL:", e);
        }

        await new Promise(r => setTimeout(r, 600));
        const pdf5 = await generatePDFFromElement("kundli-30day-qr-container", pdf5FileName, false);
        pdf5Blob = pdf5.output("blob");
      }

      // 6. Next 5 Years Master Destiny Prediction PDF
      if (packageSelectedItems.fiveYear) {
        if (!effectiveSession) throw new Error("Kundli session not available");
        setBundleProgress(89);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೬/೭ ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭವಿಷ್ಯ ವರದಿ (5-Year Prediction) ಪಿಡಿಎಫ್ ರಚನೆ..."
            : pdfLanguage === "hi"
            ? "6/7 आगामी ५ वर्षों की भविष्य रिपोर्ट पीडीएफ निर्माण..."
            : "6/7 Generating Next 5 Years Future Prediction PDF..."
        );

        const geminiKey = useAppStore.getState().geminiApiKey || "";
        const fiveYearPayloadData = await prepare5YearPredictionData(effectiveSession, bundleSixLang, {
          geminiApiKey: geminiKey,
          onProgress: (pct, msg) => {
            setBundleProgress(89 + Math.floor((pct / 100) * 3));
            if (msg) setBundleStageText(msg);
          }
        });
        setFiveYearBundlePayload(fiveYearPayloadData);
        await new Promise((r) => setTimeout(r, 900));

        if (!fiveYearBundlePdfRef.current) {
          throw new Error("5-Year Prediction PDF container not found");
        }
        const pdf6 = await captureFiveYearPredictionPdf(
          fiveYearBundlePdfRef.current,
          pdf6FileName,
          false,
          (_pct, stageText) => {
            if (stageText) setBundleStageText(stageText);
          }
        );
        pdf6Blob = pdf6.output("blob");
      }

      // 7. Sampoorna 25-Chapter Master Booklet PDF
      if (packageSelectedItems.master25) {
        if (!effectiveSession) throw new Error("Kundli session not available");
        setBundleProgress(92);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೭/೭ ಸಂಪೂರ್ಣ ೨೫ ಅಧ್ಯಾಯಗಳ ಮಹಾ ಜಾತಕ (25 Chapters) ಪಿಡಿಎಫ್ ರಚನೆ..."
            : pdfLanguage === "hi"
            ? "7/7 संपूर्ण २५ अध्यायों की महा-जन्मकुंडली पुस्तिका निर्माण..."
            : "7/7 Generating Sampoorna 25-Chapter Master Booklet PDF..."
        );

        const m25GeminiKey = useAppStore.getState().geminiApiKey || "";
        const m25PayloadData = await prepareSampoornaMaster25Data(effectiveSession, master25Lang, {
          enableAi: true,
          geminiApiKey: m25GeminiKey,
          onProgress: (pct, msg) => {
            setBundleProgress(92 + Math.floor((pct / 100) * 3));
            if (msg) setBundleStageText(msg);
          }
        });
        setMaster25Payload(m25PayloadData);
        await new Promise((r) => setTimeout(r, 1000));

        if (!master25PdfRef.current) {
          throw new Error("Sampoorna 25-Chapter PDF container not found");
        }
        const pdf7 = await captureSampoornaMaster25Pdf(master25PdfRef.current, pdf7FileName, false, {
          payload: m25PayloadData,
          lang: master25Lang,
          onProgress: (_pct, msg) => {
            if (msg) setBundleStageText(msg);
          }
        });
        pdf7Blob = pdf7.output("blob");
      }

      // 7b. Child & Youth Future + 100-Day Quest (Ages 1m-20y)
      if (packageSelectedItems.balaBhavishya) {
        setBundleProgress(94);
        setBundleStageText(
          pdfLanguage === "kn"
            ? "೮/೮ ಬಾಲ ಭವಿಷ್ಯ ಮತ್ತು ೧೦೦ ದಿನಗಳ ಸಂಸ್ಕಾರ ಕ್ವೆಸ್ಟ್ ಸಿದ್ಧವಾಗುತ್ತಿದೆ..."
            : "Generating 8/8 Child & Youth Future + 100-Day Quest PDF..."
        );
        const preparedBala = await prepareBalaBhavishyaData({
          session: effectiveSession,
          kundli: result,
          input: effectiveSession?.input,
          lang: pdfLanguage || i18n.language || "kn",
          placeLabel: placeDisplay || homePlaceName.trim() || locationCore || "Gokarna",
          panditName: priestNameInput || "Shreeram Pandit",
          panditPhone: priestPhoneInput || "9972339362"
        });
        setBalaBundle(preparedBala);
        await new Promise((r) => setTimeout(r, 550));
        if (!balaPdfRef.current) {
          throw new Error("Child Future PDF container not found");
        }
        const pdf8 = await captureBalaBhavishyaPdf(balaPdfRef.current, pdf8FileName, false);
        pdf8Blob = pdf8.output("blob");
      }

      // 7c. Personalized Astrology Comic Story Book PDF (Fresh Non-Repeating Story)
      if (packageSelectedItems.comicStory) {
        setBundleProgress(95);
        setBundleStageText(`9/9 ${comicLoc.buttonTitle} (PDF)...`);
        const builtComic = await generateFreshStoryComicAsync(
          {
            kundli: result,
            input: comicInput,
            language: pdfLanguage || i18n.language || "kn",
            ayanamsaModel,
            geminiApiKey: useAppStore.getState().geminiApiKey || "",
            randomizeFresh: true
          },
          (prog) => {
            if (prog.stage) setBundleStageText(`9/9 ${prog.stage}`);
          }
        );
        setKundliComicBook(builtComic);
        await new Promise((r) => setTimeout(r, 450));
        const pdf9 = await captureComicBookPdfWithProgress(
          "kundli-bundle-comic-container",
          pdf9FileName,
          false,
          pdfLanguage || i18n.language || "kn",
          undefined,
          { skipAutoNotify: true }
        );
        pdf9Blob = pdf9.output("blob");
      }

      // 8. Packaging into ZIP
      setBundleProgress(96);
      setBundleStageText(
        pdfLanguage === "kn"
          ? "ಆಯ್ಕೆಮಾಡಿದ ಎಲ್ಲಾ ಪಿಡಿಎಫ್‌ಗಳನ್ನು ಜಿಪ್ ಕಡತವಾಗಿ ಸಂಯೋಜಿಸಲಾಗುತ್ತಿದೆ..."
          : pdfLanguage === "hi"
          ? "चयनित सभी आधिकारिक पीडीएफ का ज़िप बंडल तैयार हो रहा है..."
          : "Packaging selected PDFs into a single ZIP bundle..."
      );

      if (pdf1Blob) zip.file(pdf1FileName, pdf1Blob);
      if (pdf2Blob) zip.file(pdf2FileName, pdf2Blob);
      if (pdf3Blob) zip.file(pdf3FileName, pdf3Blob);
      if (pdf4Blob) zip.file(pdf4FileName, pdf4Blob);
      if (pdf5Blob) zip.file(pdf5FileName, pdf5Blob);
      if (pdf6Blob) zip.file(pdf6FileName, pdf6Blob);
      if (pdf7Blob) zip.file(pdf7FileName, pdf7Blob);
      if (pdf8Blob) {
        zip.file(pdf8FileName, pdf8Blob);
        if (balaPortalShareUrl) {
          zip.file(
            `8_Baggona_Child_100Day_Locked_Link_${safeName}.txt`,
            `Baggona 100-Day Interactive Child Quest Link (Locked to ${form.name || "Child"}):\n${balaPortalShareUrl}\n\nNote: External recipients opening this link are restricted strictly to this child's 100-Day Quest portal and cannot open other app pages without logging in.\n`
          );
        }
      }
      if (pdf9Blob) zip.file(pdf9FileName, pdf9Blob);

      const zipBlob = await zip.generateAsync({ type: "blob" });
      const zipFileName = `${safeName}_${safePriest}_${todayStr}.zip`;

      const zipUrl = URL.createObjectURL(zipBlob);
      const a = document.createElement("a");
      a.href = zipUrl;
      a.download = zipFileName;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => {
        if (document.body.contains(a)) document.body.removeChild(a);
      }, 1500);

      setBundleDownloadedPdfs({
        panchanga: pdf1Blob ? { blob: pdf1Blob, fileName: pdf1FileName, url: URL.createObjectURL(pdf1Blob) } : undefined,
        remedy: pdf2Blob ? { blob: pdf2Blob, fileName: pdf2FileName, url: URL.createObjectURL(pdf2Blob) } : undefined,
        bhavishya: pdf3Blob ? { blob: pdf3Blob, fileName: pdf3FileName, url: URL.createObjectURL(pdf3Blob) } : undefined,
        dosha: pdf4Blob ? { blob: pdf4Blob, fileName: pdf4FileName, url: URL.createObjectURL(pdf4Blob) } : undefined,
        qrCalendar: pdf5Blob ? { blob: pdf5Blob, fileName: pdf5FileName, url: URL.createObjectURL(pdf5Blob) } : undefined,
        fiveYear: pdf6Blob ? { blob: pdf6Blob, fileName: pdf6FileName, url: URL.createObjectURL(pdf6Blob) } : undefined,
        master25: pdf7Blob ? { blob: pdf7Blob, fileName: pdf7FileName, url: URL.createObjectURL(pdf7Blob) } : undefined,
        balaBhavishya: pdf8Blob ? { blob: pdf8Blob, fileName: pdf8FileName, url: URL.createObjectURL(pdf8Blob) } : undefined,
        comicStory: pdf9Blob ? { blob: pdf9Blob, fileName: pdf9FileName, url: URL.createObjectURL(pdf9Blob) } : undefined,
        zip: { blob: zipBlob, fileName: zipFileName, url: zipUrl }
      });

      setBundleProgress(100);
      setBundleStageText(
        pdfLanguage === "kn"
          ? "🎉 ಪ್ರೀಮಿಯಂ ಬಂಡಲ್ ಡೌನ್‌ಲೋಡ್ ಪೂರ್ಣಗೊಂಡಿದೆ!"
          : pdfLanguage === "hi"
          ? "🎉 प्रीमियम बंडल डाउनलोड सफलतापूर्वक पूर्ण हुआ!"
          : "🎉 Baggona Premium Bundle Ready!"
      );
    } catch (err: any) {
      console.error("Premium bundle generation failed:", err);
      alert(err?.message || "Failed to generate Premium Bundle. Please try again.");
      setBundleModalOpen(false);
    } finally {
      setIsGeneratingPremiumBundle(false);
    }
  };

  const handlePremiumDownload = handleOpenPackageSelection;

  const handleDownloadMaster25Pdf = async () => {
    if (!effectiveSession) {
      alert("Kundli session not available. Please calculate Kundli first.");
      return;
    }
    try {
      setIsGeneratingMaster25Pdf(true);
      setMaster25Progress(5);
      const validLang: SevenLang = normalizeSevenLang(pdfLanguage || i18n.language || "kn");

      setMaster25ProgressMsg(
        validLang === "kn"
          ? "೧/೪ ಜನ್ಮ ಕುಂಡಲಿ ಹಾಗೂ ಜಾತಕ ಗಣಿತ ಪರಿಶೀಲನೆ..."
          : validLang === "hi"
          ? "१/४ जन्म कुंडली एवं गणितीय सत्यापन..."
          : validLang === "mr"
          ? "१/४ जन्म कुंडली व गणितीय पडताळणी..."
          : validLang === "te"
          ? "1/4 జన్మ కుండలి మరియు గణిత పరిశీలన..."
          : validLang === "ta"
          ? "1/4 ஜாதக கணித சரிபார்ப்பு..."
          : validLang === "ml"
          ? "1/4 ജന്മകുണ്ഡലിയും ജ്യോതിഷ ഗണിതവും പരിശോധിക്കുന്നു..."
          : "1/4 Verifying natal astronomical mathematics..."
      );

      const m25GeminiKey = useAppStore.getState().geminiApiKey || "";
      const payload = await prepareSampoornaMaster25Data(effectiveSession, validLang, {
        enableAi: true,
        geminiApiKey: m25GeminiKey,
        onProgress: (pct, msg) => {
          setMaster25Progress(Math.max(5, Math.min(68, Math.round((pct / 100) * 68))));
          setMaster25ProgressMsg(msg);
        }
      });

      setMaster25Payload(payload);
      setMaster25Progress(70);
      await new Promise((r) => setTimeout(r, 600));

      if (!master25PdfRef.current) {
        throw new Error("Master 25 PDF template container not found");
      }

      const cleanDevoteeName = (form.name || "jataka")
        .trim()
        .replace(/[\/\\?%*:|"<>]/g, "")
        .replace(/\s+/g, "_");
      const slugName = cleanDevoteeName.replace(/^-+|-+$/g, "") || "jataka";
      const fileName = `baggona-sampoorna-25-master-report-${validLang.toUpperCase()}-${slugName}.pdf`;

      await captureSampoornaMaster25Pdf(master25PdfRef.current, fileName, true, {
        lang: validLang,
        payload,
        onProgress: (pct, msg) => {
          setMaster25Progress(70 + Math.floor((pct / 100) * 30));
          setMaster25ProgressMsg(msg);
        }
      });

      setMaster25Progress(100);
      setMaster25ProgressMsg(
        validLang === "kn"
          ? "🎉 ಸಂಪೂರ್ಣ ೨೫-ಅಧ್ಯಾಯಗಳ ಮಹಾ ವರದಿ ಡೌನ್‌ಲೋಡ್ ಪೂರ್ಣಗೊಂಡಿದೆ!"
          : validLang === "hi"
          ? "🎉 संपूर्ण २५-अध्यायों की महा रिपोर्ट डाउनलोड पूर्ण!"
          : validLang === "mr"
          ? "🎉 संपूर्ण २५-अध्यायांचा महा अहवाल डाउनलोड पूर्ण!"
          : validLang === "te"
          ? "🎉 సంపూర్ణ 25-అధ్యాయాల మహా నివేదిక సిద్ధమైంది!"
          : validLang === "ta"
          ? "🎉 முழுமையான 25-அத்தியாய மகா அறிக்கை தயார்!"
          : validLang === "ml"
          ? "🎉 സമ്പൂർണ്ണ 25-അധ്യായ മഹാ റിപ്പോർട്ട് ഡൗൺലോഡ് പൂർത്തിയായി!"
          : "🎉 25-Chapter Sampoorna Master Report Ready!"
      );
    } catch (err: any) {
      console.error("Failed to generate 25-Chapter Sampoorna Master Report PDF:", err);
      alert(err?.message || "Failed to generate 25-Chapter Sampoorna Master Report PDF. Please try again.");
    } finally {
      setIsGeneratingMaster25Pdf(false);
    }
  };

  const narrativeUrlConfigured = Boolean(import.meta.env.VITE_NARRATIVE_API_URL);
  const narrativeReady = narrativeConsent && narrativeUrlConfigured;

  const onDetailsAboutMe = async () => {
    if (!result || !birthDatePicker || !birthTimeHm.trim()) return;
    if (!narrativeReady) return;
    setNarrativeLoading(true);
    setNarrativeError("");
    try {
      const birthDate = formatPickerDateLocalYmd(birthDatePicker);
      const birthTime = birthTimeHm.trim();
      const body = buildNarrativeSummary({ name: form.name, birthDate, birthTime }, result, i18n.language);
      const text = await fetchKundliNarrative(body);
      const localized = await localizeNarrativeText(text, i18n.language);
      setNarrative(localized);
    } catch (e) {
      let msg = e instanceof NarrativeApiError ? e.message : (e as Error).message;
      if (e instanceof NarrativeApiError && /missing/i.test(msg)) {
        msg = t("kundli.detailsMissingUrl");
      }
      setNarrativeError(msg || t("kundli.detailsError"));
    } finally {
      setNarrativeLoading(false);
    }
  };

  const fillTestKundali = () => {
    const testDate = new Date(1993, 4, 31, 9, 25, 0);
    setForm(f => ({
      ...f,
      name: "Shreeram Pandit",
      birthDate: "1993-05-31",
      birthTime: "09:25",
      pincode: "581326",
      latitude: 14.5479,
      longitude: 74.3188,
      gothra: "Vasishtha",
      gender: "Male"
    }));
    setLocationCore("Gokarna (581326)");
    setHomePlaceName("Gokarna");
    setBirthDatePicker(testDate);
    setBirthTimeHm("09:25");
  };

  return (
    <Card>
      {!(result && birthDatePicker && birthTimeHm.trim()) ? (
        <>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-indigo-950">{t("kundli.formTitle")}</h2>
              <p className="mt-0.5 text-xs sm:text-sm text-slate-600">{t("kundli.subtitle")}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {isSuperAdminOrBaggona && (
                <button
                  type="button"
                  onClick={() => setIsDevoteeSearchModalOpen(true)}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-2xl border-2 border-amber-400/80 bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 text-slate-950 font-black text-xs sm:text-sm shadow-md hover:shadow-lg hover:brightness-105 active:scale-95 transition-all"
                  title={i18n.language.startsWith("kn") ? "ಡೇಟಾಬೇಸ್‌ನಿಂದ ಭಕ್ತರ ಹೆಸರು ಹುಡುಕಿ" : "Search Devotee from Database"}
                >
                  <span className="text-base">🏛️</span>
                  <span>
                    {i18n.language.startsWith("kn")
                      ? "ಡೇಟಾಬೇಸ್‌ನಿಂದ ಭಕ್ತರ ಹುಡುಕಾಟ"
                      : "Search Devotee from Database"}
                  </span>
                  <span className="px-1.5 py-0.5 rounded-md bg-amber-950/20 text-slate-950 text-[10px] font-black uppercase border border-amber-950/20">
                    🎙️ {i18n.language.startsWith("kn") ? "ಮೈಕ್" : "Mic"}
                  </span>
                </button>
              )}
              {import.meta.env.DEV && (
                <button
                  type="button"
                  onClick={fillTestKundali}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-amber-300 bg-amber-50 text-xs font-bold text-amber-900 hover:bg-amber-100 shadow-sm transition"
                >
                  <span>⚡</span>
                  <span>Fill Test (Shreeram Pandit)</span>
                </button>
              )}
            </div>
          </div>
          {devoteeAutoFillToast && (
            <div className="mb-3 p-2.5 sm:p-3.5 rounded-2xl border border-emerald-300 bg-emerald-50/95 text-emerald-950 text-xs sm:text-sm font-semibold flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-sm animate-fadeIn">
              <span className="flex items-center gap-2">
                <span className="text-base">✨</span>
                <span>{devoteeAutoFillToast}</span>
              </span>
              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                <button
                  type="button"
                  onClick={() => void onGenerate()}
                  className="px-3 py-1.5 rounded-xl bg-indigo-950 hover:bg-indigo-900 text-amber-200 text-xs font-black shadow-sm flex items-center gap-1.5 active:scale-95 transition"
                >
                  <span>⚡</span>
                  <span>{i18n.language.startsWith("kn") ? "ಕುಂಡಲಿ ರಚಿಸಿ" : "Create Kundali"}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDevoteeAutoFillToast("")}
                  className="text-emerald-700 hover:text-emerald-950 text-xs px-2 py-1 font-bold"
                  aria-label="Dismiss"
                >
                  ✕
                </button>
              </div>
            </div>
          )}
          {pageParams?.offer === "family-pack" && (
            <div className="mt-3 rounded-xl border-2 border-amber-400 bg-amber-50 px-3.5 py-2 text-xs font-extrabold text-amber-950 flex flex-wrap items-center justify-between gap-2 shadow-sm">
              <span>
                ★ Family Collector Bundle Active
                {pageParams.relation ? ` • Creating Hero Comic for: ${String(pageParams.relation).toUpperCase()}` : ""}
              </span>
              {pageParams.ref && (
                <span className="text-[10px] font-mono bg-white px-2 py-0.5 rounded border border-amber-300">
                  REF: {String(pageParams.ref).slice(0, 22)}
                </span>
              )}
            </div>
          )}
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            <div className="relative">
              <div className="flex justify-between items-end mb-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-900/70">{t("kundli.name")}</p>
                <div className="flex items-center gap-1.5">
                  {isSuperAdminOrBaggona && (
                    <button
                      type="button"
                      onClick={() => setIsDevoteeSearchModalOpen(true)}
                      className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300 hover:bg-amber-200 active:scale-95 transition flex items-center gap-1 shadow-2xs"
                      title={i18n.language.startsWith("kn") ? "ಡೇಟಾಬೇಸ್‌ನಿಂದ ಭಕ್ತರ ಆಯ್ಕೆ" : "Select from Devotee Database"}
                    >
                      <span>🏛️</span>
                      <span>{i18n.language.startsWith("kn") ? "ಡೇಟಾಬೇಸ್" : "Database"}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    title="Dictate Name"
                    onClick={() => startDictation("name")}
                    className={`text-xs flex items-center gap-1 font-semibold px-2 py-1 rounded-full ${dictatingField === "name" ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} transition-colors`}
                  >
                    <span role="img" aria-label="microphone">🎤</span> 
                  </button>
                </div>
              </div>
              <input
                data-testid="kundli-name-input"
                placeholder={t("kundli.name")}
                className="w-full min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-indigo-950 shadow-sm"
                value={form.name}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((f) => ({ ...f, name: v }));
                }}
              />
            </div>
            
            <div className="relative">
              <div className="flex justify-between items-end mb-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-indigo-900/70">{t("kundli.gothra")}</p>
                <button
                  type="button"
                  title="Dictate Gotra"
                  onClick={() => startDictation("gothra")}
                  className={`text-xs flex items-center gap-1 font-semibold px-2 py-1 rounded-full ${dictatingField === "gothra" ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} transition-colors`}
                >
                  <span role="img" aria-label="microphone">🎤</span> 
                </button>
              </div>
              <select
                aria-label={t("kundli.gothra")}
                className="w-full jk-touch-input min-h-[3rem] rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-base text-indigo-950 shadow-sm"
                value={form.gothra ?? ""}
                onChange={(e) => {
                  const v = e.target.value;
                  setForm((f) => ({ ...f, gothra: v }));
                }}
              >
                <option value="">{t("kundli.gotraNone")}</option>
                {GOTRA_OPTIONS.map((id) => (
                  <option key={id} value={id}>
                    {t(gotraI18nKey(id) as "gotras.Vasishtha")}
                  </option>
                ))}
              </select>
            </div>
            <div className="md:col-span-2 flex gap-4 items-center">
              <label className="text-sm font-semibold text-indigo-950 mr-2">{t("kundli.gender", "Gender")}:</label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="gender" value="Male" checked={form.gender === "Male"} onChange={() => setForm((f) => ({ ...f, gender: "Male" }))} className="text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                <span className="text-sm text-slate-700">{t("gender.male", "Male")}</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="gender" value="Female" checked={form.gender === "Female"} onChange={() => setForm((f) => ({ ...f, gender: "Female" }))} className="text-indigo-600 focus:ring-indigo-500 w-4 h-4" />
                <span className="text-sm text-slate-700">{t("gender.female", "Female")}</span>
              </label>
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-4 items-center bg-amber-50/60 p-2.5 rounded-lg border border-amber-200/50">
              <label className="text-sm font-semibold text-indigo-950 mr-1">{t("kundli.maritalStatus", "ವಿವಾಹ ಸ್ಥಿತಿ (Status)")}:</label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="maritalStatus"
                  value="married"
                  checked={form.maritalStatus === "married"}
                  onChange={() => setForm((f) => ({ ...f, maritalStatus: "married" }))}
                  className="text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">💍 {t("maritalStatus.married", "ವಿವಾಹಿತರು (Married)")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="maritalStatus"
                  value="unmarried"
                  checked={form.maritalStatus === "unmarried"}
                  onChange={() => setForm((f) => ({ ...f, maritalStatus: "unmarried" }))}
                  className="text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">🌸 {t("maritalStatus.unmarried", "ಅವಿವಾಹಿತರು (Unmarried)")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="maritalStatus"
                  value="general"
                  checked={!form.maritalStatus || form.maritalStatus === "unspecified" || form.maritalStatus === "general"}
                  onChange={() => setForm((f) => ({ ...f, maritalStatus: "general" }))}
                  className="text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">❓ {t("maritalStatus.general", "ಸಾಮಾನ್ಯ (Samanya / General)")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="maritalStatus"
                  value="separated"
                  checked={form.maritalStatus === "separated"}
                  onChange={() => setForm((f) => ({ ...f, maritalStatus: "separated" }))}
                  className="text-amber-600 focus:ring-amber-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">⚡ {t("maritalStatus.separated", "ಪ್ರತ್ಯೇಕಿತರು (Separated)")}</span>
              </label>
            </div>
            <div className="md:col-span-2 flex flex-wrap gap-4 items-center bg-emerald-50/60 p-2.5 rounded-lg border border-emerald-200/50">
              <label className="text-sm font-semibold text-emerald-950 mr-1">{t("kundli.childrenStatus", "ಸಂತಾನ ಸ್ಥಿತಿ (Children)")}:</label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="childrenStatus"
                  value="has_children"
                  checked={form.childrenStatus === "has_children"}
                  onChange={() => setForm((f) => ({ ...f, childrenStatus: "has_children" }))}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">👶 {t("childrenStatus.has_children", "ಸಂತಾನವಿದೆ / ಮಕ್ಕಳು ಇದ್ದಾರೆ (Has Children)")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="childrenStatus"
                  value="no_children"
                  checked={form.childrenStatus === "no_children"}
                  onChange={() => setForm((f) => ({ ...f, childrenStatus: "no_children" }))}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">🙏 {t("childrenStatus.no_children", "ಸಂತಾನವಿಲ್ಲ / ಮಕ್ಕಳ ನಿರೀಕ್ಷೆ (Not Has Children / Seeking Children)")}</span>
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="radio"
                  name="childrenStatus"
                  value="general"
                  checked={!form.childrenStatus || form.childrenStatus === "unspecified" || form.childrenStatus === "general"}
                  onChange={() => setForm((f) => ({ ...f, childrenStatus: "general" }))}
                  className="text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                />
                <span className="text-sm text-slate-700 font-medium">❓ {t("childrenStatus.general", "ಸಾಮಾನ್ಯ (Samanya / General)")}</span>
              </label>
            </div>

            {/* Dynamic Live Narration Preview Box for Kundli Page */}
            <div className="md:col-span-2 rounded-2xl bg-gradient-to-br from-amber-950/40 via-amber-900/30 to-amber-950/40 border border-amber-500/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/20 pb-2">
                <div className="flex items-center gap-2">
                  <span className="text-amber-400 font-black text-sm">✨</span>
                  <span className="font-bold text-xs uppercase tracking-wider text-amber-200">
                    {pdfLanguage === "kn"
                      ? "ನೇರ ನಿರೂಪಣೆ ಮುನ್ನೋಟ (Live Narration Dynamic Preview)"
                      : pdfLanguage === "hi"
                      ? "सजीव विवरण पूर्वावलोकन (Live Dynamic Preview)"
                      : pdfLanguage === "te"
                      ? "ప్రత్యక్ష కథనం ప్రివ్యూ (Live Dynamic Preview)"
                      : pdfLanguage === "ta"
                      ? "நேரடி விவரிப்பு முன்னோட்டம் (Live Dynamic Preview)"
                      : "Live Dynamic Narration Preview"}
                  </span>
                  <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                    {pdfLanguage === "kn" ? "ಆಯ್ಕೆಗೆ ತಕ್ಕಂತೆ ತಕ್ಷಣ ಬದಲಾಗುತ್ತದೆ" : "Instant On Click"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActivePreviewTab("marriage")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      activePreviewTab === "marriage"
                        ? "bg-amber-400 text-slate-950 shadow-md font-black"
                        : "bg-white/10 text-amber-200 hover:bg-white/20"
                    }`}
                  >
                    {pdfLanguage === "kn" ? "💍 ವಿವಾಹ ಅಧ್ಯಾಯ" : "💍 Marriage"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActivePreviewTab("children")}
                    className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                      activePreviewTab === "children"
                        ? "bg-amber-400 text-slate-950 shadow-md font-black"
                        : "bg-white/10 text-amber-200 hover:bg-white/20"
                    }`}
                  >
                    {pdfLanguage === "kn" ? "👶 ಸಂತಾನ ಅಧ್ಯಾಯ" : "👶 Children"}
                  </button>
                </div>
              </div>

              {/* The 3 Paragraphs (5-6 lines each) */}
              <div className="space-y-2.5 max-h-56 overflow-y-auto pr-2 font-sans text-xs sm:text-[13px] leading-relaxed">
                {(activePreviewTab === "marriage" ? liveMarriageNarration : liveChildrenNarration)
                  .split("\n\n")
                  .map((para: string, idx: number) => (
                    <div key={idx} className="bg-stone-900/80 p-3 rounded-xl border border-amber-500/30 shadow-sm text-amber-100">
                      <span className="text-[11px] font-black text-amber-400 uppercase tracking-wider block mb-1">
                        {pdfLanguage === "kn" ? `✦ ಪರಿಚ್ಛೇದ ${idx + 1} (೫-೬ ಸಾಲುಗಳು):` : `✦ Paragraph ${idx + 1} (5-6 Lines):`}
                      </span>
                      <p className="text-amber-100/90 leading-relaxed whitespace-pre-line">{para}</p>
                    </div>
                  ))}
              </div>

              <div className="flex items-center justify-between text-[11px] text-amber-300/80 pt-1 border-t border-amber-500/20">
                <span className="text-emerald-300 font-semibold">
                  ✓ {pdfLanguage === "kn" ? "ಖಚಿತ ಕನಿಷ್ಠ ೩ ಪರಿಚ್ಛೇದಗಳು (೫-೬ ಸಾಲುಗಳು)" : "Guaranteed Minimum 3 Paragraphs (5-6 Lines Each)"}
                </span>
                <span className="text-amber-200/70 text-[10px]">
                  {activePreviewTab === "marriage"
                    ? `${form.maritalStatus === "married" ? "💍 Married" : form.maritalStatus === "unmarried" ? "🌸 Unmarried" : "❓ Samanya"} Mode`
                    : `${form.childrenStatus === "has_children" ? "👶 Has Children" : form.childrenStatus === "no_children" ? "🙏 Not Has Children" : "❓ Samanya"} Mode`}
                </span>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="flex justify-between items-end mb-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-amber-900/70">{t("kundli.birthDate")}</p>
                <button
                  type="button"
                  title="Dictate Date"
                  onClick={() => startDictation("date")}
                  className={`text-xs flex items-center gap-1 font-semibold px-2 py-1 rounded-full ${dictatingField === "date" ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} transition-colors`}
                >
                  <span role="img" aria-label="microphone">🎤</span> 
                </button>
              </div>
              <DatePicker selected={birthDatePicker} onChange={setBirthDatePicker} />
            </div>
            <div className="md:col-span-2">
              <div className="flex justify-between items-end mb-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-900/70">{t("kundli.birthTime")}</p>
                <button
                  type="button"
                  title="Dictate Time"
                  onClick={() => startDictation("time")}
                  className={`text-xs flex items-center gap-1 font-semibold px-2 py-1 rounded-full ${dictatingField === "time" ? 'bg-rose-100 text-rose-600 animate-pulse' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'} transition-colors`}
                >
                  <span role="img" aria-label="microphone">🎤</span> 
                </button>
              </div>
              <BirthTimePicker value={birthTimeHm} onChange={setBirthTimeHm} zoneHint={birthTimeZoneHint} />
            </div>
            <input
              required
              aria-required
              placeholder={t("kundli.pincodePlaceholder")}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-indigo-950 shadow-sm"
              inputMode="numeric"
              maxLength={6}
              autoComplete="postal-code"
              value={form.pincode ?? ""}
              onChange={(e) => {
                const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                setForm((f) => ({ ...f, pincode: v.length ? v : undefined }));
              }}
            />
            <div className="flex min-h-11 items-center rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-800">
              {placeDisplay}
            </div>
            <input
              placeholder={t("kundli.homePlaceName")}
              className="min-h-11 rounded-xl border border-slate-200 bg-white px-3 py-2 text-indigo-950 shadow-sm md:col-span-2"
              value={homePlaceName}
              onChange={(e) => setHomePlaceName(e.target.value)}
              onBlur={() => pushPlaceToStore(form.latitude, form.longitude, locationCore, form.pincode)}
            />
          </div>
          <p className="mt-2 text-xs leading-relaxed text-slate-600">{t("kundli.pincodeHint")}</p>
          {pinResolving ? <GrahaSpinner size="sm" message={t("location.loading")} /> : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              className="jk-btn rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-indigo-950 font-medium"
              onClick={() => setMapOpen(true)}
            >
              {t("kundli.openMap")}
            </button>
            <select
              aria-label="German City Quick Select"
              className="jk-btn rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-indigo-950 font-medium cursor-pointer"
              value=""
              onChange={(e) => {
                const city = GERMAN_MAJOR_CITIES.find((c) => c.name === e.target.value);
                if (city) {
                  setForm((f) => ({ ...f, latitude: city.lat, longitude: city.lng, pincode: city.postalCode }));
                  const core = `🇩🇪 ${city.name}, Germany`;
                  setLocationCore(core);
                  setHomePlaceName(city.name);
                  pushPlaceToStore(city.lat, city.lng, core, city.postalCode);
                }
              }}
            >
              <option value="">🇩🇪 Quick German Cities (Berlin, Munich, Frankfurt...)</option>
              {GERMAN_MAJOR_CITIES.map((c) => (
                <option key={c.name} value={c.name}>
                  🇩🇪 {c.name} ({c.nameDe}) · {c.state} [PLZ {c.postalCode}]
                </option>
              ))}
            </select>
          </div>
          <div className="mt-3">
            <LocationSelector
              key={`loc-${form.pincode ?? ""}-${locationEpoch}`}
              filterPincode={form.pincode && /^\d{6}$/.test(form.pincode) ? form.pincode : undefined}
              onChange={(location: SelectedLocation) => {
                setForm((f) => ({ ...f, latitude: location.lat, longitude: location.lng, pincode: location.pincode }));
                const core = `${location.villageName} (${location.pincode})`;
                setLocationCore(core);
                pushPlaceToStore(location.lat, location.lng, core, location.pincode);
              }}
            />
          </div>
          <MapLocationPicker
            open={mapOpen}
            onClose={() => setMapOpen(false)}
            defaultLat={form.latitude}
            defaultLng={form.longitude}
            onConfirm={(lat, lng, label) => {
              setForm({ ...form, latitude: lat, longitude: lng });
              setLocationCore(label);
              pushPlaceToStore(lat, lng, label, form.pincode && /^\d{6}$/.test(form.pincode) ? form.pincode : undefined);
            }}
          />
          {error && <p className="mt-2 text-sm text-red-700">{error}</p>}

          {/* Priest Calendar Integration Checkbox (Unchecked by default) */}
          <div className="mt-4 flex items-center justify-center">
            <label className="flex items-start gap-3 p-3.5 max-w-xl w-full rounded-2xl border-2 border-amber-400 bg-amber-50/80 cursor-pointer shadow-xs hover:bg-amber-100/80 transition">
              <input
                type="checkbox"
                checked={includePriestCalendar}
                onChange={(e) => setIncludePriestCalendar(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded text-amber-700 focus:ring-amber-500 border-amber-400"
              />
              <div className="text-left flex-1">
                <span className="block text-xs font-black text-amber-950">
                  👑 {i18n.language.startsWith("kn") ? "ಪುರೋಹಿತರ ವಿಶೇಷ ಪಂಚಾಂಗ ಸೇರಿಸಿ (Include Priest Calendar & Detailed Muhurtha Timings)" : "Include Priest Calendar & Detailed Muhurtha Timings"}
                </span>
                <span className="block text-[11px] leading-snug text-amber-900/80 mt-0.5">
                  {i18n.language.startsWith("kn")
                    ? "೧೨ ದಿನ ಲಗ್ನ ಅಂತ್ಯ ಸಮಯಗಳು, ತಿಥಿ-ನಕ್ಷತ್ರ ಅಂತ್ಯ ಕಾಲಾವಧಿ, ಶ್ರಾದ್ಧ ತಿಥಿ, ಎನರ್ಜಿ ಮೀಟರ್ ಮತ್ತು ಕರ್ಮಾನುಷ್ಠಾನ ಮುಹೂರ್ತಗಳನ್ನು ಕ್ಯಾಲೆಂಡರ್ ಹಾಗೂ ಸೇವಾ ಪತ್ರದಲ್ಲಿ ಸೇರಿಸುತ್ತದೆ."
                    : "Integrates 12 Dina Lagna ending times, Tithi/Nakshatra transition timings, Shraddha tithi, energy meter, and priest duty reminders into Calendar and Seva."}
                </span>
              </div>
            </label>
          </div>

          <div className="mt-4 flex justify-center">
            <button
              type="button"
              className="jk-btn rounded-xl bg-indigo-950 px-8 py-3 text-sm font-bold tracking-wide text-white shadow-md hover:bg-indigo-900 transition-colors"
              onClick={() => void onGenerate()}
            >
              {t("kundli.generate")}
            </button>
          </div>
          {savedId && (
            <p className="mt-2 text-xs text-emerald-800">
              {t("kundli.savedPrefix")} ({savedId})
            </p>
          )}
        </>
      ) : (
        <div className="flex flex-col sm:flex-row justify-between items-center bg-indigo-50/80 p-4 rounded-2xl border border-indigo-100 shadow-sm gap-4">
          <div className="text-center sm:text-left">
            <h3 className="text-xl font-extrabold text-indigo-950 capitalize">{form.name}</h3>
            <p className="text-xs font-semibold text-slate-600 mt-1 uppercase tracking-wider">
              {birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : ""} • {birthTimeHm}
            </p>
            <p className="text-[10px] text-slate-500 mt-0.5">{placeDisplay}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              className="jk-btn rounded-xl bg-gradient-to-r from-red-600 via-amber-600 to-amber-700 hover:from-red-500 hover:to-amber-500 px-5 py-2.5 text-xs md:text-sm font-black tracking-wide text-white shadow-lg transition-all scale-100 active:scale-95 flex items-center gap-2 border border-amber-300/40"
              onClick={() => useAppStore.getState().setPage("doshas")}
            >
              <span className="text-base animate-pulse">🛡️</span>
              <span>{i18n.language.startsWith("kn") ? "ದೋಷಗಳು & ಪರಿಹಾರ (Doshas)" : "Kundli Doshas & Shanti"}</span>
              <span className="text-xs">➜</span>
            </button>
            <button
              type="button"
              className="jk-btn rounded-xl bg-amber-500 hover:bg-amber-600 px-5 py-2.5 text-xs md:text-sm font-bold tracking-wide text-neutral-950 shadow-md transition-all scale-100 active:scale-95 flex items-center gap-1.5"
              onClick={() => {
                useKundliViewerStore.getState().resetResult();
                setResult(null);
              }}
            >
              <span>✏️</span>
              <span>{i18n.language.startsWith("kn") ? "ವಿವರ ತಿದ್ದಿ (Edit Details)" : "Edit Details"}</span>
            </button>
            <button
              type="button"
              className="jk-btn rounded-xl bg-rose-500 hover:bg-rose-600 px-5 py-2.5 text-xs md:text-sm font-bold tracking-wide text-white shadow-md transition-all scale-100 active:scale-95 flex items-center gap-1.5"
              onClick={() => {
                clearKundliSession();
                setResult(null);
                setForm({
                  name: "",
                  birthDate: "",
                  birthTime: "",
                  latitude: defaultLat,
                  longitude: defaultLng,
                  gothra: "",
                  gender: "Male",
                  pincode: pincodeStore || undefined
                });
                setBirthDatePicker(null);
                setBirthTimeHm("");
                setHomePlaceName("");
                setLocationCore(placeLabelStore);
                setDasha([]);
                setDailyPrediction("");
              }}
            >
              <span>🔄</span>
              <span>{i18n.language.startsWith("kn") ? "ಹೊಸ ಜಾತಕ / ರಿಸೆಟ್ (New / Reset)" : "New Kundali / Reset"}</span>
            </button>
          </div>
        </div>
      )}
      {/* Buttons removed as per user request */}
      {/* Standalone KundliChart removed to avoid duplication with Jataka details */}
      
      {result && birthDatePicker && birthTimeHm.trim() ? (
        <div className="mt-8 space-y-6">
          {/* 🌟 Bhagyodaya Mahadarshana Life Master Dossier Banner 🌟 */}
          <div className="rounded-3xl border-2 border-amber-400 bg-gradient-to-r from-amber-950 via-slate-950 to-neutral-900 p-5 md:p-6 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3.5 text-center md:text-left">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400 bg-amber-900/60 text-3xl shadow-inner animate-pulse">
                🌟
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-300">
                  <span>✨</span>
                  <span>ವಿಶೇಷ ಜೀವನ ಸಂಜೀವಿನಿ ರಹಸ್ಯ (Exclusive Life Dossier)</span>
                </div>
                <h3 className="text-base md:text-lg font-black text-amber-200 mt-1">
                  {i18n.language.startsWith("kn") 
                    ? `ನಿಮ್ಮ ಜಾತಕದ "ಭಾಗ್ಯೋದಯ ಮಹಾದರ್ಶನ & ೧೦ ವರ್ಷಗಳ ಸುವರ್ಣ ಮೈಲಿಗಲ್ಲು" ಸಿದ್ಧವಾಗಿದೆ!`
                    : `Your "Bhagyodaya Life Dossier & 10-Year Golden Milestones" is Ready!`}
                </h3>
                <p className="text-xs text-amber-300/80 mt-0.5">
                  ಧನ ಯೋಗ, ಸಾಲ ಮುಕ್ತಿ ಕಾಲ, ವಿವಾಹ ಯೋಗ, ಆಯುರ್ ಆರೋಗ್ಯ, ದೃಷ್ಟಿ ನಿವಾರಣೆ & ಭಾಗ್ಯ ರತ್ನ
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => useAppStore.getState().setPage("bhagyodaya")}
              className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 px-6 py-3.5 text-xs font-black text-neutral-950 shadow-xl hover:scale-105 transition-all"
            >
              <span>🌟</span>
              <span>{i18n.language.startsWith("kn") ? "ಭಾಗ್ಯೋದಯ ಮಹಾದರ್ಶನ ವೀಕ್ಷಿಸಿ" : "View Bhagyodaya Dossier"}</span>
              <span>➜</span>
            </button>
          </div>

          {/* 🎓 Kundli Reading Masterclass / ಜ್ಯೋತಿಷ್ಯ ಗುರು: ಕುಂಡಲಿ ವಾಚನ ಶಿಕ್ಷಣ 🎓 */}
          {isSuperAdminOrBaggona && (
            <div className="rounded-3xl border-2 border-amber-500/80 bg-gradient-to-r from-amber-950 via-slate-950 to-amber-900 p-5 md:p-6 text-white shadow-2xl flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in ring-1 ring-amber-400/40">
              <div className="flex items-center gap-3.5 text-center md:text-left">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-amber-400 bg-amber-900/60 text-3xl shadow-inner animate-pulse">
                  🎓
                </div>
                <div>
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-300 border border-amber-400/40">
                    <span>👑</span>
                    <span>{i18n.language.startsWith("kn") ? "ಬಗ್ಗೋಣ / ಅಡ್ಮಿನ್ ವಿಶೇಷ: ಕುಂಡಲಿ ವಾಚನ ಗುರು" : "Baggona Admin Exclusive: Master Kundli Reading"}</span>
                  </div>
                  <h3 className="text-base md:text-lg font-black text-amber-200 mt-1">
                    {i18n.language.startsWith("kn")
                      ? "ಕುಂಡಲಿ ವಾಚನ ಕಲಿಯಿರಿ: ಎಲ್ಲಿ ನೋಡಬೇಕು? ಏಕೆ ಈ ಫಲ? ಮುಖತಃ ಏನು ಹೇಳಬೇಕು?"
                      : "Learn Kundli Reading: Where to Look, Astrological Why & Spoken Script"}
                  </h3>
                  <p className="text-xs text-amber-300/80 mt-0.5">
                    {i18n.language.startsWith("kn")
                      ? "ಆರಂಭದಿಂದ ಉನ್ನತ ಹಂತದವರೆಗೆ — ಲಗ್ನ, ಚಂದ್ರ, ಕೇಂದ್ರ, ತ್ರಿಕೋಣ, ಗ್ರಹ ಮೈತ್ರಿ (ಉಚ್ಚ-ನೀಚ-ಶತ್ರು-ಮಿತ್ರ), ದಶಾ ಕಾಲಚಕ್ರ ಮತ್ತು ಭಕ್ತರಿಗೆ ನುಡಿಯುವ ನಿಖರ ಮಾತುಗಳು"
                      : "From scratch to advanced — Lagna, Moon, Kendras, Trikonas, Planetary Dignity (exaltation, enemy/friend), Dasha timing & exact consultation script"}
                  </p>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-2 w-full md:w-auto shrink-0">
                <button
                  type="button"
                  onClick={handleOpenGurukulaPage}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-400 to-yellow-500 px-6 py-3.5 text-xs font-black text-slate-950 shadow-xl hover:scale-105 active:scale-95 transition-all border border-amber-200"
                >
                  <span>🎓</span>
                  <span>{i18n.language.startsWith("kn") ? "ಕುಂಡಲಿ ವಾಚನ ಕಲಿಯಿರಿ (ಪುಟ ನೋಟ)" : "Learn to Read This Kundli"}</span>
                  <span>➜</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsGurukulaModalOpen(true)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-2xl bg-slate-900/80 px-4 py-3.5 text-xs font-bold text-amber-200 hover:bg-slate-800 transition-all border border-amber-500/40"
                  title={i18n.language.startsWith("kn") ? "ಪಾಪ್-ಅಪ್ ರೂಪದಲ್ಲಿ ತೆರೆಯಿರಿ" : "Open in Pop-up Modal"}
                >
                  <span>🪟</span>
                  <span>{i18n.language.startsWith("kn") ? "ಪಾಪ್-ಅಪ್" : "Pop-up"}</span>
                </button>
              </div>
            </div>
          )}

          {/* 🔮 Instant Astrologer Live Reading & Q&A Banner 🔮 */}
          <div className="rounded-3xl border-2 border-indigo-400 bg-gradient-to-r from-indigo-950 via-slate-950 to-purple-950 p-5 md:p-6 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3.5 text-center md:text-left">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-400 bg-indigo-900/60 text-3xl shadow-inner animate-pulse">
                🔮
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-400/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-indigo-300">
                  <span>✨</span>
                  <span>{i18n.language.startsWith("kn") ? "ತ್ವರಿತ ಭವಿಷ್ಯ ದರ್ಶನ (Instant Astrologer Reading)" : "Instant Astrologer Live Consultation"}</span>
                </div>
                <h3 className="text-base md:text-lg font-black text-indigo-200 mt-1">
                  {i18n.language.startsWith("kn") 
                    ? `ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ? ನೇರ ಜ್ಯೋತಿಷ್ಯ ವಿಶ್ಲೇಷಣೆ & ಪ್ರಶ್ನೋತ್ತರ`
                    : `What is happening right now in your life? Live Consultation & Q&A`}
                </h3>
                <p className="text-xs text-indigo-300/80 mt-0.5">
                  {i18n.language.startsWith("kn")
                    ? "ಮನಸ್ಸಿನ ಸ್ಥಿತಿ, ದಾಂಪತ್ಯ, ಉದ್ಯೋಗ, ನಿಖರ ರತ್ನ & ರುದ್ರಾಕ್ಷಿ ಶಿಫಾರಸು, ಅದೃಷ್ಟ ವಾಹನ ಬಣ್ಣ ಹಾಗೂ ನೇರ ಧ್ವನಿ ಪ್ರಶ್ನೆಗಳು"
                    : "Current mental state, career/family friction nodes, exact Rudraksha & Gemstone prescriptions, lucky car colors & direct voice Q&A"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => useAppStore.getState().setPage("instant_reading")}
              className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-500 via-purple-500 to-amber-400 px-6 py-3.5 text-xs font-black text-white shadow-xl hover:scale-105 transition-all"
            >
              <span>🔮</span>
              <span>{i18n.language.startsWith("kn") ? "ತ್ವರಿತ ಭವಿಷ್ಯ ವೀಕ್ಷಿಸಿ & ಪ್ರಶ್ನೆ ಕೇಳಿ" : "Open Instant Reading & Ask Question"}</span>
              <span>➜</span>
            </button>
          </div>

          {/* 🛡️ Comprehensive Kundli Doshas & Shanti Dossier Banner 🛡️ */}
          <div className="rounded-3xl border-2 border-red-500/70 bg-gradient-to-r from-red-950 via-slate-950 to-amber-950 p-5 md:p-6 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-4 animate-fade-in">
            <div className="flex items-center gap-3.5 text-center md:text-left">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-red-400 bg-red-900/60 text-3xl shadow-inner animate-pulse">
                🛡️
              </div>
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-red-400/20 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-300 border border-amber-400/30">
                  <span>🔱</span>
                  <span>{i18n.language.startsWith("kn") ? "ಸಮಗ್ರ ದೋಷ ನಿರ್ಣಯ & ದೈವಿಕ ಶಾಂತಿ" : "Comprehensive Vedic Doshas & Shanti"}</span>
                </div>
                <h3 className="text-base md:text-lg font-black text-amber-200 mt-1">
                  {i18n.language.startsWith("kn")
                    ? `ಜಾತಕದ ಸಮಗ್ರ ದೋಷಗಳು, ದಶಾ ಸಂಧಿ & ಗೋಚಾರ ವಿಶ್ಲೇಷಣೆ`
                    : `Complete Kundli Doshas, Dasha Sandhi & Live Gochara Analysis`}
                </h3>
                <p className="text-xs text-amber-300/80 mt-0.5">
                  {i18n.language.startsWith("kn")
                    ? "ಪಿತೃ ದೋಷ, ನಾರಾಯಣ ಬಲಿ, ಕಾಳಸರ್ಪ, ಗುರು ಚಂಡಾಲ, ಬಾಲಾರಿಷ್ಟ, ಬಾಲ್ಯಗ್ರಹ, ಕುಜ ದೋಷ, ದಶಾ-ಭುಕ್ತಿ ಸಂಧಿ ಮತ್ತು ನಿಖರ ಶಾಸ್ತ್ರೀಯ ತಾಂತ್ರಿಕ ಕಾರಣಗಳು"
                    : "Pitru Dosha, Narayana Bali, Kala Sarpa, Guru Chandala, Balarishta, Kuja, Dasha Sandhi with precise astronomical 'Why' & Pooja"}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => useAppStore.getState().setPage("doshas")}
              className="w-full md:w-auto shrink-0 inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-red-600 via-amber-600 to-amber-500 px-6 py-3.5 text-xs font-black text-white shadow-xl hover:scale-105 transition-all border border-amber-300/50"
            >
              <span>🛡️</span>
              <span>{i18n.language.startsWith("kn") ? "ದೋಷಗಳ ವೀಕ್ಷಣೆ & ಶಾಂತಿ ಪತ್ರ" : "View All Doshas & Shanti"}</span>
              <span>➜</span>
            </button>
          </div>

          <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-6">
            <button
              type="button"
              className={`jk-btn rounded-xl px-8 py-3 text-base font-bold tracking-wide shadow-md transition-all ${
                activeView === "jataka"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-indigo-900 border border-indigo-200 hover:bg-indigo-50"
              }`}
              onClick={() => setActiveView("jataka")}
            >
              Jataka Details
            </button>
            <button
              type="button"
              className={`jk-btn rounded-xl px-6 py-3 text-sm md:text-base font-bold tracking-wide shadow-md transition-all ${
                activeView === "dasha"
                  ? "bg-indigo-600 text-white"
                  : "bg-white text-indigo-900 border border-indigo-200 hover:bg-indigo-50"
              }`}
              onClick={() => setActiveView("dasha")}
            >
              Complete Dasha Bhukti
            </button>
            <button
              type="button"
              className="jk-btn rounded-xl px-6 py-3 text-sm md:text-base font-black tracking-wide shadow-md transition-all bg-gradient-to-r from-red-600 via-amber-600 to-amber-700 text-white hover:brightness-110 flex items-center gap-1.5 border border-amber-300/40"
              onClick={() => useAppStore.getState().setPage("doshas")}
            >
              <span>🛡️</span>
              <span>{i18n.language.startsWith("kn") ? "ಜಾತಕ ದೋಷಗಳು (Doshas)" : "Kundli Doshas"}</span>
            </button>
            <button
              type="button"
              className={`jk-btn rounded-xl px-6 py-3 text-sm md:text-base font-bold tracking-wide shadow-md transition-all ${
                activeView === "remedy"
                  ? "bg-gradient-to-r from-amber-600 via-amber-700 to-amber-800 text-white shadow-amber-300 scale-105"
                  : "bg-white text-amber-950 border-2 border-amber-400 hover:bg-amber-50"
              }`}
              onClick={() => setActiveView("remedy")}
            >
              🪔 {i18n.language.startsWith("kn") ? "ದೈವಿಕ ಪರಿಹಾರ (Remedies)" : "Divine Remedies"}
            </button>
            <button
              type="button"
              className={`jk-btn rounded-xl px-6 py-3 text-sm md:text-base font-bold tracking-wide shadow-md transition-all ${
                activeView === "lifeguidance"
                  ? "bg-amber-600 text-white"
                  : "bg-white text-amber-900 border border-amber-300 hover:bg-amber-50"
              }`}
              onClick={() => setActiveView("lifeguidance")}
            >
              🔮 {i18n.language.startsWith("kn") ? "ಪರಿಪೂರ್ಣ ಜೀವನ ಮಾರ್ಗದರ್ಶನ" : "Life Guidance"}
            </button>
            <button
              type="button"
              className={`jk-btn rounded-xl px-6 py-3 text-sm md:text-base font-bold tracking-wide shadow-md transition-all ${
                activeView === "balavidya"
                  ? "bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white shadow-amber-200 scale-105"
                  : "bg-white text-amber-950 border-2 border-amber-300 hover:bg-amber-50"
              }`}
              onClick={() => setActiveView("balavidya")}
            >
              🎓 {i18n.language.startsWith("kn") ? "ಬಾಲ ವಿದ್ಯಾ & ಸಂಸ್ಕಾರ ಮಂಡಲ" : "Bala Vidya & Student Hub"}
            </button>
            {isSuperAdminOrBaggona && (
              <button
                type="button"
                className="jk-btn rounded-xl px-6 py-3 text-sm md:text-base font-black tracking-wide shadow-md transition-all bg-gradient-to-r from-amber-600 via-yellow-600 to-amber-700 text-white hover:brightness-110 flex items-center gap-1.5 border border-amber-300/50"
                onClick={handleOpenGurukulaPage}
              >
                <span>🎓</span>
                <span>{i18n.language.startsWith("kn") ? "ಕುಂಡಲಿ ವಾಚನ ಗುರು (Learn)" : "Kundli Masterclass (Learn)"}</span>
              </button>
            )}
          </div>

          {activeView === "remedy" && effectiveRemedyDiagnosis && (
            <div className="animate-fade-in">
              <KundliRemedyView
                diagnosis={effectiveRemedyDiagnosis}
                lang={remedyPdfLanguage}
                onDownloadPdf={handleDownloadRemedyPdf}
                isGeneratingPdf={isGeneratingRemedyPdf}
                isAiGenerating={isGeneratingRemedyAi}
                initialPriestId={selectedPriestId}
                initialPriestName={priestNameInput}
                initialPriestPhone={priestPhoneInput}
                onPriestChange={(name, phone) => {
                  setPriestNameInput(name);
                  setPriestPhoneInput(phone);
                }}
              />
            </div>
          )}

          {activeView === "balavidya" && (
            <div className="animate-fade-in">
              <BalaVidyaSuite
                kundli={result}
                childName={form.name}
                dob={formatPickerDateLocalYmd(birthDatePicker)}
                tob={birthTimeHm.trim()}
                gender={form.gender}
                lang={i18n.language}
                onOpenSevaModal={() => setPage("seva")}
              />
            </div>
          )}

          {activeView === "lifeguidance" && (
            <div className="animate-fade-in">
              <LifeGuidancePage
                initialInput={{
                  personName: form.name,
                  dob: form.birthDate,
                  tob: form.birthTime,
                  gender: form.gender
                }}
              />
            </div>
          )}

          {activeView === "jataka" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex flex-col items-center justify-center mb-6">
                


                {/* Download Actions Container */}
                <div className="flex flex-col items-center justify-center gap-4 w-full max-w-4xl px-2">
                  {/* PDF Language Selector Bar */}
                  <div className="flex flex-wrap items-center justify-center gap-2 p-2 rounded-2xl bg-amber-500/10 dark:bg-amber-950/40 border border-amber-500/30 backdrop-blur-sm shadow-sm w-full max-w-md">
                    <span className="text-xs font-bold text-amber-900 dark:text-amber-200">
                      {pdfLanguage === "kn" ? "ಪಿಡಿಎಫ್ ಭಾಷೆ:" : "PDF Language:"}
                    </span>
                    {[
                      { code: "kn", label: "ಕನ್ನಡ" },
                      { code: "en", label: "English" },
                      { code: "hi", label: "हिन्दी" },
                      { code: "mr", label: "मराठी" },
                      { code: "te", label: "తెలుగు" },
                      { code: "ta", label: "தமிழ்" },
                      { code: "ml", label: "മലയാളം" }
                    ].map(lang => (
                      <button
                        key={lang.code}
                        type="button"
                        onClick={() => handleLanguageChange(lang.code)}
                        className={`px-3 py-1 rounded-xl text-xs font-bold transition-all shadow-sm ${
                          pdfLanguage === lang.code
                            ? "bg-amber-600 text-white shadow-amber-600/30 ring-2 ring-amber-400"
                            : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border border-amber-300/40 hover:bg-amber-100 dark:hover:bg-amber-900/40"
                        }`}
                      >
                        {lang.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full">
                    {/* Special Divine Consultation & Reports Button */}
                    <button
                      type="button"
                      disabled={isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf}
                      className="w-full sm:w-auto flex-1 rounded-2xl bg-gradient-to-r from-purple-900 via-indigo-950 to-amber-950 px-6 py-4 text-white font-extrabold text-base tracking-wide shadow-xl hover:shadow-purple-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-1 border-2 border-amber-400/90 cursor-pointer"
                      onClick={() => setIsSpecialConsultationOpen(true)}
                    >
                      <div className="flex items-center gap-2 text-base md:text-lg">
                        <span className="text-xl">✨</span>
                        <span className="text-amber-300">
                          {i18n.language.startsWith("kn")
                            ? "ವಿಶೇಷ ದೈವಿಕ ಸಮಾಲೋಚನೆ & ವರದಿಗಳು"
                            : "Special Divine Consultation & Reports"}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-amber-200/90 tracking-normal text-center">
                        {i18n.language.startsWith("kn")
                          ? "೧೨-ತಿಂಗಳ ಭವಿಷ್ಯ • ವಿವಾಹ • ವೃತ್ತಿ • ರತ್ನ • ಆಯುರ್ವೇದ • ಪ್ರಶ್ನೋತ್ತರ Q&A"
                          : "12-Month Forecast • Marriage • Wealth • Gemstones • Health • Custom Q&A"}
                      </span>
                    </button>

                    {/* Royal 3-in-1 Premium Download Button */}
                    <button
                      type="button"
                      disabled={isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf}
                      className={`w-full sm:w-auto flex-1 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-700 px-6 py-4 text-white font-extrabold text-base tracking-wide shadow-xl hover:shadow-amber-500/30 hover:scale-[1.02] active:scale-[0.98] transition-all flex flex-col items-center justify-center gap-1 border-2 border-amber-300/60 ${
                        (isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf) ? 'opacity-70 cursor-not-allowed' : ''
                      }`}
                      onClick={handlePremiumDownload}
                    >
                      <div className="flex items-center gap-2 text-base md:text-lg">
                        {isGeneratingPremiumBundle ? (
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <span className="text-xl">👑</span>
                        )}
                        <span>
                          {isGeneratingPremiumBundle
                            ? `${bundleProgress}% ${i18n.language.startsWith("kn") ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Generating..."}`
                            : i18n.language.startsWith("kn")
                            ? "ಪ್ರೀಮಿಯಂ ಡೌನ್‌ಲೋಡ್ (Premium Download)"
                            : "Premium Download (ZIP Package)"}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-amber-100/90 tracking-normal text-center">
                        {i18n.language.startsWith("kn")
                          ? "ಕುಂಡಲಿ + ಪರಿಹಾರ + ಭವಿಷ್ಯ V1 + ದೋಷಗಳು + QR + 5-ವರ್ಷ + 25-ಅಧ್ಯಾಯ + ಬಾಲ ಭವಿಷ್ಯ (ZIP)"
                          : "Kundli + Parihara + Bhavishya + Doshas + QR + 5-Year + 25-Chapter + Child Quest (ZIP)"}
                      </span>
                    </button>
                  </div>

                  {/* Complete 25-Chapter Master Report Gold Premium Download Button */}
                  <button
                    type="button"
                    disabled={isGeneratingMaster25Pdf || isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf}
                    className={`w-full rounded-2xl bg-gradient-to-r from-amber-600 via-yellow-500 to-amber-700 hover:from-amber-500 hover:via-yellow-400 hover:to-amber-600 px-6 py-4 text-amber-950 font-extrabold text-base tracking-wide shadow-2xl hover:shadow-yellow-500/40 hover:scale-[1.01] active:scale-[0.99] transition-all flex flex-col items-center justify-center gap-1.5 border-2 border-yellow-300 ${
                      (isGeneratingMaster25Pdf || isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf) ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                    onClick={handleDownloadMaster25Pdf}
                  >
                    <div className="flex items-center gap-2 text-base md:text-lg font-black text-amber-950">
                      {isGeneratingMaster25Pdf ? (
                        <div className="w-5 h-5 border-2 border-amber-950 border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span className="text-2xl">🔱</span>
                      )}
                      <span>
                        {isGeneratingMaster25Pdf
                          ? `${master25Progress}% ${pdfLanguage === "kn" ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : pdfLanguage === "hi" ? "तैयार हो रहा है..." : "Generating..."}`
                          : getMaster25ButtonLabel(pdfLanguage || i18n.language)}
                      </span>
                    </div>
                    <span className="text-xs font-bold text-amber-900 tracking-normal text-center">
                      {isGeneratingMaster25Pdf && master25ProgressMsg
                        ? master25ProgressMsg
                        : getMaster25ButtonSub(pdfLanguage || i18n.language)}
                    </span>
                  </button>

                  {/* Standalone Child & Youth Future + 100-Day Gamified Quest PDF Button (1m – 20y) */}
                  <button
                    type="button"
                    disabled={isGeneratingBalaPdf || isGeneratingMaster25Pdf || isGeneratingPremiumBundle || isTranslating}
                    className={`w-full rounded-2xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-700 hover:from-emerald-500 hover:via-teal-500 hover:to-cyan-600 px-6 py-4 text-white font-extrabold text-base shadow-xl hover:scale-[1.01] active:scale-[0.99] transition-all flex flex-col items-center justify-center gap-1.5 border-2 border-emerald-300 ${
                      (isGeneratingBalaPdf || isGeneratingMaster25Pdf || isGeneratingPremiumBundle || isTranslating) ? 'opacity-70 cursor-not-allowed' : 'cursor-pointer'
                    }`}
                    onClick={handleDownloadBalaPdf}
                  >
                    <div className="flex items-center gap-2 text-base md:text-lg font-black">
                      {isGeneratingBalaPdf ? (
                        <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <span className="text-2xl">🌱</span>
                      )}
                      <span>
                        {isGeneratingBalaPdf
                          ? `${balaProgress}% ${pdfLanguage === "kn" ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Preparing Child Future..."}`
                          : pdfLanguage === "kn"
                          ? "ಬಾಲ ಭವಿಷ್ಯ & ೧೦೦ ದಿನಗಳ ಸಂಸ್ಕಾರ ಕ್ವೆಸ್ಟ್ PDF (೧ ತಿಂಗಳು – ೨೦ ವರ್ಷ)"
                          : pdfLanguage === "hi"
                          ? "बाल भविष्य एवं १०० दिवसीय संस्कार क्वेस्ट PDF (१ माह – २० वर्ष)"
                          : "Child & Youth Future + 100-Day Quest PDF (Ages 1m – 20y)"}
                      </span>
                    </div>
                    <span className="text-xs font-semibold text-emerald-100 tracking-normal text-center">
                      {pdfLanguage === "kn"
                        ? "ವಯೋಮಾನದ ಮನೋವಿಜ್ಞಾನ • ಪೋಷಕರ ಮಾರ್ಗದರ್ಶಿ • ಆಡಿಯೋ ಮಂತ್ರ • Google ಕ್ಯಾಲೆಂಡರ್ & ೧೦೦ ದಿನದ ಗೇಮ್ QR"
                        : "Age-Matched Psychology • Parenting Playbook • Daily Audio Mantra • Google Calendar & 100-Day Game Portal QR"}
                    </span>
                  </button>

                  {/* Companion Locked External Link Copy & Open Controls for Child Future */}
                  {balaPortalShareUrl && (
                    <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl bg-emerald-950/70 border border-emerald-500/40 px-3 py-2 text-xs">
                      <button
                        type="button"
                        onClick={handleCopyBalaPortalUrl}
                        className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black transition-all"
                      >
                        {balaLinkCopied
                          ? BALA_CHARACTER_LABELS[normalizeBalaLang(pdfLanguage)].copiedToast
                          : BALA_CHARACTER_LABELS[normalizeBalaLang(pdfLanguage)].copyLinkBtn}
                      </button>
                      <a
                        href={balaPortalShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-emerald-400/50 text-emerald-200 font-bold transition-all"
                      >
                        🌐 {pdfLanguage === "kn" ? "ಪೋರ್ಟಲ್ ತೆರೆಯಿರಿ" : "Open Portal"}
                      </a>
                    </div>
                  )}

                  {/* Personalized Comic Story Narration & 1%-100% SVG Loader Download */}
                  <ComicStudioExperience
                    kundli={result}
                    input={comicInput}
                    language={pdfLanguage || i18n.language || "kn"}
                    geminiApiKey={useAppStore.getState().geminiApiKey || ""}
                    ayanamsaModel={ayanamsaModel}
                    pdfContainerId="kundli-single-comic-pdf-container"
                    priestName="Guruji"
                  >
                    {({ startCreateAndDownload, openInteractiveReader, isGenerating, progress }) => (
                      <div className="w-full space-y-2">
                        <button
                          type="button"
                          disabled={isTranslating || isGeneratingDashaPdf || isGeneratingPremiumBundle || isGenerating}
                          onClick={startCreateAndDownload}
                          className={`w-full rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 hover:from-amber-400 hover:via-orange-400 hover:to-rose-400 px-5 py-3.5 text-sm md:text-base font-black text-slate-950 shadow-xl border-2 border-amber-200 transition-all flex flex-col items-center justify-center gap-0.5 active:scale-[0.98] ${
                            (isTranslating || isGeneratingDashaPdf || isGeneratingPremiumBundle || isGenerating) ? "opacity-75 cursor-not-allowed" : "cursor-pointer"
                          }`}
                        >
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-xl sm:text-2xl">{isGenerating ? "⏳" : "✨"}</span>
                            <span>
                              {isGenerating
                                ? `${progress}% ${comicBrandPack.createDownloadBtn}`
                                : comicBrandPack.createDownloadBtn}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-slate-900/90 text-center">
                            {comicBrandPack.createDownloadSub}
                          </span>
                        </button>
                        <button
                          type="button"
                          disabled={isGenerating}
                          onClick={openInteractiveReader}
                          className="w-full rounded-xl bg-amber-950/80 hover:bg-amber-900 text-amber-200 px-4 py-2 text-xs font-extrabold border border-amber-400/50 transition-all flex items-center justify-center gap-1.5"
                        >
                          <span>{comicBrandPack.readComicBtn}</span>
                        </button>
                      </div>
                    )}
                  </ComicStudioExperience>

                  {/* Single Janana Kundali Download Button */}
                  <button
                    type="button"
                    disabled={isTranslating || isGeneratingDashaPdf || isGeneratingPremiumBundle}
                    className={`w-full sm:w-auto rounded-xl bg-slate-900 border border-slate-700 px-5 py-3 text-xs md:text-sm font-bold text-amber-300 shadow-md hover:bg-slate-800 transition-all flex items-center justify-center gap-2 ${
                      (isTranslating || isGeneratingDashaPdf || isGeneratingPremiumBundle) ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                    onClick={async () => {
                      const el = traditionalExportRef.current;
                      const dashaEl = dashaExportRef.current;
                      
                      if (el) {
                        try {
                          setIsTranslating(true);
                          
                          setDynamicValues({});
                          await new Promise(r => setTimeout(r, 100));

                          
                          if (dashaEl) {
                            setIsGeneratingDashaPdf(true);
                            await exportPanchangaWithDashaPdf(el, dashaEl, `baggona-janana-kundali-${form.name || "chart"}`);
                            setIsGeneratingDashaPdf(false);
                          } else {
                            await exportElementAsPdf(el, `baggona-janana-kundali-${form.name || "chart"}`);
                          }
                        } catch (e) {
                          console.error("PDF generation failed:", e);
                          setIsGeneratingDashaPdf(false);
                        } finally {
                          setIsTranslating(false);
                        }
                      }
                    }}
                  >
                    {isTranslating ? <div className="w-4 h-4 border-2 border-amber-300 border-t-transparent rounded-full animate-spin"></div> : <span>📜</span>}
                    {isTranslating ? "Translating..." : "ಜನನ ಕುಂಡಲಿ ಮಾತ್ರ (Kundali Only)"}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-indigo-100 bg-white shadow-sm overflow-hidden">
                 <div className="bg-indigo-50/50 p-4 border-b border-indigo-100 text-center">
                     <h3 className="text-lg font-bold text-indigo-950">{t("kundli.jatakaDetails", "Jataka & Panchanga Details")}</h3>
                 </div>
                 <div className="p-4 overflow-x-auto flex justify-center">
                    <TraditionalSouthPatrika
                      kundli={result}
                      personName={form.name}
                      gothra={gotraDisplay}
                      birthDate={formatPickerDateLocalYmd(birthDatePicker)}
                      birthTime={birthTimeHm.trim()}
                      latitude={form.latitude}
                      longitude={form.longitude}
                      placeLabel={placeDisplay}
                      pincode={form.pincode}
                      ayanamsaModel={ayanamsaModel}
                    />
                 </div>
              </div>
            </div>
          )}
          
          {activeView === "dasha" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-center mb-6">
                <button
                  type="button"
                  disabled={isGeneratingDashaPdf}
                  className={`jk-btn flex items-center gap-2 rounded-xl bg-emerald-500 px-8 py-4 text-base font-extrabold tracking-wide text-white shadow-lg hover:bg-emerald-400 hover:scale-[1.02] transition-all ${isGeneratingDashaPdf ? 'opacity-75 cursor-wait' : ''}`}
                  onClick={async () => {
                    setIsGeneratingDashaPdf(true);
                    try {
                      // Small wait to ensure template is rendered
                      await new Promise(r => setTimeout(r, 100));
                      
                      const el = dashaExportRef.current;
                      if (el) {
                        await exportDashaPdf(el, `Dasha_Bhukti_Timeline_${form.name || "chart"}`);
                      }
                    } catch (e) {
                      console.error("PDF generation failed:", e);
                    } finally {
                      setIsGeneratingDashaPdf(false);
                    }
                  }}
                >
                  {isGeneratingDashaPdf ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                  )}
                  {isGeneratingDashaPdf ? "Generating PDF..." : "Download Complete Dasha Bhukti PDF"}
                </button>
              </div>

              {/* Dasha View Toggle */}
              <div className="flex justify-center mb-6">
                <div className="inline-flex bg-white rounded-xl shadow-sm border border-slate-200 p-1">
                  <button
                    onClick={() => setDashaViewType("grid")}
                    className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${dashaViewType === 'grid' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {t("kundli.dashaGrid", "Grid View")}
                  </button>
                  <button
                    onClick={() => setDashaViewType("visualization")}
                    className={`px-6 py-2.5 rounded-lg text-sm font-bold transition-all ${dashaViewType === 'visualization' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                  >
                    {t("kundli.dashaVisual", "Visualization")}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/30 shadow-sm overflow-hidden p-4">
                 <h3 className="text-lg font-bold text-indigo-950 mb-3 text-center">{t("kundli.dashaTitle", "Dasha Bhukti Timeline (120 Years)")}</h3>
                 <div className="p-4 bg-white rounded-xl">
                   <div className="text-center mb-6 border-b border-slate-100 pb-4">
                     <h2 className="text-2xl font-extrabold text-indigo-900">{form.name}</h2>
                     <p className="text-sm font-medium text-slate-600 mt-1">
                       Complete Dasha Bhukti Timeline (Birth to 120 Years)
                     </p>
                   </div>
                   {kundliSession && dashaViewType === "grid" && <DashaBhuktiExplorer session={kundliSession} maxAge={120} />}
                   {kundliSession && dashaViewType === "visualization" && <DashaVisualization session={kundliSession} maxAge={120} />}
                 </div>
              </div>
              
            </div>
          )}

        </div>
      ) : null}
      
      {result && birthDatePicker && birthTimeHm.trim() ? (
        <div style={{ position: "fixed", left: 0, top: 0, width: 900, opacity: 0, pointerEvents: "none", zIndex: -1, overflow: "hidden", height: 0 }}>
          <div ref={traditionalExportRef} style={{ width: "900px", height: "1273px", minHeight: "1273px", maxHeight: "1273px", backgroundColor: "#ffffff", overflow: "hidden" }}>
            <GokarnaKundaliTemplate
            kundli={result}
            personName={form.name}
            parentsName={""}
            birthDateObj={birthDatePicker}
            birthTimeStr={birthTimeHm}
            isDayBirth={isDayBirthComputed}
            panchanga={traditionalData}
            gothra={pdfGotraDisplay}
            pdfLanguage={pdfLanguage}
            dynamicValues={dynamicValues}
          /></div>
        </div>
      ) : null}
      {/* Hidden Dasha PDF Template Container */}
      {result && birthDatePicker && birthTimeHm.trim() && effectiveSession ? (
        <div style={{ position: "fixed", left: 0, top: 0, width: 900, opacity: 0, pointerEvents: "none", zIndex: -1, overflow: "hidden", height: 0 }}>
          <DashaPdfTemplate ref={dashaExportRef} session={effectiveSession} maxAge={120} pdfLanguage={pdfLanguage} />
        </div>
      ) : null}

      {/* Hidden Kundli Remedy PDF Template conforming to baggona-pdf-layout-guard */}
      {effectiveRemedyDiagnosis && (
        <div
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
        >
          <KundliRemedyPdfTemplate
            diagnosis={effectiveRemedyDiagnosis}
            lang={remedyPdfLanguage}
            overridePriestName={priestNameInput}
            overridePriestPhone={priestPhoneInput}
          />
        </div>
      )}

      {/* Hidden Bhavishya V1 PDF Template Conforming to baggona-pdf-layout-guard */}
      {effectiveSession && premiumBhavishyaPayload && (
        <div
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
        >
          <PdfTemplate
            ref={premiumBhavishyaPdfRef}
            theme="sunrise"
            session={effectiveSession}
            predictions={premiumBhavishyaPayload.predictions}
            translations={premiumBhavishyaPayload.translations}
            deepInsights={premiumBhavishyaPayload.deepInsights}
            premiumData={premiumBhavishyaPayload.premiumData}
            ageYears={premiumBhavishyaPayload.ageYears}
            lang={pdfLanguage}
          />
        </div>
      )}

      {/* Hidden Next 5 Years Master Prediction PDF Template Container conforming to baggona-pdf-layout-guard */}
      {effectiveSession && fiveYearBundlePayload && (
        <div
          id="kundli-5year-pdf-render-host"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
          aria-hidden="true"
        >
          <FiveYearPredictionPdfTemplate
            ref={fiveYearBundlePdfRef}
            data={fiveYearBundlePayload}
          />
        </div>
      )}

      {/* Hidden Sampoorna Master 25-Chapter PDF Template Container conforming to baggona-pdf-layout-guard */}
      {effectiveSession && master25Payload && (
        <div
          id="sampoorna-master-25-pdf-render-host"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
          aria-hidden="true"
        >
          <SampoornaMaster25PdfTemplate
            ref={master25PdfRef}
            data={master25Payload}
          />
        </div>
      )}

      {/* Hidden Child & Youth Future (1m-20y) + 100-Day Quest PDF Container */}
      {balaBundle && (
        <div
          id="bala-bhavishya-pdf-render-host"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
          aria-hidden="true"
        >
          <BalaBhavishyaPdfTemplate
            ref={balaPdfRef}
            data={balaBundle.payload}
            portalQrDataUrl={balaBundle.portalQrDataUrl}
            calendarQrDataUrl={balaBundle.calendarQrDataUrl}
          />
        </div>
      )}

      {/* Hidden Personalized Comic Story Book PDF Container for ZIP Bundle */}
      {kundliComicBook && (
        <div
          id="kundli-bundle-comic-pdf-render-host"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
          aria-hidden="true"
        >
          <ComicStoryPdfTemplate
            id="kundli-bundle-comic-container"
            book={kundliComicBook}
          />
        </div>
      )}

      {/* Royal Baggona Premium ZIP Package Document Selector Modal */}
      {isPackageSelectModalOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsPackageSelectModalOpen(false);
          }}
        >
          <div className="relative my-auto w-full max-w-lg max-h-[88vh] flex flex-col rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl border-2 border-amber-500/50 overflow-hidden">
            {/* Pinned Header */}
            <div className="shrink-0 flex items-center justify-between border-b border-amber-500/30 px-5 py-3.5 bg-slate-950/70 backdrop-blur-sm">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl sm:text-3xl shrink-0">📦</span>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-extrabold text-amber-300 truncate">
                    {pdfLanguage === "kn" ? "ಪ್ರೀಮಿಯಂ ಜಿಪ್ ಬಂಡಲ್ ಆಯ್ಕೆ" : "Select Documents for ZIP Bundle"}
                  </h3>
                  <p className="text-xs text-slate-300 truncate">
                    {form.name || "Devotee"} · {pdfLanguage.toUpperCase()}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsPackageSelectModalOpen(false)}
                className="shrink-0 ml-3 rounded-full w-8 h-8 flex items-center justify-center bg-slate-800 text-slate-300 hover:text-white hover:bg-rose-600 border border-slate-700 hover:border-rose-500 transition-colors font-bold text-sm shadow-sm"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 custom-scrollbar">
              {/* Language Selector Inside Popup */}
              <div className="rounded-2xl bg-slate-800/80 border border-amber-500/30 p-3 space-y-2">
                <label className="block text-xs font-bold text-amber-300">
                  {pdfLanguage === "kn" ? "ಪಿಡಿಎಫ್ ಭಾಷೆ ಆಯ್ಕೆಮಾಡಿ (Select PDF Language):" : "Select PDF Language:"}
                </label>
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  {[
                    { code: "kn", label: "ಕನ್ನಡ (Kannada)" },
                    { code: "en", label: "English" },
                    { code: "hi", label: "हिन्दी (Hindi)" },
                    { code: "mr", label: "मराठी (Marathi)" },
                    { code: "te", label: "తెలుగు (Telugu)" },
                    { code: "ta", label: "தமிழ் (Tamil)" },
                    { code: "ml", label: "മലയാളം (Malayalam)" }
                  ].map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => handleLanguageChange(lang.code)}
                      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        pdfLanguage === lang.code
                          ? "bg-amber-500 text-slate-950 border-amber-300 shadow-md shadow-amber-500/30"
                          : "bg-slate-900/80 text-slate-300 border-slate-700 hover:border-amber-400/50"
                      }`}
                    >
                      <span className={`w-2.5 h-2.5 rounded-full border flex items-center justify-center ${
                        pdfLanguage === lang.code ? "border-slate-950 bg-slate-950" : "border-slate-500"
                      }`}>
                        {pdfLanguage === lang.code && <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />}
                      </span>
                      <span>{lang.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <p className="text-xs text-amber-100/90 bg-amber-950/40 border border-amber-500/30 rounded-xl p-2.5 sm:p-3 leading-relaxed">
                {pdfLanguage === "kn"
                  ? "ಜಿಪ್ (ZIP) ಕಡತದಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಇಚ್ಛಿಸುವ ಅಧಿಕೃತ ದಾಖಲೆಗಳನ್ನು ಕೆಳಗೆ ಆಯ್ಕೆಮಾಡಿ:"
                  : "Select the official documents you wish to include in the ZIP download package:"}
              </p>

              {/* Checkbox Items - Total 5 Options */}
              <div className="space-y-2">
                {/* Item 1: Kundli & Dasha */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.kundli}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, kundli: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-200 text-sm">
                      {pdfLanguage === "kn" ? "೧. ಜನನ ಕುಂಡಲಿ & ದಶಾ-ಭುಕ್ತಿ (PDF)" : "1. Janana Kundali & Dasha (PDF)"}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ಸಮಗ್ರ ಗ್ರಹ ಸ್ಥಿತಿ, ನಕ್ಷತ್ರ-ಪಾದ, ಪಂಚಾಂಗ ಅಂಗಗಳು ಮತ್ತು ವಿಂಶೋತ್ತರಿ ದಶಾ-ಭುಕ್ತಿ ವಿವರಗಳು"
                        : "Complete planetary positions, Panchanga details, and 120-year Vimshottari Dasha-Bhukti"}
                    </p>
                  </div>
                </label>

                {/* Item 2: Daivika Parihara Remedies */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.remedy}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, remedy: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-200 text-sm">
                      {pdfLanguage === "kn" ? "೨. ದೈವಿಕ ಪರಿಹಾರ ವರದಿ (PDF)" : "2. Daivika Parihara Remedy Report (PDF)"}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ಅಧಿಕೃತ ಶಾಸ್ತ್ರೋಕ್ತ ಪರಿಹಾರಗಳು, ಸ್ತೋತ್ರಗಳು, ಮಂತ್ರಗಳು ಹಾಗೂ ಜಪ ವಿಧಾನಗಳು"
                        : "Authentic temple remedies, shlokas, mantras, and personalized ritual guidelines"}
                    </p>
                  </div>
                </label>

                {/* Item 3: Divya Bhavishya V1 */}
                <div className="space-y-2">
                  <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                    <input
                      type="checkbox"
                      checked={packageSelectedItems.bhavishya}
                      onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, bhavishya: e.target.checked }))}
                      className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                    />
                    <div className="text-left text-xs min-w-0">
                      <p className="font-bold text-amber-200 text-sm">
                        {pdfLanguage === "kn" ? "೩. ಬಗ್ಗೋಣ ದಿವ್ಯ ಭವಿಷ್ಯ V1 - ೧೦ ಅಧ್ಯಾಯಗಳು (PDF)" : "3. Baggona Divya Bhavishya V1 - 10 Chapters (PDF)"}
                      </p>
                      <p className="text-slate-300 mt-0.5 leading-snug">
                        {pdfLanguage === "kn"
                          ? "೧೦೦% ಅಧಿಕೃತ AI ನಿರೂಪಣೆ, ಜೀವನದ ೧೦ ಹಂತಗಳ ಸಮಗ್ರ ಭವಿಷ್ಯ ಹಾಗೂ ಪರಿಹಾರಗಳು"
                          : "100% dynamic AI narrative across 10 life stages with emotional depth & Vedic precision"}
                      </p>
                    </div>
                  </label>

                  {packageSelectedItems.bhavishya && (
                    <div className="rounded-2xl bg-gradient-to-r from-amber-950/40 via-amber-900/30 to-amber-950/40 border border-amber-500/40 p-3 sm:p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                          <span>✨</span>
                          <span>
                            {pdfLanguage === "kn"
                              ? "ದಿವ್ಯ ಭವಿಷ್ಯ V1 ಕಸ್ಟಮೈಸೇಶನ್ & ಲೈವ್ ಮುನ್ನೋಟ"
                              : "Divya Bhavishya V1 Personalization & Live Preview"}
                          </span>
                        </div>
                        <span className="text-[10px] text-amber-200/80 bg-amber-900/50 px-2 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                          {pdfLanguage === "kn" ? "ಖಚಿತ ೩ ಪರಿಚ್ಛೇದಗಳು (೫-೬ ಸಾಲುಗಳು)" : "3 Paras Guaranteed"}
                        </span>
                      </div>

                      {/* Marital Status Selector */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          {pdfLanguage === "kn"
                            ? "ವೈವಾಹಿಕ ಸ್ಥಿತಿ (Marital Status)"
                            : pdfLanguage === "hi"
                            ? "वैवाहिक स्थिति (Marital Status)"
                            : pdfLanguage === "te"
                            ? "వైవాహిక స్థితి (Marital Status)"
                            : pdfLanguage === "ta"
                            ? "திருமண நிலை (Marital Status)"
                            : "Marital Status"}
                        </label>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/70 px-2.5 py-1 rounded-lg border border-slate-700">
                            <input
                              type="radio"
                              name="modalMaritalStatus"
                              value="married"
                              checked={form.maritalStatus === "married"}
                              onChange={() => setForm((f) => ({ ...f, maritalStatus: "married" }))}
                            />
                            <span className="text-amber-200">{pdfLanguage === "kn" ? "💍 ವಿವಾಹಿತರು" : "💍 Married"}</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/70 px-2.5 py-1 rounded-lg border border-slate-700">
                            <input
                              type="radio"
                              name="modalMaritalStatus"
                              value="unmarried"
                              checked={form.maritalStatus === "unmarried"}
                              onChange={() => setForm((f) => ({ ...f, maritalStatus: "unmarried" }))}
                            />
                            <span className="text-amber-200">{pdfLanguage === "kn" ? "🌸 ಅವಿವಾಹಿತರು" : "🌸 Unmarried"}</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/70 px-2.5 py-1 rounded-lg border border-slate-700">
                            <input
                              type="radio"
                              name="modalMaritalStatus"
                              value="general"
                              checked={!form.maritalStatus || form.maritalStatus === "unspecified" || form.maritalStatus === "general"}
                              onChange={() => setForm((f) => ({ ...f, maritalStatus: "general" }))}
                            />
                            <span className="text-amber-200">{pdfLanguage === "kn" ? "❓ ಸಾಮಾನ್ಯ" : "❓ Samanya / General"}</span>
                          </label>
                        </div>
                      </div>

                      {/* Children Status Selector */}
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                          {pdfLanguage === "kn"
                            ? "ಸಂತಾನ ಸ್ಥಿತಿ (Children Status)"
                            : pdfLanguage === "hi"
                            ? "संतान स्थिति (Children Status)"
                            : pdfLanguage === "te"
                            ? "సంతాన స్థితి (Children Status)"
                            : pdfLanguage === "ta"
                            ? "குழந்தைப் பேறு நிலை (Children Status)"
                            : "Children Status"}
                        </label>
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/70 px-2.5 py-1 rounded-lg border border-slate-700">
                            <input
                              type="radio"
                              name="modalChildrenStatus"
                              value="has_children"
                              checked={form.childrenStatus === "has_children"}
                              onChange={() => setForm((f) => ({ ...f, childrenStatus: "has_children" }))}
                            />
                            <span className="text-amber-200">{pdfLanguage === "kn" ? "👶 ಸಂತಾನವಿದೆ" : "👶 Has Children"}</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/70 px-2.5 py-1 rounded-lg border border-slate-700">
                            <input
                              type="radio"
                              name="modalChildrenStatus"
                              value="no_children"
                              checked={form.childrenStatus === "no_children"}
                              onChange={() => setForm((f) => ({ ...f, childrenStatus: "no_children" }))}
                            />
                            <span className="text-amber-200">{pdfLanguage === "kn" ? "🙏 ಸಂತಾನವಿಲ್ಲ" : "🙏 Not Has Children"}</span>
                          </label>
                          <label className="flex items-center gap-1.5 cursor-pointer bg-slate-900/70 px-2.5 py-1 rounded-lg border border-slate-700">
                            <input
                              type="radio"
                              name="modalChildrenStatus"
                              value="general"
                              checked={!form.childrenStatus || form.childrenStatus === "unspecified" || form.childrenStatus === "general"}
                              onChange={() => setForm((f) => ({ ...f, childrenStatus: "general" }))}
                            />
                            <span className="text-amber-200">{pdfLanguage === "kn" ? "❓ ಸಾಮಾನ್ಯ" : "❓ Samanya / General"}</span>
                          </label>
                        </div>
                      </div>

                      {/* Modal Mini Live Narration Box */}
                      <div className="space-y-2 bg-slate-900/80 p-3 rounded-xl border border-amber-500/20">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-amber-300">
                            {pdfLanguage === "kn" ? "ನೇರ ನಿರೂಪಣೆ (೩ ಪರಿಚ್ಛೇದಗಳು, ೫-೬ ಸಾಲುಗಳು):" : "Live Narration Preview (3 Paras, 5-6 Lines):"}
                          </span>
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => setActivePreviewTab("marriage")}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                                activePreviewTab === "marriage" ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-amber-200"
                              }`}
                            >
                              {pdfLanguage === "kn" ? "💍 ವಿವಾಹ" : "Marriage"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setActivePreviewTab("children")}
                              className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                                activePreviewTab === "children" ? "bg-amber-400 text-slate-950" : "bg-slate-800 text-amber-200"
                              }`}
                            >
                              {pdfLanguage === "kn" ? "👶 ಸಂತಾನ" : "Children"}
                            </button>
                          </div>
                        </div>
                        <div className="max-h-36 overflow-y-auto space-y-1.5 text-[11px] text-amber-100/90 leading-relaxed pr-1 scrollbar-thin">
                          {(activePreviewTab === "marriage" ? liveMarriageNarration : liveChildrenNarration)
                            .split("\n\n")
                            .map((p: string, i: number) => (
                              <p key={i} className="bg-slate-950/60 p-2 rounded border border-amber-500/10">
                                <span className="text-[9px] font-bold text-amber-400 block mb-0.5">
                                  {pdfLanguage === "kn" ? `✦ ಪರಿಚ್ಛೇದ ${i + 1}:` : `✦ Para ${i + 1}:`}
                                </span>
                                {p}
                              </p>
                            ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Item 4: Kundli Comprehensive Doshas Report */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.dosha}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, dosha: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-200 text-sm">
                      {pdfLanguage === "kn" ? "೪. ಕುಂಡಲಿ ಸಮಗ್ರ ದೋಷಗಳ ವರದಿ (PDF)" : "4. Comprehensive Kundli Doshas Report (PDF)"}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ಪಿತ್ರು, ಕಾಲಸರ್ಪ, ಕುಜ, ಗುರು ಚಂಡಾಲ, ಗ್ರಹಣ, ಗಂಡಾಂತರ ಮುಂತಾದ ಸಮಗ್ರ ದೋಷಗಳ ಪೂರ್ಣ ವರದಿ"
                        : "Complete analysis of Pitru, Kala Sarpa, Kuja, Guru Chandala, Gandantara & other doshas"}
                    </p>
                  </div>
                </label>

                {/* Item 5: 30-Day Auspicious Calendar QR Card */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.qrCalendar}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, qrCalendar: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-200 text-sm">
                      {pdfLanguage === "kn" ? "೫. ಮುಂದಿನ 30-ದಿನಗಳ ಮುಹೂರ್ತ QR ಕಾರ್ಡ್ (PDF)" : "5. Next 30-Day Auspicious Calendar QR Card (PDF)"}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ದಿನನಿತ್ಯದ ಶುಭ ಮುಹೂರ್ತಗಳು, ಗೋಚಾರ ಫಲಗಳು & ಪೂಜ್ಯ ಪುರೋಹಿತರೊಂದಿಗೆ ನೇರ ಸಂಪರ್ಕ QR"
                        : "Personalized 30-day auspicious calendar with instant priest consultation QR link"}
                    </p>
                  </div>
                </label>

                {/* Item 6: Next 5 Years Details Report */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.fiveYear}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, fiveYear: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-200 text-sm">
                      {pdfLanguage === "kn" ? "೬. ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭವಿಷ್ಯ ವರದಿ (PDF)" : "6. Next 5 Years Details Forecast (PDF)"}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಸುವರ್ಣಾವಕಾಶಗಳು, ವಾರ್ಷಿಕ ಫಲಗಳು, ಆರ್ಥಿಕ ಮಾರ್ಗದರ್ಶನ & ಆರೋಗ್ಯ ರಕ್ಷಣೆ"
                        : "Year-by-year 5-year destiny roadmap, turning points, wealth timing, and cautions"}
                    </p>
                  </div>
                </label>

                {/* Item 7: Sampoorna 25 Chapters Master Report */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-slate-800/80 border border-slate-700 hover:border-amber-400/50 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.master25}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, master25: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-slate-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-200 text-sm">
                      {pdfLanguage === "kn" ? "೭. ಸಂಪೂರ್ಣ ೨೫ ಅಧ್ಯಾಯಗಳ ಮಹಾ ಜಾತಕ (PDF)" : "7. Sampoorna 25-Chapter Master Booklet (PDF)"}
                    </p>
                    <p className="text-slate-300 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ವರ್ತಮಾನ ಗೋಚಾರ, ಬೃಗು ಬಿಂದು, ಯೋಗಿ-ಅವಯೋಗಿ, ದಶಾ-ಭುಕ್ತಿ & ೨೫ ಅಧ್ಯಾಯಗಳ ಸಮಗ್ರ ಜಾತಕ ಗ್ರಂಥ"
                        : "Complete 25-chapter story horoscope covering present life, Bhrigu Bindu, Yogas, Doshas & 5-year milestones"}
                    </p>
                  </div>
                </label>

                {/* Item 8: Child & Youth Future + 100-Day Quest */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-emerald-950/50 border border-emerald-500/40 hover:border-emerald-400 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.balaBhavishya}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, balaBhavishya: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-emerald-600 text-emerald-500 focus:ring-emerald-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-emerald-300 text-sm">
                      {pdfLanguage === "kn"
                        ? "೮. ಬಾಲ ಭವಿಷ್ಯ & ೧೦೦ ದಿನಗಳ ಸಂಸ್ಕಾರ ಕ್ವೆಸ್ಟ್ (೧ ತಿಂಗಳು – ೨೦ ವರ್ಷ)"
                        : "8. Child & Youth Future + 100-Day Quest (Ages 1m–20y) (PDF)"}
                    </p>
                    <p className="text-emerald-100/80 mt-0.5 leading-snug">
                      {pdfLanguage === "kn"
                        ? "ಮಕ್ಕಳ ಮನೋವಿಜ್ಞಾನ, ಪೋಷಕರ ಮಾರ್ಗದರ್ಶನ, ಮೊಬೈಲ್ ತಡೆ, ಆಡಿಯೋ ಮಂತ್ರ, Google ಕ್ಯಾಲೆಂಡರ್ & ೧೦೦ ದಿನಗಳ ಗೇಮ್ QR"
                        : "Age-stratified psychology, parenting guide, screen-free focus habits, TTS mantra portal & 100-day Google Calendar QR"}
                    </p>
                  </div>
                </label>

                {/* Item 9: Personalized Comic Story Narration Book */}
                <label className="flex items-start gap-3 p-2.5 sm:p-3 rounded-2xl bg-amber-950/50 border border-amber-500/40 hover:border-amber-400 cursor-pointer transition-all">
                  <input
                    type="checkbox"
                    checked={packageSelectedItems.comicStory}
                    onChange={(e) => setPackageSelectedItems(prev => ({ ...prev, comicStory: e.target.checked }))}
                    className="mt-0.5 h-5 w-5 rounded border-amber-600 text-amber-500 focus:ring-amber-400 shrink-0"
                  />
                  <div className="text-left text-xs min-w-0">
                    <p className="font-bold text-amber-300 text-sm">
                      {toNativeDigits7L(9, pdfLanguage || "kn")}. 📖 {comicLoc.buttonTitle} (PDF)
                    </p>
                    <p className="text-amber-100/80 mt-0.5 leading-snug">
                      {comicLoc.zipCheckDesc}
                    </p>
                  </div>
                </label>
              </div>

              {/* Conditional Priest Database Selector & Editor when Item 5 (QR Calendar) is checked */}
              {packageSelectedItems.qrCalendar && (
                <div className="rounded-2xl bg-gradient-to-r from-amber-950/40 via-amber-900/30 to-amber-950/40 border border-amber-500/40 p-3 sm:p-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 text-amber-300 text-xs font-bold">
                      <span>📿</span>
                      <span>
                        {pdfLanguage === "kn"
                          ? "ಪೂಜ್ಯ ಪುರೋಹಿತರ ವಿವರಗಳು (Priest Database Consultation)"
                          : "Priest Database Consultation Details"}
                      </span>
                    </div>
                    <span className="text-[10px] text-amber-200/80 bg-amber-900/50 px-2 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                      💾 Auto-Saves to Database
                    </span>
                  </div>

                  <p className="text-[11px] text-amber-100/80 leading-relaxed">
                    {pdfLanguage === "kn"
                      ? "ಡೇಟಾಬೇಸ್‌ನಿಂದ ಪುರೋಹಿತರನ್ನು ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ ಹೊಸ ಪುರೋಹಿತರನ್ನು ಸೇರಿಸಿ. ಹೆಸರು ಅಥವಾ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ತಿದ್ದುಪಡಿ ಮಾಡಿದರೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ಉಳಿಯುತ್ತದೆ:"
                      : "Select an existing priest from database or add a new priest. Any edits to name or phone will automatically update in database:"}
                  </p>

                  {/* Priest Dropdown from Database */}
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                      {pdfLanguage === "kn" ? "ಡೇಟಾಬೇಸ್ ಪುರೋಹಿತರ ಪಟ್ಟಿ (Select from Database)" : "Select Priest from Database"}
                    </label>
                    <select
                      value={selectedPriestId}
                      onChange={(e) => handlePriestSelect(e.target.value)}
                      className="w-full rounded-xl bg-slate-900 border border-amber-500/40 px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
                    >
                      {priestsList.map((p) => {
                        const langKey = (pdfLanguage.split("-")[0] as keyof L5) || "kn";
                        const pName = p.name[langKey] || p.name.kn || p.name.en;
                        const pPhone = p.phone ? ` (${p.phone})` : "";
                        return (
                          <option key={p.id} value={p.id}>
                            {pName}{pPhone}
                          </option>
                        );
                      })}
                      <option value="new_priest">
                        ➕ {pdfLanguage === "kn" ? "ಹೊಸ ಪುರೋಹಿತರನ್ನು ಸೇರಿಸಿ (+ Add New Priest)" : "+ Add New Priest"}
                      </option>
                    </select>
                  </div>

                  {/* Priest Name and Phone editable fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        {pdfLanguage === "kn" ? "ಪುರೋಹಿತರ ಹೆಸರು (Priest Name)" : "Priest Name"}
                      </label>
                      <input
                        type="text"
                        value={priestNameInput}
                        onChange={(e) => setPriestNameInput(e.target.value)}
                        placeholder={pdfLanguage === "kn" ? "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್" : "Shreeram Pandit"}
                        className="w-full rounded-xl bg-slate-900/90 border border-amber-500/40 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                        {pdfLanguage === "kn" ? "ದೂರವಾಣಿ / WhatsApp ಸಂಖ್ಯೆ" : "Phone / WhatsApp"}
                      </label>
                      <input
                        type="text"
                        value={priestPhoneInput}
                        onChange={(e) => setPriestPhoneInput(e.target.value)}
                        placeholder="9972339362"
                        className="w-full rounded-xl bg-slate-900/90 border border-amber-500/40 px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-amber-400"
                      />
                    </div>
                  </div>

                  <p className="text-[10px] text-amber-300/80 italic">
                    {selectedPriestId === "new_priest"
                      ? (pdfLanguage === "kn"
                          ? "✨ ಹೊಸ ಪುರೋಹಿತರನ್ನು ನಮೂದಿಸಿದಾಗ ಅವರು ಡೇಟಾಬೇಸ್‌ಗೆ ಹೊಸದಾಗಿ ಸೇರ್ಪಡೆಗೊಳ್ಳುತ್ತಾರೆ."
                          : "✨ This new priest will be saved into the database for future consultations.")
                      : (pdfLanguage === "kn"
                          ? "🔄 ಹೆಸರು ಅಥವಾ ದೂರವಾಣಿ ಸಂಖ್ಯೆ ಬದಲಾಯಿಸಿದರೆ ಡೇಟಾಬೇಸ್‌ನಲ್ಲಿ ತಕ್ಷಣ ಅಪ್‌ಡೇಟ್ ಆಗುತ್ತದೆ."
                          : "🔄 Editing name or number will update this existing priest in the database.")}
                  </p>
                </div>
              )}
            </div>

            {/* Pinned Footer */}
            <div className="shrink-0 flex items-center justify-between gap-3 border-t border-slate-800 bg-slate-950/80 px-4 py-3 sm:px-5 sm:py-3.5 backdrop-blur-sm">
              <button
                type="button"
                onClick={() => setIsPackageSelectModalOpen(false)}
                className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all"
              >
                {pdfLanguage === "kn" ? "ರದ್ದುಗೊಳಿಸಿ (Cancel)" : "Cancel"}
              </button>
              <button
                type="button"
                onClick={handleConfirmPremiumBundleDownload}
                className="px-4 py-2 sm:px-6 sm:py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs shadow-lg shadow-amber-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <span>📦</span>
                <span>
                  {pdfLanguage === "kn"
                    ? `ಆಯ್ಕೆಮಾಡಿದ ZIP ಡೌನ್‌ಲೋಡ್ (${Object.values(packageSelectedItems).filter(Boolean).length})`
                    : `Download Selected ZIP (${Object.values(packageSelectedItems).filter(Boolean).length})`}
                </span>
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Royal Baggona Premium Bundle Progress & Result Modal */}
      {bundleModalOpen && typeof document !== "undefined" && createPortal(
        <div
          className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-4 bg-slate-950/85 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (!isGeneratingPremiumBundle && e.target === e.currentTarget) {
              setBundleModalOpen(false);
            }
          }}
        >
          <div className="relative my-auto w-full max-w-lg max-h-[88vh] flex flex-col rounded-3xl bg-gradient-to-b from-slate-900 via-indigo-950 to-slate-900 text-white shadow-2xl border-2 border-amber-500/50 overflow-hidden">
            {/* Pinned Header */}
            <div className="shrink-0 flex items-center justify-between border-b border-amber-500/30 px-5 py-3.5 bg-slate-950/70 backdrop-blur-sm">
              <div className="flex items-center gap-3 min-w-0">
                <span className="text-2xl sm:text-3xl shrink-0">👑</span>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-extrabold text-amber-300 truncate">
                    {pdfLanguage === "kn" ? "ಬಗ್ಗೋಣ ಪ್ರೀಮಿಯಂ ಡೌನ್‌ಲೋಡ್" : "Baggona Premium Download"}
                  </h3>
                  <p className="text-xs text-slate-300 truncate">
                    {form.name || "Devotee"} · {pdfLanguage.toUpperCase()}
                  </p>
                </div>
              </div>
              {!isGeneratingPremiumBundle && (
                <button
                  type="button"
                  onClick={() => setBundleModalOpen(false)}
                  className="shrink-0 ml-3 rounded-full w-8 h-8 flex items-center justify-center bg-slate-800 text-slate-300 hover:text-white hover:bg-rose-600 border border-slate-700 hover:border-rose-500 transition-colors font-bold text-sm shadow-sm"
                  aria-label="Close"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4 custom-scrollbar">
              {/* In Progress State */}
              {isGeneratingPremiumBundle && (
                <div className="space-y-5 py-2">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full border-4 border-amber-500/30 border-t-amber-400 animate-spin mb-3" />
                    <p className="text-2xl font-black text-amber-300">{bundleProgress}%</p>
                    <p className="text-xs sm:text-sm font-medium text-slate-300 mt-1 max-w-sm">{bundleStageText}</p>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-amber-500/30 p-0.5">
                    <div
                      className="bg-gradient-to-r from-amber-500 via-amber-400 to-amber-300 h-full rounded-full transition-all duration-300 shadow-sm shadow-amber-400"
                      style={{ width: `${bundleProgress}%` }}
                    />
                  </div>

                  {/* Checklist - 5 Options */}
                  <div className="bg-slate-950/60 rounded-2xl p-3.5 sm:p-4 border border-slate-800 space-y-2 text-xs">
                    {packageSelectedItems.kundli && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 25 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 25 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          1. Baggona Janana Kundali & Dasha (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.remedy && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 45 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 45 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          2. Daivika Parihara Remedies Report (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.bhavishya && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 70 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 70 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          3. Baggona Divya Bhavishya V1 - 10 Chapters (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.dosha && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 80 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 80 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          4. Kundli Comprehensive Doshas Report (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.qrCalendar && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 89 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 89 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          5. Next 30-Day Auspicious Calendar QR Card (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.fiveYear && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 92 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 92 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          6. Next 5 Years Details Forecast (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.master25 && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 93 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 93 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                          7. Sampoorna 25-Chapter Master Booklet (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.balaBhavishya && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 95 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 95 ? "text-emerald-300 font-semibold" : "text-slate-400"}>
                          8. Child & Youth Future + 100-Day Quest (Ages 1m–20y) (PDF)
                        </span>
                      </div>
                    )}
                    {packageSelectedItems.comicStory && (
                      <div className="flex items-center gap-2">
                        <span>{bundleProgress >= 96 ? "✅" : "⏳"}</span>
                        <span className={bundleProgress >= 96 ? "text-amber-300 font-semibold" : "text-slate-400"}>
                          9. {comicLoc.buttonTitle} (PDF)
                        </span>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <span>{bundleProgress >= 100 ? "✅" : "⏳"}</span>
                      <span className={bundleProgress >= 100 ? "text-amber-200 font-semibold" : "text-slate-400"}>
                        10. High-Compression ZIP Bundle Packaging
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* Completed State */}
              {!isGeneratingPremiumBundle && bundleDownloadedPdfs && (
                <div className="space-y-4 py-1">
                  <div className="rounded-2xl bg-emerald-950/50 border border-emerald-500/40 p-3 sm:p-4 text-center">
                    <span className="text-2xl sm:text-3xl block mb-1">🎉</span>
                    <h4 className="text-sm sm:text-base font-bold text-emerald-300">
                      {pdfLanguage === "kn" ? "ZIP ಬಂಡಲ್ ಯಶಸ್ವಿಯಾಗಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!" : "ZIP Bundle Downloaded Successfully!"}
                    </h4>
                    <p className="text-xs text-emerald-200/80 mt-1">
                      {pdfLanguage === "kn"
                        ? "ಆಯ್ಕೆಮಾಡಿದ ಎಲ್ಲಾ ಅಧಿಕೃತ ದಾಖಲೆಗಳು ZIP ಕಡತದಲ್ಲಿ ಡೌನ್‌ಲೋಡ್ ಆಗಿವೆ. ಅಗತ್ಯವಿದ್ದಲ್ಲಿ ಪ್ರತ್ಯೇಕ ಪಿಡಿಎಫ್‌ಗಳನ್ನೂ ಕೆಳಗೆ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿಕೊಳ್ಳಬಹುದು:"
                        : "All selected official documents are saved in your ZIP bundle. You can also download each individual PDF below:"}
                    </p>
                  </div>

                  {/* Direct Download Links */}
                  <div className="space-y-2">
                    {bundleDownloadedPdfs.zip && (
                      <a
                        href={bundleDownloadedPdfs.zip.url}
                        download={bundleDownloadedPdfs.zip.fileName}
                        className="flex items-center justify-between p-3 sm:p-3.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black text-xs sm:text-sm shadow-md transition-all active:scale-[0.98]"
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="text-base sm:text-lg shrink-0">📦</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="leading-tight font-extrabold truncate">{pdfLanguage === "kn" ? "ಸಂಪೂರ್ಣ ZIP ಬಂಡಲ್ ಮತ್ತೆ ಡೌನ್‌ಲೋಡ್" : "Download ZIP Bundle Again"}</p>
                            <p className="text-[10px] sm:text-[11px] font-medium opacity-90 truncate">{bundleDownloadedPdfs.zip.fileName}</p>
                          </div>
                        </div>
                        <span className="shrink-0 ml-2">⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.panchanga && (
                      <a
                        href={bundleDownloadedPdfs.panchanga.url}
                        download={bundleDownloadedPdfs.panchanga.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">📜</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">೧. ಜನನ ಕುಂಡಲಿ & ದಶಾ-ಭುಕ್ತಿ (PDF)</p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.panchanga.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.remedy && (
                      <a
                        href={bundleDownloadedPdfs.remedy.url}
                        download={bundleDownloadedPdfs.remedy.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">🪔</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">೨. ದೈವಿಕ ಪರಿಹಾರ ವರದಿ (PDF)</p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.remedy.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.bhavishya && (
                      <a
                        href={bundleDownloadedPdfs.bhavishya.url}
                        download={bundleDownloadedPdfs.bhavishya.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">🔮</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">೩. ಬಗ್ಗೋಣ ದಿವ್ಯ ಭವಿಷ್ಯ V1 (PDF)</p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.bhavishya.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.dosha && (
                      <a
                        href={bundleDownloadedPdfs.dosha.url}
                        download={bundleDownloadedPdfs.dosha.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">🛡️</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">೪. ಕುಂಡಲಿ ಸಮಗ್ರ ದೋಷಗಳ ವರದಿ (PDF)</p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.dosha.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.qrCalendar && (
                      <a
                        href={bundleDownloadedPdfs.qrCalendar.url}
                        download={bundleDownloadedPdfs.qrCalendar.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">📱</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">೫. ಮುಂದಿನ 30-ದಿನಗಳ ಮುಹೂರ್ತ QR ಕಾರ್ಡ್ (PDF)</p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.qrCalendar.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.fiveYear && (
                      <a
                        href={bundleDownloadedPdfs.fiveYear.url}
                        download={bundleDownloadedPdfs.fiveYear.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">🌟</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">
                              {pdfLanguage === "kn" ? "೬. ಮುಂದಿನ ೫ ವರ್ಷಗಳ ಭವಿಷ್ಯ ವರದಿ (PDF)" : "6. Next 5 Years Details Forecast (PDF)"}
                            </p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.fiveYear.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.master25 && (
                      <a
                        href={bundleDownloadedPdfs.master25.url}
                        download={bundleDownloadedPdfs.master25.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">📖</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">
                              {pdfLanguage === "kn" ? "೭. ಸಂಪೂರ್ಣ ೨೫ ಅಧ್ಯಾಯಗಳ ಮಹಾ ಜಾತಕ (PDF)" : "7. Sampoorna 25-Chapter Master Booklet (PDF)"}
                            </p>
                            <p className="text-[10px] text-slate-400 font-normal truncate">{bundleDownloadedPdfs.master25.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-400 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                      </a>
                    )}

                    {bundleDownloadedPdfs.balaBhavishya && (
                      <div className="space-y-1.5">
                        <a
                          href={bundleDownloadedPdfs.balaBhavishya.url}
                          download={bundleDownloadedPdfs.balaBhavishya.fileName}
                          className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-emerald-950/70 hover:bg-emerald-900/70 border border-emerald-500/40 text-emerald-200 text-xs font-bold transition-all"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="shrink-0">🌱</span>
                            <div className="text-left min-w-0 truncate">
                              <p className="font-semibold text-white truncate">
                                {pdfLanguage === "kn"
                                  ? "೮. ಬಾಲ ಭವಿಷ್ಯ & ೧೦೦ ದಿನಗಳ ಸಂಸ್ಕಾರ ಕ್ವೆಸ್ಟ್ (PDF)"
                                  : "8. Child & Youth Future + 100-Day Quest (PDF)"}
                              </p>
                              <p className="text-[10px] text-emerald-300/80 font-normal truncate">{bundleDownloadedPdfs.balaBhavishya.fileName}</p>
                            </div>
                          </div>
                          <span className="text-emerald-300 text-[11px] shrink-0 ml-2">ಡೌನ್‌ಲೋಡ್ ⬇️</span>
                        </a>
                        {balaPortalShareUrl && (
                          <button
                            type="button"
                            onClick={handleCopyBalaPortalUrl}
                            className="w-full py-2 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/50 text-emerald-200 text-xs font-bold transition-all"
                          >
                            {balaLinkCopied
                              ? BALA_CHARACTER_LABELS[normalizeBalaLang(pdfLanguage)].copiedToast
                              : BALA_CHARACTER_LABELS[normalizeBalaLang(pdfLanguage)].copyLinkBtn}
                          </button>
                        )}
                      </div>
                    )}

                    {bundleDownloadedPdfs.comicStory && (
                      <a
                        href={bundleDownloadedPdfs.comicStory.url}
                        download={bundleDownloadedPdfs.comicStory.fileName}
                        className="flex items-center justify-between p-2.5 sm:p-3 rounded-xl bg-amber-950/60 hover:bg-amber-900/60 border border-amber-500/40 text-amber-200 text-xs font-bold transition-all"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span className="shrink-0">📖</span>
                          <div className="text-left min-w-0 truncate">
                            <p className="font-semibold text-white truncate">
                              {toNativeDigits7L(9, pdfLanguage || "kn")}. {comicLoc.buttonTitle} (PDF)
                            </p>
                            <p className="text-[10px] text-amber-300/80 font-normal truncate">{bundleDownloadedPdfs.comicStory.fileName}</p>
                          </div>
                        </div>
                        <span className="text-amber-300 text-[11px] shrink-0 ml-2">⬇️</span>
                      </a>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Pinned Footer (when completed) */}
            {!isGeneratingPremiumBundle && bundleDownloadedPdfs && (
              <div className="shrink-0 flex items-center justify-center border-t border-slate-800 bg-slate-950/80 p-3 sm:p-3.5 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setBundleModalOpen(false)}
                  className="px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
                >
                  {pdfLanguage === "kn" ? "ಮುಚ್ಚಿ (Close)" : "Close"}
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* Super Admin & Baggona Devotee Database Search Modal */}
      {isSuperAdminOrBaggona && (
        <DevoteeDatabaseSearchModal
          isOpen={isDevoteeSearchModalOpen}
          onClose={() => setIsDevoteeSearchModalOpen(false)}
          onSelect={handleSelectDevoteeFromDb}
        />
      )}

      {/* Super Admin & Baggona Kundli Reading Gurukula Modal */}
      {isSuperAdminOrBaggona && result && (
        <KundliReadingGurukulaModal
          isOpen={isGurukulaModalOpen}
          onClose={() => setIsGurukulaModalOpen(false)}
          kundli={result}
          birthDate={birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : form.birthDate}
          birthTime={birthTimeHm.trim()}
          nativeName={form.name || (pdfLanguage === "kn" ? "ಜಾತಕರು" : "Devotee")}
          gender={form.gender}
        />
      )}

      {/* Hidden Container for Kundli Doshas PDF Generation */}
      {doshaReport && (
        <div
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
          aria-hidden="true"
        >
          <KundliDoshaPdfTemplate
            id="kundli-doshas-pdf-container"
            report={doshaReport}
            lang={pdfLanguage as any}
            overridePriestName={priestNameInput}
            overridePriestPhone={priestPhoneInput}
          />
        </div>
      )}

      {/* Hidden Container for 30-Day Auspicious Calendar QR Card PDF Generation */}
      {result && (
        <div
          id="kundli-30day-qr-container"
          style={{
            position: "fixed",
            left: 0,
            top: 0,
            width: 900,
            opacity: 0,
            pointerEvents: "none",
            zIndex: -1,
            overflow: "hidden",
            height: 0
          }}
        >
          <Kundli30DayQrCard
            profile={qrCardProfile}
            lang={pdfLanguage}
            panditName={priestNameInput || "Shreeram Pandit"}
            priestPhone={priestPhoneInput || "9972339362"}
            qrDataUrl={qrCardDataUrl}
            placeLabel={placeDisplay || homePlaceName.trim() || locationCore || "Gokarna"}
            pincode={form.pincode || "581326"}
            lat={typeof form.latitude === "number" ? form.latitude : 14.54}
            lng={typeof form.longitude === "number" ? form.longitude : 74.31}
          />
        </div>
      )}

      {/* Special Divine Consultation & Reports Modal */}
      {isSpecialConsultationOpen && result && (
        <SpecialDivineConsultationModal
          isOpen={isSpecialConsultationOpen}
          onClose={() => setIsSpecialConsultationOpen(false)}
          kundli={result}
          formInput={{
            name: form.name || (pdfLanguage === "kn" ? "ಭಕ್ತಾದಿಗಳು" : pdfLanguage === "hi" ? "जातक" : pdfLanguage === "te" ? "భక్తులు" : pdfLanguage === "ta" ? "பக்தர்கள்" : "Devotee"),
            birthDate: birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : (form.birthDate || "1990-01-01"),
            birthTime: birthTimeHm.trim() || "12:00",
            maritalStatus: form.maritalStatus || "general",
            gender: form.gender
          }}
          initialLang={pdfLanguage}
          priestName={priestNameInput || "ಶ್ರೀ ಶ್ರೀರಾಮ್ ಪಂಡಿತ್"}
          priestPhone={priestPhoneInput || "9972339362"}
        />
      )}

    </Card>
  );
}
