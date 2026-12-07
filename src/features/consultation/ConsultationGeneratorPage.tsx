/**
 * Baggona Panchanga - 20-Minute Consultation Link Generator & Session Dashboard
 * Enables verified priests and superadmins to enter devotee birth details + gender,
 * track consultation package tiers & payments, deduct priest wallet coins cleanly,
 * generate tamper-proof Firestore-backed links with scannable QR codes,
 * share localized 7-language WhatsApp invites directly to devotee phones,
 * and monitor revenue, conversion, and rating telemetry.
 */

import React, { useState, useEffect, useMemo } from "react";
import QRCode from "qrcode";
import {
  createConsultationSession,
  listRecentConsultationSessions,
  expireConsultationSession,
  deleteConsultationSession,
  extendConsultationPaidMinutes,
  encodeSecureConsultationToken,
  getConsultationTelemetry
} from "./consultationDbService";
import type {
  ConsultationSession,
  ConsultationLanguage,
  ConsultationGender,
  ConsultationPackageTier,
  ConsultationPaymentStatus,
  CreateConsultationInput,
  ConsultationTelemetry
} from "./consultationTypes";
import {
  CONSULTATION_LANGUAGES,
  DEFAULT_PRIEST_CONTACT,
  normalizeConsultationGender,
  buildConsultationWhatsAppInvite
} from "./consultationTypes";
import { resolvePlaceFromPincode, resolvePlaceOrPincode } from "../../services/locationApi";
import { inferBirthTimezoneOffsetHours } from "../../core/birthTime";
import { useAuthStore, SUPER_ADMIN_USERNAMES } from "../auth/authStore";
import { useAppStore } from "../../stores/appStore";
import { useKundliViewerStore } from "../../stores/kundliViewerStore";
import { useDevoteeHistoryStore } from "../../stores/devoteeHistoryStore";
import { useWalletStore } from "../wallet/walletStore";
import { SERVICE_COIN_COSTS, isCoinDeductionExemptUser } from "../wallet/walletTypes";
import { usePricingConfigStore } from "../wallet/pricingConfigStore";
import {
  detectScript,
  convertTextIfLanguageDiffers,
  isScriptMatchingLanguage
} from "../../utils/transliterator";
import CategorizedNavDrawer from "../../components/navigation/CategorizedNavDrawer";
import { encodeDevoteeToken } from "../../utils/tokenCipher";
import { createSandhyavandanaSession } from "../sandhyavandana/sandhyavandanaDbService";

const POPULAR_PLACES = [
  { name: "ಗೋಕರ್ಣ (Gokarna)", lat: 14.5479, lng: 74.3188 },
  { name: "ಬೆಂಗಳೂರು (Bengaluru)", lat: 12.9716, lng: 77.5946 },
  { name: "ಮಂಗಳೂರು (Mangaluru)", lat: 12.9141, lng: 74.8560 },
  { name: "ಉಡುಪಿ (Udupi)", lat: 13.3409, lng: 74.7421 },
  { name: "ಹುಬ್ಬಳ್ಳಿ (Hubballi)", lat: 15.3647, lng: 75.1240 },
  { name: "ಮೈಸೂರು (Mysuru)", lat: 12.2958, lng: 76.6394 },
  { name: "ಶಿರಸಿ (Sirsi)", lat: 14.6195, lng: 74.8354 },
  { name: "ಕುಮಟಾ (Kumta)", lat: 14.4259, lng: 74.4172 },
  { name: "ಮುಂಬೈ (Mumbai)", lat: 19.0760, lng: 72.8777 }
];

export type GeneratorPackageChoiceId =
  | "consult_250"
  | "consult_vip_499"
  | "consult_family2_399"
  | "complimentary_trial";

export interface ConsultationPackageOption {
  id: GeneratorPackageChoiceId;
  sessionTier: ConsultationPackageTier;
  amountInr: number;
  defaultPaymentStatus: ConsultationPaymentStatus;
  titleKn: string;
  titleEn: string;
  subtitle: string;
  badge: string;
  coinMultiplier: number;
}

export const CONSULTATION_PACKAGE_OPTIONS: ConsultationPackageOption[] = [
  {
    id: "consult_250",
    sessionTier: "standard",
    amountInr: 250,
    defaultPaymentStatus: "paid",
    titleKn: "ಸ್ಟ್ಯಾಂಡರ್ಡ್ (20-ನಿಮಿಷ ಲೈವ್)",
    titleEn: "₹250 Standard",
    subtitle: "20-Min Voice + Q&A + 6-Hr PDF",
    badge: "consult_250",
    coinMultiplier: 1
  },
  {
    id: "consult_vip_499",
    sessionTier: "vip",
    amountInr: 499,
    defaultPaymentStatus: "paid",
    titleKn: "VIP ಬಂಡಲ್ (+೨೫ ಅಧ್ಯಾಯ PDF)",
    titleEn: "₹499 VIP Bundle",
    subtitle: "20-Min Live + Sampoorna 25-Ch PDF",
    badge: "consult_vip_499",
    coinMultiplier: 2
  },
  {
    id: "consult_family2_399",
    sessionTier: "family",
    amountInr: 399,
    defaultPaymentStatus: "paid",
    titleKn: "ಕುಟುಂಬ ೨-ಪ್ಯಾಕ್",
    titleEn: "₹399 Family 2-Pack",
    subtitle: "Dual Family Horoscope Sessions",
    badge: "consult_family2_399",
    coinMultiplier: 1.6
  },
  {
    id: "complimentary_trial",
    sessionTier: "trial",
    amountInr: 0,
    defaultPaymentStatus: "trial",
    titleKn: "ಪ್ರಾಯೋಗಿಕ / ಉಚಿತ ಪಾಸ್",
    titleEn: "Complimentary / Trial",
    subtitle: "Trial or Priest Blessing Access",
    badge: "trial / free",
    coinMultiplier: 0.2
  }
];

const GENDER_OPTIONS: Array<{
  value: ConsultationGender;
  icon: string;
  labelKn: string;
  labelEn: string;
}> = [
  { value: "male", icon: "👨", labelKn: "ಪುರುಷ", labelEn: "Male" },
  { value: "female", icon: "👩", labelKn: "ಸ್ತ್ರೀ", labelEn: "Female" },
  { value: "other", icon: "✨", labelKn: "ಇತರೆ", labelEn: "Other" },
  { value: "unspecified", icon: "⚪", labelKn: "ಐಚ್ಛಿಕ", labelEn: "Optional" }
];

/**
 * Formats a WhatsApp share URL targeting `wa.me/91<10-digit-phone>?text=...`
 * when a valid mobile number is supplied, or `wa.me/?text=...` otherwise.
 */
export function buildWhatsAppShareUrl(message: string, rawPhone?: string): string {
  const digits = (rawPhone || "").replace(/\D/g, "");
  let targetPhone = "";
  if (digits.length === 10) {
    targetPhone = `91${digits}`;
  } else if (digits.length === 11 && digits.startsWith("0")) {
    targetPhone = `91${digits.slice(1)}`;
  } else if (digits.length === 12 && digits.startsWith("91")) {
    targetPhone = digits;
  } else if (digits.length > 10) {
    targetPhone = digits;
  }

  return targetPhone
    ? `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`
    : `https://wa.me/?text=${encodeURIComponent(message)}`;
}

export interface GeneratorRevenueStats {
  totalIssuedLinks: number;
  paidLinksCount: number;
  totalRevenueInr: number;
  averageRating: number;
  totalReviews: number;
  activeSessionsCount: number;
  pendingSessionsCount: number;
  pdfConvertedCount: number;
  pdfConversionRate: number;
  packageBreakdown: {
    consult_250: { count: number; revenueInr: number };
    consult_vip_499: { count: number; revenueInr: number };
    consult_family2_399: { count: number; revenueInr: number };
    trial_or_free: { count: number; revenueInr: number };
    extensionsCount: number;
  };
}

/**
 * Computes pure revenue, package breakdown, and PDF conversion telemetry
 * from recent sessions and aggregated question/review telemetry.
 */
export function computeGeneratorRevenueStats(
  sessions: ConsultationSession[],
  telemetry: ConsultationTelemetry | null
): GeneratorRevenueStats {
  const breakdown = {
    consult_250: { count: 0, revenueInr: 0 },
    consult_vip_499: { count: 0, revenueInr: 0 },
    consult_family2_399: { count: 0, revenueInr: 0 },
    trial_or_free: { count: 0, revenueInr: 0 },
    extensionsCount: 0
  };

  let paidLinksCount = 0;
  let totalRevenueInr = 0;
  let activeSessionsCount = 0;
  let pendingSessionsCount = 0;
  let pdfConvertedCount = 0;

  for (const s of sessions) {
    const amt = typeof s.amountInr === "number" && Number.isFinite(s.amountInr) ? s.amountInr : 0;
    const isPaid = s.paymentStatus === "paid" || amt > 0;
    if (isPaid) {
      paidLinksCount += 1;
      totalRevenueInr += amt;
    }

    if (s.status === "active") activeSessionsCount += 1;
    else if (s.status === "pending") pendingSessionsCount += 1;

    const hasDevoteeQa =
      Array.isArray(s.messages) &&
      s.messages.some((m) => m.sender === "user") &&
      s.messages.some(
        (m) =>
          m.sender === "astrologer" &&
          m.id !== "msg_welcome" &&
          !String(m.id || "").startsWith("welcome_") &&
          !String(m.id || "").startsWith("astro_err_")
      );
    if (hasDevoteeQa || (s.status === "expired" && Array.isArray(s.messages) && s.messages.length > 0)) {
      pdfConvertedCount += 1;
    }

    breakdown.extensionsCount += s.paidExtensionsCount || 0;

    if (s.packageTier === "vip") {
      breakdown.consult_vip_499.count += 1;
      breakdown.consult_vip_499.revenueInr += amt;
    } else if (s.packageTier === "family") {
      breakdown.consult_family2_399.count += 1;
      breakdown.consult_family2_399.revenueInr += amt;
    } else if (s.packageTier === "standard" || (!s.packageTier && isPaid)) {
      breakdown.consult_250.count += 1;
      breakdown.consult_250.revenueInr += amt;
    } else {
      breakdown.trial_or_free.count += 1;
      breakdown.trial_or_free.revenueInr += amt;
    }
  }

  const totalIssuedLinks = Math.max(sessions.length, telemetry?.totalSessions || 0);
  const pdfConversionRate =
    sessions.length > 0 ? Math.round((pdfConvertedCount / sessions.length) * 100) : 0;

  return {
    totalIssuedLinks,
    paidLinksCount,
    totalRevenueInr,
    averageRating: telemetry?.averageRating ?? 5.0,
    totalReviews: telemetry?.totalReviews ?? 0,
    activeSessionsCount,
    pendingSessionsCount,
    pdfConvertedCount,
    pdfConversionRate,
    packageBreakdown: breakdown
  };
}

export const ConsultationGeneratorPage: React.FC = () => {
  // STRICT ACCESS GUARD: Super Admin OR Verified Priest
  const { currentUser, role, isAuthenticated } = useAuthStore();
  const isSuperAdmin =
    isAuthenticated &&
    (role === "superadmin" ||
      currentUser?.toLowerCase() === "baggona" ||
      currentUser?.toLowerCase() === "shrisuma" ||
      currentUser === "$hriSuma" ||
      currentUser?.toLowerCase() === "superadmin" ||
      Boolean(
        currentUser &&
          SUPER_ADMIN_USERNAMES.some(
            (u) => u.toLowerCase() === currentUser.toLowerCase() || u === currentUser
          )
      ));
  const isVerifiedPriest = isAuthenticated && role === "priest" && !isSuperAdmin;
  const canIssueLinks = isSuperAdmin || isVerifiedPriest;

  // Wallet & Pricing stores for verified priest mode coin deduction
  const { wallet, initWallet } = useWalletStore();
  const getCoins = usePricingConfigStore((s) => s.getCoins);
  const baseConsultCoins = getCoins(
    "CONSULTATION_20MIN",
    SERVICE_COIN_COSTS.CONSULTATION_20MIN?.coins ?? 1500
  );

  useEffect(() => {
    if (isVerifiedPriest && currentUser && (!wallet || wallet.userId !== currentUser)) {
      void initWallet(currentUser, currentUser);
    }
  }, [isVerifiedPriest, currentUser, wallet, initWallet]);

  // Service Type State: "consultation_20min" | "karma_mandala" | "sandhyavandana"
  const [linkServiceType, setLinkServiceType] = useState<
    "consultation_20min" | "karma_mandala" | "sandhyavandana"
  >("consultation_20min");

  // Saved Devotee Profiles & Active Kundli State
  const savedRecords = useDevoteeHistoryStore((s) => s.records);
  const activeKundliSession = useKundliViewerStore((s) => s.session);
  const [selectedProfileId, setSelectedProfileId] = useState<string>("");
  const [isPrefilledFromKundli, setIsPrefilledFromKundli] = useState<boolean>(false);

  // Form State
  const [name, setName] = useState("");
  const [dob, setDob] = useState("1995-05-15");
  const [tob, setTob] = useState("10:30");
  const [place, setPlace] = useState("Gokarna");
  const [pincode, setPincode] = useState("581326");
  const [isResolvingPin, setIsResolvingPin] = useState(false);
  const [selectedLat, setSelectedLat] = useState(14.5479);
  const [selectedLng, setSelectedLng] = useState(74.3188);
  const [language, setLanguage] = useState<ConsultationLanguage>("kn");
  const [gender, setGender] = useState<ConsultationGender>("unspecified");
  const [devoteePhone, setDevoteePhone] = useState("");
  const [packageChoice, setPackageChoice] =
    useState<GeneratorPackageChoiceId>("consult_250");
  const [paymentStatus, setPaymentStatus] =
    useState<ConsultationPaymentStatus>("paid");
  const [paymentRef, setPaymentRef] = useState("");
  const [generatorError, setGeneratorError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const selectedPackageMeta = useMemo(
    () =>
      CONSULTATION_PACKAGE_OPTIONS.find((p) => p.id === packageChoice) ||
      CONSULTATION_PACKAGE_OPTIONS[0],
    [packageChoice]
  );

  const isCoinExempt = isSuperAdmin || isCoinDeductionExemptUser(currentUser, role);
  const activeCoinCost = useMemo(() => {
    if (isCoinExempt) return 0;
    if (linkServiceType === "consultation_20min") {
      return Math.round(baseConsultCoins * selectedPackageMeta.coinMultiplier);
    }
    return 500;
  }, [isCoinExempt, linkServiceType, baseConsultCoins, selectedPackageMeta]);

  // Auto-fill from active Janma Kundali session if present (including gender!)
  useEffect(() => {
    if (activeKundliSession?.input) {
      const inp = activeKundliSession.input;
      const devoteeName = inp.name || "";
      if (devoteeName) setName(devoteeName);
      if (activeKundliSession.birthDateYmd || inp.birthDate) {
        setDob(activeKundliSession.birthDateYmd || inp.birthDate);
      }
      if (activeKundliSession.birthTimeHm || inp.birthTime) {
        setTob(activeKundliSession.birthTimeHm || inp.birthTime);
      }
      const loc = activeKundliSession.homePlaceName || activeKundliSession.placeLabel || "";
      if (loc) setPlace(loc);
      if (inp.pincode) setPincode(inp.pincode);
      if (typeof inp.latitude === "number" && inp.latitude !== 0) setSelectedLat(inp.latitude);
      if (typeof inp.longitude === "number" && inp.longitude !== 0) setSelectedLng(inp.longitude);
      if (inp.gender) setGender(normalizeConsultationGender(inp.gender));
      setIsPrefilledFromKundli(true);
    }
  }, [activeKundliSession]);

  // Handle Saved Devotee Profile Selection
  const handleSelectProfile = (profileId: string) => {
    setSelectedProfileId(profileId);
    if (!profileId) return;
    const profile = savedRecords.find((r) => r.id === profileId);
    if (!profile) return;

    let targetName = profile.name || "";
    if (targetName && !isScriptMatchingLanguage(targetName, language)) {
      targetName = convertTextIfLanguageDiffers(targetName, language);
    }
    setName(targetName);
    if (profile.birthDate) setDob(profile.birthDate);
    if (profile.birthTime) setTob(profile.birthTime);
    if (profile.city) setPlace(profile.city);
    if (profile.pincode) setPincode(profile.pincode);
    if (typeof profile.latitude === "number") setSelectedLat(profile.latitude);
    if (typeof profile.longitude === "number") setSelectedLng(profile.longitude);
    const maybeGender = (profile as { gender?: string }).gender;
    if (maybeGender) setGender(normalizeConsultationGender(maybeGender));
    const maybePhone = (profile as { phone?: string }).phone;
    if (maybePhone) setDevoteePhone(maybePhone);
    setIsPrefilledFromKundli(false);
  };

  // Language Change with Smart Multi-Language Script Auto-Conversion
  const handleLanguageChange = (newLang: ConsultationLanguage) => {
    setLanguage(newLang);
    if (name.trim()) {
      const script = detectScript(name);
      const targetLangKey = newLang.split("-")[0].toLowerCase();
      if (script !== targetLangKey) {
        const converted = convertTextIfLanguageDiffers(name, newLang);
        if (converted && converted.trim()) {
          setName(converted);
        }
      }
    }
  };

  const handleSelectPackageChoice = (pkg: ConsultationPackageOption) => {
    setPackageChoice(pkg.id);
    setPaymentStatus(pkg.defaultPaymentStatus);
    setGeneratorError(null);
  };

  // Manual Transliterate Helper
  const handleManualTransliterate = () => {
    if (!name.trim()) return;
    const converted = convertTextIfLanguageDiffers(name, language);
    if (converted) {
      setName(converted);
    }
  };

  // Place Resolution with Offline-First National & International Database
  const handlePlaceBlurOrChange = async (placeVal: string) => {
    setPlace(placeVal);
    const clean = placeVal.trim();
    if (clean.length >= 3) {
      try {
        const res = await resolvePlaceOrPincode(clean);
        if (res && res.lat && res.lng) {
          setSelectedLat(res.lat);
          setSelectedLng(res.lng);
          if (res.pincode && !pincode) setPincode(res.pincode);
        }
      } catch {
        // preserve current coords
      }
    }
  };

  // Generated Link State
  const [generatedSession, setGeneratedSession] = useState<ConsultationSession | null>(null);
  const [generatedUrl, setGeneratedUrl] = useState("");
  const [generatedPhone, setGeneratedPhone] = useState("");
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState("");
  const [secondGeneratedUrl, setSecondGeneratedUrl] = useState("");
  const [secondQrCodeDataUrl, setSecondQrCodeDataUrl] = useState("");
  const [copiedToast, setCopiedToast] = useState(false);

  // Recent Sessions State
  const [recentSessions, setRecentSessions] = useState<ConsultationSession[]>([]);
  const [loadingRecents, setLoadingRecents] = useState(true);

  // Active Dashboard Tab: "generator" | "telemetry"
  const [activeTab, setActiveTab] = useState<"generator" | "telemetry">("generator");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Navigation handlers
  const setPage = useAppStore((s) => s.setPage);
  const handleGoToKundli = () => {
    setPage("public_kundli");
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };
  const handleGoToSuperAdmin = () => {
    setPage("superadmindashboard");
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };
  const handleGoHome = () => {
    setPage("home");
    if (typeof window !== "undefined") {
      window.location.href = "/";
    }
  };

  // Telemetry & Devotee Questions State
  const [telemetry, setTelemetry] = useState<ConsultationTelemetry | null>(null);
  const [loadingTelemetry, setLoadingTelemetry] = useState<boolean>(false);
  const [searchDevoteeQuery, setSearchDevoteeQuery] = useState<string>("");
  const [expandedDevoteeId, setExpandedDevoteeId] = useState<string | null>(null);

  const revenueStats = useMemo(
    () => computeGeneratorRevenueStats(recentSessions, telemetry),
    [recentSessions, telemetry]
  );

  // Load Recent Sessions
  const refreshRecentSessions = async () => {
    try {
      setLoadingRecents(true);
      const list = await listRecentConsultationSessions();
      setRecentSessions(list);
    } catch (err) {
      console.warn("[Generator] Failed to fetch recent sessions:", err);
    } finally {
      setLoadingRecents(false);
    }
  };

  // Load Telemetry & Questions Analytics (avoids duplicate session list reads when called alongside refreshRecentSessions)
  const refreshTelemetry = async (skipSessionRefresh = false) => {
    try {
      setLoadingTelemetry(true);
      if (skipSessionRefresh) {
        const data = await getConsultationTelemetry();
        setTelemetry(data);
      } else {
        const [data, sessions] = await Promise.all([
          getConsultationTelemetry(),
          listRecentConsultationSessions()
        ]);
        setTelemetry(data);
        setRecentSessions(sessions);
      }
    } catch (err) {
      console.warn("[Generator] Failed to fetch consultation telemetry:", err);
    } finally {
      setLoadingTelemetry(false);
    }
  };

  useEffect(() => {
    void refreshRecentSessions();
    void refreshTelemetry(true);
  }, []);

  useEffect(() => {
    if (activeTab === "telemetry") {
      void refreshTelemetry();
    }
  }, [activeTab]);

  // Handle Pincode Auto-Resolution
  const handlePincodeChange = async (val: string) => {
    setPincode(val);
    const clean = val.replace(/\D/g, "").slice(0, 6);
    if (clean.length === 6) {
      setIsResolvingPin(true);
      try {
        const res = await resolvePlaceFromPincode(clean);
        if (res) {
          setPlace(`${res.villageName} (${res.pincode})`);
          setSelectedLat(res.lat);
          setSelectedLng(res.lng);
        }
      } catch (err) {
        console.warn("[Generator] Pincode resolution notice:", err);
      } finally {
        setIsResolvingPin(false);
      }
    }
  };

  // Handle Generate Action (supports both SuperAdmin & Verified Priest with walletStore deduction)
  const handleGenerateLink = async (e: React.FormEvent) => {
    e.preventDefault();
    setGeneratorError(null);
    if (!name.trim()) {
      setGeneratorError("ದಯವಿಟ್ಟು ಭಕ್ತರ ಹೆಸರನ್ನು ನಮೂದಿಸಿ (Please enter Devotee Name).");
      return;
    }

    setIsGenerating(true);
    let coinsDeducted = 0;
    try {
      if (activeCoinCost > 0) {
        const deductRes = await useWalletStore.getState().deductForService(
          activeCoinCost,
          linkServiceType === "consultation_20min"
            ? `20-Min Consultation (${selectedPackageMeta.badge})`
            : linkServiceType === "karma_mandala"
              ? "Karma Sanjeevini Mandala Link"
              : "Sandhyavandana 3-Month Link",
          name.trim()
        );
        if (!deductRes.success) {
          setGeneratorError(
            deductRes.error ||
              "ನಾಣ್ಯ ಕಡಿತ ವಿಫಲವಾಗಿದೆ — ದಯವಿಟ್ಟು ವಾಲೆಟ್ ಬ್ಯಾಲೆನ್ಸ್ ಪರಿಶೀಲಿಸಿ."
          );
          setIsGenerating(false);
          return;
        }
        coinsDeducted = activeCoinCost;
      }

      const origin =
        typeof window !== "undefined" && window.location.origin
          ? window.location.origin
          : "https://baggonapanchanga.com";

      if (linkServiceType === "karma_mandala") {
        // Generate Karma Sanjeevini & Gokarna Parihara Mandala Token (Strict 90-Day Sacred Validity)
        const ninetyDaysMs = 90 * 24 * 60 * 60 * 1000;
        const expiresAtMs = Date.now() + ninetyDaysMs;
        const token = encodeDevoteeToken({
          name: name.trim(),
          dob,
          tob,
          pincode: pincode.trim(),
          locationName: place.trim(),
          lat: selectedLat,
          lng: selectedLng,
          lang: language,
          priestName: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
          priestPhone: "9972339362",
          exp: expiresAtMs
        });
        const fullUrl = `${origin}/karma-mandala?token=${token}`;
        setGeneratedUrl(fullUrl);
        setSecondGeneratedUrl("");
        setSecondQrCodeDataUrl("");
        setGeneratedPhone(devoteePhone.trim());
        setGeneratedSession({
          id: `bgn_km_${Date.now()}`,
          name: name.trim(),
          dob,
          tob,
          place: place.trim(),
          language,
          gender,
          packageTier: "karma",
          status: "active",
          createdAt: new Date().toISOString(),
          expiresAt: new Date(expiresAtMs).toISOString()
        } as ConsultationSession);

        try {
          const qr = await QRCode.toDataURL(fullUrl, {
            errorCorrectionLevel: "L",
            width: 280,
            margin: 2,
            color: { dark: "#78350f", light: "#FFFFFF" }
          });
          setQrCodeDataUrl(qr);
        } catch (qrErr) {
          console.warn("[Generator] Karma QR error:", qrErr);
        }
      } else if (linkServiceType === "sandhyavandana") {
        // Generate Sandhyavandana 3-Month Guided Session (90-Day Access)
        const session = await createSandhyavandanaSession({
          devoteeName: name.trim(),
          preferredPeriod: "pratah"
        });
        const shareUrl = session.shareableUrl || "";
        setGeneratedUrl(shareUrl);
        setGeneratedPhone(devoteePhone.trim());
        setGeneratedSession({
          id: session.id,
          name: name.trim(),
          dob,
          tob,
          place: place.trim(),
          language,
          gender,
          status: "active",
          createdAt: session.createdAt,
          expiresAt: session.expiresAt
        } as ConsultationSession);

        if (shareUrl) {
          setSecondGeneratedUrl("");
          setSecondQrCodeDataUrl("");
          try {
            const qr = await QRCode.toDataURL(shareUrl, {
              errorCorrectionLevel: "L",
              width: 280,
              margin: 2,
              color: { dark: "#78350f", light: "#FFFFFF" }
            });
            setQrCodeDataUrl(qr);
          } catch (qrErr) {
            console.warn("[Generator] Sandhyavandana QR error:", qrErr);
          }
        }
      } else {
        // Default 20-Min Astrologer Consultation Sanctum
        const resolvedTimezone = inferBirthTimezoneOffsetHours(
          dob,
          tob || "12:00",
          selectedLat,
          selectedLng
        );
        const computedAmountInr =
          paymentStatus === "free" || packageChoice === "complimentary_trial"
            ? 0
            : selectedPackageMeta.amountInr;

        const input: CreateConsultationInput = {
          name: name.trim(),
          dob,
          tob,
          place: place.trim(),
          lat: selectedLat,
          lng: selectedLng,
          timezone: resolvedTimezone,
          language,
          gender,
          paymentStatus,
          amountInr: computedAmountInr,
          packageTier: selectedPackageMeta.sessionTier,
          ...(paymentRef.trim() ? { razorpayOrderId: paymentRef.trim() } : {})
        };

        const session = await createConsultationSession(input);
        setGeneratedSession(session);
        setGeneratedPhone(devoteePhone.trim());

        const secureToken = encodeSecureConsultationToken(session.id, {
          ...(gender !== "unspecified" ? { gender } : {}),
          packageTier: selectedPackageMeta.sessionTier
        });
        const fullUrl = `${origin}/consultation?id=${encodeURIComponent(secureToken)}&session=${session.id}`;
        setGeneratedUrl(fullUrl);

        if (packageChoice === "consult_family2_399") {
          const companionInput: CreateConsultationInput = {
            ...input,
            name: `${input.name} — Family Member 2`,
            amountInr: 0,
            packageTier: "family"
          };
          const companionSession = await createConsultationSession(companionInput);
          const companionToken = encodeSecureConsultationToken(companionSession.id, {
            ...(gender !== "unspecified" ? { gender } : {}),
            packageTier: "family"
          });
          const companionUrl = `${origin}/consultation?id=${encodeURIComponent(companionToken)}&session=${companionSession.id}`;
          setSecondGeneratedUrl(companionUrl);
          try {
            const qr2 = await QRCode.toDataURL(companionUrl, {
              width: 300,
              margin: 3,
              errorCorrectionLevel: "L",
              color: { dark: "#1b1409", light: "#fffdf7" }
            });
            setSecondQrCodeDataUrl(qr2);
          } catch {
            setSecondQrCodeDataUrl("");
          }
        } else {
          setSecondGeneratedUrl("");
          setSecondQrCodeDataUrl("");
        }

        try {
          const qr = await QRCode.toDataURL(fullUrl, {
            errorCorrectionLevel: "L",
            width: 280,
            margin: 2,
            color: {
              dark: "#78350f",
              light: "#FFFFFF"
            }
          });
          setQrCodeDataUrl(qr);
        } catch (qrErr) {
          console.warn("[Generator] QR generation error:", qrErr);
        }

        void refreshRecentSessions();
      }
    } catch (err: any) {
      if (coinsDeducted > 0) {
        try {
          await useWalletStore
            .getState()
            .refundCoins(coinsDeducted, "Refund: Consultation link generation error");
        } catch {
          // ignore refund notice
        }
      }
      setGeneratorError("Error creating link: " + (err?.message || String(err)));
    } finally {
      setIsGenerating(false);
    }
  };

  // Copy to Clipboard
  const handleCopyLink = async () => {
    if (!generatedUrl) return;
    try {
      await navigator.clipboard.writeText(generatedUrl);
      setCopiedToast(true);
      setTimeout(() => setCopiedToast(false), 2500);
    } catch {
      setGeneratorError("Failed to copy link. Please copy manually: " + generatedUrl);
    }
  };

  // Share on WhatsApp (Stage A 7-language buildConsultationWhatsAppInvite + direct phone targeting)
  const handleShareWhatsApp = () => {
    if (!generatedSession || !generatedUrl) return;
    const shareLang = generatedSession.language || language;
    let msg = "";

    if (linkServiceType === "sandhyavandana") {
      msg = `॥ ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಮಹಾಬಲೇಶ್ವರ ಪ್ರಸನ್ನ ॥\n\nನಮಸ್ಕಾರ ${generatedSession.name} ಅವರೇ,\nನಿಮಗಾಗಿ ವೈದಿಕ ಸಂಧ್ಯಾವಂದನಾ ಮಹಾವಿಧಿಯ ೩ ತಿಂಗಳ (೯೦ ದಿನಗಳ) ದಿವ್ಯ ಲಿಂಕ್ ಸಿದ್ಧವಾಗಿದೆ.\n\nದೈನಂದಿನ ಸಂಧ್ಯಾವಂದನೆ ಅಭ್ಯಾಸಕ್ಕೆ ಕೆಳಗಿನ ಲಿಂಕ್ ತೆರೆಯಿರಿ:\n👉 ${generatedUrl}\n\n⏳ ಮಾನ್ಯತೆ: ೯೦ ದಿನಗಳವರೆಗೆ\n🙏 ಪ್ರಧಾನ ಅರ್ಚಕರು: ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362)\n॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ಕಾರ್ಯಾಲಯ ॥`;
    } else {
      msg = buildConsultationWhatsAppInvite({
        lang: shareLang,
        devoteeName: generatedSession.name,
        link: generatedUrl,
        isKarmaMandala: linkServiceType === "karma_mandala",
        gender: generatedSession.gender || gender,
        packageLabel:
          linkServiceType === "consultation_20min" ? selectedPackageMeta.titleEn : undefined
      });
    }

    const uri = buildWhatsAppShareUrl(msg, generatedPhone || devoteePhone);
    window.open(uri, "_blank");
  };

  if (!canIssueLinks) {
    return (
      <div className="min-h-screen bg-[#FAF6EE] text-amber-950 flex flex-col items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border-2 border-red-500 rounded-3xl p-6 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 mx-auto rounded-2xl bg-red-100 border border-red-300 text-red-700 flex items-center justify-center text-3xl">
            🛡️
          </div>
          <h2 className="text-xl font-bold font-serif text-red-900">
            ಅನಧಿಕೃತ ಪ್ರವೇಶ (Authorized Priest / Super Admin Only)
          </h2>
          <p className="text-xs text-stone-700 leading-relaxed">
            ೨೦ ನಿಮಿಷಗಳ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ರಚಿಸುವ ಅಧಿಕಾರವು ಪರಿಶೀಲಿಸಿದ ಪುರೋಹಿತರಿಗೆ ಹಾಗೂ ಸೂಪರ್ ಅಡ್ಮಿನ್‌ಗೆ ಮಾತ್ರ ಲಭ್ಯವಿದೆ.
            (Consultation link generation requires Verified Priest or Super Admin sign-in).
          </p>
          <a
            href="/"
            className="inline-block bg-amber-800 hover:bg-amber-900 text-white font-bold py-2.5 px-5 rounded-xl shadow-md text-xs transition"
          >
            ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ (Go Home)
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF6EE] text-stone-900 font-sans">
      {/* Top Navigation Bar */}
      <header className="w-full bg-slate-950 border-b border-amber-500/30 px-3 py-2.5 flex items-center justify-between text-white shadow-md z-40 sticky top-0">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsDrawerOpen(true)}
            className="p-1.5 text-amber-400 hover:text-amber-300 hover:bg-slate-800 rounded-lg transition focus:outline-hidden"
            aria-label="Open Navigation Menu"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <span className="font-serif font-bold text-sm sm:text-base text-amber-300">
            ॥ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ಜ್ಯೋತಿಷ್ಯ ॥
          </span>
          {isVerifiedPriest && (
            <span className="hidden sm:inline-flex items-center gap-1 bg-amber-500/20 border border-amber-400/50 text-amber-200 text-[11px] font-bold px-2 py-0.5 rounded-full">
              🪙 {wallet?.coinBalance ?? 0} Coins
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={handleGoToKundli}
            className="bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold px-2.5 py-1 rounded-lg text-xs transition flex items-center gap-1"
          >
            <span>📊</span> <span className="hidden sm:inline">ಜಾತಕ</span> (Kundli)
          </button>
          {isSuperAdmin && (
            <button
              type="button"
              onClick={handleGoToSuperAdmin}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-2.5 py-1 rounded-lg text-xs transition flex items-center gap-1"
            >
              <span>🛡️</span> <span className="hidden sm:inline">ಸೂಪರ್ ಅಡ್ಮಿನ್</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleGoHome}
            className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold px-2 py-1 rounded-lg text-xs transition"
          >
            🏠 Home
          </button>
        </div>
      </header>

      <div className="p-3 sm:p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Header */}
          <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-sm text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-600" />
            <div className="flex items-center justify-center gap-2 mb-1">
              <span className="text-2xl">🕉️</span>
              <h1 className="font-serif font-black text-2xl sm:text-3xl text-amber-950">
                ॥ ಶ್ರೀ ಬಗ್ಗೋಣ ಪಂಚಾಂಗ ॥
              </h1>
              <span className="text-2xl">🕉️</span>
            </div>
            <h2 className="text-base sm:text-lg font-bold font-serif text-amber-900">
              ೨೦ ನಿಮಿಷಗಳ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಜನರೇಟರ್ (Consultation Link Generator)
            </h2>
            <p className="text-xs text-amber-800 mt-1">
              ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ | ಮುಖ್ಯ ಪುರೋಹಿತರು: <strong>{DEFAULT_PRIEST_CONTACT.name}</strong> ({DEFAULT_PRIEST_CONTACT.phone})
            </p>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center justify-center gap-2 bg-amber-100/60 p-1.5 rounded-2xl border border-amber-300 max-w-lg mx-auto shadow-inner">
            <button
              type="button"
              onClick={() => setActiveTab("generator")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                activeTab === "generator"
                  ? "bg-amber-700 text-white shadow-md"
                  : "text-amber-950 hover:bg-amber-200/70"
              }`}
            >
              <span>🔗</span>
              <span>ಲಿಂಕ್ ರಚನೆ (Generator)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("telemetry")}
              className={`flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 relative ${
                activeTab === "telemetry"
                  ? "bg-amber-700 text-white shadow-md"
                  : "text-amber-950 hover:bg-amber-200/70"
              }`}
            >
              <span>📊</span>
              <span>ವಿಶ್ಲೇಷಣೆ & ಆದಾಯ ({telemetry?.totalQuestions || 0})</span>
              {telemetry && telemetry.totalReviews > 0 && (
                <span className="bg-amber-400 text-amber-950 text-[10px] px-1.5 py-0.2 rounded-full font-black">
                  ★ {telemetry.averageRating}
                </span>
              )}
            </button>
          </div>

          {activeTab === "generator" ? (
            <>
              {/* Generator Form */}
              <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-amber-200 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📝</span>
                    <h3 className="font-serif font-bold text-lg text-amber-950">
                      ಭಕ್ತರ ಜನ್ಮ ವಿವರಗಳು & ಸೇವೆಯ ಆಯ್ಕೆ (Devotee Profile & Package)
                    </h3>
                  </div>
                  {isVerifiedPriest && (
                    <div
                      data-testid="priest-wallet-badge"
                      className="text-xs font-bold bg-amber-100 border border-amber-300 text-amber-950 px-3 py-1 rounded-xl"
                    >
                      🪙 ವಾಲೆಟ್: {wallet?.coinBalance ?? 0} Coins • ಶುಲ್ಕ: {activeCoinCost} Coins
                    </div>
                  )}
                </div>

                {/* Service Type Tab Selector */}
                <div>
                  <label className="block text-xs font-bold text-amber-950 mb-1.5">
                    🎯 ರಚಿಸಬೇಕಾದ ಸೇವೆಯ ಲಿಂಕ್ ಪ್ರಕಾರ (Select Link Type)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {[
                      { id: "consultation_20min", icon: "💬", title: "೨೦-ನಿಮಿಷ ಸಮಾಲೋಚನೆ", badge: "20-Min Live Chat + 6h PDF" },
                      { id: "karma_mandala", icon: "🔱", title: "ಕರ್ಮ ಸಂಜೀವಿನಿ ಮಂಡಲ", badge: "90-Day Sacred Validity" },
                      { id: "sandhyavandana", icon: "🕉️", title: "ಸಂಧ್ಯಾವಂದನಾ ಮಹಾವಿಧಿ", badge: "3-Month Access" }
                    ].map((s) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setLinkServiceType(s.id as any)}
                        className={`p-2.5 rounded-xl border-2 text-left transition flex flex-col justify-between ${
                          linkServiceType === s.id
                            ? "bg-amber-600 text-white border-amber-500 shadow-md scale-[1.01]"
                            : "bg-[#FAF6EE] border-amber-200 text-amber-950 hover:bg-amber-100"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 text-xs font-bold">
                          <span>{s.icon}</span>
                          <span>{s.title}</span>
                        </div>
                        <span
                          className={`text-[10px] mt-1 font-mono font-semibold px-1.5 py-0.5 rounded w-fit ${
                            linkServiceType === s.id ? "bg-amber-800 text-amber-100" : "bg-amber-100 text-amber-900"
                          }`}
                        >
                          {s.badge}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleGenerateLink} className="space-y-4">
                  {/* Inline Error Banner */}
                  {generatorError && (
                    <div
                      role="alert"
                      className="bg-red-50 border-2 border-red-400 text-red-900 text-xs font-bold px-3.5 py-2.5 rounded-2xl flex items-center justify-between gap-2"
                    >
                      <span>⚠️ {generatorError}</span>
                      <button
                        type="button"
                        onClick={() => setGeneratorError(null)}
                        className="text-red-700 underline text-[11px]"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}

                  {/* Active Kundli Pre-fill Banner */}
                  {isPrefilledFromKundli && (
                    <div className="bg-amber-50 border-2 border-amber-400 text-amber-950 text-xs px-3.5 py-2.5 rounded-2xl flex items-center justify-between shadow-sm">
                      <div className="flex items-center gap-2">
                        <span className="text-base">✨</span>
                        <span>
                          <strong>ಜನನ ಕುಂಡಲಿ ಡೇಟಾದಿಂದ ಸ್ವಯಂ-ಭರ್ತಿಯಾಗಿದೆ (Auto-filled from Active Janma Kundali)</strong>: {name} ({dob} {tob}, {place})
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsPrefilledFromKundli(false)}
                        className="text-amber-800 hover:text-amber-950 text-[11px] font-bold underline ml-2"
                      >
                        ತೆರವುಗೊಳಿಸಿ (Dismiss)
                      </button>
                    </div>
                  )}

                  {/* Saved Devotee Profile Selector */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-amber-950">
                        📁 ಉಳಿಸಲಾದ ಭಕ್ತರ ಪ್ರೊಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ (Select Saved Devotee Profile)
                      </label>
                      {savedRecords.length > 0 && (
                        <span className="text-[10px] text-amber-800 font-semibold bg-amber-100 px-2 py-0.5 rounded-full">
                          {savedRecords.length} ಭಕ್ತರ ದಾಖಲೆಗಳು
                        </span>
                      )}
                    </div>
                    <select
                      value={selectedProfileId}
                      onChange={(e) => handleSelectProfile(e.target.value)}
                      className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3 py-2 text-xs font-medium text-stone-900 focus:outline-hidden transition"
                    >
                      <option value="">-- ಹೊಸ ಪ್ರೊಫೈಲ್ ನಮೂದಿಸಿ (New Devotee Entry) --</option>
                      {savedRecords.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.name} {r.birthDate ? `(${r.birthDate} ${r.birthTime || ""})` : ""} {r.city ? `• ${r.city}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Devotee Name */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-amber-950">
                        ಭಕ್ತರ ಪೂರ್ಣ ಹೆಸರು (Devotee Name) *
                      </label>
                      <div className="flex items-center gap-2">
                        {name.trim() && (
                          <span className="text-[10px] font-mono font-bold text-amber-800 bg-amber-100 px-1.5 py-0.5 rounded">
                            ಲಿಪಿ: {detectScript(name).toUpperCase()}
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={handleManualTransliterate}
                          title="ಪ್ರಸ್ತುತ ಭಾಷೆಯ ಲಿಪಿಗೆ ಬದಲಿಸಿ (Transliterate to current language script)"
                          className="text-[11px] text-amber-800 hover:text-amber-950 bg-amber-100 hover:bg-amber-200 border border-amber-300 px-2 py-0.5 rounded-lg font-bold transition flex items-center gap-1"
                        >
                          <span>🔄</span>
                          <span>ಲಿಪ್ಯಂತರ ({language.toUpperCase()})</span>
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="ಉದಾ: ಪ್ರಮೋದ್ ಕೊಡಗಿ / Pramod Kodagi / प्रमोद / பிரமோத்"
                      className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:outline-hidden transition"
                    />
                  </div>

                  {/* Gender Selector & Optional Devotee WhatsApp Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-amber-950 mb-1.5">
                        ⚧ ಲಿಂಗ (Devotee Gender - Optional)
                      </label>
                      <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Devotee Gender">
                        {GENDER_OPTIONS.map((g) => (
                          <button
                            key={g.value}
                            type="button"
                            data-testid={`gender-option-${g.value}`}
                            aria-pressed={gender === g.value}
                            onClick={() => setGender(g.value)}
                            className={`px-2 py-2 rounded-xl border-2 text-center transition flex flex-col items-center justify-center ${
                              gender === g.value
                                ? "bg-amber-600 text-white border-amber-700 font-bold shadow-xs"
                                : "bg-[#FAF6EE] text-amber-950 border-amber-200 hover:bg-amber-100"
                            }`}
                          >
                            <span className="text-xs leading-tight">
                              {g.icon} {g.labelEn}
                            </span>
                            <span
                              className={`text-[10px] ${
                                gender === g.value ? "text-amber-100" : "text-stone-500"
                              }`}
                            >
                              {g.labelKn}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="devotee-whatsapp-phone"
                        className="block text-xs font-bold text-amber-950 mb-1.5"
                      >
                        📲 ಭಕ್ತರ ವಾಟ್ಸಾಪ್ ಸಂಖ್ಯೆ (Devotee Phone - Optional)
                      </label>
                      <input
                        id="devotee-whatsapp-phone"
                        type="tel"
                        inputMode="numeric"
                        value={devoteePhone}
                        onChange={(e) => setDevoteePhone(e.target.value)}
                        placeholder="ಉದಾ: 9876543210 (Direct WhatsApp Share)"
                        className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:outline-hidden transition"
                      />
                      <p className="text-[10px] text-stone-500 mt-1">
                        ನಮೂದಿಸಿದರೆ WhatsApp ಬಟನ್ ನೇರವಾಗಿ wa.me/91&lt;phone&gt; ಗೆ ತೆರೆಯುತ್ತದೆ.
                      </p>
                    </div>
                  </div>

                  {/* Date & Time of Birth */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-amber-950 mb-1">
                        📅 ಜನ್ಮ ದಿನಾಂಕ (Date of Birth) *
                      </label>
                      <input
                        type="date"
                        required
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:outline-hidden transition"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-amber-950 mb-1">
                        ⏰ ಜನ್ಮ ಸಮಯ (Time of Birth - 24Hr) *
                      </label>
                      <input
                        type="time"
                        required
                        value={tob}
                        onChange={(e) => setTob(e.target.value)}
                        className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:outline-hidden transition"
                      />
                    </div>
                  </div>

                  {/* Place of Birth & Pincode */}
                  <div className="space-y-2">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="sm:col-span-2">
                        <label className="block text-xs font-bold text-amber-950 mb-1">
                          📍 ಜನ್ಮ ಸ್ಥಳ / ಊರು (Place of Birth) *
                        </label>
                        <input
                          type="text"
                          required
                          value={place}
                          onChange={(e) => setPlace(e.target.value)}
                          onBlur={(e) => void handlePlaceBlurOrChange(e.target.value)}
                          placeholder="ಉದಾ: Gokarna, Bengaluru, Sirsi, Mumbai, London, Dubai..."
                          className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-medium text-stone-900 focus:outline-hidden transition"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-amber-950 mb-1">
                          📮 ಪಿನ್‌ಕೋಡ್ (Pincode)
                        </label>
                        <div className="relative">
                          <input
                            type="text"
                            maxLength={6}
                            value={pincode}
                            onChange={(e) => void handlePincodeChange(e.target.value)}
                            placeholder="581326"
                            className="w-full bg-[#FAF6EE] border-2 border-amber-300 focus:border-amber-600 rounded-xl px-3.5 py-2.5 text-sm font-mono font-bold text-stone-900 focus:outline-hidden transition"
                          />
                          {isResolvingPin && (
                            <div className="absolute right-3 top-3 w-4 h-4 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick Places Chips */}
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[11px] font-semibold text-stone-500">ತ್ವರಿತ ನಗರಗಳು:</span>
                      {POPULAR_PLACES.map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => {
                            setPlace(p.name);
                            setSelectedLat(p.lat);
                            setSelectedLng(p.lng);
                            setPincode((p as { pincode?: string }).pincode || "");
                          }}
                          className={`text-[11px] px-2.5 py-0.5 rounded-full border transition ${
                            place === p.name
                              ? "bg-amber-600 text-white border-amber-700 font-bold"
                              : "bg-[#FAF6EE] text-amber-950 border-amber-300 hover:bg-amber-100"
                          }`}
                        >
                          {p.name.split(" ")[0]}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Package Tier & Payment Tracking Selector (20-Min Consultation) */}
                  {linkServiceType === "consultation_20min" && (
                    <div className="bg-[#FAF6EE] border-2 border-amber-200 rounded-2xl p-3.5 space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <label className="text-xs font-bold text-amber-950">
                          💳 ಪ್ಯಾಕೇಜ್ ಶ್ರೇಣಿ ಮತ್ತು ಪಾವತಿ ಟ್ರ್ಯಾಕಿಂಗ್ (Package Tier & Payment Tracking)
                        </label>
                        <span className="text-[11px] font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full w-fit">
                          {paymentStatus === "paid"
                            ? `Paid ₹${selectedPackageMeta.amountInr}`
                            : paymentStatus === "pending"
                              ? `Pending ₹${selectedPackageMeta.amountInr}`
                              : paymentStatus === "free"
                                ? "Complimentary ₹0"
                                : "Trial Tag"}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                        {CONSULTATION_PACKAGE_OPTIONS.map((pkg) => (
                          <button
                            key={pkg.id}
                            type="button"
                            data-testid={`package-tier-${pkg.id}`}
                            aria-pressed={packageChoice === pkg.id}
                            onClick={() => handleSelectPackageChoice(pkg)}
                            className={`p-2.5 rounded-xl border-2 text-left transition flex flex-col justify-between ${
                              packageChoice === pkg.id
                                ? "bg-amber-700 text-white border-amber-800 shadow-sm"
                                : "bg-white text-amber-950 border-amber-200 hover:bg-amber-50"
                            }`}
                          >
                            <div>
                              <div className="text-xs font-black">{pkg.titleEn}</div>
                              <div
                                className={`text-[10px] font-semibold mt-0.5 ${
                                  packageChoice === pkg.id ? "text-amber-100" : "text-stone-600"
                                }`}
                              >
                                {pkg.subtitle}
                              </div>
                            </div>
                            <span
                              className={`text-[10px] font-mono mt-1.5 px-1.5 py-0.5 rounded w-fit ${
                                packageChoice === pkg.id
                                  ? "bg-amber-900 text-amber-100"
                                  : "bg-amber-100 text-amber-900"
                              }`}
                            >
                              {pkg.badge}
                            </span>
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        <div>
                          <label className="block text-[11px] font-bold text-amber-950 mb-1">
                            ಪಾವತಿ ಸ್ಥಿತಿ (Payment Status)
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {(
                              [
                                { val: "paid", label: "✓ Paid" },
                                { val: "pending", label: "⏳ Pending" },
                                { val: "trial", label: "✨ Trial" },
                                { val: "free", label: "🎁 Free / Comp" }
                              ] as Array<{ val: ConsultationPaymentStatus; label: string }>
                            ).map((st) => (
                              <button
                                key={st.val}
                                type="button"
                                data-testid={`payment-status-${st.val}`}
                                onClick={() => setPaymentStatus(st.val)}
                                className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition ${
                                  paymentStatus === st.val
                                    ? "bg-emerald-700 text-white border-emerald-800"
                                    : "bg-white text-stone-700 border-amber-200 hover:bg-amber-50"
                                }`}
                              >
                                {st.label}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="payment-order-ref"
                            className="block text-[11px] font-bold text-amber-950 mb-1"
                          >
                            UTR / Razorpay Order Ref (Optional)
                          </label>
                          <input
                            id="payment-order-ref"
                            type="text"
                            value={paymentRef}
                            onChange={(e) => setPaymentRef(e.target.value)}
                            placeholder="e.g. order_Rzp123 or UPI UTR"
                            className="w-full bg-white border border-amber-300 rounded-xl px-3 py-1.5 text-xs font-mono text-stone-800 focus:outline-hidden focus:border-amber-600"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Language Selector (7 Languages Mandatory) */}
                  <div>
                    <label className="block text-xs font-bold text-amber-950 mb-2">
                      🌐 ಸಮಾಲೋಚನೆ ಭಾಷೆ (Consultation Language) *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
                      {CONSULTATION_LANGUAGES.map((lang) => (
                        <button
                          key={lang.code}
                          type="button"
                          onClick={() => handleLanguageChange(lang.code)}
                          className={`p-2.5 rounded-xl border-2 text-center transition flex flex-col items-center justify-center gap-0.5 ${
                            language === lang.code
                              ? "bg-amber-600 text-white border-amber-700 shadow-md font-bold scale-[1.02]"
                              : "bg-[#FAF6EE] hover:bg-amber-50 text-stone-800 border-amber-300"
                          }`}
                        >
                          <span className="text-sm font-bold">{lang.nativeName}</span>
                          <span
                            className={`text-[10px] ${
                              language === lang.code ? "text-amber-100" : "text-stone-500"
                            }`}
                          >
                            {lang.englishName}
                          </span>
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-stone-500 mt-1.5">
                      ದೈವಜ್ಞರ ಉತ್ತರವು ಆಯ್ಕೆಮಾಡಿದ ಭಾಷೆಯಲ್ಲಿ ನಿಖರ ಜಾತಕ ಆಧಾರದೊಂದಿಗೆ ಮೂಡಿಬರುತ್ತದೆ. ಭಾಷೆ ಬದಲಿಸಿದಾಗ ಹೆಸರು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಆ ಲಿಪಿಗೆ ಬದಲಾಗುತ್ತದೆ.
                    </p>
                  </div>

                  {/* Submit Button */}
                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isGenerating}
                      className="w-full bg-gradient-to-r from-amber-600 via-amber-600 to-amber-700 hover:from-amber-700 hover:to-amber-800 text-white font-serif font-bold text-base py-3.5 px-4 rounded-2xl shadow-md transition active:scale-98 flex items-center justify-center gap-2"
                    >
                      {isGenerating ? (
                        <>
                          <div className="w-5 h-5 rounded-full border-2 border-white border-t-transparent animate-spin" />
                          <span>ಲಿಂಕ್ ರಚಿಸಲಾಗುತ್ತಿದೆ...</span>
                        </>
                      ) : (
                        <>
                          <span>✨</span>
                          <span>
                            {linkServiceType === "karma_mandala"
                              ? "ಕರ್ಮ ಸಂಜೀವಿನಿ ರಕ್ಷಾ ಕವಚ ಲಿಂಕ್ ರಚಿಸಿ (Generate 90-Day Karma Link)"
                              : linkServiceType === "sandhyavandana"
                                ? "ಸಂಧ್ಯಾವಂದನಾ ೩ ತಿಂಗಳ ಲಿಂಕ್ ರಚಿಸಿ (Generate 3-Month Link)"
                                : `೨೦ ನಿಮಿಷಗಳ ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ರಚಿಸಿ (${selectedPackageMeta.titleEn})`}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>

              {/* Generated Link Result Modal / Card */}
              {generatedSession && generatedUrl && (
                <div className="bg-gradient-to-br from-amber-50 to-white border-3 border-amber-400 rounded-3xl p-5 sm:p-6 shadow-xl space-y-4 animate-in fade-in duration-300">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🎉</span>
                      <div>
                        <h3 className="font-serif font-black text-lg text-amber-950">
                          {linkServiceType === "karma_mandala"
                            ? "ಕರ್ಮ ಸಂಜೀವಿನಿ ರಕ್ಷಾ ಕವಚ ಲಿಂಕ್ ಯಶಸ್ವಿಯಾಗಿ ಸಿದ್ಧಗೊಂಡಿದೆ!"
                            : linkServiceType === "sandhyavandana"
                              ? "ಸಂಧ್ಯಾವಂದನಾ ೩ ತಿಂಗಳ ಲಿಂಕ್ ಯಶಸ್ವಿಯಾಗಿ ಸಿದ್ಧಗೊಂಡಿದೆ!"
                              : "ಸಮಾಲೋಚನೆ ಲಿಂಕ್ ಯಶಸ್ವಿಯಾಗಿ ಸಿದ್ಧಗೊಂಡಿದೆ!"}
                        </h3>
                        <p className="text-xs text-amber-800">
                          {linkServiceType === "karma_mandala"
                            ? `Karma Sanjeevini Mandala Link (90-Day Validity) for ${generatedSession.name} (${(generatedSession.language || language || "kn").toUpperCase()})`
                            : linkServiceType === "sandhyavandana"
                              ? `3-Month Sandhyavandana Link for ${generatedSession.name} (${(generatedSession.language || language || "kn").toUpperCase()})`
                              : `20-Minute Consultation Link for ${generatedSession.name} (${(generatedSession.language || language || "kn").toUpperCase()}) • ${selectedPackageMeta.titleEn}`}
                        </p>
                      </div>
                    </div>
                    <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 font-bold text-xs px-2.5 py-1 rounded-full">
                      Active in DB
                    </span>
                  </div>

                  {/* Link & QR Code display */}
                  <div className="flex flex-col sm:flex-row items-center gap-5">
                    {qrCodeDataUrl && (
                      <div className="bg-white border-2 border-amber-300 p-2.5 rounded-2xl shadow-sm shrink-0 text-center">
                        <img
                          src={qrCodeDataUrl}
                          alt="Consultation QR Code"
                          className="w-36 h-36 mx-auto rounded-lg"
                        />
                        <span className="text-[10px] font-bold text-amber-900 block mt-1">
                          Scan on Mobile
                        </span>
                        <a
                          href={qrCodeDataUrl}
                          download={`baggona-qr-${generatedSession.id}.png`}
                          className="mt-1 inline-block text-[10px] font-bold text-amber-800 hover:text-amber-950 underline"
                        >
                          ⬇️ Download QR PNG
                        </a>
                      </div>
                    )}

                    <div className="flex-1 space-y-3 w-full">
                      <div>
                        <label className="block text-xs font-bold text-amber-950 mb-1">
                          ಖಾಸಗಿ ಸಮಾಲೋಚನೆ URL (Private Devotee Link):
                        </label>
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            readOnly
                            value={generatedUrl}
                            className="flex-1 bg-white border border-amber-300 rounded-xl px-3 py-2 text-xs font-mono text-stone-800 focus:outline-hidden"
                          />
                          <button
                            type="button"
                            onClick={handleCopyLink}
                            className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-2 rounded-xl text-xs shadow-xs transition shrink-0"
                          >
                            {copiedToast ? "✓ ಕಾಪಿ ಆಯಿತು!" : "📋 ಕಾಪಿ"}
                          </button>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={handleShareWhatsApp}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-1.5"
                        >
                          <span>💬</span>{" "}
                          {generatedPhone || devoteePhone
                            ? `WhatsApp (${(generatedPhone || devoteePhone).replace(/\D/g, "").slice(-10)}) ನಲ್ಲಿ ಕಳುಹಿಸಿ`
                            : "WhatsApp ನಲ್ಲಿ ಕಳುಹಿಸಿ"}
                        </button>

                        <a
                          href={generatedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-amber-700 hover:bg-amber-800 text-white font-bold py-2.5 px-4 rounded-xl text-xs shadow-xs transition flex items-center justify-center gap-1.5"
                        >
                          <span>🚀</span> ಪುಟ ತೆರೆಯಿರಿ (Open)
                        </a>
                      </div>

                      {secondGeneratedUrl && (
                        <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-3 space-y-2 mt-2" data-testid="generator-second-family-link">
                          <div className="text-xs font-bold text-emerald-950">
                            👨‍👩‍👧‍👦 Family 2-Pack — 2nd Member Link (Included in ₹399)
                          </div>
                          <div className="flex flex-col sm:flex-row items-center gap-3">
                            {secondQrCodeDataUrl && (
                              <a
                                href={secondQrCodeDataUrl}
                                download={`baggona-qr-member2-${generatedSession.id}.png`}
                                title="Download Member 2 QR PNG"
                                className="bg-white border border-emerald-300 p-1.5 rounded-xl shrink-0 text-center"
                              >
                                <img
                                  src={secondQrCodeDataUrl}
                                  alt="Family Member 2 QR Code"
                                  className="w-20 h-20 rounded"
                                />
                              </a>
                            )}
                            <div className="flex-1 w-full space-y-1.5">
                              <input
                                type="text"
                                readOnly
                                value={secondGeneratedUrl}
                                className="w-full bg-white border border-emerald-300 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-stone-800"
                              />
                              <div className="flex flex-wrap gap-2">
                                <button
                                  type="button"
                                  onClick={() => void navigator.clipboard?.writeText(secondGeneratedUrl).catch(() => {})}
                                  className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold px-3 py-1.5 rounded-lg text-[11px]"
                                >
                                  📋 Copy 2nd Link
                                </button>
                                <a
                                  href={secondGeneratedUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="bg-white border border-emerald-400 text-emerald-900 font-bold px-3 py-1.5 rounded-lg text-[11px]"
                                >
                                  🚀 Open 2nd Link
                                </a>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      <div className="bg-amber-100/70 border border-amber-300 rounded-xl p-2.5 text-[11px] text-amber-950 space-y-1">
                        {linkServiceType === "karma_mandala" ? (
                          <p>
                            <strong>🔱 ಕರ್ಮ ಸಂಜೀವಿನಿ ರಕ್ಷಾ ಕವಚ (೯೦ ದಿನಗಳ ಮಾನ್ಯತೆ / 90-Day Validity):</strong> ಭಕ್ತರ ಜನ್ಮ ಕುಂಡಲಿಯ ರಾಡಾರ್, ಮುಹೂರ್ತ ದಿಕ್ಸೂಚಿ ಹಾಗೂ ಜಪ ಮಂಡಲವು ೯೦ ದಿನಗಳ ಕಾಲ ಲಭ್ಯವಿರುತ್ತದೆ.
                          </p>
                        ) : linkServiceType === "sandhyavandana" ? (
                          <p>
                            <strong>🕉️ ಸಂಧ್ಯಾವಂದನಾ ೩ ತಿಂಗಳ ದಿವ್ಯ ಸಾಧನೆ (೯೦ ದಿನಗಳು):</strong> ಭಕ್ತರಿಗೆ ೩ ತಿಂಗಳ ಕಾಲ ದೈನಂದಿನ ತ್ರಿಕಾಲ ಸಂಧ್ಯಾವಂದನೆ ಪೂಜಾ ಮಾರ್ಗದರ್ಶನ ಲಭ್ಯವಿರುತ್ತದೆ.
                          </p>
                        ) : (
                          <>
                            <p>
                              <strong>⏱️ ೨೦ ನಿಮಿಷಗಳ ಲೈವ್ ಪ್ರಶ್ನೋತ್ತರ ನಿಯಮ:</strong> ಭಕ್ತರು ಲಿಂಕ್ ತೆರೆದು &quot;Start Consultation&quot; ಕ್ಲಿಕ್ ಮಾಡಿದಾಗ ಮಾತ್ರ ೨೦ ನಿಮಿಷಗಳ ಲೈವ್ ಪ್ರಶ್ನೋತ್ತರ ಗಡಿಯಾರ ಆರಂಭವಾಗುತ್ತದೆ.
                            </p>
                            <p>
                              <strong>📄 ೬ ಗಂಟೆಗಳ PDF ಡೌನ್‌ಲೋಡ್ ಅವಧಿ (6-Hour PDF Window):</strong> ೨೦ ನಿಮಿಷಗಳ ಪ್ರಶ್ನೋತ್ತರ ಮುಗಿದ ನಂತರವೂ ಮುಂದಿನ ೬ ಗಂಟೆಗಳವರೆಗೆ ಉತ್ತರಗಳನ್ನು ಓದಲು ಮತ್ತು ಬಗ್ಗೋಣ ಪಂಚಾಂಗ PDF ಡೌನ್‌ಲೋಡ್ ಮಾಡಲು ಲಿಂಕ್ ಲಭ್ಯವಿರುತ್ತದೆ.
                            </p>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Live Active Sessions Manager */}
              <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">📊</span>
                    <h3 className="font-serif font-bold text-lg text-amber-950">
                      ಇತ್ತೀಚಿನ ಸಮಾಲೋಚನೆ ಲಿಂಕ್‌ಗಳು (Active &amp; Recent Sessions)
                    </h3>
                  </div>
                  <button
                    onClick={() => void refreshRecentSessions()}
                    className="text-xs text-amber-700 hover:text-amber-900 font-bold border border-amber-300 bg-amber-50 px-2.5 py-1 rounded-lg"
                  >
                    🔄 Refresh
                  </button>
                </div>

                {loadingRecents ? (
                  <div className="py-6 text-center text-xs text-stone-500">
                    ಲೋಡ್ ಆಗುತ್ತಿದೆ...
                  </div>
                ) : recentSessions.length === 0 ? (
                  <div className="py-6 text-center text-xs text-stone-500">
                    ಯಾವುದೇ ಹಿಂದಿನ ಸಮಾಲೋಚನೆ ಲಿಂಕ್‌ಗಳು ಕಂಡುಬಂದಿಲ್ಲ.
                  </div>
                ) : (
                  <div className="divide-y divide-amber-100">
                    {recentSessions.map((item) => {
                      const origin =
                        typeof window !== "undefined" && window.location.origin
                          ? window.location.origin
                          : "https://baggonapanchanga.com";
                      const secureToken = encodeSecureConsultationToken(item.id, {
                        ...(item.gender && item.gender !== "unspecified" ? { gender: item.gender } : {}),
                        ...(item.packageTier ? { packageTier: item.packageTier } : {})
                      });
                      const link = `${origin}/consultation?id=${encodeURIComponent(secureToken)}&session=${item.id}`;

                      let statusBadge = (
                        <span className="bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          Pending Start
                        </span>
                      );

                      if (item.status === "active") {
                        statusBadge = (
                          <span className="bg-emerald-100 text-emerald-800 border border-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full animate-pulse">
                            ● Active Live
                          </span>
                        );
                      } else if (item.status === "expired") {
                        statusBadge = (
                          <span className="bg-red-100 text-red-700 border border-red-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                            Read/PDF Window
                          </span>
                        );
                      }

                      return (
                        <div
                          key={item.id}
                          className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-bold text-sm text-amber-950">{item.name}</span>
                              {statusBadge}
                              <span className="text-[10px] bg-stone-100 border border-stone-300 px-1.5 py-0.5 rounded-sm font-bold uppercase text-stone-700">
                                {item.language}
                              </span>
                              {item.gender && item.gender !== "unspecified" && (
                                <span className="text-[10px] bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded-sm font-semibold capitalize text-amber-900">
                                  {item.gender}
                                </span>
                              )}
                              {(item.packageTier || item.amountInr !== undefined) && (
                                <span className="text-[10px] bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-sm font-bold text-emerald-800">
                                  {item.packageTier ? `${item.packageTier.toUpperCase()} ` : ""}
                                  {item.amountInr ? `₹${item.amountInr}` : item.paymentStatus || ""}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-stone-500 mt-0.5">
                              {item.dob} at {item.tob} ({item.place}) | ರಚನೆ:{" "}
                              {new Date(item.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit"
                              })}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={async () => {
                                await navigator.clipboard.writeText(link);
                                setCopiedToast(true);
                                setTimeout(() => setCopiedToast(false), 2000);
                              }}
                              className="bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs px-2.5 py-1 rounded-lg font-bold"
                            >
                              📋 Copy Link
                            </button>

                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-amber-600 hover:bg-amber-700 text-white text-xs px-2.5 py-1 rounded-lg font-bold"
                            >
                              Open
                            </a>

                            <a
                              href={`https://wa.me/?text=${encodeURIComponent(
                                buildConsultationWhatsAppInvite({
                                  lang: item.language,
                                  devoteeName: item.name,
                                  link,
                                  gender: item.gender
                                })
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs px-2.5 py-1 rounded-lg font-bold"
                            >
                              💬 WhatsApp
                            </a>

                            {item.status !== "deleted" && (
                              <button
                                onClick={async () => {
                                  if (confirm(`Extend ${item.name} by +10 minutes (₹99 Desk Top-up)?`)) {
                                    await extendConsultationPaidMinutes(item.id, 10, {
                                      amountInr: 99,
                                      paymentStatus: "paid"
                                    });
                                    void refreshRecentSessions();
                                  }
                                }}
                                className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 text-xs px-2 py-1 rounded-lg font-bold"
                              >
                                +10 Min
                              </button>
                            )}

                            <button
                              type="button"
                              onClick={async () => {
                                await extendConsultationPaidMinutes(item.id, 10, {
                                  packageTier: item.packageTier || "standard"
                                });
                                void refreshRecentSessions();
                              }}
                              className="bg-emerald-50 hover:bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs px-2.5 py-1 rounded-lg font-bold"
                            >
                              +10m
                            </button>

                            {item.status === "active" && (
                              <button
                                onClick={async () => {
                                  if (confirm(`Expire consultation for ${item.name}?`)) {
                                    await expireConsultationSession(item.id);
                                    void refreshRecentSessions();
                                  }
                                }}
                                className="bg-orange-100 hover:bg-orange-200 text-orange-800 border border-orange-300 text-xs px-2 py-1 rounded-lg font-bold"
                              >
                                Expire
                              </button>
                            )}

                            <button
                              onClick={async () => {
                                if (confirm(`Delete consultation record for ${item.name}?`)) {
                                  await deleteConsultationSession(item.id);
                                  void refreshRecentSessions();
                                }
                              }}
                              className="text-stone-400 hover:text-red-600 text-xs p-1"
                              title="Delete permanently"
                            >
                              🗑️
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </>
          ) : (
            /* -------------------------------------------------------------
               Super Admin & Priest Revenue, Conversion & Questions Telemetry
               ------------------------------------------------------------- */
            <div className="space-y-6 animate-fadeIn">
              {/* Telemetry Header */}
              <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                <div>
                  <h3 className="font-serif font-black text-xl text-amber-950 flex items-center gap-2">
                    <span>📊</span>
                    <span>ಸಮಾಲೋಚನಾ ಆದಾಯ, PDF ಪರಿವರ್ತನೆ &amp; ಪ್ರಶ್ನೆಗಳ ವಿಶ್ಲೇಷಣೆ</span>
                  </h3>
                  <p className="text-xs text-amber-800 mt-0.5">
                    ಪಾವತಿಸಿದ ಲಿಂಕ್‌ಗಳು, ಒಟ್ಟು ₹ ಆದಾಯ, PDF ಪರಿವರ್ತನೆಗಳು, ದೋಷ ಪರಿಹಾರ ಮತ್ತು ೫-ಸ್ಟಾರ್ ವಿಮರ್ಶೆಗಳ ವರದಿ
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void refreshTelemetry()}
                  disabled={loadingTelemetry}
                  className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 self-stretch sm:self-auto justify-center"
                >
                  <span>🔄</span>
                  <span>{loadingTelemetry ? "ನವೀಕರಿಸಲಾಗುತ್ತಿದೆ..." : "ಲೈವ್ ರಿಫ್ರೆಶ್ (Refresh)"}</span>
                </button>
              </div>

              {/* Primary 4 Revenue & Conversion KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div
                  data-testid="kpi-paid-links"
                  className="bg-white border-2 border-amber-300 rounded-2xl p-4 shadow-xs"
                >
                  <span className="text-2xl">🎟️</span>
                  <div className="text-2xl font-black text-amber-950 mt-1 font-serif">
                    {revenueStats.paidLinksCount}
                  </div>
                  <div className="text-xs font-bold text-amber-900 mt-0.5">
                    Paid Links Issued
                  </div>
                  <div className="text-[10px] text-stone-500 mt-0.5">
                    ಒಟ್ಟು ಲಿಂಕ್‌ಗಳು: {revenueStats.totalIssuedLinks}
                  </div>
                </div>

                <div
                  data-testid="kpi-total-revenue"
                  className="bg-white border-2 border-emerald-300 rounded-2xl p-4 shadow-xs"
                >
                  <span className="text-2xl">💰</span>
                  <div className="text-2xl font-black text-emerald-900 mt-1 font-serif">
                    ₹{revenueStats.totalRevenueInr.toLocaleString("en-IN")}
                  </div>
                  <div className="text-xs font-bold text-emerald-900 mt-0.5">
                    Total INR Revenue
                  </div>
                  <div className="text-[10px] text-stone-500 mt-0.5">
                    ಪ್ಯಾಕೇಜ್ + ವಿಸ್ತರಣೆ ಆದಾಯ ({revenueStats.packageBreakdown.extensionsCount} Ext)
                  </div>
                </div>

                <div
                  data-testid="kpi-average-rating"
                  className="bg-white border-2 border-amber-300 rounded-2xl p-4 shadow-xs"
                >
                  <span className="text-2xl">⭐</span>
                  <div className="text-2xl font-black text-amber-950 mt-1 font-serif flex items-center gap-1">
                    <span>{revenueStats.averageRating}</span>
                    <span className="text-sm text-stone-500 font-normal">/ 5.0</span>
                  </div>
                  <div className="text-xs font-bold text-amber-900 mt-0.5">
                    Average Rating
                  </div>
                  <div className="text-[10px] text-stone-500 mt-0.5">
                    {revenueStats.totalReviews} ಭಕ್ತರ ವಿಮರ್ಶೆಗಳು
                  </div>
                </div>

                <div
                  data-testid="kpi-pdf-conversions"
                  className="bg-white border-2 border-amber-300 rounded-2xl p-4 shadow-xs"
                >
                  <span className="text-2xl">📄</span>
                  <div className="text-2xl font-black text-amber-950 mt-1 font-serif">
                    {revenueStats.pdfConvertedCount}{" "}
                    <span className="text-sm font-sans text-amber-700">
                      ({revenueStats.pdfConversionRate}%)
                    </span>
                  </div>
                  <div className="text-xs font-bold text-amber-900 mt-0.5">
                    PDF Conversions / Active
                  </div>
                  <div className="text-[10px] text-stone-500 mt-0.5">
                    Active: {revenueStats.activeSessionsCount} • Pending: {revenueStats.pendingSessionsCount}
                  </div>
                </div>
              </div>

              {/* Secondary Telemetry + Package Breakdown */}
              <div className="bg-white border-2 border-amber-300 rounded-3xl p-4 sm:p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-100 pb-2">
                  <h4 className="font-serif font-bold text-sm sm:text-base text-amber-950">
                    📦 ಪ್ಯಾಕೇಜ್ ವಿಭಾಗದ ವಿವರ (Package Breakdown) &amp; ಪ್ರಶ್ನೆ ಸಂಖ್ಯಾಶಾಸ್ತ್ರ
                  </h4>
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold text-amber-900">
                    <span className="bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      👥 {telemetry?.totalUniqueUsers || 0} ಭಕ್ತರು
                    </span>
                    <span className="bg-amber-50 border border-amber-200 px-2.5 py-0.5 rounded-full">
                      💬 {telemetry?.totalQuestions || 0} ಪ್ರಶ್ನೆಗಳು
                    </span>
                    <span className="bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded-full">
                      ⚡ {telemetry?.allQuestions.filter((q) => q.hasDosha).length || 0} ದೋಷ ಪರಿಹಾರಗಳು
                    </span>
                  </div>
                </div>

                <div
                  data-testid="package-breakdown-grid"
                  className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                >
                  <div className="bg-[#FAF6EE] border border-amber-200 rounded-xl p-3">
                    <div className="text-[11px] font-bold text-amber-900">Standard (consult_250)</div>
                    <div className="text-lg font-black text-amber-950 font-serif mt-0.5">
                      {revenueStats.packageBreakdown.consult_250.count}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-800">
                      ₹{revenueStats.packageBreakdown.consult_250.revenueInr.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="bg-[#FAF6EE] border border-amber-200 rounded-xl p-3">
                    <div className="text-[11px] font-bold text-amber-900">VIP Bundle (consult_vip_499)</div>
                    <div className="text-lg font-black text-amber-950 font-serif mt-0.5">
                      {revenueStats.packageBreakdown.consult_vip_499.count}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-800">
                      ₹{revenueStats.packageBreakdown.consult_vip_499.revenueInr.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="bg-[#FAF6EE] border border-amber-200 rounded-xl p-3">
                    <div className="text-[11px] font-bold text-amber-900">Family 2-Pack (consult_family2_399)</div>
                    <div className="text-lg font-black text-amber-950 font-serif mt-0.5">
                      {revenueStats.packageBreakdown.consult_family2_399.count}
                    </div>
                    <div className="text-[11px] font-semibold text-emerald-800">
                      ₹{revenueStats.packageBreakdown.consult_family2_399.revenueInr.toLocaleString("en-IN")}
                    </div>
                  </div>

                  <div className="bg-[#FAF6EE] border border-amber-200 rounded-xl p-3">
                    <div className="text-[11px] font-bold text-amber-900">Trial / Complimentary</div>
                    <div className="text-lg font-black text-amber-950 font-serif mt-0.5">
                      {revenueStats.packageBreakdown.trial_or_free.count}
                    </div>
                    <div className="text-[11px] font-semibold text-stone-600">
                      ₹{revenueStats.packageBreakdown.trial_or_free.revenueInr.toLocaleString("en-IN")}
                    </div>
                  </div>
                </div>
              </div>

              {/* Devotee Questions Breakdown */}
              <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-amber-200 pb-3">
                  <div>
                    <h4 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-2">
                      <span>📑</span>
                      <span>ಭಕ್ತರ ಪ್ರಶ್ನೆಗಳ ವಿವರಣೆ (Questions By Devotee)</span>
                    </h4>
                    <p className="text-xs text-stone-600">
                      ಪ್ರತಿ ಭಕ್ತರು ಕೇಳಿದ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಜಾತಕ ದೋಷಗಳ ಲಾಗ್
                    </p>
                  </div>

                  {/* Devotee Search Filter */}
                  <div className="w-full sm:w-64">
                    <input
                      type="text"
                      value={searchDevoteeQuery}
                      onChange={(e) => setSearchDevoteeQuery(e.target.value)}
                      placeholder="ಭಕ್ತರ ಹೆಸರು ಅಥವಾ ಮೊಬೈಲ್..."
                      className="w-full bg-[#FAF6EE] border border-amber-300 rounded-xl px-3 py-1.5 text-xs text-stone-900 focus:outline-hidden focus:border-amber-600"
                    />
                  </div>
                </div>

                {loadingTelemetry ? (
                  <div className="py-8 text-center text-xs text-stone-500">
                    <div className="w-8 h-8 rounded-full border-2 border-amber-500 border-t-transparent animate-spin mx-auto mb-2" />
                    <span>ವಿಶ್ಲೇಷಣಾ ದತ್ತಾಂಶ ಲೋಡ್ ಆಗುತ್ತಿದೆ...</span>
                  </div>
                ) : !telemetry || telemetry.questionsByDevotee.length === 0 ? (
                  <div className="py-8 text-center text-xs text-stone-500 font-serif">
                    ಇನ್ನೂ ಯಾವುದೇ ಪ್ರಶ್ನೆಗಳು ದಾಖಲಾಗಿಲ್ಲ. ಭಕ್ತರು ಸಮಾಲೋಚನಾ ಲಿಂಕ್ ತೆರೆದು ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿದ ಕೂಡಲೇ ಇಲ್ಲಿ ನೈಜ-ಸಮಯದಲ್ಲಿ ದಾಖಲಾಗುತ್ತದೆ.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {telemetry.questionsByDevotee
                      .filter((g) => {
                        if (!searchDevoteeQuery.trim()) return true;
                        const query = searchDevoteeQuery.toLowerCase();
                        return (
                          g.userName.toLowerCase().includes(query) ||
                          g.userPhone.includes(query) ||
                          g.userEmail.toLowerCase().includes(query) ||
                          g.questions.some((q) => q.question.toLowerCase().includes(query))
                        );
                      })
                      .map((group) => {
                        const isExpanded = expandedDevoteeId === group.userId;
                        return (
                          <div
                            key={group.userId}
                            className="border-2 border-amber-200 rounded-2xl overflow-hidden bg-amber-50/40 transition shadow-2xs"
                          >
                            {/* Devotee Card Header */}
                            <div
                              onClick={() =>
                                setExpandedDevoteeId(isExpanded ? null : group.userId)
                              }
                              className="p-3.5 sm:p-4 bg-white flex items-center justify-between gap-3 cursor-pointer hover:bg-amber-50/80 transition"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-900 font-bold font-serif text-sm">
                                  {group.userName.charAt(0) || "🕉️"}
                                </div>
                                <div>
                                  <div className="flex items-center gap-2">
                                    <h5 className="font-bold text-amber-950 text-sm font-serif">
                                      {group.userName}
                                    </h5>
                                    <span className="bg-amber-200 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-300">
                                      {group.totalQuestions} ಪ್ರಶ್ನೆಗಳು (Questions)
                                    </span>
                                  </div>
                                  <p className="text-xs text-stone-500 mt-0.5">
                                    {group.userPhone && `📞 ${group.userPhone}`}
                                    {group.userEmail && ` | ✉️ ${group.userEmail}`}
                                    {` | ಕೊನೆಯ ಸಕ್ರಿಯ: ${new Date(group.lastActive).toLocaleDateString()}`}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2">
                                <span className="text-xs font-bold text-amber-800">
                                  {isExpanded ? "ಮುಚ್ಚಿ ▲" : "ಪ್ರಶ್ನೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ ▼"}
                                </span>
                              </div>
                            </div>

                            {/* Expanded Question Log */}
                            {isExpanded && (
                              <div className="p-4 border-t border-amber-200 bg-[#FAF6EE] space-y-3">
                                {group.questions.length === 0 ? (
                                  <p className="text-xs text-stone-500 italic">
                                    ಈ ಭಕ್ತರು ಇನ್ನೂ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಿಲ್ಲ (ಸಮಾಲೋಚನೆ ಆರಂಭಗೊಂಡಿದೆ).
                                  </p>
                                ) : (
                                  group.questions.map((q, qIdx) => (
                                    <div
                                      key={q.id || qIdx}
                                      className="bg-white border border-amber-300 rounded-xl p-3.5 space-y-2 shadow-2xs"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                          <span className="text-sm font-bold text-amber-900">
                                            #{qIdx + 1}
                                          </span>
                                          <span className="text-xs font-bold text-amber-950 font-serif">
                                            ಪ್ರಶ್ನೆ: &quot;{q.question}&quot;
                                          </span>
                                        </div>
                                        <span className="text-[10px] text-stone-400 whitespace-nowrap">
                                          {new Date(q.timestamp).toLocaleTimeString([], {
                                            hour: "2-digit",
                                            minute: "2-digit"
                                          })}
                                        </span>
                                      </div>

                                      {/* Astrologer Answer Preview */}
                                      <div className="bg-amber-50/70 border border-amber-200 rounded-lg p-2.5 text-xs text-stone-800 font-serif leading-relaxed">
                                        <span className="font-bold text-amber-900 block text-[11px] mb-1">
                                          ದೈವಜ್ಞರ ಉತ್ತರ ಸಾರಾಂಶ:
                                        </span>
                                        <p>{q.answerSnippet}</p>
                                      </div>

                                      {/* Dosha Tag if active */}
                                      {q.hasDosha && (
                                        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px]">
                                          <span className="bg-orange-100 text-orange-900 font-bold px-2 py-0.5 rounded-md border border-orange-300">
                                            ⚡ ದೋಷ: {q.doshaName || "ಜಾತಕ ದೋಷ ಪತ್ತೆಯಾಗಿದೆ"}
                                          </span>
                                          {q.doshaParihara && (
                                            <span className="bg-amber-100 text-amber-900 px-2 py-0.5 rounded-md border border-amber-300">
                                              🙏 ಪರಿಹಾರ: {q.doshaParihara}
                                            </span>
                                          )}
                                          <span className="text-stone-500 font-medium">
                                            (ಗೋಕರ್ಣ ಪರಿಹಾರ &amp; ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ ಕರೆ ಒದಗಿಸಲಾಗಿದೆ)
                                          </span>
                                        </div>
                                      )}
                                    </div>
                                  ))
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>

              {/* Devotee Reviews & Feedback Card */}
              <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                  <div>
                    <h4 className="font-serif font-bold text-lg text-amber-950 flex items-center gap-2">
                      <span>🌟</span>
                      <span>ಭಕ್ತರ ೫-ಸ್ಟಾರ್ ರೇಟಿಂಗ್ &amp; ವಿಮರ್ಶೆಗಳು (Devotee Reviews)</span>
                    </h4>
                    <p className="text-xs text-stone-600">
                      ೨೦ ನಿಮಿಷಗಳ ಸಮಾಲೋಚನೆ ಮುಕ್ತಾಯದ ನಂತರ ಭಕ್ತರು ನೀಡಿದ ಅಭಿಪ್ರಾಯಗಳು
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold font-serif text-amber-950">
                      ★ {telemetry?.averageRating || 5.0}
                    </span>
                    <span className="text-xs text-stone-500 block">
                      ({telemetry?.totalReviews || 0} ಒಟ್ಟು ವಿಮರ್ಶೆಗಳು)
                    </span>
                  </div>
                </div>

                {!telemetry || telemetry.allReviews.length === 0 ? (
                  <div className="py-6 text-center text-xs text-stone-500 font-serif">
                    ಇನ್ನೂ ಯಾವುದೇ ವಿಮರ್ಶೆಗಳು ಸಲ್ಲಿಕೆಯಾಗಿಲ್ಲ. ಭಕ್ತರು ಸಮಾಲೋಚನೆ ಮುಗಿದ ನಂತರ ನೀಡುವ ರೇಟಿಂಗ್ ಇಲ್ಲಿ ಸಂಗ್ರಹವಾಗುತ್ತದೆ.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {telemetry.allReviews.map((rev) => (
                      <div
                        key={rev.id}
                        className="bg-amber-50/60 border border-amber-300 rounded-2xl p-4 shadow-2xs space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1 text-amber-500 text-base">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <span key={i}>★</span>
                            ))}
                            {Array.from({ length: Math.max(0, 5 - rev.rating) }).map((_, i) => (
                              <span key={i} className="text-stone-300">
                                ★
                              </span>
                            ))}
                          </div>
                          <span className="text-[10px] text-stone-400">
                            {new Date(rev.timestamp).toLocaleDateString()}
                          </span>
                        </div>

                        {rev.feedbackText ? (
                          <p className="text-xs text-stone-800 font-serif italic leading-relaxed">
                            &quot;{rev.feedbackText}&quot;
                          </p>
                        ) : (
                          <p className="text-xs text-stone-400 italic">
                            (ಅಭಿಪ್ರಾಯ ನಮೂದಿಸಿಲ್ಲ - ಕೇವಲ ರೇಟಿಂಗ್ ನೀಡಲಾಗಿದೆ)
                          </p>
                        )}

                        <div className="border-t border-amber-200/80 pt-2 flex items-center justify-between text-[11px] text-amber-900">
                          <span className="font-bold">{rev.userName}</span>
                          <span className="text-stone-500">{rev.userPhone || "ಭಕ್ತರು"}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Drawer */}
      <CategorizedNavDrawer
        isOpen={isDrawerOpen}
        onClose={() => setIsDrawerOpen(false)}
        role={role}
        isMasterOrSuperAdmin={isSuperAdmin}
        language="kn"
        currentUser={currentUser}
        priestName={DEFAULT_PRIEST_CONTACT.name}
        hasPanchanga={true}
        hasSankhya={true}
        hasDiksuchi={true}
        hasPurvaJanma={true}
        hasPublicKundli={true}
      />
    </div>
  );
};

export default ConsultationGeneratorPage;
