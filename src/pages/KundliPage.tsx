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
import { resolvePlaceFromPincode, GERMAN_MAJOR_CITIES, type CitySearchResult } from "../services/locationApi";
import { CityAutocomplete } from "../components/kundli/CityAutocomplete";
import { useAuthStore, SUPER_ADMIN_USERNAMES } from "../features/auth/authStore";
import { DevoteeDatabaseSearchModal } from "../components/kundli/DevoteeDatabaseSearchModal";
import type { DevoteeProfile } from "../services/devoteeSearchService";
import { SpecialDivineConsultationModal } from "../components/consultation/SpecialDivineConsultationModal";
import { KundliReadingGurukulaModal } from "../components/kundli/KundliReadingGurukulaModal";
import { KundliPortal3DLoader } from "../components/loaders/KundliPortal3DLoader";
import { KundliActionsDrawer, type KundliActionItem } from "../components/kundli/KundliActionsDrawer";
import { APP_VERSION } from "../config/appVersion";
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
  const [isActionsDrawerOpen, setIsActionsDrawerOpen] = useState(false);
  const [showOptionalDetails, setShowOptionalDetails] = useState(false);
  const [showPlaceRefine, setShowPlaceRefine] = useState(false);
  const [isGeneratingKundli, setIsGeneratingKundli] = useState(false);
  const [isClosingLoader, setIsClosingLoader] = useState(false);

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

  const [isCustomGotra, setIsCustomGotra] = useState<boolean>(() => {
    const initialGotra = (initialSession?.input?.gothra ?? initialDraft?.input?.gothra ?? "").trim();
    return Boolean(
      initialGotra && !GOTRA_OPTIONS.some((opt) => opt.toLowerCase() === initialGotra.toLowerCase())
    );
  });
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
  const [cityQuery, setCityQuery] = useState<string>(() => initialSession?.placeLabel ?? initialDraft?.placeLabel ?? "");
  const [selectedCityPlace, setSelectedCityPlace] = useState<CitySearchResult | null>(null);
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
    setCityQuery(place || "");
    setSelectedCityPlace(
      place
        ? {
            id: `db-${devotee.id}`,
            name: place,
            region: pin ? `PIN ${pin}` : "Saved location",
            country: "",
            countryCode: /^[1-9]\d{5}$/.test(pin || "") ? "IN" : "GL",
            pincode: pin,
            lat,
            lng,
            source: "india"
          }
        : null
    );

    if (pin) {
      lastResolvedPinRef.current = pin;
    }

    // 4. Gotra matching against GOTRA_OPTIONS (supports custom "Other" gotras)
    let matchedGotra = devotee.gothra?.trim() || "";
    let customFlag = false;
    if (matchedGotra) {
      const found = GOTRA_OPTIONS.find((g) => g.toLowerCase() === matchedGotra.toLowerCase());
      if (found) {
        matchedGotra = found;
      } else {
        customFlag = true;
      }
    }
    setIsCustomGotra(customFlag);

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
        const formatted = foundGothra.charAt(0).toUpperCase() + foundGothra.slice(1);
        const matchedOpt = GOTRA_OPTIONS.find((opt) => opt.toLowerCase() === formatted.toLowerCase());
        if (matchedOpt) {
          setIsCustomGotra(false);
          setForm(f => ({ ...f, gothra: matchedOpt }));
        } else {
          setIsCustomGotra(true);
          setForm(f => ({ ...f, gothra: formatted }));
        }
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
    const hasValidIndianPin = /^[1-9]\d{5}$/.test(pin);
    const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng) && !(lat === 0 && lng === 0);
    const hasCitySelection = Boolean(
      hasValidCoords &&
        (selectedCityPlace ||
          (cityQuery.trim().length >= 3 && locationCore.trim().length > 0 && !/pin not found|loading/i.test(locationCore)) ||
          (homePlaceName.trim().length > 0 && locationCore.trim().length > 0))
    );

    if (!hasValidIndianPin && !hasCitySelection) {
      if (isOffline) {
        pin = "581326";
        lat = 14.5479;
        lng = 74.3188;
      } else {
        setError(
          i18n.language.startsWith("kn")
            ? "ದಯವಿಟ್ಟು ನಗರದ ಹೆಸರನ್ನು (3+ ಅಕ್ಷರಗಳು) ಆಯ್ಕೆಮಾಡಿ ಅಥವಾ 6-ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ."
            : "Please select a city name (type 3+ letters) or enter a valid 6-digit PIN code."
        );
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
    const isTestEnv = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
    const loaderStartMs = typeof performance !== "undefined" ? performance.now() : Date.now();
    setIsClosingLoader(false);
    setIsGeneratingKundli(true);

    try {
      if (!isTestEnv && typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
        await new Promise<void>((resolve) =>
          window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
        );
      }

      const output = await calculateKundliWithPlaceSun(payload, { ayanamsaModel, nodeType });
      setResult(output);
      setActiveView("jataka");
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

      if (!isTestEnv) {
        const minDisplayMs = 2400;
        const elapsed =
          (typeof performance !== "undefined" ? performance.now() : Date.now()) - loaderStartMs;
        if (elapsed < minDisplayMs) {
          await new Promise((resolve) => setTimeout(resolve, minDisplayMs - elapsed));
        }
        if (typeof window !== "undefined" && typeof window.requestAnimationFrame === "function") {
          await new Promise<void>((resolve) =>
            window.requestAnimationFrame(() => window.requestAnimationFrame(() => resolve()))
          );
        }
        setIsClosingLoader(true);
        await new Promise((resolve) => setTimeout(resolve, 320));
      }
    } catch (genErr) {
      console.error("Failed to generate Kundali:", genErr);
      setError(
        i18n.language.startsWith("kn")
          ? "ಕುಂಡಲಿ ಗಣನೆಯಲ್ಲಿ ದೋಷ ಉಂಟಾಗಿದೆ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ."
          : "Could not generate Kundali. Please verify your birth details and try again."
      );
    } finally {
      setIsClosingLoader(false);
      setIsGeneratingKundli(false);
    }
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
    setIsCustomGotra(false);
    setForm((f) => ({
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

  const isKnUi = Boolean(i18n.language?.startsWith("kn"));
  const uiLangSeven: SevenLang = normalizeSevenLang(i18n.language || "en");

  const pdfLanguageOptions = [
    { code: "kn", label: "ಕನ್ನಡ" },
    { code: "en", label: "English" },
    { code: "hi", label: "हिन्दी" },
    { code: "mr", label: "मराठी" },
    { code: "te", label: "తెలుగు" },
    { code: "ta", label: "தமிழ்" },
    { code: "ml", label: "മലയാളം" }
  ];

  const gotraSelectValue = isCustomGotra
    ? "__OTHER__"
    : GOTRA_OPTIONS.find((opt) => opt.toLowerCase() === (form.gothra ?? "").trim().toLowerCase()) ?? "";

  const handleEditDetails = () => {
    useKundliViewerStore.getState().resetResult();
    setResult(null);
    setIsActionsDrawerOpen(false);
  };

  const handleResetKundali = () => {
    clearKundliSession();
    setResult(null);
    setIsCustomGotra(false);
    setShowOptionalDetails(false);
    setShowPlaceRefine(false);
    setIsActionsDrawerOpen(false);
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
    setCityQuery("");
    setSelectedCityPlace(null);
    setLocationCore(placeLabelStore);
    setDasha([]);
    setDailyPrediction("");
  };

  const handleDownloadKundaliOnly = async () => {
    const el = traditionalExportRef.current;
    const dashaEl = dashaExportRef.current;
    if (!el) return;
    try {
      setIsTranslating(true);
      setDynamicValues({});
      await new Promise((r) => setTimeout(r, 100));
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
  };

  const handleDownloadDashaPdfOnly = async () => {
    setIsGeneratingDashaPdf(true);
    try {
      await new Promise((r) => setTimeout(r, 100));
      const el = dashaExportRef.current;
      if (el) {
        await exportDashaPdf(el, `Dasha_Bhukti_Timeline_${form.name || "chart"}`);
      }
    } catch (e) {
      console.error("PDF generation failed:", e);
    } finally {
      setIsGeneratingDashaPdf(false);
    }
  };

  const activeViewLabel = useMemo(() => {
    switch (activeView) {
      case "dasha":
        return isKnUi ? "ದಶಾ-ಭುಕ್ತಿ" : "Dasha Bhukti";
      case "remedy":
        return isKnUi ? "ದೈವಿಕ ಪರಿಹಾರ" : "Divine Remedies";
      case "lifeguidance":
        return isKnUi ? "ಜೀವನ ಮಾರ್ಗದರ್ಶನ" : "Life Guidance";
      case "balavidya":
        return isKnUi ? "ಬಾಲ ವಿದ್ಯಾ" : "Bala Vidya";
      case "jataka":
      default:
        return isKnUi ? "ಜಾತಕ ವಿವರ" : "Jataka Details";
    }
  }, [activeView, isKnUi]);

  const heroSnapshots = useMemo(() => {
    if (!result) return null;
    const moonPlanet = result.planets.find((p) => p.name === "Moon");
    const lagnaText = RASHI_L5[result.lagnaRashi.index]
      ? pick(RASHI_L5[result.lagnaRashi.index], i18n.language || "en")
      : result.lagnaRashi.english;
    const rashiText = RASHI_L5[result.moonSign.index]
      ? pick(RASHI_L5[result.moonSign.index], i18n.language || "en")
      : result.moonSign.english;
    const nakIdx = moonPlanet?.nakshatra?.index;
    const nakText =
      typeof nakIdx === "number" && NAKSHATRA_7L[nakIdx]
        ? NAKSHATRA_7L[nakIdx][uiLangSeven] || NAKSHATRA_7L[nakIdx].en
        : moonPlanet?.nakshatra?.sanskrit || moonPlanet?.nakshatra?.english || "—";
    const padaNum = toNativeDigits7L(result.moonPada, i18n.language || "en");
    return {
      lagnaText,
      rashiText,
      nakText,
      padaText: isKnUi ? `ಪಾದ ${padaNum}` : `Pada ${padaNum}`
    };
  }, [result, i18n.language, uiLangSeven, isKnUi]);

  const kundliActionItems: KundliActionItem[] = [
    // Group 1: Explore Your Chart Views
    {
      id: "view-jataka",
      group: "views",
      icon: "📜",
      title: isKnUi ? "ಜಾತಕ & ಪಂಚಾಂಗ ವಿವರ" : "Jataka Details",
      subtitle: isKnUi ? "ದಕ್ಷಿಣ ಭಾರತೀಯ ಪತ್ರಿಕೆ ಹಾಗೂ ಗ್ರಹ ಸ್ಥಿತಿ" : "Traditional South Indian Patrika & planetary grid",
      active: activeView === "jataka",
      tone: "gold",
      onClick: () => setActiveView("jataka")
    },
    {
      id: "view-dasha",
      group: "views",
      icon: "🪐",
      title: isKnUi ? "ಸಂಪೂರ್ಣ ದಶಾ-ಭುಕ್ತಿ" : "Complete Dasha Bhukti",
      subtitle: isKnUi ? "೧೨೦ ವರ್ಷಗಳ ಮಹಾದಶಾ & ಭುಕ್ತಿ ಕಾಲಚಕ್ರ" : "120-year Vimshottari grid & visual timeline",
      active: activeView === "dasha",
      tone: "indigo",
      onClick: () => setActiveView("dasha")
    },
    {
      id: "view-remedy",
      group: "views",
      icon: "🪔",
      title: isKnUi ? "ದೈವಿಕ ಪರಿಹಾರಗಳು" : "Divine Remedies",
      subtitle: isKnUi ? "ಮಂತ್ರ, ಸ್ತೋತ್ರ, ಜಪ ಹಾಗೂ ಶಾಸ್ತ್ರೋಕ್ತ ವಿಧಾನ" : "Mantras, temple remedies & ritual guidance",
      active: activeView === "remedy",
      tone: "gold",
      onClick: () => setActiveView("remedy")
    },
    {
      id: "view-lifeguidance",
      group: "views",
      icon: "🧭",
      title: isKnUi ? "ಪರಿಪೂರ್ಣ ಜೀವನ ಮಾರ್ಗದರ್ಶನ" : "Life Guidance",
      subtitle: isKnUi ? "ವೃತ್ತಿ, ಧನ ಹಾಗೂ ದೈನಂದಿನ ದಿಕ್ಕು" : "Career, harmony & personal life direction",
      active: activeView === "lifeguidance",
      tone: "default",
      onClick: () => setActiveView("lifeguidance")
    },
    {
      id: "view-balavidya",
      group: "views",
      icon: "🌱",
      title: isKnUi ? "ಬಾಲ ವಿದ್ಯಾ & ಸಂಸ್ಕಾರ ಮಂಡಲ" : "Bala Vidya & Student Hub",
      subtitle: isKnUi ? "ಮಕ್ಕಳ ವಿದ್ಯೆ, ಏಕಾಗ್ರತೆ & ಸಂಸ್ಕಾರ ಮಾರ್ಗ" : "Student focus, sanskara & nurturing insights",
      active: activeView === "balavidya",
      tone: "emerald",
      onClick: () => setActiveView("balavidya")
    },

    // Group 2: Deep Readings & Consultations
    {
      id: "insight-bhagyodaya",
      group: "insights",
      icon: "🌟",
      title: isKnUi ? "ಭಾಗ್ಯೋದಯ ಮಹಾದರ್ಶನ" : "View Bhagyodaya Dossier",
      subtitle: isKnUi ? "ಧನ ಯೋಗ, ಸಾಲ ಮುಕ್ತಿ & ೧೦ ವರ್ಷಗಳ ಸುವರ್ಣ ಕಾಲ" : "10-year golden milestones, wealth & destiny dossier",
      tone: "gold",
      onClick: () => useAppStore.getState().setPage("bhagyodaya")
    },
    {
      id: "insight-instant",
      group: "insights",
      icon: "🔮",
      title: isKnUi ? "ತ್ವರಿತ ಭವಿಷ್ಯ & ನೇರ ಪ್ರಶ್ನೆ" : "Instant Reading & Ask Q&A",
      subtitle: isKnUi ? "ಮನಸ್ಸಿನ ಸ್ಥಿತಿ, ರತ್ನ ಶಿಫಾರಸು & ಧ್ವನಿ ಪ್ರಶ್ನೋತ್ತರ" : "Current phase analysis, gemstones & voice Q&A",
      tone: "indigo",
      onClick: () => useAppStore.getState().setPage("instant_reading")
    },
    {
      id: "insight-doshas",
      group: "insights",
      icon: "🛡️",
      title: isKnUi ? "ಜಾತಕ ದೋಷಗಳು & ಶಾಂತಿ" : "Kundli Doshas & Shanti",
      subtitle: isKnUi ? "ಪಿತೃ, ಕಾಳಸರ್ಪ, ಕುಜ, ದಶಾ ಸಂಧಿ & ಶಾಂತಿ ಪತ್ರ" : "Pitru, Kala Sarpa, Kuja, Dasha Sandhi & shanti",
      tone: "crimson",
      onClick: () => useAppStore.getState().setPage("doshas")
    },
    ...(isSuperAdminOrBaggona
      ? [
          {
            id: "insight-gurukula-page",
            group: "insights" as const,
            icon: "🎓",
            title: isKnUi ? "ಕುಂಡಲಿ ವಾಚನ ಗುರು (ಪುಟ)" : "Kundli Reading Masterclass",
            subtitle: isKnUi ? "ಅಡ್ಮಿನ್ ವಿಶೇಷ: ಎಲ್ಲಿ ನೋಡಬೇಕು, ಏಕೆ ಈ ಫಲ & ನುಡಿ" : "Admin: where to look, why & consultation script",
            tone: "gold" as const,
            onClick: handleOpenGurukulaPage
          },
          {
            id: "insight-gurukula-modal",
            group: "insights" as const,
            icon: "🪟",
            title: isKnUi ? "ಕುಂಡಲಿ ವಾಚನ ಗುರು (ಪಾಪ್-ಅಪ್)" : "Masterclass Pop-up View",
            subtitle: isKnUi ? "ಚಾರ್ಟ್ ಪಕ್ಕದಲ್ಲೇ ಕಲಿಕಾ ವಿವರ ತೆರೆಯಿರಿ" : "Open reading coach overlay over this chart",
            tone: "default" as const,
            onClick: () => setIsGurukulaModalOpen(true)
          }
        ]
      : []),

    // Group 3: Reports & PDF Downloads
    {
      id: "dl-special-consult",
      group: "downloads",
      icon: "✨",
      title: isKnUi ? "ವಿಶೇಷ ದೈವಿಕ ಸಮಾಲೋಚನೆ & ವರದಿಗಳು" : "Special Divine Consultation & Reports",
      subtitle: isKnUi ? "೧೨-ತಿಂಗಳು, ವಿವಾಹ, ವೃತ್ತಿ, ರತ್ನ & ಆಯುರ್ವೇದ" : "12-month forecast, marriage, wealth, gems & Q&A",
      tone: "indigo",
      disabled: isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf,
      onClick: () => setIsSpecialConsultationOpen(true)
    },
    {
      id: "dl-premium-zip",
      group: "downloads",
      icon: "👑",
      title: isGeneratingPremiumBundle
        ? `${bundleProgress}% ${isKnUi ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Generating..."}`
        : isKnUi
        ? "ಪ್ರೀಮಿಯಂ ಡೌನ್‌ಲೋಡ್ (ZIP ಬಂಡಲ್)"
        : "Premium Download (ZIP Package)",
      subtitle: isKnUi
        ? "ಕುಂಡಲಿ, ಪರಿಹಾರ, ಭವಿಷ್ಯ, ದೋಷ, QR & ಸಂಪುಟಗಳ ZIP"
        : "All-in-one customized PDF bundle inside one ZIP",
      tone: "gold",
      loading: isGeneratingPremiumBundle,
      disabled: isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf,
      onClick: handlePremiumDownload
    },
    {
      id: "dl-master25",
      group: "downloads",
      icon: "🔱",
      title: isGeneratingMaster25Pdf
        ? `${master25Progress}% ${pdfLanguage === "kn" ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Generating..."}`
        : getMaster25ButtonLabel(pdfLanguage || i18n.language),
      subtitle: isGeneratingMaster25Pdf && master25ProgressMsg
        ? master25ProgressMsg
        : getMaster25ButtonSub(pdfLanguage || i18n.language),
      tone: "gold",
      loading: isGeneratingMaster25Pdf,
      disabled: isGeneratingMaster25Pdf || isGeneratingPremiumBundle || isTranslating || isGeneratingDashaPdf,
      onClick: () => void handleDownloadMaster25Pdf()
    },
    {
      id: "dl-bala",
      group: "downloads",
      icon: "🌿",
      title: isGeneratingBalaPdf
        ? `${balaProgress}% ${pdfLanguage === "kn" ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Preparing..."}`
        : pdfLanguage === "kn"
        ? "ಬಾಲ ಭವಿಷ್ಯ & ೧೦೦ ದಿನಗಳ ಕ್ವೆಸ್ಟ್ PDF"
        : "Child & Youth Future + 100-Day Quest PDF",
      subtitle: pdfLanguage === "kn"
        ? "೧ ತಿಂಗಳು – ೨೦ ವರ್ಷ • ಪೋಷಕರ ಮಾರ್ಗದರ್ಶಿ & QR"
        : "Ages 1m–20y • Parenting playbook & game QR",
      tone: "emerald",
      loading: isGeneratingBalaPdf,
      disabled: isGeneratingBalaPdf || isGeneratingMaster25Pdf || isGeneratingPremiumBundle || isTranslating,
      onClick: () => void handleDownloadBalaPdf()
    },
    {
      id: "dl-kundali-only",
      group: "downloads",
      icon: "📄",
      title: isTranslating
        ? isKnUi ? "ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Preparing PDF..."
        : isKnUi
        ? "ಜನನ ಕುಂಡಲಿ ಮಾತ್ರ (PDF)"
        : "Janana Kundali Only (PDF)",
      subtitle: isKnUi ? "ಪತ್ರಿಕೆ & ದಶಾ-ಭುಕ್ತಿ ಪಿಡಿಎಫ್" : "Patrika sheet with Dasha-Bhukti summary",
      tone: "default",
      loading: isTranslating,
      disabled: isTranslating || isGeneratingDashaPdf || isGeneratingPremiumBundle,
      onClick: () => void handleDownloadKundaliOnly()
    },

    // Group 4: Manage Chart
    {
      id: "manage-edit",
      group: "manage",
      icon: "✏️",
      title: isKnUi ? "ವಿವರ ತಿದ್ದಿ" : "Edit Details",
      tone: "gold",
      onClick: handleEditDetails
    },
    {
      id: "manage-reset",
      group: "manage",
      icon: "🔄",
      title: isKnUi ? "ಹೊಸ ಜಾತಕ" : "New / Reset",
      tone: "rose",
      onClick: handleResetKundali
    }
  ];

  const isAnyInlinePdfRunning = isGeneratingMaster25Pdf || isGeneratingBalaPdf || isTranslating;

  return (
    <div className="jk-calm-panel space-y-6">
      {!(result && birthDatePicker && birthTimeHm.trim()) ? (
        /* ══════════════════════════════════════════════════════════════════
           PAGE 1: LUXURY JANANA KUNDALI INPUT SANCTUARY (Clutter-Free)
           ══════════════════════════════════════════════════════════════════ */
        <div className="relative overflow-hidden rounded-[2rem] border border-amber-300/55 bg-gradient-to-b from-[#fffdf8]/95 via-[#fcf8ee]/95 to-[#f7f2e7]/95 shadow-[0_24px_70px_-20px_rgba(30,27,75,0.22)]">
          {/* Royal Obsidian & Champagne Gold Hero Band */}
          <div className="relative overflow-hidden bg-gradient-to-br from-[#0b0a1f] via-[#171338] to-[#261b48] px-6 py-7 sm:px-9 sm:py-8 text-amber-50 border-b border-amber-400/35">
            {/* Subtle 3D-feel Celestial Astrolabe Watermark */}
            <svg
              aria-hidden="true"
              viewBox="0 0 260 260"
              className="jk-astrolabe-drift pointer-events-none absolute -right-14 -top-16 h-64 w-64 sm:h-72 sm:w-72 opacity-20"
            >
              <circle cx="130" cy="130" r="118" fill="none" stroke="#fbbf24" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="130" cy="130" r="96" fill="none" stroke="#fcd34d" strokeWidth="1.2" />
              <circle cx="130" cy="130" r="70" fill="none" stroke="#a5b4fc" strokeWidth="0.9" strokeDasharray="2 5" />
              <circle cx="130" cy="130" r="42" fill="none" stroke="#fbbf24" strokeWidth="1" />
              {Array.from({ length: 12 }).map((_, i) => (
                <line
                  key={i}
                  x1="130"
                  y1="14"
                  x2="130"
                  y2="34"
                  stroke="#fbbf24"
                  strokeWidth="1.4"
                  transform={`rotate(${i * 30} 130 130)`}
                />
              ))}
            </svg>
            <div className="pointer-events-none absolute -left-16 bottom-0 h-44 w-44 rounded-full bg-amber-400/15 blur-3xl" />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2 max-w-xl">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-200">
                    <span>✦</span>
                    <span>{isKnUi ? "॥ ಬಗ್ಗೋಣ ಜ್ಯೋತಿಷ್ಯ ಪೀಠ ॥" : "॥ Baggona Sacred Patrika ॥"}</span>
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-bold text-amber-100/90">
                    v{APP_VERSION}
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-amber-50">
                  {t("kundli.formTitle")}
                </h2>
                <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
                  {isKnUi
                    ? "ನಿಖರ ಜನ್ಮ ಕುಂಡಲಿಗಾಗಿ ಹೆಸರು, ಗೋತ್ರ, ದಿನಾಂಕ, ಸಮಯ ಹಾಗೂ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ."
                    : "Enter name, gotra, birth date, time, and PIN code to craft your authentic Vedic Kundali."}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {isSuperAdminOrBaggona && (
                  <button
                    type="button"
                    onClick={() => setIsDevoteeSearchModalOpen(true)}
                    title={isKnUi ? "ಡೇಟಾಬೇಸ್‌ನಿಂದ ಭಕ್ತರ ಹೆಸರು ಹುಡುಕಿ" : "Search Devotee from Database"}
                    className="inline-flex items-center gap-2 rounded-2xl border border-amber-300/70 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 px-4 py-2.5 text-xs font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <span>🏛️</span>
                    <span>{isKnUi ? "ಭಕ್ತರ ಹುಡುಕಾಟ" : "Database"}</span>
                  </button>
                )}
                {import.meta.env.DEV && (
                  <button
                    type="button"
                    onClick={fillTestKundali}
                    className="inline-flex items-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-3 py-2.5 text-xs font-bold text-amber-100 hover:bg-white/20 transition cursor-pointer"
                  >
                    <span>⚡</span>
                    <span>Fill Test (Shreeram Pandit)</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Serene Form Sanctuary Body */}
          <div className="p-5 sm:p-8 space-y-6">
            {devoteeAutoFillToast && (
              <div className="rounded-2xl border border-emerald-300/80 bg-emerald-50/95 px-4 py-3 text-xs sm:text-sm font-semibold text-emerald-950 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 animate-fadeIn">
                <span className="flex items-center gap-2">
                  <span>✨</span>
                  <span>{devoteeAutoFillToast}</span>
                </span>
                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => void onGenerate()}
                    className="rounded-xl bg-slate-950 px-3.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-indigo-950 active:scale-95 transition cursor-pointer"
                  >
                    {isKnUi ? "ಕುಂಡಲಿ ರಚಿಸಿ" : "Create Kundali"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDevoteeAutoFillToast("")}
                    className="px-2 py-1 text-xs font-bold text-emerald-700 hover:text-emerald-950 cursor-pointer"
                    aria-label="Dismiss"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {pageParams?.offer === "family-pack" && (
              <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-950 flex flex-wrap items-center justify-between gap-2">
                <span>
                  ★ Family Collector Bundle Active
                  {pageParams.relation ? ` • ${String(pageParams.relation).toUpperCase()}` : ""}
                </span>
                {pageParams.ref && (
                  <span className="rounded-lg border border-amber-300 bg-white px-2 py-0.5 font-mono text-[10px]">
                    REF: {String(pageParams.ref).slice(0, 22)}
                  </span>
                )}
              </div>
            )}

            {/* Core Clean Fields Grid */}
            <div className="grid gap-5 md:grid-cols-2">
              {/* 1. Name */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="kundli-name-field"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-950/75"
                  >
                    {t("kundli.name")} <span className="text-amber-600">*</span>
                  </label>
                  <div className="flex items-center gap-1.5">
                    {isSuperAdminOrBaggona && (
                      <button
                        type="button"
                        onClick={() => setIsDevoteeSearchModalOpen(true)}
                        title={isKnUi ? "ಡೇಟಾಬೇಸ್‌ನಿಂದ ಭಕ್ತರ ಆಯ್ಕೆ" : "Select from Devotee Database"}
                        className="rounded-full border border-amber-300/70 bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-100 transition cursor-pointer"
                      >
                        🏛️ {isKnUi ? "ಡೇಟಾಬೇಸ್" : "DB"}
                      </button>
                    )}
                    <button
                      type="button"
                      title="Dictate Name"
                      onClick={() => startDictation("name")}
                      className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition cursor-pointer ${
                        dictatingField === "name"
                          ? "border-rose-400 bg-rose-100 text-rose-700 animate-pulse"
                          : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-700"
                      }`}
                    >
                      <span role="img" aria-label="microphone">🎤</span>
                    </button>
                  </div>
                </div>
                <input
                  id="kundli-name-field"
                  data-testid="kundli-name-input"
                  placeholder={isKnUi ? "ಭಕ್ತರ ಪೂರ್ಣ ಹೆಸರು" : "Enter full name"}
                  className="w-full min-h-[3.1rem] rounded-2xl border border-amber-200/80 bg-white px-4 py-3 text-base font-medium text-slate-900 placeholder-slate-400 shadow-[0_2px_10px_rgba(15,23,42,0.03)] focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-400/15 transition"
                  value={form.name}
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm((f) => ({ ...f, name: v }));
                  }}
                />
              </div>

              {/* 2. Gotra (Preset Dropdown + Custom "Other" Input) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="kundli-gotra-select"
                    className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-950/75"
                  >
                    {t("kundli.gothra")}
                  </label>
                  <button
                    type="button"
                    title="Dictate Gotra"
                    onClick={() => startDictation("gothra")}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition cursor-pointer ${
                      dictatingField === "gothra"
                        ? "border-rose-400 bg-rose-100 text-rose-700 animate-pulse"
                        : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-700"
                    }`}
                  >
                    <span role="img" aria-label="microphone">🎤</span>
                  </button>
                </div>
                <select
                  id="kundli-gotra-select"
                  aria-label={t("kundli.gothra")}
                  data-testid="kundli-gotra-select"
                  className="w-full jk-touch-input min-h-[3.1rem] rounded-2xl border border-amber-200/80 bg-white px-4 py-3 text-base font-medium text-slate-900 shadow-[0_2px_10px_rgba(15,23,42,0.03)] focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-400/15 transition cursor-pointer"
                  value={gotraSelectValue}
                  onChange={(e) => {
                    const v = e.target.value;
                    if (v === "__OTHER__") {
                      setIsCustomGotra(true);
                      const wasPreset = GOTRA_OPTIONS.some(
                        (opt) => opt.toLowerCase() === (form.gothra ?? "").trim().toLowerCase()
                      );
                      if (wasPreset) {
                        setForm((f) => ({ ...f, gothra: "" }));
                      }
                    } else {
                      setIsCustomGotra(false);
                      setForm((f) => ({ ...f, gothra: v }));
                    }
                  }}
                >
                  <option value="">{t("kundli.gotraNone")}</option>
                  {GOTRA_OPTIONS.map((id) => (
                    <option key={id} value={id}>
                      {t(gotraI18nKey(id) as "gotras.Vasishtha")}
                    </option>
                  ))}
                  <option value="__OTHER__">
                    {isKnUi ? "ಇತರೆ (ಹೊಸ ಗೋತ್ರ ಟೈಪ್ ಮಾಡಿ)" : "Other (Type custom gotra)"}
                  </option>
                </select>

                {isCustomGotra && (
                  <div className="pt-1.5 animate-fadeIn">
                    <input
                      type="text"
                      data-testid="kundli-gotra-custom-input"
                      autoFocus
                      placeholder={
                        isKnUi
                          ? "ನಿಮ್ಮ ಗೋತ್ರವನ್ನು ಇಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ..."
                          : "Type your custom gotra here..."
                      }
                      aria-label={isKnUi ? "ಇತರೆ ಗೋತ್ರ" : "Custom Gotra"}
                      value={form.gothra ?? ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setForm((f) => ({ ...f, gothra: v }));
                      }}
                      className="w-full min-h-[2.85rem] rounded-xl border-2 border-amber-400/80 bg-amber-50/40 px-4 py-2.5 text-sm font-semibold text-indigo-950 placeholder-amber-800/45 shadow-inner focus:border-amber-500 focus:bg-white focus:outline-none focus:ring-4 focus:ring-amber-400/15 transition"
                    />
                  </div>
                )}
              </div>

              {/* 3. Gender Segmented Control */}
              <div className="md:col-span-2 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-950/75">
                  {t("kundli.gender", "Gender")}
                </p>
                <div className="inline-flex w-full sm:w-auto rounded-2xl border border-amber-200/80 bg-white p-1 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
                  {(["Male", "Female"] as const).map((g) => {
                    const active = form.gender === g;
                    return (
                      <button
                        key={g}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setForm((f) => ({ ...f, gender: g }))}
                        className={`flex-1 sm:flex-initial sm:min-w-[140px] rounded-xl px-5 py-2.5 text-sm font-bold transition-all cursor-pointer ${
                          active
                            ? "bg-gradient-to-r from-slate-950 to-indigo-950 text-amber-200 shadow-md"
                            : "text-slate-600 hover:bg-amber-50/70 hover:text-indigo-950"
                        }`}
                      >
                        {g === "Male" ? t("gender.male", "Male") : t("gender.female", "Female")}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Birth Date */}
              <div className="rounded-2xl border border-amber-200/75 bg-white/90 p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-900/80">
                    {t("kundli.birthDate")} <span className="text-amber-600">*</span>
                  </p>
                  <button
                    type="button"
                    title="Dictate Date"
                    onClick={() => startDictation("date")}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition cursor-pointer ${
                      dictatingField === "date"
                        ? "border-rose-400 bg-rose-100 text-rose-700 animate-pulse"
                        : "border-slate-200 bg-white text-slate-600 hover:border-amber-300 hover:text-amber-700"
                    }`}
                  >
                    <span role="img" aria-label="microphone">🎤</span>
                  </button>
                </div>
                <DatePicker selected={birthDatePicker} onChange={setBirthDatePicker} />
              </div>

              {/* 5. Birth Time */}
              <div className="rounded-2xl border border-emerald-200/75 bg-white/90 p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-emerald-900/80">
                    {t("kundli.birthTime")} <span className="text-emerald-600">*</span>
                  </p>
                  <button
                    type="button"
                    title="Dictate Time"
                    onClick={() => startDictation("time")}
                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition cursor-pointer ${
                      dictatingField === "time"
                        ? "border-rose-400 bg-rose-100 text-rose-700 animate-pulse"
                        : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300 hover:text-emerald-700"
                    }`}
                  >
                    <span role="img" aria-label="microphone">🎤</span>
                  </button>
                </div>
                <BirthTimePicker value={birthTimeHm} onChange={setBirthTimeHm} zoneHint={birthTimeZoneHint} />
              </div>

              {/* 6. Birthplace: City Name Autocomplete OR PIN Code */}
              <div className="md:col-span-2 rounded-2xl border border-slate-200/90 bg-white/90 p-4 sm:p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] space-y-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-indigo-950/75">
                      {isKnUi ? "ಜನ್ಮ ಸ್ಥಳ (ನಗರ ಅಥವಾ ಪಿನ್ ಕೋಡ್)" : "Birthplace (City Name or PIN Code)"} <span className="text-amber-600">*</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {isKnUi
                        ? "ನಗರದ 3-4 ಅಕ್ಷರ ಟೈಪ್ ಮಾಡಿ ಆಯ್ಕೆಮಾಡಿ — ಪಿನ್ ಕೋಡ್ ತಿಳಿದಿಲ್ಲದಿದ್ದರೂ ನಡೆಯುತ್ತದೆ."
                        : "Type 3+ letters of your city to see instant matches — PIN code fills automatically when known."}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowPlaceRefine((v) => !v)}
                    className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold text-slate-700 hover:border-amber-300 hover:bg-amber-50 hover:text-amber-950 transition cursor-pointer"
                  >
                    <span>📍</span>
                    <span>
                      {showPlaceRefine
                        ? isKnUi ? "ಸ್ಥಳ ಆಯ್ಕೆ ಮುಚ್ಚಿ" : "Hide map & region picker"
                        : isKnUi ? "ನಕ್ಷೆ / ಊರು ಆಯ್ಕೆ" : "Adjust on map / region"}
                    </span>
                  </button>
                </div>

                <div className="grid gap-3 md:grid-cols-3">
                  {/* City / Town Autocomplete (spans 2 columns on desktop) */}
                  <div className="md:col-span-2 space-y-1">
                    <label
                      htmlFor="kundli-city-autocomplete"
                      className="text-[10px] font-bold uppercase tracking-wider text-amber-900/70"
                    >
                      {isKnUi ? "ನಗರ / ಊರು ಹುಡುಕಿ (3+ ಅಕ್ಷರಗಳು)" : "Search City / Town (3+ chars)"}
                    </label>
                    <CityAutocomplete
                      value={cityQuery}
                      onChange={(val) => {
                        setCityQuery(val);
                        if (!val.trim()) setSelectedCityPlace(null);
                      }}
                      isKn={isKnUi}
                      selectedLabel={
                        selectedCityPlace
                          ? `${selectedCityPlace.name}, ${selectedCityPlace.region}${
                              selectedCityPlace.pincode ? ` · ${selectedCityPlace.pincode}` : ""
                            }`
                          : undefined
                      }
                      onSelect={(place) => {
                        setSelectedCityPlace(place);
                        const core =
                          place.countryCode === "IN"
                            ? `${place.name}, ${place.region}${place.pincode ? ` (${place.pincode})` : ""}`
                            : `${place.name}, ${place.country}${place.pincode ? ` (${place.pincode})` : ""}`;
                        // Lock ref first so the PIN effect doesn't overwrite the chosen city name
                        lastResolvedPinRef.current = place.pincode || "";
                        setForm((f) => ({
                          ...f,
                          latitude: place.lat,
                          longitude: place.lng,
                          pincode: place.pincode || undefined
                        }));
                        setLocationCore(core);
                        setHomePlaceName(place.name);
                        setError("");
                        pushPlaceToStore(place.lat, place.lng, core, place.pincode);
                      }}
                    />
                  </div>

                  {/* Optional PIN Code (auto-filled when city is selected, or type directly) */}
                  <div className="space-y-1">
                    <label
                      htmlFor="kundli-pincode-input"
                      className="text-[10px] font-bold uppercase tracking-wider text-slate-500"
                    >
                      {isKnUi ? "ಅಥವಾ ಪಿನ್ ಕೋಡ್ (6 ಅಂಕಿ)" : "Or PIN Code (optional)"}
                    </label>
                    <input
                      id="kundli-pincode-input"
                      data-testid="kundli-pincode-input"
                      placeholder={t("kundli.pincodePlaceholder")}
                      className="w-full min-h-[3rem] rounded-xl border border-amber-200/80 bg-white px-4 py-2.5 text-base font-mono font-bold tracking-wider text-indigo-950 shadow-xs focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-400/15 transition"
                      inputMode="numeric"
                      maxLength={6}
                      autoComplete="postal-code"
                      value={form.pincode ?? ""}
                      onChange={(e) => {
                        const v = e.target.value.replace(/\D/g, "").slice(0, 6);
                        setSelectedCityPlace(null);
                        setForm((f) => ({ ...f, pincode: v.length ? v : undefined }));
                      }}
                    />
                  </div>
                </div>

                {/* Live resolved birthplace badge */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/90 px-3.5 py-2 text-xs text-slate-700">
                  {pinResolving ? (
                    <GrahaSpinner size="sm" message={t("location.loading")} />
                  ) : (
                    <>
                      <span className="truncate font-medium">
                        📍 {placeDisplay || (isKnUi ? "ನಗರ ಅಥವಾ ಪಿನ್ ಕೋಡ್ ನಮೂದಿಸಿ" : "Enter a city name or 6-digit PIN")}
                      </span>
                      {Number.isFinite(form.latitude) && Number.isFinite(form.longitude) && !(form.latitude === 0 && form.longitude === 0) && (
                        <span className="shrink-0 font-mono text-[10px] text-slate-500">
                          {form.latitude.toFixed(3)}°N, {form.longitude.toFixed(3)}°E
                        </span>
                      )}
                    </>
                  )}
                </div>

                <input
                  placeholder={t("kundli.homePlaceName")}
                  className="w-full min-h-[2.85rem] rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm text-indigo-950 placeholder-slate-400 focus:border-amber-500 focus:outline-none focus:ring-4 focus:ring-amber-400/15 transition"
                  value={homePlaceName}
                  onChange={(e) => setHomePlaceName(e.target.value)}
                  onBlur={() => pushPlaceToStore(form.latitude, form.longitude, locationCore, form.pincode)}
                />

                {/* Kept mounted so PIN auto-lookup runs seamlessly; revealed cleanly on toggle */}
                <div className={showPlaceRefine ? "space-y-3 pt-2 border-t border-slate-100 animate-fadeIn" : "hidden"}>
                  <p className="text-[11px] leading-relaxed text-slate-500">{t("kundli.pincodeHint")}</p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-indigo-950 hover:border-amber-300 hover:bg-amber-50 transition cursor-pointer"
                      onClick={() => setMapOpen(true)}
                    >
                      🗺️ {t("kundli.openMap")}
                    </button>
                    <select
                      aria-label="German City Quick Select"
                      className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-indigo-950 cursor-pointer"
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
                      <option value="">🇩🇪 Quick German Cities</option>
                      {GERMAN_MAJOR_CITIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          🇩🇪 {c.name} ({c.nameDe}) · {c.state} [PLZ {c.postalCode}]
                        </option>
                      ))}
                    </select>
                  </div>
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
              </div>
            </div>

            {/* Optional Preferences (Collapsed by default to keep Page 1 spotless) */}
            <div className="rounded-2xl border border-amber-200/65 bg-amber-50/35 overflow-hidden">
              <button
                type="button"
                aria-expanded={showOptionalDetails}
                onClick={() => setShowOptionalDetails((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 text-left text-xs font-bold text-amber-950/85 hover:bg-amber-100/40 transition cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <span>⚙️</span>
                  <span>
                    {isKnUi
                      ? "ಐಚ್ಛಿಕ ವಿವರಗಳು (ವಿವಾಹ, ಸಂತಾನ & ಪುರೋಹಿತ ಕ್ಯಾಲೆಂಡರ್)"
                      : "Optional Details (Marital Status, Children & Priest Calendar)"}
                  </span>
                </span>
                <span className={`text-amber-700 transition-transform duration-200 ${showOptionalDetails ? "rotate-180" : ""}`}>
                  ▾
                </span>
              </button>

              {showOptionalDetails && (
                <div className="px-4 pb-4 pt-1 space-y-4 border-t border-amber-200/50 animate-fadeIn">
                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-amber-950/70">
                      {t("kundli.maritalStatus", "Marital Status")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: "married", label: t("maritalStatus.married", "Married") },
                        { value: "unmarried", label: t("maritalStatus.unmarried", "Unmarried") },
                        { value: "general", label: t("maritalStatus.general", "General") },
                        { value: "separated", label: t("maritalStatus.separated", "Separated") }
                      ].map((opt) => {
                        const checked =
                          opt.value === "general"
                            ? !form.maritalStatus || form.maritalStatus === "unspecified" || form.maritalStatus === "general"
                            : form.maritalStatus === opt.value;
                        return (
                          <label
                            key={opt.value}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                              checked
                                ? "border-amber-500 bg-amber-500/15 text-amber-950"
                                : "border-slate-200 bg-white text-slate-600 hover:border-amber-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="maritalStatus"
                              value={opt.value}
                              checked={checked}
                              onChange={() => setForm((f) => ({ ...f, maritalStatus: opt.value as any }))}
                              className="sr-only"
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-950/70">
                      {t("kundli.childrenStatus", "Children Status")}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        { value: "has_children", label: t("childrenStatus.has_children", "Has Children") },
                        { value: "no_children", label: t("childrenStatus.no_children", "No Children") },
                        { value: "general", label: t("childrenStatus.general", "General") }
                      ].map((opt) => {
                        const checked =
                          opt.value === "general"
                            ? !form.childrenStatus || form.childrenStatus === "unspecified" || form.childrenStatus === "general"
                            : form.childrenStatus === opt.value;
                        return (
                          <label
                            key={opt.value}
                            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold cursor-pointer transition ${
                              checked
                                ? "border-emerald-500 bg-emerald-500/15 text-emerald-950"
                                : "border-slate-200 bg-white text-slate-600 hover:border-emerald-300"
                            }`}
                          >
                            <input
                              type="radio"
                              name="childrenStatus"
                              value={opt.value}
                              checked={checked}
                              onChange={() => setForm((f) => ({ ...f, childrenStatus: opt.value as any }))}
                              className="sr-only"
                            />
                            <span>{opt.label}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <label className="flex items-start gap-3 rounded-xl border border-amber-300/70 bg-white/90 p-3 cursor-pointer hover:bg-amber-50/70 transition">
                    <input
                      type="checkbox"
                      checked={includePriestCalendar}
                      onChange={(e) => setIncludePriestCalendar(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-amber-400 text-amber-600 focus:ring-amber-500"
                    />
                    <div className="text-left flex-1">
                      <span className="block text-xs font-bold text-amber-950">
                        {isKnUi
                          ? "ಪುರೋಹಿತರ ವಿಶೇಷ ಪಂಚಾಂಗ ಸೇರಿಸಿ"
                          : "Include Priest Calendar & Muhurtha Timings"}
                      </span>
                      <span className="block text-[11px] leading-snug text-slate-500 mt-0.5">
                        {isKnUi
                          ? "೧೨ ದಿನ ಲಗ್ನ, ತಿಥಿ-ನಕ್ಷತ್ರ ಅಂತ್ಯ ಸಮಯ & ಶ್ರಾದ್ಧ ತಿಥಿಗಳನ್ನು ಕ್ಯಾಲೆಂಡರ್‌ನಲ್ಲಿ ಸೇರಿಸುತ್ತದೆ."
                          : "Adds 12 Dina Lagna end times, Tithi/Nakshatra transitions & Shraddha tithi to Calendar and Seva."}
                      </span>
                    </div>
                  </label>
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs sm:text-sm font-semibold text-rose-800 flex items-center gap-2"
              >
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Signature Primary Generate Action */}
            <div className="pt-2 flex flex-col items-center gap-2.5">
              <button
                type="button"
                disabled={isGeneratingKundli}
                onClick={() => void onGenerate()}
                className="group relative w-full sm:w-auto min-w-[260px] overflow-hidden rounded-2xl border border-amber-300/80 bg-gradient-to-r from-[#0d0a24] via-[#1c1544] to-[#0d0a24] px-10 py-4 text-sm sm:text-base font-black tracking-wide text-amber-200 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.65)] hover:shadow-[0_18px_46px_-8px_rgba(245,158,11,0.45)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
              >
                <span className="relative z-10 inline-flex items-center justify-center gap-2.5">
                  <span className="text-base text-amber-300 transition-transform duration-300 group-hover:rotate-45">✦</span>
                  <span>{t("kundli.generate")}</span>
                </span>
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-amber-300/20 to-transparent transition-transform duration-700 group-hover:translate-x-full"
                />
              </button>
              {savedId && (
                <p className="text-[11px] font-medium text-emerald-700">
                  {t("kundli.savedPrefix")} ({savedId})
                </p>
              )}
            </div>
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
        </div>
      ) : (
        /* ══════════════════════════════════════════════════════════════════
           PAGE 2: PREMIUM GENERATED KUNDALI VIEW (Serene + Right-Side Hub)
           ══════════════════════════════════════════════════════════════════ */
        <div className="space-y-6 animate-fadeIn">
          {/* Museum-Grade Identity Hero Header */}
          <div className="relative overflow-hidden rounded-[2rem] border border-amber-300/45 bg-gradient-to-br from-[#0b0a1f] via-[#18143b] to-[#241944] px-6 py-6 sm:px-8 sm:py-7 text-amber-50 shadow-[0_24px_64px_-20px_rgba(15,23,42,0.55)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 260 260"
              className="jk-astrolabe-drift pointer-events-none absolute -right-12 -top-16 h-64 w-64 opacity-20"
            >
              <circle cx="130" cy="130" r="115" fill="none" stroke="#fbbf24" strokeWidth="1" strokeDasharray="3 6" />
              <circle cx="130" cy="130" r="88" fill="none" stroke="#fcd34d" strokeWidth="1" />
              <circle cx="130" cy="130" r="56" fill="none" stroke="#a5b4fc" strokeWidth="0.9" strokeDasharray="2 4" />
            </svg>
            <div className="pointer-events-none absolute -left-12 bottom-0 h-36 w-36 rounded-full bg-amber-400/15 blur-3xl" />

            <div className="relative z-10 flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
                      ✦ {isKnUi ? "ಜನನ ಕುಂಡಲಿ ಸಿದ್ಧ" : "Janana Kundali"}
                    </span>
                    {gotraDisplay && (
                      <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-100">
                        {gotraDisplay}
                      </span>
                    )}
                    <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] text-amber-100/85">
                      v{APP_VERSION}
                    </span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl font-black tracking-tight text-amber-50 capitalize truncate">
                    {form.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-indigo-100/80 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>{birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : ""}</span>
                    <span>•</span>
                    <span>{birthTimeHm}</span>
                    {placeDisplay && (
                      <>
                        <span>•</span>
                        <span className="truncate max-w-xs">{placeDisplay}</span>
                      </>
                    )}
                  </p>
                </div>

                {/* Single Clean Trigger Group (no cluttered button wall!) */}
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={handleEditDetails}
                    title={isKnUi ? "ವಿವರ ತಿದ್ದಿ" : "Edit Details"}
                    className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3.5 text-xs font-bold text-amber-100 hover:bg-white/20 transition cursor-pointer"
                  >
                    <span>✏️</span>
                    <span className="hidden sm:inline">{isKnUi ? "ತಿದ್ದಿ" : "Edit"}</span>
                  </button>
                  <button
                    type="button"
                    data-testid="kundli-header-actions-btn"
                    onClick={() => setIsActionsDrawerOpen(true)}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-amber-300/80 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-500 px-4 text-xs sm:text-sm font-black text-slate-950 shadow-lg hover:brightness-105 active:scale-95 transition-all cursor-pointer"
                  >
                    <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h10" />
                    </svg>
                    <span>{isKnUi ? "ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು" : "Actions"}</span>
                  </button>
                </div>
              </div>

              {/* 4 Ultra-Crisp Astronomical Snapshot Chips */}
              {heroSnapshots && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5 backdrop-blur-sm">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/70">
                      {isKnUi ? "ಲಗ್ನ" : "Lagna"}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-amber-50 truncate">
                      {heroSnapshots.lagnaText}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5 backdrop-blur-sm">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/70">
                      {isKnUi ? "ಚಂದ್ರ ರಾಶಿ" : "Moon Rashi"}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-amber-50 truncate">
                      {heroSnapshots.rashiText}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/[0.07] px-3.5 py-2.5 backdrop-blur-sm">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/70">
                      {isKnUi ? "ನಕ್ಷತ್ರ" : "Nakshatra"}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-amber-50 truncate">
                      {heroSnapshots.nakText} · {heroSnapshots.padaText}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-amber-300/30 bg-amber-400/15 px-3.5 py-2.5 backdrop-blur-sm">
                    <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-amber-200/85">
                      {isKnUi ? "ಪ್ರಸ್ತುತ ನೋಟ" : "Viewing"}
                    </p>
                    <p className="mt-0.5 text-sm font-extrabold text-amber-200 truncate">
                      {activeViewLabel}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Subtle Inline Progress Toast when any PDF generates in background */}
          {isAnyInlinePdfRunning && (
            <div className="rounded-2xl border border-amber-400/60 bg-slate-950 px-4 py-3 text-amber-100 shadow-lg flex items-center gap-3 animate-fadeIn">
              <div className="h-4 w-4 shrink-0 rounded-full border-2 border-amber-300 border-t-transparent animate-spin" />
              <p className="text-xs font-bold truncate">
                {isGeneratingMaster25Pdf
                  ? `${master25Progress}% · ${master25ProgressMsg || (isKnUi ? "೨೫-ಅಧ್ಯಾಯ ವರದಿ ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Building 25-Chapter Master Report...")}`
                  : isGeneratingBalaPdf
                  ? `${balaProgress}% · ${isKnUi ? "ಬಾಲ ಭವಿಷ್ಯ PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ..." : "Preparing Child & Youth Future PDF..."}`
                  : isKnUi
                  ? "ಜನನ ಕುಂಡಲಿ PDF ಸಿದ್ಧವಾಗುತ್ತಿದೆ..."
                  : "Preparing Janana Kundali PDF..."}
              </p>
            </div>
          )}

          {/* Subtle Breadcrumb Pill when viewing a sub-section */}
          {activeView !== "jataka" && (
            <div className="flex items-center justify-between gap-2 px-1">
              <button
                type="button"
                onClick={() => setActiveView("jataka")}
                className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-white px-3.5 py-1.5 text-xs font-bold text-indigo-950 shadow-xs hover:bg-amber-50 transition cursor-pointer"
              >
                <span>←</span>
                <span>{isKnUi ? "ಜಾತಕ ಪತ್ರಿಕೆಗೆ ಹಿಂತಿರುಗಿ" : "Back to Jataka Patrika"}</span>
              </button>
              <span className="text-xs font-bold text-slate-500">{activeViewLabel}</span>
            </div>
          )}

          {/* Main Active Content Canvas */}
          {activeView === "remedy" && effectiveRemedyDiagnosis && (
            <div className="rounded-[2rem] border border-amber-200/80 bg-[#fffdf8] p-4 sm:p-6 shadow-[0_18px_50px_-20px_rgba(30,27,75,0.16)] animate-fadeIn">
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
            <div className="rounded-[2rem] border border-amber-200/80 bg-[#fffdf8] p-4 sm:p-6 shadow-[0_18px_50px_-20px_rgba(30,27,75,0.16)] animate-fadeIn">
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
            <div className="rounded-[2rem] border border-amber-200/80 bg-[#fffdf8] p-4 sm:p-6 shadow-[0_18px_50px_-20px_rgba(30,27,75,0.16)] animate-fadeIn">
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
            <div className="rounded-[2rem] border border-amber-300/60 bg-gradient-to-b from-[#fffdf8] to-[#f8f2e4] shadow-[0_24px_70px_-24px_rgba(30,27,75,0.2)] overflow-hidden animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-200/70 bg-amber-50/55 px-5 py-3.5 sm:px-7">
                <div>
                  <h3 className="text-sm sm:text-base font-extrabold text-indigo-950">
                    {t("kundli.jatakaDetails", "Jataka & Panchanga Details")}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isKnUi
                      ? "ವರದಿಗಳು, ದಶಾ, ಪರಿಹಾರ ಹಾಗೂ ಇತರ ಆಯ್ಕೆಗಳಿಗೆ ಬಲಬದಿಯ 'ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು' ಒತ್ತಿರಿ."
                      : "Tap 'All Actions' on the bottom right for Dasha, Remedies, Doshas & PDF downloads."}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsActionsDrawerOpen(true)}
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-amber-300 bg-white px-3.5 py-1.5 text-[11px] font-bold text-amber-950 hover:bg-amber-100/70 transition cursor-pointer"
                >
                  <span>☰</span>
                  <span>{isKnUi ? "ಆಯ್ಕೆಗಳು" : "Menu"}</span>
                </button>
              </div>
              <div className="p-3 sm:p-6 overflow-x-auto flex justify-center">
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
          )}

          {activeView === "dasha" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200/80 bg-[#fffdf8] px-4 py-3.5 shadow-sm">
                <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
                  <button
                    type="button"
                    onClick={() => setDashaViewType("grid")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      dashaViewType === "grid"
                        ? "bg-white text-indigo-950 shadow-sm ring-1 ring-amber-300/60"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t("kundli.dashaGrid", "Grid View")}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDashaViewType("visualization")}
                    className={`px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      dashaViewType === "visualization"
                        ? "bg-white text-indigo-950 shadow-sm ring-1 ring-amber-300/60"
                        : "text-slate-500 hover:text-slate-800"
                    }`}
                  >
                    {t("kundli.dashaVisual", "Visualization")}
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingDashaPdf}
                  onClick={() => void handleDownloadDashaPdfOnly()}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-bold text-white shadow-md hover:brightness-105 disabled:opacity-70 transition cursor-pointer"
                >
                  {isGeneratingDashaPdf ? (
                    <span className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  ) : (
                    <span>⬇️</span>
                  )}
                  <span>{isGeneratingDashaPdf ? "Generating PDF..." : "Download Dasha PDF"}</span>
                </button>
              </div>

              <div className="rounded-[2rem] border border-amber-200/80 bg-[#fffdf8] shadow-[0_18px_50px_-20px_rgba(30,27,75,0.16)] overflow-hidden p-4 sm:p-6">
                <div className="text-center mb-5 border-b border-amber-100 pb-4">
                  <h3 className="text-lg sm:text-xl font-black text-indigo-950">
                    {t("kundli.dashaTitle", "Dasha Bhukti Timeline (120 Years)")}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 mt-1">
                    {form.name} • {isKnUi ? "ಜನ್ಮದಿಂದ ೧೨೦ ವರ್ಷಗಳ ವಿಂಶೋತ್ತರಿ ಕಾಲಚಕ್ರ" : "Complete Vimshottari Timeline (Birth to 120 Years)"}
                  </p>
                </div>
                {kundliSession && dashaViewType === "grid" && <DashaBhuktiExplorer session={kundliSession} maxAge={120} />}
                {kundliSession && dashaViewType === "visualization" && <DashaVisualization session={kundliSession} maxAge={120} />}
              </div>
            </div>
          )}

          {/* Generalized Right-Side Slide-Over Actions Hub wrapped by ComicStudioExperience so reader/loader stay mounted */}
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
              <KundliActionsDrawer
                isOpen={isActionsDrawerOpen}
                onOpen={() => setIsActionsDrawerOpen(true)}
                onClose={() => setIsActionsDrawerOpen(false)}
                isKn={isKnUi}
                devoteeName={form.name}
                subtitle={`${birthDatePicker ? formatPickerDateLocalYmd(birthDatePicker) : ""} • ${birthTimeHm}`}
                activeView={activeView}
                items={kundliActionItems}
                pdfLanguage={pdfLanguage}
                onChangePdfLanguage={handleLanguageChange}
                pdfLanguages={pdfLanguageOptions}
                balaShareSlot={
                  balaPortalShareUrl ? (
                    <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-emerald-300/60 bg-emerald-50 p-2.5">
                      <button
                        type="button"
                        onClick={handleCopyBalaPortalUrl}
                        className="flex-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-bold text-white hover:bg-emerald-500 transition cursor-pointer"
                      >
                        {balaLinkCopied
                          ? BALA_CHARACTER_LABELS[normalizeBalaLang(pdfLanguage)].copiedToast
                          : BALA_CHARACTER_LABELS[normalizeBalaLang(pdfLanguage)].copyLinkBtn}
                      </button>
                      <a
                        href={balaPortalShareUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-xl border border-emerald-400 bg-white px-3 py-1.5 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100 transition"
                      >
                        🌐 {pdfLanguage === "kn" ? "ಪೋರ್ಟಲ್" : "Open"}
                      </a>
                    </div>
                  ) : null
                }
                comicSlot={
                  <div className="space-y-2 rounded-2xl border border-orange-300/70 bg-gradient-to-br from-amber-50 via-orange-50/70 to-rose-50/50 p-3">
                    <button
                      type="button"
                      disabled={isTranslating || isGeneratingDashaPdf || isGeneratingPremiumBundle || isGenerating}
                      onClick={() => {
                        startCreateAndDownload();
                        setIsActionsDrawerOpen(false);
                      }}
                      className="w-full rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-3.5 py-2.5 text-left text-slate-950 shadow-sm hover:brightness-105 disabled:opacity-65 transition cursor-pointer"
                    >
                      <div className="flex items-center gap-2 text-xs font-black">
                        <span>{isGenerating ? "⏳" : "✨"}</span>
                        <span className="truncate">
                          {isGenerating ? `${progress}% ${comicBrandPack.createDownloadBtn}` : comicBrandPack.createDownloadBtn}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[10px] font-semibold text-slate-900/80 line-clamp-1">
                        {comicBrandPack.createDownloadSub}
                      </p>
                    </button>
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => {
                        openInteractiveReader();
                        setIsActionsDrawerOpen(false);
                      }}
                      className="w-full rounded-xl border border-amber-300 bg-white px-3 py-2 text-[11px] font-bold text-amber-950 hover:bg-amber-100/70 transition cursor-pointer"
                    >
                      {comicBrandPack.readComicBtn}
                    </button>
                  </div>
                }
              />
            )}
          </ComicStudioExperience>
        </div>
      )}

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

      {/* Interactive 3D Dive-In & Out Kundali Generation Loader */}
      <KundliPortal3DLoader
        isOpen={isGeneratingKundli}
        isClosing={isClosingLoader}
        devoteeName={form.name}
        lang={i18n.language}
      />
    </div>
  );
}