import { useEffect, useMemo, useState } from "react";
import SunCalc from "suncalc";
import { useTranslation } from "react-i18next";
import { calculatePanchang } from "../core/PanchangEngine";
import { calculateRahuKaal } from "../core/RahuKaalEngine";
import {
  calendarYmdForPanchangPin,
  civilTimeZoneForPanchangHeader,
  panchangClockTimeZone,
  panchangSolarAnchorDate,
  weekdayInTimeZone
} from "../core/placeTime";
import { applySunTimesToPanchang, fetchSunriseSunsetUtc } from "../core/sunriseSunsetApi";
import { resolvePanchangCoords } from "../core/resolvePanchangCoords";
import { analytics } from "../core/analytics";
import { getPanchangCache, savePanchangCache } from "../db/indexedDb";
import type { PanchangOutput, RahuKaalOutput } from "../core/AstroTypes";
import { useAppStore, type AppPage, type SupportedLanguage } from "../stores/appStore";
import MapLocationPicker from "../components/MapLocationPicker";
import GrahaSpinner from "../components/ui/GrahaSpinner";
import { displayPanchangValue } from "../i18n/panchangLabels";
import { resolvePlaceFromPincode } from "../services/locationApi";
import { savePanchangToFirestore } from "../db/firestoreDb";
import { notifyPanchangaCreated } from "../features/notifications/notificationService";
import { T_VARAMAHALAKSHMI, pickL5 } from "../features/varamahalakshmi/varamahalakshmiLocale";
import { T_KAALA_DIKSUCHI } from "../features/kaaladiksuchi/kaaladiksuchiLocale";
import { T_HINDINA_JANMA } from "../features/hindinajanma/hindinaJanmaLocale";
import { T_AYUR_SANJEEVINI } from "../features/ayursanjeevini/ayurSanjeeviniLocale";
import { PARABHAVA_ANNUAL_FESTIVALS } from "../core/ParabhavaBookEngine";
import { SunMoonCelestial3D } from "../components/home/SunMoonCelestial3D";
import { CityAutocomplete } from "../components/kundli/CityAutocomplete";
import { APP_VERSION } from "../config/appVersion";

interface WindowTiming {
  startTime: string;
  endTime: string;
  startFrac: number;
  endFrac: number;
  isActive: boolean;
}

interface DailyMuhurthaSet {
  abhijit: WindowTiming;
  amrita: WindowTiming;
  rahu: WindowTiming;
  gulika: WindowTiming;
  yamaganda: WindowTiming;
  nowFrac: number | null;
}

/** Canonical daytime octant maps matching PriestCalendarEngine.ts (0=Sun .. 6=Sat). */
const RAHU_OCTANT = [8, 2, 7, 5, 6, 4, 3];
const GULIKA_OCTANT = [7, 6, 5, 4, 3, 2, 1];
const YAMA_OCTANT = [5, 4, 3, 2, 1, 7, 6];
const AMRITA_OCTANT = [4, 1, 5, 2, 6, 3, 7];

function computeDailyMuhurthaSet(
  now: Date,
  sunrise: Date,
  sunset: Date,
  tz: string,
  localeTag: string
): DailyMuhurthaSet {
  const sunriseMs = sunrise.getTime();
  const sunsetMs = sunset.getTime();
  const daySpanMs = Math.max(sunsetMs - sunriseMs, 3_600_000);
  const octantMs = daySpanMs / 8;
  const nowMs = now.getTime();
  const dayIdx = weekdayInTimeZone(now, tz) % 7;

  const fmt = (d: Date) => {
    try {
      return d.toLocaleTimeString(localeTag, {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: tz
      });
    } catch {
      return d.toISOString().slice(11, 16);
    }
  };

  const makeWindow = (startMs: number, endMs: number): WindowTiming => ({
    startTime: fmt(new Date(startMs)),
    endTime: fmt(new Date(endMs)),
    startFrac: Math.max(0, Math.min(1, (startMs - sunriseMs) / daySpanMs)),
    endFrac: Math.max(0, Math.min(1, (endMs - sunriseMs) / daySpanMs)),
    isActive: nowMs >= startMs && nowMs <= endMs
  });

  const octantWindow = (period: number): WindowTiming =>
    makeWindow(sunriseMs + (period - 1) * octantMs, sunriseMs + period * octantMs);

  const noonMs = sunriseMs + daySpanMs / 2;

  return {
    abhijit: makeWindow(noonMs - 24 * 60_000, noonMs + 24 * 60_000),
    amrita: octantWindow(AMRITA_OCTANT[dayIdx] ?? 4),
    rahu: octantWindow(RAHU_OCTANT[dayIdx] ?? 8),
    gulika: octantWindow(GULIKA_OCTANT[dayIdx] ?? 7),
    yamaganda: octantWindow(YAMA_OCTANT[dayIdx] ?? 5),
    nowFrac: nowMs >= sunriseMs && nowMs <= sunsetMs ? (nowMs - sunriseMs) / daySpanMs : null
  };
}

const VARA_NAMES: Record<number, { en: string; kn: string; hi: string; te: string; ta: string; planet: string; icon: string }> = {
  0: { en: "Sunday (Ravivara)", kn: "ಭಾನುವಾರ (ರವಿವಾರ)", hi: "रविवार", te: "ఆదివారం", ta: "ஞாயிறு", planet: "Surya", icon: "☀️" },
  1: { en: "Monday (Somavara)", kn: "ಸೋಮವಾರ", hi: "सोमवार", te: "సోమవారం", ta: "திங்கள்", planet: "Chandra", icon: "🌙" },
  2: { en: "Tuesday (Mangalavara)", kn: "ಮಂಗಳವಾರ", hi: "मंगलवार", te: "మంగళవారం", ta: "செவ்வாய்", planet: "Kuja", icon: "🔥" },
  3: { en: "Wednesday (Budhavara)", kn: "ಬುಧವಾರ", hi: "बुधवार", te: "బుధవారం", ta: "புதன்", planet: "Budha", icon: "🌿" },
  4: { en: "Thursday (Guruvara)", kn: "ಗುರುವಾರ", hi: "गुरुवार", te: "గురువారం", ta: "வியாழன்", planet: "Guru", icon: "✨" },
  5: { en: "Friday (Shukravara)", kn: "ಶುಕ್ರವಾರ", hi: "शुक्रवार", te: "శుక్రవారం", ta: "வெள்ளி", planet: "Shukra", icon: "💫" },
  6: { en: "Saturday (Shanivara)", kn: "ಶನಿವಾರ", hi: "शनिवार", te: "శనివారం", ta: "சனி", planet: "Shani", icon: "🪐" }
};

function scrollToSection(id: string) {
  if (typeof document === "undefined") return;
  const el = document.getElementById(id);
  if (el && typeof el.scrollIntoView === "function") {
    el.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}

export default function HomePage(): JSX.Element {
  const { t, i18n } = useTranslation();
  const defaultLat = useAppStore((s) => s.defaultLat);
  const defaultLng = useAppStore((s) => s.defaultLng);
  const placeLabel = useAppStore((s) => s.placeLabel);
  const setDefaultLocation = useAppStore((s) => s.setDefaultLocation);
  const locationConfirmed = useAppStore((s) => s.locationConfirmed);
  const setPage = useAppStore((s) => s.setPage);
  const pincodeStore = useAppStore((s) => s.pincode);
  const ayanamsaModel = useAppStore((s) => s.ayanamsaModel);

  const isKn = Boolean(i18n.language?.startsWith("kn"));
  const langKey = ((i18n.language || "en").slice(0, 2) as "en" | "kn" | "hi" | "te" | "ta");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [panchang, setPanchang] = useState<PanchangOutput | null>(null);
  const [rahu, setRahu] = useState<RahuKaalOutput | null>(null);
  const [sunrise, setSunrise] = useState<Date | null>(null);
  const [sunset, setSunset] = useState<Date | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [showLocationPanel, setShowLocationPanel] = useState(!locationConfirmed);

  const [panchangDayAnchor, setPanchangDayAnchor] = useState<Date | null>(null);
  const [displayLat, setDisplayLat] = useState(defaultLat);
  const [displayLng, setDisplayLng] = useState(defaultLng);

  // Location input states (supports City Autocomplete OR 6-digit PIN)
  const [pinInput, setPinInput] = useState(pincodeStore || "");
  const [cityQuery, setCityQuery] = useState("");
  const [pinError, setPinError] = useState("");
  const [resolvingPin, setResolvingPin] = useState(false);

  const validIndianPin = (pc: string) => /^[1-9]\d{5}$/.test((pc ?? "").trim());

  const pinCivilTz = useMemo(
    () => civilTimeZoneForPanchangHeader(defaultLat, defaultLng, pincodeStore),
    [defaultLat, defaultLng, pincodeStore]
  );

  const localeTag = useMemo(() => {
    const base = i18n.resolvedLanguage ?? i18n.language ?? "en";
    if (base === "en") return "en-IN";
    if (base === "kn") return "kn-IN";
    if (base === "hi") return "hi-IN";
    if (base === "te") return "te-IN";
    if (base === "ta") return "ta-IN";
    return base;
  }, [i18n.language, i18n.resolvedLanguage]);

  const upcomingFestival = useMemo(() => {
    const todayYmd = calendarYmdForPanchangPin(new Date(), displayLat, displayLng, pincodeStore);
    return (
      PARABHAVA_ANNUAL_FESTIVALS.find((f) => f.date >= todayYmd) ||
      PARABHAVA_ANNUAL_FESTIVALS[0]
    );
  }, [displayLat, displayLng, pincodeStore]);

  const formatHeaderDateAtPin = (d: Date) =>
    d.toLocaleDateString(localeTag, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      timeZone: pinCivilTz
    });

  const weekdayIdx = panchangDayAnchor
    ? weekdayInTimeZone(panchangDayAnchor, pinCivilTz)
    : weekdayInTimeZone(new Date(), pinCivilTz);

  const varaInfo = VARA_NAMES[weekdayIdx] ?? VARA_NAMES[0];
  const varaDisplay = varaInfo[langKey] || varaInfo.en;

  const dailyTimings = useMemo(() => {
    if (!sunrise || !sunset) return null;
    const tz = panchangClockTimeZone(displayLat, displayLng, pincodeStore);
    return computeDailyMuhurthaSet(new Date(), sunrise, sunset, tz, localeTag);
  }, [sunrise, sunset, displayLat, displayLng, pincodeStore, localeTag]);

  const activeWindowBanner = useMemo(() => {
    if (!dailyTimings) return null;
    if (dailyTimings.abhijit.isActive) {
      return {
        tone: "good" as const,
        label: isKn ? "ಅಭಿಜಿತ್ ಮುಹೂರ್ತ ನಡೆಯುತ್ತಿದೆ" : "Abhijit Muhurtha Active Now",
        time: `${dailyTimings.abhijit.startTime} – ${dailyTimings.abhijit.endTime}`
      };
    }
    if (dailyTimings.amrita.isActive) {
      return {
        tone: "good" as const,
        label: isKn ? "ಅಮೃತ ಮುಹೂರ್ತ ನಡೆಯುತ್ತಿದೆ" : "Amrita Muhurtha Active Now",
        time: `${dailyTimings.amrita.startTime} – ${dailyTimings.amrita.endTime}`
      };
    }
    if (dailyTimings.rahu.isActive) {
      return {
        tone: "caution" as const,
        label: isKn ? "ರಾಹು ಕಾಲ ನಡೆಯುತ್ತಿದೆ" : "Rahu Kala Active Now",
        time: `${dailyTimings.rahu.startTime} – ${dailyTimings.rahu.endTime}`
      };
    }
    if (dailyTimings.gulika.isActive) {
      return {
        tone: "caution" as const,
        label: isKn ? "ಗುಳಿಕ ಕಾಲ ನಡೆಯುತ್ತಿದೆ" : "Gulika Kala Active Now",
        time: `${dailyTimings.gulika.startTime} – ${dailyTimings.gulika.endTime}`
      };
    }
    if (dailyTimings.yamaganda.isActive) {
      return {
        tone: "caution" as const,
        label: isKn ? "ಯಮಗಂಡ ಕಾಲ ನಡೆಯುತ್ತಿದೆ" : "Yamaganda Kala Active Now",
        time: `${dailyTimings.yamaganda.startTime} – ${dailyTimings.yamaganda.endTime}`
      };
    }
    return {
      tone: "calm" as const,
      label: isKn ? "ಶಾಂತ / ಸಾಮಾನ್ಯ ಸಮಯ" : "Calm / Clear Planetary Window",
      time: `${dailyTimings.abhijit.startTime} – ${dailyTimings.abhijit.endTime} (${isKn ? "ಅಭಿಜಿತ್" : "Abhijit"})`
    };
  }, [dailyTimings, isKn]);

  const loadData = async (latIn: number, lngIn: number) => {
    setLoading(true);
    setError(null);
    try {
      const { lat, lng } = await resolvePanchangCoords(latIn, lngIn, pincodeStore, placeLabel);
      setDisplayLat(lat);
      setDisplayLng(lng);
      const ymd = calendarYmdForPanchangPin(new Date(), lat, lng, pincodeStore);
      const anchor = panchangSolarAnchorDate(new Date(), lat, lng, pincodeStore);
      const cacheKey = `${ymd}_${lat.toFixed(2)},${lng.toFixed(2)},v7-${ayanamsaModel}`;
      const cached = await getPanchangCache(ymd, cacheKey);
      let p =
        cached ??
        calculatePanchang(anchor, lat, lng, {
          locale: localeTag,
          pincode: pincodeStore,
          ayanamsaModel
        });

      const apiTimes = await fetchSunriseSunsetUtc(lat, lng, ymd);
      const scTimes = SunCalc.getTimes(anchor, lat, lng);
      const times = apiTimes ?? { sunrise: scTimes.sunrise, sunset: scTimes.sunset };
      p = applySunTimesToPanchang(p, times, localeTag, lat, lng, pincodeStore);
      await savePanchangCache(ymd, cacheKey, p);

      void savePanchangToFirestore({
        id: `panchang_${ymd}_${cacheKey.replace(/[^a-zA-Z0-9_-]/g, "_")}`,
        date: ymd,
        location: placeLabel || `${lat.toFixed(2)},${lng.toFixed(2)}`,
        data: p,
        createdBy: "Shreeram Pandit",
        createdAt: new Date().toISOString()
      });

      void notifyPanchangaCreated({
        date: ymd,
        location: placeLabel || `${lat.toFixed(2)},${lng.toFixed(2)}`,
        tithi: p.tithi,
        nakshatra: p.nakshatra,
        yoga: p.yoga,
        karana: p.karana,
        userName: "Shreeram Pandit"
      });

      const r = calculateRahuKaal(new Date(), times.sunrise, times.sunset, {
        locale: localeTag,
        clockTimeZone: panchangClockTimeZone(lat, lng, pincodeStore)
      });
      setPanchangDayAnchor(anchor);
      setPanchang(p);
      setRahu(r);
      setSunrise(times.sunrise);
      setSunset(times.sunset);
      await analytics.track("panchang_viewed");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setDisplayLat(defaultLat);
    setDisplayLng(defaultLng);
    setPinInput(pincodeStore);
  }, [defaultLat, defaultLng, pincodeStore]);

  useEffect(() => {
    if (!locationConfirmed || !validIndianPin(pincodeStore)) {
      if (locationConfirmed && defaultLat && defaultLng) {
        setShowLocationPanel(false);
        void loadData(defaultLat, defaultLng);
        return;
      }
      setLoading(false);
      setShowLocationPanel(true);
      return;
    }
    setShowLocationPanel(false);
    void loadData(defaultLat, defaultLng);
  }, [defaultLat, defaultLng, locationConfirmed, localeTag, pincodeStore, placeLabel, ayanamsaModel]);

  const useDeviceLocation = () => {
    setResolvingPin(true);
    setPinError("");
    void new Promise<void>((resolve) => {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const lat = pos.coords.latitude;
          const lng = pos.coords.longitude;
          void setDefaultLocation(lat, lng, t("home.deviceLocationLabel"), "");
          void loadData(lat, lng);
          setShowLocationPanel(false);
          setResolvingPin(false);
          resolve();
        },
        (err) => {
          setPinError("GPS access failed: " + err.message);
          setResolvingPin(false);
          resolve();
        },
        { timeout: 8000, maximumAge: 60000 }
      );
    });
  };

  const handlePinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = pinInput.trim();
    if (!validIndianPin(trimmed)) {
      setPinError(t("kundli.pincodeRequired"));
      return;
    }
    setResolvingPin(true);
    setPinError("");
    try {
      const res = await resolvePlaceFromPincode(trimmed);
      if (res) {
        await setDefaultLocation(
          res.lat,
          res.lng,
          `${res.villageName} (${res.pincode})`,
          res.pincode
        );
        setShowLocationPanel(false);
      } else if (typeof navigator !== "undefined" && !navigator.onLine) {
        await setDefaultLocation(14.5479, 74.3188, "Gokarna (581326)", "581326");
        setShowLocationPanel(false);
      } else {
        setPinError("Pincode not found. Try city search or another PIN.");
      }
    } catch (err) {
      if (typeof navigator !== "undefined" && !navigator.onLine) {
        await setDefaultLocation(14.5479, 74.3188, "Gokarna (581326)", "581326");
        setShowLocationPanel(false);
      } else {
        setPinError((err as Error).message);
      }
    } finally {
      setResolvingPin(false);
    }
  };

  const exploreCards: Array<{
    page: AppPage;
    icon: string;
    title: string;
    subtitle: string;
    accent: string;
    badge?: string;
  }> = [
    {
      page: "kundli",
      icon: "◈",
      title: isKn ? "ಜನನ ಕುಂಡಲಿ" : "Janana Kundali",
      subtitle: isKn ? "3D ಗಣನೆ • ಪತ್ರಿಕೆ & ದಶಾ" : "3D loader, Patrika & Dasha",
      accent: "from-amber-500/20 to-yellow-500/10 border-amber-400/45",
      badge: "3D"
    },
    {
      page: "calendar",
      icon: "📅",
      title: isKn ? "ಪಂಚಾಂಗ ಕ್ಯಾಲೆಂಡರ್" : "90-Day Calendar",
      subtitle: isKn ? "ಹಬ್ಬ, ತಿಥಿ & ದೈನಂದಿನ ಮುಹೂರ್ತ" : "Festivals, Tithi & daily alerts",
      accent: "from-emerald-500/20 to-teal-500/10 border-emerald-400/40"
    },
    {
      page: "ramanbhavishya",
      icon: "✨",
      title: isKn ? "ದಿವ್ಯ ಭವಿಷ್ಯ" : "Divya Bhavishya",
      subtitle: isKn ? "10-ಅಧ್ಯಾಯ & 5-ವರ್ಷಗಳ PDF" : "10-Ch & 5-Yr instant hub",
      accent: "from-indigo-500/20 to-purple-500/10 border-indigo-400/40"
    },
    {
      page: "astodaya_grahana",
      icon: "🌒",
      title: isKn ? "ಗ್ರಹಣ & ಅಸ್ತೋದಯ" : "Eclipses & Astodaya",
      subtitle: isKn ? "1900–2050 ಗ್ರಹಣ & ರಾಶಿ ಫಲ" : "Solar/Lunar visibility & Sutaka",
      accent: "from-sky-500/20 to-indigo-500/10 border-sky-400/40"
    },
    {
      page: "kaaladiksuchi",
      icon: "🧭",
      title: pickL5(T_KAALA_DIKSUCHI.navTitle, (i18n.language as SupportedLanguage) || "kn"),
      subtitle: isKn ? "ಜನ್ಮ ಸಮಯವಿಲ್ಲದ ಮಾರ್ಗದರ್ಶನ" : "No-birth-time life compass",
      accent: "from-amber-500/18 to-orange-500/10 border-amber-400/35"
    },
    {
      page: "hindinajanma",
      icon: "🕉️",
      title: pickL5(T_HINDINA_JANMA.heroTitle, (i18n.language as SupportedLanguage) || "kn"),
      subtitle: isKn ? "ಹಿಂದಿನ ಜನ್ಮದ ಕರ್ಮ & ಪ್ರತಿಭೆ" : "Past-life karma mirror",
      accent: "from-purple-500/20 to-rose-500/10 border-purple-400/35"
    },
    {
      page: "ayursanjeevini",
      icon: "🛡️",
      title: pickL5(T_AYUR_SANJEEVINI.pageTitle, (i18n.language as SupportedLanguage) || "kn"),
      subtitle: isKn ? "ಆಯುರ್ದಾಯ & ಮೃತ್ಯುಂಜಯ ರಕ್ಷಾ" : "Health, longevity & shield",
      accent: "from-emerald-500/18 to-amber-500/10 border-emerald-400/35"
    },
    {
      page: "aiaastrologer",
      icon: "🔮",
      title: isKn ? "ಜ್ಯೋತಿಷ್ಯ ಪ್ರಶ್ನೋತ್ತರ" : "Ask Astrology Q&A",
      subtitle: isKn ? "ನೇರ ಪ್ರಶ್ನೆ & ಮಾರ್ಗದರ್ಶನ" : "Voice & live consultations",
      accent: "from-violet-500/20 to-indigo-500/10 border-violet-400/40"
    },
    {
      page: upcomingFestival?.id === "varamahalakshmi" ? "varamahalakshmi" : "baggona",
      icon: upcomingFestival?.id === "varamahalakshmi" ? "🌸" : "🚩",
      title:
        upcomingFestival?.id === "varamahalakshmi"
          ? pickL5(T_VARAMAHALAKSHMI.festivalTitle, (i18n.language as SupportedLanguage) || "kn")
          : i18n.language === "en"
          ? upcomingFestival?.nameEn || "Festivals"
          : upcomingFestival?.nameKn || "ಹಬ್ಬಗಳು",
      subtitle: upcomingFestival?.date || "",
      accent: "from-rose-500/20 to-amber-500/10 border-rose-400/40",
      badge: isKn ? "ಮುಂದಿನ ಹಬ್ಬ" : "Upcoming"
    }
  ];

  const tithiEndInfo = useMemo(() => {
    if (!panchang) return null;
    if (panchang.detailedTithi) {
      return {
        end: panchang.detailedTithi.tithiEndTimeStr,
        next:
          panchang.detailedTithi.nextTithiFullLabel[i18n.language] ||
          panchang.detailedTithi.nextTithiFullLabel.en
      };
    }
    if (panchang.tithiEndTime && panchang.tithiNext) {
      return {
        end: panchang.tithiEndTime,
        next: isKn ? panchang.tithiNextKn || panchang.tithiNext : panchang.tithiNext
      };
    }
    return null;
  }, [panchang, i18n.language, isKn]);

  return (
    <div className="jk-home-3d-stage cosmic-bg min-h-[85vh] w-full p-4 sm:p-6 relative rounded-[2rem] border border-amber-400/25 shadow-[0_30px_90px_-20px_rgba(4,3,18,0.8)] overflow-hidden">
      {/* Deep Parallax Starfield */}
      <div className="stars-container pointer-events-none">
        <div className="stars-layer-1" />
        <div className="stars-layer-2" />
        <div className="stars-layer-3" />
      </div>
      <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full bg-amber-500/12 blur-[100px]" />
      <div className="pointer-events-none absolute top-1/3 -right-28 h-80 w-80 rounded-full bg-indigo-500/15 blur-[120px]" />
      <div className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-purple-500/12 blur-[110px]" />

      <div className="relative z-10 space-y-6">
        {/* Top Hero Title & Location Bar */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-400/20 pb-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/35 bg-amber-400/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.16em] text-amber-200">
                ✦ {isKn ? "॥ ನಿತ್ಯ ಪಂಚಾಂಗ ದರ್ಶನ ॥" : "॥ Daily Celestial Almanac ॥"}
              </span>
              <span className="rounded-full border border-white/15 bg-white/10 px-2 py-0.5 font-mono text-[10px] text-amber-100/85">
                v{APP_VERSION}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-black tracking-wide text-amber-200">
              {t("home.todayPanchang")}
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100/80">
              {panchangDayAnchor ? formatHeaderDateAtPin(panchangDayAnchor) : formatHeaderDateAtPin(new Date())}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/30 bg-slate-950/60 px-3 py-1.5 text-xs font-semibold text-amber-100 backdrop-blur-md">
              <span>📍</span>
              <span className="max-w-[160px] truncate">
                {placeLabel ? placeLabel.split("·")[0].trim() : t("common.na")}
              </span>
              {pincodeStore && <span className="text-amber-300/80 font-mono text-[11px]">({pincodeStore})</span>}
            </span>
            <button
              type="button"
              onClick={() => setShowLocationPanel((v) => !v)}
              className="rounded-full border border-amber-400/50 bg-amber-400/15 px-3.5 py-1.5 text-xs font-bold text-amber-200 hover:bg-amber-400/25 transition cursor-pointer"
            >
              {showLocationPanel ? (isKn ? "ಮುಚ್ಚಿ" : "Close") : isKn ? "ಸ್ಥಳ ಬದಲಿಸಿ" : "Change"}
            </button>
          </div>
        </header>

        {/* Easy On-Page Floating Section Jump Navigation */}
        <nav
          aria-label={isKn ? "ಪುಟ ವಿಭಾಗಗಳು" : "Page Sections"}
          className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar"
        >
          {[
            { id: "home-sky-3d", label: isKn ? "☀️ ಸೂರ್ಯ & ಚಂದ್ರ" : "☀️ Sun & Moon" },
            { id: "home-panchanga", label: isKn ? "✦ ಪಂಚಾಂಗ (5)" : "✦ Panchanga (5)" },
            { id: "home-muhurtha", label: isKn ? "🟢 ಶುಭ ಮುಹೂರ್ತ" : "🟢 Muhurtha" },
            { id: "home-kalas", label: isKn ? "⚠️ ಅಶುಭ ಕಾಲ" : "⚠️ Kalas" },
            { id: "home-explore", label: isKn ? "🚀 ಇತರ ಪುಟಗಳು" : "🚀 Explore" }
          ].map((pill) => (
            <button
              key={pill.id}
              type="button"
              onClick={() => scrollToSection(pill.id)}
              className="shrink-0 rounded-full border border-white/15 bg-slate-950/60 px-3.5 py-1.5 text-[11px] font-bold text-amber-100 hover:border-amber-300/60 hover:bg-amber-400/15 hover:text-amber-200 backdrop-blur-md transition cursor-pointer"
            >
              {pill.label}
            </button>
          ))}
        </nav>

        {/* Location Selector Panel (City Autocomplete OR PIN OR GPS OR Map) */}
        {showLocationPanel && (
          <div className="cosmic-card p-4 sm:p-5 space-y-3 animate-fade-in">
            <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-amber-300">
              {isKn ? "ನಿಮ್ಮ ಸ್ಥಳವನ್ನು ಆಯ್ಕೆಮಾಡಿ (ನಗರ ಅಥವಾ ಪಿನ್ ಕೋಡ್)" : "Set Cosmic Coordinates (City or PIN)"}
            </h2>
            <div className="text-slate-900">
              <CityAutocomplete
                value={cityQuery}
                onChange={setCityQuery}
                isKn={isKn}
                placeholder={isKn ? "ನಗರ ಹುಡುಕಿ (3+ ಅಕ್ಷರಗಳು)..." : "Search city (3+ letters, e.g. Bengaluru, Gokarna, London)..."}
                onSelect={(place) => {
                  const lbl =
                    place.countryCode === "IN"
                      ? `${place.name}, ${place.region}${place.pincode ? ` (${place.pincode})` : ""}`
                      : `${place.name}, ${place.country}`;
                  void setDefaultLocation(place.lat, place.lng, lbl, place.pincode || "");
                  setShowLocationPanel(false);
                }}
              />
            </div>
            <form onSubmit={(e) => void handlePinSubmit(e)} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                maxLength={6}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder={isKn ? "6-ಅಂಕಿಯ ಪಿನ್ ಕೋಡ್" : "Or 6-digit Indian PIN code"}
                className="flex-1 rounded-xl border border-amber-500/30 bg-indigo-950/80 px-3 py-2 text-sm text-white placeholder-slate-400 focus:border-amber-400 focus:outline-none"
              />
              <button
                type="submit"
                disabled={resolvingPin}
                className="rounded-xl bg-amber-400 px-4 py-2 text-xs font-black uppercase tracking-wider text-slate-950 hover:bg-amber-300 disabled:opacity-50 cursor-pointer"
              >
                {isKn ? "ಪಿನ್ ಬಳಸಿ" : "Resolve PIN"}
              </button>
            </form>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="flex-1 rounded-xl border border-amber-400/30 bg-indigo-950/60 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-indigo-900/70 cursor-pointer"
                onClick={() => useDeviceLocation()}
              >
                📍 {isKn ? "ಸಾಧನದ GPS" : "Use Device GPS"}
              </button>
              <button
                type="button"
                className="flex-1 rounded-xl border border-amber-400/30 bg-indigo-950/60 px-3 py-2 text-xs font-bold text-amber-100 hover:bg-indigo-900/70 cursor-pointer"
                onClick={() => setMapOpen(true)}
              >
                🗺️ {isKn ? "ನಕ್ಷೆ ಆಯ್ಕೆ" : "Map Picker"}
              </button>
            </div>
            {resolvingPin && <GrahaSpinner size="sm" message="Mapping cosmic grid..." />}
            {pinError && <p className="text-xs font-semibold text-rose-300">{pinError}</p>}
          </div>
        )}

        <MapLocationPicker
          open={mapOpen}
          onClose={() => setMapOpen(false)}
          defaultLat={defaultLat}
          defaultLng={defaultLng}
          onConfirm={(lat, lng, label) => {
            void setDefaultLocation(lat, lng, label, "");
            void loadData(lat, lng);
            setShowLocationPanel(false);
          }}
        />

        {/* SECTION 1: Interactive 3D Sun & Moon Movement Stage */}
        <section id="home-sky-3d" className="scroll-mt-20 space-y-3" style={{ transform: "none" }}>
          <SunMoonCelestial3D
            sunrise={sunrise}
            sunset={sunset}
            timezone={pinCivilTz}
            isKn={isKn}
          />

          {/* Live Active Window Status Banner */}
          {activeWindowBanner && (
            <div
              className={`jk-float-3d rounded-2xl border px-4 py-3 backdrop-blur-xl flex flex-wrap items-center justify-between gap-2 shadow-lg ${
                activeWindowBanner.tone === "good"
                  ? "border-emerald-400/50 bg-emerald-950/55 text-emerald-100"
                  : activeWindowBanner.tone === "caution"
                  ? "border-rose-400/55 bg-rose-950/60 text-rose-100"
                  : "border-amber-300/35 bg-slate-950/60 text-amber-100"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full animate-pulse ${
                    activeWindowBanner.tone === "good"
                      ? "bg-emerald-400"
                      : activeWindowBanner.tone === "caution"
                      ? "bg-rose-400"
                      : "bg-amber-400"
                  }`}
                />
                <span className="text-xs sm:text-sm font-extrabold tracking-wide">
                  {activeWindowBanner.label}
                </span>
              </div>
              <span className="font-mono text-xs font-bold opacity-90">
                {activeWindowBanner.time}
              </span>
            </div>
          )}
        </section>

        {loading && <GrahaSpinner />}
        {error && <p className="mt-4 text-sm font-semibold text-rose-300 text-center">{error}</p>}

        {/* SECTION 2: Floating 3D 5-Anga Panchanga (Vara, Tithi, Nakshatra, Yoga, Karana) */}
        {panchang && !loading && (
          <section
            id="home-panchanga"
            data-testid="panchang-card"
            className="scroll-mt-20 space-y-3"
            style={{ transform: "none" }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <h2 className="font-serif text-lg sm:text-xl font-black text-amber-200 tracking-wide">
                ✦ {isKn ? "ಪಂಚಾಂಗ ಅಂಗಗಳು" : "Sacred Panchanga (5 Angas)"}
              </h2>
              <span className="rounded-full border border-indigo-300/30 bg-indigo-950/70 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                {t("panchang.paksha")}: {displayPanchangValue("paksha", panchang.paksha, i18n.language, t)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* 1. Vara */}
              <div className="jk-float-3d jk-float-delay-1 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-slate-900/85 via-indigo-950/75 to-slate-950/90 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300/85">
                    {isKn ? "ವಾರ (Vara)" : "Vara"}
                  </span>
                  <span className="text-xl">{varaInfo.icon}</span>
                </div>
                <p className="mt-2 text-sm sm:text-base font-black text-amber-50 leading-snug">
                  {varaDisplay}
                </p>
                <p className="mt-1 text-[10px] text-indigo-200/70">
                  {isKn ? `ಅಧಿಪತಿ: ${varaInfo.planet}` : `Ruler: ${varaInfo.planet}`}
                </p>
              </div>

              {/* 2. Tithi */}
              <div className="jk-float-3d jk-float-delay-2 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-slate-900/85 via-indigo-950/75 to-slate-950/90 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300/85">
                    {t("panchang.tithi")}
                  </span>
                  <span className="text-xl">🌙</span>
                </div>
                <p className="mt-2 text-sm sm:text-base font-black text-amber-50 leading-snug">
                  {displayPanchangValue("tithi", panchang.tithi, i18n.language, t)}
                </p>
                {tithiEndInfo && (
                  <p className="mt-1 text-[10px] text-emerald-300/90 font-semibold leading-tight">
                    ⏱ {tithiEndInfo.end} → {tithiEndInfo.next}
                  </p>
                )}
              </div>

              {/* 3. Nakshatra */}
              <div className="jk-float-3d jk-float-delay-3 rounded-2xl border border-indigo-400/35 bg-gradient-to-br from-slate-900/85 via-indigo-950/75 to-slate-950/90 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-indigo-300/90">
                    {t("panchang.nakshatra")}
                  </span>
                  <span className="text-xl">⭐</span>
                </div>
                <p className="mt-2 text-sm sm:text-base font-black text-amber-50 leading-snug">
                  {displayPanchangValue("nakshatra", panchang.nakshatra, i18n.language, t)}
                </p>
              </div>

              {/* 4. Yoga */}
              <div className="jk-float-3d jk-float-delay-4 rounded-2xl border border-amber-400/35 bg-gradient-to-br from-slate-900/85 via-indigo-950/75 to-slate-950/90 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300/85">
                    {t("panchang.yoga")}
                  </span>
                  <span className="text-xl">☍</span>
                </div>
                <p className="mt-2 text-sm sm:text-base font-black text-amber-50 leading-snug">
                  {displayPanchangValue("yoga", panchang.yoga, i18n.language, t)}
                </p>
              </div>

              {/* 5. Karana */}
              <div className="jk-float-3d jk-float-delay-5 rounded-2xl border border-purple-400/35 bg-gradient-to-br from-slate-900/85 via-indigo-950/75 to-slate-950/90 p-4 backdrop-blur-xl shadow-[0_18px_40px_-14px_rgba(0,0,0,0.65)]">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-purple-300/90">
                    {t("panchang.karana")}
                  </span>
                  <span className="text-xl">☸</span>
                </div>
                <p className="mt-2 text-sm sm:text-base font-black text-amber-50 leading-snug">
                  {displayPanchangValue("karana", panchang.karana, i18n.language, t)}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 3: Auspicious Muhurthas (Abhijit & Amrita) + Visual Daylight Timeline */}
        {dailyTimings && !loading && (
          <section id="home-muhurtha" className="scroll-mt-20 space-y-3" style={{ transform: "none" }}>
            <h2 className="px-1 font-serif text-lg sm:text-xl font-black text-emerald-300 tracking-wide">
              🟢 {isKn ? "ಶುಭ ಮುಹೂರ್ತಗಳು" : "Auspicious Muhurthas"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Abhijit Muhurtha */}
              <div
                className={`jk-float-3d jk-float-delay-1 rounded-2xl border p-4 sm:p-5 backdrop-blur-xl shadow-[0_18px_42px_-14px_rgba(16,185,129,0.28)] ${
                  dailyTimings.abhijit.isActive
                    ? "border-emerald-300 bg-gradient-to-br from-emerald-900/85 to-slate-950 ring-2 ring-emerald-400/50"
                    : "border-emerald-400/40 bg-gradient-to-br from-emerald-950/60 via-slate-900/85 to-slate-950"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-300">
                      {isKn ? "ಅಭಿಜಿತ್ ಮುಹೂರ್ತ" : "Abhijit Muhurtha"}
                    </p>
                    <p className="mt-1.5 font-mono text-base sm:text-lg font-black text-white">
                      {dailyTimings.abhijit.startTime} – {dailyTimings.abhijit.endTime}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      dailyTimings.abhijit.isActive
                        ? "bg-emerald-400 text-slate-950 animate-pulse"
                        : "bg-emerald-500/20 text-emerald-200 border border-emerald-400/35"
                    }`}
                  >
                    {dailyTimings.abhijit.isActive ? (isKn ? "ಈಗ ಸಕ್ರಿಯ" : "Active") : isKn ? "ಶುಭ" : "Shubha"}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-emerald-100/75">
                  {isKn
                    ? "ಮಧ್ಯಾಹ್ನದ ಸರ್ವೋತ್ತಮ ವಿಜಯ ಮುಹೂರ್ತ — ಹೊಸ ಕಾರ್ಯಾರಂಭಕ್ಕೆ ಅತ್ಯುತ್ತಮ."
                    : "Peak midday victory window — ideal for important beginnings."}
                </p>
              </div>

              {/* Amrita Muhurtha */}
              <div
                className={`jk-float-3d jk-float-delay-2 rounded-2xl border p-4 sm:p-5 backdrop-blur-xl shadow-[0_18px_42px_-14px_rgba(245,158,11,0.28)] ${
                  dailyTimings.amrita.isActive
                    ? "border-amber-300 bg-gradient-to-br from-amber-900/85 to-slate-950 ring-2 ring-amber-400/50"
                    : "border-amber-400/40 bg-gradient-to-br from-amber-950/55 via-slate-900/85 to-slate-950"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-amber-300">
                      {isKn ? "ಅಮೃತ ಮುಹೂರ್ತ" : "Amrita Muhurtha"}
                    </p>
                    <p className="mt-1.5 font-mono text-base sm:text-lg font-black text-white">
                      {dailyTimings.amrita.startTime} – {dailyTimings.amrita.endTime}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider ${
                      dailyTimings.amrita.isActive
                        ? "bg-amber-400 text-slate-950 animate-pulse"
                        : "bg-amber-500/20 text-amber-200 border border-amber-400/35"
                    }`}
                  >
                    {dailyTimings.amrita.isActive ? (isKn ? "ಈಗ ಸಕ್ರಿಯ" : "Active") : isKn ? "ಅಮೃತ" : "Amrita"}
                  </span>
                </div>
                <p className="mt-2 text-[11px] text-amber-100/75">
                  {isKn
                    ? "ಪೂಜೆ, ಮಂತ್ರಜಪ, ಶುಭ ಸಂಕಲ್ಪ & ಪ್ರಯಾಣಕ್ಕೆ ಮಂಗಳಕರ ಕಾಲ."
                    : "Nectar window supporting prayer, sankalpa, travel & harmony."}
                </p>
              </div>
            </div>

            {/* Visual Daytime Timeline Bar (Sunrise → Sunset) */}
            <div className="rounded-2xl border border-white/15 bg-slate-950/70 p-4 backdrop-blur-md space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-bold text-indigo-200/80 uppercase tracking-wider">
                <span>☀️ {isKn ? "ಸೂರ್ಯೋದಯ" : "Sunrise"}</span>
                <span>{isKn ? "ದಿನದ ಕಾಲಚಕ್ರ" : "Daylight Window Map"}</span>
                <span>🌇 {isKn ? "ಸೂರ್ಯಾಸ್ತ" : "Sunset"}</span>
              </div>
              <div className="relative h-5 w-full rounded-full bg-slate-800/90 overflow-hidden border border-white/10">
                <div
                  className="absolute top-0 bottom-0 bg-emerald-400/70"
                  title="Abhijit Muhurtha"
                  style={{
                    left: `${dailyTimings.abhijit.startFrac * 100}%`,
                    width: `${Math.max(2, (dailyTimings.abhijit.endFrac - dailyTimings.abhijit.startFrac) * 100)}%`
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 bg-amber-400/65"
                  title="Amrita Muhurtha"
                  style={{
                    left: `${dailyTimings.amrita.startFrac * 100}%`,
                    width: `${Math.max(2, (dailyTimings.amrita.endFrac - dailyTimings.amrita.startFrac) * 100)}%`
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 bg-rose-500/75"
                  title="Rahu Kala"
                  style={{
                    left: `${dailyTimings.rahu.startFrac * 100}%`,
                    width: `${Math.max(2, (dailyTimings.rahu.endFrac - dailyTimings.rahu.startFrac) * 100)}%`
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 bg-orange-400/70"
                  title="Gulika Kala"
                  style={{
                    left: `${dailyTimings.gulika.startFrac * 100}%`,
                    width: `${Math.max(2, (dailyTimings.gulika.endFrac - dailyTimings.gulika.startFrac) * 100)}%`
                  }}
                />
                <div
                  className="absolute top-0 bottom-0 bg-purple-400/70"
                  title="Yamaganda Kala"
                  style={{
                    left: `${dailyTimings.yamaganda.startFrac * 100}%`,
                    width: `${Math.max(2, (dailyTimings.yamaganda.endFrac - dailyTimings.yamaganda.startFrac) * 100)}%`
                  }}
                />
                {dailyTimings.nowFrac !== null && (
                  <div
                    className="absolute top-0 bottom-0 w-1 bg-white shadow-[0_0_10px_#fff]"
                    style={{ left: `${dailyTimings.nowFrac * 100}%` }}
                  />
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-slate-300">
                <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-emerald-400" /> {isKn ? "ಅಭಿಜಿತ್" : "Abhijit"}</span>
                <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-amber-400" /> {isKn ? "ಅಮೃತ" : "Amrita"}</span>
                <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-rose-500" /> {isKn ? "ರಾಹು" : "Rahu"}</span>
                <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-orange-400" /> {isKn ? "ಗುಳಿಕ" : "Gulika"}</span>
                <span className="inline-flex items-center gap-1"><i className="h-2 w-2 rounded-full bg-purple-400" /> {isKn ? "ಯಮಗಂಡ" : "Yamaganda"}</span>
              </div>
            </div>
          </section>
        )}

        {/* SECTION 4: Inauspicious Kalas (Rahu Kala, Gulika Kala, Yamaganda Kala) */}
        {dailyTimings && !loading && (
          <section id="home-kalas" className="scroll-mt-20 space-y-3" style={{ transform: "none" }}>
            <h2 className="px-1 font-serif text-lg sm:text-xl font-black text-rose-300 tracking-wide">
              ⚠️ {isKn ? "ರಾಹು, ಗುಳಿಕ & ಯಮಗಂಡ ಕಾಲ" : "Inauspicious Kalas (Caution Windows)"}
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Rahu Kala */}
              <div
                className={`jk-float-3d jk-float-delay-1 rounded-2xl border p-4 backdrop-blur-xl shadow-lg ${
                  dailyTimings.rahu.isActive || rahu?.isActive
                    ? "border-rose-400 bg-rose-950/75 ring-2 ring-rose-400/50"
                    : "border-rose-400/35 bg-gradient-to-br from-rose-950/45 via-slate-900/85 to-slate-950"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-rose-300">
                    {isKn ? "ರಾಹು ಕಾಲ" : "Rahu Kala"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${
                      dailyTimings.rahu.isActive || rahu?.isActive
                        ? "bg-rose-400 text-slate-950 animate-pulse"
                        : "bg-white/10 text-rose-200"
                    }`}
                  >
                    {dailyTimings.rahu.isActive || rahu?.isActive ? (isKn ? "ಸಕ್ರಿಯ" : "Active") : isKn ? "ಶಾಂತ" : "Clear"}
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm sm:text-base font-black text-white">
                  {dailyTimings.rahu.startTime} – {dailyTimings.rahu.endTime}
                </p>
                <p className="mt-1 text-[10px] text-rose-100/70">
                  {isKn ? "ಹೊಸ ಒಪ್ಪಂದ / ಪ್ರಯಾಣ ಆರಂಭಕ್ಕೆ ತಡೆಯಿರಿ" : "Avoid starting major new ventures"}
                </p>
              </div>

              {/* Gulika Kala */}
              <div
                className={`jk-float-3d jk-float-delay-3 rounded-2xl border p-4 backdrop-blur-xl shadow-lg ${
                  dailyTimings.gulika.isActive
                    ? "border-orange-400 bg-orange-950/75 ring-2 ring-orange-400/50"
                    : "border-orange-400/35 bg-gradient-to-br from-orange-950/40 via-slate-900/85 to-slate-950"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-orange-300">
                    {isKn ? "ಗುಳಿಕ ಕಾಲ" : "Gulika Kala"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${
                      dailyTimings.gulika.isActive
                        ? "bg-orange-400 text-slate-950 animate-pulse"
                        : "bg-white/10 text-orange-200"
                    }`}
                  >
                    {dailyTimings.gulika.isActive ? (isKn ? "ಸಕ್ರಿಯ" : "Active") : isKn ? "ಶಾಂತ" : "Clear"}
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm sm:text-base font-black text-white">
                  {dailyTimings.gulika.startTime} – {dailyTimings.gulika.endTime}
                </p>
                <p className="mt-1 text-[10px] text-orange-100/70">
                  {isKn ? "ಶನಿ ಉಪಗ್ರಹ ಕಾಲ — ಪುನರಾವರ್ತಿತ ಕಾರ್ಯಗಳಿಗೆ ಎಚ್ಚರಿಕೆ" : "Saturn sub-period — caution with final steps"}
                </p>
              </div>

              {/* Yamaganda Kala */}
              <div
                className={`jk-float-3d jk-float-delay-5 rounded-2xl border p-4 backdrop-blur-xl shadow-lg ${
                  dailyTimings.yamaganda.isActive
                    ? "border-purple-400 bg-purple-950/75 ring-2 ring-purple-400/50"
                    : "border-purple-400/35 bg-gradient-to-br from-purple-950/40 via-slate-900/85 to-slate-950"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-purple-300">
                    {isKn ? "ಯಮಗಂಡ ಕಾಲ" : "Yamaganda Kala"}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[9px] font-black uppercase ${
                      dailyTimings.yamaganda.isActive
                        ? "bg-purple-400 text-slate-950 animate-pulse"
                        : "bg-white/10 text-purple-200"
                    }`}
                  >
                    {dailyTimings.yamaganda.isActive ? (isKn ? "ಸಕ್ರಿಯ" : "Active") : isKn ? "ಶಾಂತ" : "Clear"}
                  </span>
                </div>
                <p className="mt-2 font-mono text-sm sm:text-base font-black text-white">
                  {dailyTimings.yamaganda.startTime} – {dailyTimings.yamaganda.endTime}
                </p>
                <p className="mt-1 text-[10px] text-purple-100/70">
                  {isKn ? "ಪ್ರಮುಖ ಪ್ರಯಾಣ ಹಾಗೂ ಹಣಕಾಸು ನಿರ್ಣಯಗಳಿಗೆ ವಿರಾಮ" : "Pause major journeys & financial commitments"}
                </p>
              </div>
            </div>

            {/* Gentle Daily Vedic Guidance Strip */}
            <div className="rounded-2xl border border-amber-400/30 border-l-4 border-l-amber-400 bg-slate-950/70 px-4 py-3.5 backdrop-blur-md">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-300">
                {t("home.weekdayCardTitle")}
              </p>
              <p className="mt-1 text-xs sm:text-sm leading-relaxed text-indigo-100/90">
                {t(`weekday.${weekdayIdx}`)}
              </p>
            </div>
          </section>
        )}

        {/* SECTION 5: Compact 3D Floating Quick-Explore Portal Grid */}
        <section id="home-explore" className="scroll-mt-20 space-y-3 pt-1" style={{ transform: "none" }}>
          <div className="flex items-center justify-between px-1">
            <h2 className="font-serif text-lg sm:text-xl font-black text-amber-200 tracking-wide">
              🚀 {isKn ? "ವಿಭಾಗಗಳನ್ನು ತೆರೆಯಿರಿ" : "Explore Sacred Portals"}
            </h2>
            <span className="text-[10px] font-semibold text-indigo-200/70">
              {isKn ? "ಒಂದೇ ಕ್ಲಿಕ್‌ನಲ್ಲಿ ಪ್ರವೇಶ" : "1-tap navigation"}
            </span>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {exploreCards.map((card, idx) => (
              <button
                key={`${card.page}-${idx}`}
                type="button"
                onClick={() => setPage(card.page)}
                className={`jk-float-3d group relative overflow-hidden rounded-2xl border bg-gradient-to-br ${card.accent} p-4 text-left backdrop-blur-xl shadow-lg hover:brightness-110 active:scale-[0.98] cursor-pointer`}
                style={{ animationDelay: `${-(idx % 5) * 0.65}s` }}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950/60 text-xl border border-white/15 shadow-inner transition-transform group-hover:scale-110">
                    {card.icon}
                  </span>
                  {card.badge && (
                    <span className="rounded-full border border-amber-300/40 bg-slate-950/70 px-2 py-0.5 text-[9px] font-bold uppercase text-amber-200">
                      {card.badge}
                    </span>
                  )}
                </div>
                <h3 className="mt-3 text-xs sm:text-sm font-black text-amber-50 leading-snug">
                  {card.title}
                </h3>
                <p className="mt-0.5 text-[10px] sm:text-[11px] text-indigo-100/75 line-clamp-2">
                  {card.subtitle}
                </p>
              </button>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
