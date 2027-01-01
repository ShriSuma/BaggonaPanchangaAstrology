import { useEffect } from "react";
import { analytics } from "./core/analytics";
import ErrorBoundary from "./components/ErrorBoundary";
import Layout from "./components/Layout";
import PrivacyConsent from "./components/PrivacyConsent";
import HomePage from "./pages/HomePage";
import KundliPage from "./pages/KundliPage";
import MelapakPage from "./pages/MelapakPage";
import PredictionsPage from "./pages/PredictionsPage";
import SettingsPage from "./pages/SettingsPage";
import InsightsPage from "./pages/InsightsPage";
import BaggonaPredictionsPage from "./pages/BaggonaPredictionsPage";
import BhagyodayaPage from "./pages/BhagyodayaPage";
import MuhurthaPage from "./pages/MuhurthaPage";
import VarshaBavishyaPage from "./pages/VarshaBavishyaPage";
import RamanBhavishyaPage from "./pages/RamanBhavishyaPage";
import AIAstrologerPage from "./pages/AIAstrologerPage";
import BaggonaAstrologyQAPage from "./pages/BaggonaAstrologyQAPage";
import SevaPage from "./pages/SevaPage";
import VaramahalakshmiPage from "./pages/VaramahalakshmiPage";
import SankhyaShastraPage from "./pages/SankhyaShastraPage";
import PalmReadingPage from "./pages/PalmReadingPage";
import FaceReadingPage from "./pages/FaceReadingPage";
import { MaranottaraPage } from "./pages/MaranottaraPage";
import { HindinaJanmaPage } from "./pages/HindinaJanmaPage";
import { LifeGuidancePage } from "./pages/LifeGuidancePage";
import AstroGamesPage from "./pages/AstroGamesPage";
import { DivyaKaalaDiksuchiPage } from "./pages/DivyaKaalaDiksuchiPage";
import { AyurSanjeeviniPage } from "./pages/AyurSanjeeviniPage";
import { PriestDashboard } from "./features/wallet/PriestDashboard";
import { SuperAdminDashboard } from "./features/wallet/SuperAdminDashboard";
import { SankhyaShastraPriestPortal } from "./features/priest/SankhyaShastraPriestPortal";
import { useAppStore } from "./stores/appStore";
import { useAuthStore, isStrictSuperAdmin } from "./features/auth/authStore";
import { useWalletStore } from "./features/wallet/walletStore";
import { FloatingCoinDeductionBadge } from "./components/wallet/FloatingCoinDeductionBadge";
import { LoginPage } from "./components/auth/LoginPage";
import { initDailyReportScheduler } from "./features/reports/dailyScheduler";
import DailyDarshanaPage from "./pages/DailyDarshanaPage";
import KundliAcademyStandalonePage from "./pages/KundliAcademyStandalonePage";
import { PriestPanchangaPage } from "./pages/PriestPanchangaPage";
import InstantReadingPage from "./pages/InstantReadingPage";
import PublicKundliPage from "./pages/PublicKundliPage";
import { BaggonaBookPublisherDashboard } from "./features/admin/BaggonaBookPublisherDashboard";
import BhaggonaPanchangaCreationPage from "./pages/BhaggonaPanchangaCreationPage";
import QuickCalendarPage from "./pages/QuickCalendarPage";
import { BaggonaCalendarPage } from "./pages/BaggonaCalendarPage";
import KundliDoshasPage from "./pages/KundliDoshasPage";
import GuruShukraAstodayaGrahanaPage from "./pages/GuruShukraAstodayaGrahanaPage";
import KundliGurukulaPage from "./pages/KundliGurukulaPage";
import GuidedPoojaPage from "./pages/GuidedPoojaPage";
import PoojaEstimatePage from "./pages/PoojaEstimatePage";
import DevoteePackageDownloadPage from "./pages/DevoteePackageDownloadPage";
import ConsultationChatPage from "./features/consultation/ConsultationChatPage";
import ConsultationGeneratorPage from "./features/consultation/ConsultationGeneratorPage";
import { SandhyavandanaPage } from "./features/sandhyavandana/SandhyavandanaPage";
import { KarmaMandalaPage } from "./features/karmaSanjeevini/KarmaMandalaPage";
import OmkarDeskPortalPage from "./pages/OmkarDeskPortalPage";
import BaggonaPosterPage from "./pages/BaggonaPosterPage";
import AntarangadaSatyaPage from "./pages/AntarangadaSatyaPage";
import HotelTableQrPage from "./pages/HotelTableQrPage";
import SuperAdminQrQaPage from "./pages/SuperAdminQrQaPage";
import PriestDoshaPrescriptionPage from "./pages/PriestDoshaPrescriptionPage";
import LivePrashnaOraclePage from "./pages/LivePrashnaOraclePage";
import BalaQuestPortalPage from "./pages/BalaQuestPortalPage";
import VoiceStudioPage from "./pages/VoiceStudioPage";
import BhavishyaReelsStudioPage from "./pages/BhavishyaReelsStudioPage";
import PublicBhavishyaReelsPage from "./pages/PublicBhavishyaReelsPage";
import JanmaverseStudioPage from "./pages/JanmaverseStudioPage";
import PublicJanmaversePage from "./pages/PublicJanmaversePage";
import {
  decodeBhavishyaReelsToken,
  extractReelsTokenFromUrl
} from "./features/bhavishyaAudioStory/bhavishyaReelsToken";
import { decodeBalaQuestToken } from "./features/balaBhavishya/balaBhavishyaEngine";

export default function App(): JSX.Element {
  const isPriestPanchangaRoute = typeof window !== "undefined" && (
    window.location.pathname.startsWith("/priest-panchanga") ||
    window.location.pathname.startsWith("/priest_panchanga") ||
    window.location.pathname.startsWith("/purohita-panchanga") ||
    window.location.pathname.startsWith("/purohita_panchanga") ||
    window.location.pathname.startsWith("/purohita") ||
    (window.location.pathname.startsWith("/priest") && !window.location.pathname.startsWith("/priest-portal") && !window.location.pathname.startsWith("/priest_portal") && window.location.search.includes("date=")) ||
    window.location.pathname.startsWith("/priestpanchanga") ||
    window.location.search.includes("portal=priest_panchanga") ||
    window.location.search.includes("portal=priest-panchanga") ||
    window.location.search.includes("portal=purohita") ||
    window.location.search.includes("portal=panchanga") ||
    window.location.search.includes("page=priest_panchanga") ||
    window.location.search.includes("page=priest-panchanga") ||
    window.location.search.includes("page=panchanga") ||
    window.location.search.includes("page=purohita") ||
    window.location.hash.includes("#/priest-panchanga") ||
    window.location.hash.includes("#/purohita")
  );

  const isConsultationGeneratorRoute = typeof window !== "undefined" && (
    window.location.pathname === "/consultation-generator" ||
    window.location.pathname.startsWith("/consultation-generator/") ||
    window.location.pathname.startsWith("/link-generator") ||
    window.location.pathname.startsWith("/consultation_generator") ||
    window.location.search.includes("portal=consultation_generator") ||
    window.location.search.includes("portal=link_generator") ||
    window.location.search.includes("page=consultation_generator") ||
    window.location.hash.includes("#/consultation-generator") ||
    window.location.hash.includes("#consultation-generator") ||
    window.location.hash.includes("#/link-generator") ||
    window.location.hash.includes("#link-generator")
  );

  const isPublicJanmaverseRoute = typeof window !== "undefined" && (
    window.location.pathname === "/janmaverse" ||
    window.location.pathname.startsWith("/janmaverse/") ||
    window.location.pathname.startsWith("/j/") ||
    window.location.search.includes("portal=janmaverse") ||
    window.location.hash.includes("#/janmaverse") ||
    window.location.hash.includes("#/j/")
  );

  const isJanmaverseStudioRoute = typeof window !== "undefined" && !isPublicJanmaverseRoute && (
    window.location.pathname === "/janmaverse-studio" ||
    window.location.pathname.startsWith("/janmaverse-studio/") ||
    window.location.search.includes("page=janmaverse_studio") ||
    window.location.hash.includes("#/janmaverse-studio")
  );

  const isPublicBhavishyaReelsRoute = typeof window !== "undefined" && !isPublicJanmaverseRoute && (
    window.location.pathname === "/bhavishya-reels" ||
    window.location.pathname.startsWith("/bhavishya-reels/") ||
    window.location.search.includes("portal=bhavishya_reels") ||
    window.location.hash.includes("#/bhavishya-reels")
  );

  const isBhavishyaReelsStudioRoute = typeof window !== "undefined" && !isPublicBhavishyaReelsRoute && !isPublicJanmaverseRoute && (
    window.location.pathname === "/bhavishya-reels-studio" ||
    window.location.pathname.startsWith("/bhavishya-reels-studio/") ||
    window.location.search.includes("page=bhavishya_reels_studio") ||
    window.location.hash.includes("#/bhavishya-reels-studio")
  );

  const isVoiceStudioRoute = typeof window !== "undefined" && !isPublicBhavishyaReelsRoute && !isPublicJanmaverseRoute && (
    window.location.pathname === "/voice-studio" ||
    window.location.pathname.startsWith("/voice-studio/") ||
    window.location.pathname.startsWith("/voice-id-studio") ||
    window.location.search.includes("page=voice_studio") ||
    window.location.search.includes("portal=voice_studio") ||
    window.location.hash.includes("#/voice-studio") ||
    window.location.hash.includes("#voice-studio")
  );

  const isConsultationRoute = typeof window !== "undefined" && !isConsultationGeneratorRoute && !isPriestPanchangaRoute && !isVoiceStudioRoute && !isPublicBhavishyaReelsRoute && !isBhavishyaReelsStudioRoute && !isPublicJanmaverseRoute && !isJanmaverseStudioRoute && (
    window.location.pathname === "/consultation" ||
    window.location.pathname.startsWith("/consultation/") ||
    window.location.pathname === "/chat-session" ||
    window.location.pathname.startsWith("/chat-session/") ||
    window.location.pathname === "/astrology-chat" ||
    window.location.pathname.startsWith("/astrology-chat/") ||
    window.location.pathname.startsWith("/20min") ||
    window.location.pathname.startsWith("/20-min") ||
    window.location.pathname.startsWith("/audio-consultation") ||
    window.location.pathname.startsWith("/audio") ||
    window.location.search.includes("portal=consultation") ||
    window.location.search.includes("portal=chat_session") ||
    window.location.search.includes("portal=chat") ||
    window.location.search.includes("portal=20min") ||
    window.location.search.includes("portal=audio") ||
    window.location.search.includes("page=consultation") ||
    window.location.search.includes("page=chat_session") ||
    window.location.search.includes("page=20min") ||
    window.location.search.includes("page=audio") ||
    window.location.search.includes("id=bgn_cst_") ||
    window.location.search.includes("token=bgn_cst_") ||
    window.location.hash.startsWith("#/consultation?") ||
    window.location.hash === "#/consultation" ||
    window.location.hash.startsWith("#/consultation/") ||
    window.location.hash === "#consultation" ||
    window.location.hash.startsWith("#consultation?") ||
    window.location.hash.startsWith("#/chat-session") ||
    window.location.hash.startsWith("#/20min") ||
    window.location.hash.startsWith("#/audio") ||
    window.location.hash.includes("id=bgn_cst_") ||
    window.location.hash.includes("token=bgn_cst_") ||
    window.location.hash.includes("bgn_cst_") ||
    // Generic session/id query param ONLY when NOT on Daily Darshana or other dedicated sanctum routes
    ((window.location.search.includes("session=bgn_") || window.location.search.includes("id=bgn_")) &&
      !window.location.pathname.startsWith("/daily") &&
      !window.location.pathname.startsWith("/darshana") &&
      !window.location.search.includes("token=bgn_v1_") &&
      !window.location.search.includes("token=bgn_dob_") &&
      !window.location.search.includes("token=bgn_tk_") &&
      !window.location.search.includes("action=ics") &&
      !window.location.search.includes("fromCal=") &&
      !window.location.pathname.startsWith("/sandhya") &&
      !window.location.pathname.startsWith("/karma") &&
      !window.location.pathname.startsWith("/parihara") &&
      !window.location.pathname.startsWith("/academy") &&
      !window.location.pathname.startsWith("/quick") &&
      !window.location.pathname.startsWith("/calendar")
    )
  );

  const isSandhyavandanaRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isConsultationRoute && !isConsultationGeneratorRoute && (
    window.location.pathname.startsWith("/sandhyavandana") ||
    window.location.pathname.startsWith("/sandhya-vandana") ||
    window.location.pathname.startsWith("/sandhyavandane") ||
    window.location.pathname.startsWith("/sandhya") ||
    window.location.search.includes("portal=sandhyavandana") ||
    window.location.search.includes("portal=sandhya") ||
    window.location.search.includes("page=sandhyavandana") ||
    window.location.search.includes("page=sandhya") ||
    window.location.search.includes("svToken=") ||
    window.location.search.includes("token=bgn_sv_") ||
    window.location.hash.includes("#/sandhyavandana") ||
    window.location.hash.includes("#sandhyavandana") ||
    window.location.hash.includes("#/sandhya")
  );

  const isKarmaMandalaRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isConsultationRoute && !isConsultationGeneratorRoute && (
    window.location.pathname.startsWith("/karma-mandala") ||
    window.location.pathname.startsWith("/karma_mandala") ||
    window.location.pathname.startsWith("/karma-sanjeevini") ||
    window.location.pathname.startsWith("/karma_sanjeevini") ||
    window.location.pathname.startsWith("/parihara-mandala") ||
    window.location.pathname.startsWith("/parihara") ||
    window.location.search.includes("portal=karma_mandala") ||
    window.location.search.includes("portal=karma-mandala") ||
    window.location.search.includes("portal=karma") ||
    window.location.search.includes("portal=parihara") ||
    window.location.search.includes("page=karma_mandala") ||
    window.location.search.includes("page=karma") ||
    window.location.search.includes("karmaToken=") ||
    window.location.search.includes("token=bgn_karma_") ||
    window.location.hash.includes("#/karma-mandala") ||
    window.location.hash.includes("#karma-mandala") ||
    window.location.hash.includes("#/karma") ||
    window.location.hash.includes("#/parihara")
  );

  const isAcademyRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isConsultationRoute && !isConsultationGeneratorRoute && !isSandhyavandanaRoute && !isKarmaMandalaRoute && (
    window.location.pathname.startsWith("/academy") ||
    window.location.pathname.startsWith("/learnkundli") ||
    window.location.search.includes("academyToken=") ||
    (window.location.search.includes("game=learnkundli") && window.location.search.includes("mode=standalone"))
  );

  const isBalaQuestRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isConsultationRoute && !isConsultationGeneratorRoute && !isSandhyavandanaRoute && !isKarmaMandalaRoute && !isAcademyRoute && (
    window.location.pathname.startsWith("/bala-quest") ||
    window.location.pathname.startsWith("/child-quest") ||
    window.location.search.includes("portal=bala_quest") ||
    window.location.search.includes("portal=child_quest") ||
    window.location.search.includes("cq=") ||
    window.location.search.includes("token=bgn_bq_") ||
    window.location.hash.includes("#/bala-quest") ||
    window.location.hash.includes("#/child-quest")
  );

  const isDailyRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isBalaQuestRoute && !isConsultationRoute && !isConsultationGeneratorRoute && !isSandhyavandanaRoute && !isKarmaMandalaRoute && (
    window.location.pathname.startsWith("/daily") ||
    window.location.pathname.startsWith("/darshana") ||
    window.location.pathname.startsWith("/calendar-scan") ||
    window.location.pathname.startsWith("/scan-calendar") ||
    window.location.pathname.startsWith("/scan") ||
    (window.location.search.includes("token=") &&
      !window.location.search.includes("token=bgn_sv_") &&
      !window.location.search.includes("token=bgn_karma_") &&
      !window.location.search.includes("token=bgn_km_") &&
      !window.location.search.includes("token=bgn_cst_") &&
      !window.location.search.includes("token=bgn_acad_") &&
      !window.location.search.includes("token=bgn_bq_") &&
      !window.location.pathname.startsWith("/sandhya") &&
      !window.location.pathname.startsWith("/karma") &&
      !window.location.pathname.startsWith("/parihara") &&
      !window.location.pathname.startsWith("/academy") &&
      !window.location.pathname.startsWith("/bala-quest") &&
      !window.location.pathname.startsWith("/child-quest") &&
      !window.location.pathname.startsWith("/consultation") &&
      !window.location.search.includes("portal=sandhya") &&
      !window.location.search.includes("portal=karma") &&
      !window.location.search.includes("portal=consultation") &&
      !window.location.search.includes("page=sandhya") &&
      !window.location.search.includes("page=karma") &&
      !window.location.search.includes("page=consultation")) ||
    window.location.search.includes("fromCal=") ||
    window.location.search.includes("action=ics") ||
    window.location.search.includes("action=calendar_sync")
  );

  const isPublicKundliRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/public-kundli") ||
    window.location.pathname.startsWith("/kundli-darshana") ||
    window.location.search.includes("portal=public_kundli") ||
    window.location.search.includes("portal=kundli_public") ||
    window.location.search.includes("portal=public") ||
    window.location.hash.includes("#/public-kundli")
  );

  const isPublisherRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/publisher") ||
    window.location.pathname.startsWith("/book-publisher") ||
    window.location.search.includes("portal=publisher") ||
    window.location.search.includes("portal=book") ||
    window.location.hash.includes("#/publisher")
  );

  const isBhaggonaCreationRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname === "/bhaggona-panchanga-creation" ||
    window.location.pathname.startsWith("/bhaggona-panchanga-creation/") ||
    window.location.search.includes("portal=bhaggona_creation") ||
    window.location.search.includes("page=bhaggona_creation") ||
    window.location.hash.includes("#/bhaggona-panchanga-creation")
  );

  const isCalendarRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/calendar") ||
    window.location.pathname.startsWith("/baggona-calendar") ||
    window.location.pathname.startsWith("/panchanga-calendar") ||
    window.location.search.includes("portal=calendar") ||
    window.location.search.includes("portal=baggona_calendar") ||
    window.location.search.includes("page=calendar") ||
    window.location.hash.includes("#/calendar")
  );

  const isQuickCalendarRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/quick-calendar") ||
    window.location.pathname.startsWith("/quick_calendar") ||
    window.location.pathname.startsWith("/quick-seva") ||
    window.location.pathname.startsWith("/quick_seva") ||
    window.location.pathname.startsWith("/dinank-panchanga") ||
    window.location.pathname.startsWith("/dinank_panchanga") ||
    window.location.pathname.startsWith("/date-panchanga") ||
    window.location.pathname.startsWith("/ashirvada-patra") ||
    window.location.pathname.startsWith("/qa-calendar") ||
    window.location.search.includes("portal=quick_calendar") ||
    window.location.search.includes("portal=quick-calendar") ||
    window.location.search.includes("portal=quick_seva") ||
    window.location.search.includes("portal=quick") ||
    window.location.search.includes("portal=qa_calendar") ||
    window.location.search.includes("page=quick_calendar") ||
    window.location.hash.includes("#/quick-calendar") ||
    window.location.hash.includes("#/quick-seva")
  );

  const isDoshaDeskRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/dosha-desk") ||
    window.location.search.includes("portal=dosha-desk") ||
    window.location.search.includes("portal=dosha_desk") ||
    window.location.search.includes("page=dosha-desk") ||
    window.location.search.includes("page=dosha_desk") ||
    window.location.hash.includes("#/dosha-desk")
  );

  const isPrashnaOracleRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/prashna-oracle") ||
    window.location.search.includes("portal=prashna-oracle") ||
    window.location.search.includes("portal=prashna_oracle") ||
    window.location.search.includes("page=prashna-oracle") ||
    window.location.search.includes("page=prashna_oracle") ||
    window.location.hash.includes("#/prashna-oracle")
  );

  const isDoshasRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && !isDoshaDeskRoute && (
    window.location.pathname.startsWith("/doshas") ||
    window.location.pathname.startsWith("/kundli-doshas") ||
    window.location.pathname.startsWith("/dosha") ||
    window.location.search.includes("portal=doshas") ||
    window.location.search.includes("page=doshas") ||
    window.location.hash.includes("#/doshas")
  );

  const isAstodayaGrahanaRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/astodaya-grahana") ||
    window.location.pathname.startsWith("/astodaya_grahana") ||
    window.location.pathname.startsWith("/astodaya") ||
    window.location.pathname.startsWith("/grahana") ||
    window.location.pathname.startsWith("/eclipse") ||
    window.location.search.includes("portal=astodaya") ||
    window.location.search.includes("portal=grahana") ||
    window.location.search.includes("page=astodaya_grahana") ||
    window.location.hash.includes("#/astodaya-grahana") ||
    window.location.hash.includes("#/grahana") ||
    window.location.hash.includes("#astodaya_grahana")
  );

  const isGurukulaRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/gurukula") ||
    window.location.pathname.startsWith("/kundli-gurukula") ||
    window.location.pathname.startsWith("/kundli-reading-gurukula") ||
    window.location.search.includes("portal=gurukula") ||
    window.location.search.includes("page=gurukula") ||
    window.location.hash.includes("#/gurukula") ||
    window.location.hash.includes("#gurukula")
  );

  const isAstrologyQARoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && !isPrashnaOracleRoute && (
    window.location.pathname.startsWith("/qa") ||
    window.location.pathname.startsWith("/astrology-qa") ||
    window.location.pathname.startsWith("/qa-scan") ||
    window.location.pathname.startsWith("/ask") ||
    window.location.pathname.startsWith("/ask-astrology") ||
    window.location.pathname.startsWith("/prashna") ||
    window.location.pathname.startsWith("/jyotishya-prashne") ||
    window.location.pathname.startsWith("/ai-astrologer") ||
    window.location.search.includes("portal=qa") ||
    window.location.search.includes("portal=astrology_qa") ||
    window.location.search.includes("portal=ask_astrology") ||
    window.location.search.includes("portal=aiaastrologer") ||
    window.location.search.includes("page=qa") ||
    window.location.search.includes("page=astrology_qa") ||
    window.location.search.includes("page=ask_astrology") ||
    window.location.search.includes("page=aiaastrologer") ||
    window.location.hash.includes("#/qa") ||
    window.location.hash.includes("#/ask") ||
    window.location.hash.includes("#/prashna") ||
    window.location.hash.includes("#ask-astrology")
  );

  const isPriestPortalRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && !isPublicKundliRoute && (
    window.location.pathname.startsWith("/priest-portal") ||
    window.location.pathname.startsWith("/priest_portal") ||
    window.location.pathname.startsWith("/sankhya") ||
    window.location.search.includes("portal=priest_admin") ||
    window.location.search.includes("portal=sankhya") ||
    window.location.search.includes("portal=sankhyashastra") ||
    window.location.search.includes("portal=diksuchi") ||
    window.location.search.includes("portal=purva_janma") ||
    window.location.search.includes("portal=vahana_muhurtha") ||
    window.location.search.includes("modules=") ||
    window.location.hash.includes("#/priest-admin") ||
    window.location.hash.includes("#/sankhya")
  );

  const isPoojaEstimateRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/pooja-estimate") ||
    window.location.pathname.startsWith("/pooja_estimate") ||
    window.location.pathname.startsWith("/pooja-cost") ||
    window.location.pathname.startsWith("/pooja_cost") ||
    window.location.pathname.startsWith("/pooja-packages") ||
    window.location.pathname.startsWith("/pooja_packages") ||
    window.location.pathname.startsWith("/pooja-samagri") ||
    window.location.pathname.startsWith("/pooja_samagri") ||
    window.location.search.includes("portal=pooja_estimate") ||
    window.location.search.includes("portal=pooja-estimate") ||
    window.location.search.includes("portal=pooja_cost") ||
    window.location.search.includes("portal=estimate") ||
    window.location.search.includes("page=pooja_estimate") ||
    (window.location.search.includes("poojas=") && window.location.search.includes("tier=")) ||
    window.location.hash.includes("#/pooja-estimate") ||
    window.location.hash.includes("#pooja-estimate")
  );

  const isGuidedPoojaRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && !isPoojaEstimateRoute && (
    window.location.pathname.startsWith("/guided-pooja") ||
    window.location.pathname.startsWith("/guided_pooja") ||
    window.location.pathname.startsWith("/pooja-vidhi") ||
    window.location.pathname.startsWith("/pooja_vidhi") ||
    window.location.pathname.startsWith("/mantra-pooja") ||
    window.location.pathname.startsWith("/pooja") ||
    window.location.pathname.startsWith("/mantra") ||
    window.location.search.includes("portal=guided_pooja") ||
    window.location.search.includes("portal=pooja") ||
    window.location.search.includes("page=guided_pooja") ||
    window.location.search.includes("poojaToken=") ||
    window.location.search.includes("pToken=") ||
    window.location.search.includes("poojas=") ||
    window.location.hash.includes("#/guided-pooja") ||
    window.location.hash.includes("#guided-pooja")
  );

  const isPackageDownloadRoute = typeof window !== "undefined" && !isPriestPanchangaRoute && !isAcademyRoute && !isDailyRoute && (
    window.location.pathname.startsWith("/package-download") ||
    window.location.pathname.startsWith("/package_download") ||
    window.location.pathname.startsWith("/devotee-package") ||
    window.location.pathname.startsWith("/devotee_package") ||
    window.location.pathname.startsWith("/download-package") ||
    window.location.pathname.startsWith("/complete-package") ||
    window.location.pathname.startsWith("/download-hub") ||
    window.location.search.includes("portal=package_download") ||
    window.location.search.includes("portal=package") ||
    window.location.search.includes("portal=devotee_package") ||
    window.location.search.includes("portal=download") ||
    window.location.search.includes("page=package_download") ||
    window.location.search.includes("page=devotee_package") ||
    window.location.hash.includes("#/package-download") ||
    window.location.hash.includes("#/devotee-package") ||
    window.location.hash.includes("#package-download")
  );

  const isOmkarDeskRoute = typeof window !== "undefined" && (
    window.location.pathname === "/omkar" ||
    window.location.pathname.startsWith("/omkar/") ||
    window.location.pathname === "/desk" ||
    window.location.pathname.startsWith("/desk/") ||
    window.location.pathname === "/hotel-desk" ||
    window.location.pathname.startsWith("/hotel-desk/") ||
    window.location.pathname === "/operator" ||
    window.location.pathname.startsWith("/operator/") ||
    window.location.search.includes("portal=omkar") ||
    window.location.search.includes("portal=desk") ||
    window.location.search.includes("page=omkar") ||
    window.location.search.includes("page=desk") ||
    window.location.hash.includes("#/omkar") ||
    window.location.hash.includes("#omkar") ||
    window.location.hash.includes("#/desk")
  );

  const isPosterRoute = typeof window !== "undefined" && (
    window.location.pathname === "/poster" ||
    window.location.pathname.startsWith("/poster/") ||
    window.location.pathname === "/table-tent" ||
    window.location.pathname.startsWith("/table-tent/") ||
    window.location.search.includes("portal=poster") ||
    window.location.search.includes("page=poster") ||
    window.location.hash.includes("#/poster") ||
    window.location.hash.includes("#poster") ||
    window.location.hash.includes("#/table-tent")
  );

  const isAntarangaRoute = typeof window !== "undefined" && (
    window.location.pathname === "/antaranga" ||
    window.location.pathname.startsWith("/antaranga/") ||
    window.location.pathname === "/secret" ||
    window.location.pathname.startsWith("/secret/") ||
    window.location.pathname === "/hotel-table" ||
    window.location.pathname.startsWith("/hotel-table/") ||
    window.location.pathname === "/dark-secret" ||
    window.location.pathname.startsWith("/dark-secret/") ||
    window.location.pathname === "/table" ||
    window.location.pathname.startsWith("/table/") ||
    window.location.search.includes("portal=antaranga") ||
    window.location.search.includes("portal=secret") ||
    window.location.search.includes("portal=hotel_secret") ||
    window.location.search.includes("page=antaranga") ||
    window.location.search.includes("page=secret") ||
    window.location.hash.includes("#/antaranga") ||
    window.location.hash.includes("#antaranga") ||
    window.location.hash.includes("#/secret") ||
    window.location.hash.includes("#secret") ||
    window.location.hash.includes("#/table")
  );

  const isHotelQrRoute = typeof window !== "undefined" && (
    window.location.pathname === "/hotel-qr" ||
    window.location.pathname.startsWith("/hotel-qr/") ||
    window.location.pathname === "/table-qr" ||
    window.location.pathname.startsWith("/table-qr/") ||
    window.location.pathname === "/hotel-stand" ||
    window.location.pathname.startsWith("/hotel-stand/") ||
    window.location.search.includes("portal=hotel_qr") ||
    window.location.search.includes("portal=table_qr") ||
    window.location.search.includes("portal=table_generator") ||
    window.location.search.includes("page=hotel_qr") ||
    window.location.search.includes("page=table_qr") ||
    window.location.hash.includes("#/hotel-qr") ||
    window.location.hash.includes("#hotel-qr") ||
    window.location.hash.includes("#/table-qr")
  );

  const isQrQaRoute = typeof window !== "undefined" && (
    window.location.pathname === "/superadmin-qr-test" ||
    window.location.pathname.startsWith("/superadmin-qr-test/") ||
    window.location.pathname === "/qr-qa" ||
    window.location.pathname.startsWith("/qr-qa/") ||
    window.location.pathname === "/admin-qr-qa" ||
    window.location.pathname.startsWith("/admin-qr-qa/") ||
    window.location.search.includes("portal=qr_qa") ||
    window.location.search.includes("page=qr_qa") ||
    window.location.hash.includes("#/qr-qa")
  );

  const currentPage = useAppStore((state) => state.currentPage);
  const hydrateSettings = useAppStore((state) => state.hydrateSettings);
  const consentResolved = useAppStore((state) => state.consentResolved);
  const setConsentResolved = useAppStore((state) => state.setConsentResolved);

  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const checkSession = useAuthStore((state) => state.checkSession);
  const currentUser = useAuthStore((state) => state.currentUser);
  const role = useAuthStore((state) => state.role);
  const wallet = useWalletStore((state) => state.wallet);
  const initWallet = useWalletStore((state) => state.initWallet);

  const hasValidBalaToken = (() => {
    if (typeof window === "undefined") return false;
    try {
      const p = new URLSearchParams(window.location.search);
      return Boolean(decodeBalaQuestToken(p.get("cq") || p.get("token") || ""));
    } catch {
      return false;
    }
  })();

  const hasValidReelsToken = (() => {
    if (typeof window === "undefined") return false;
    try {
      const raw = extractReelsTokenFromUrl();
      return Boolean(raw && decodeBhavishyaReelsToken(raw));
    } catch {
      return false;
    }
  })();

  const EXT_REELS_LOCK_KEY = "baggona_ext_reels_lock_v1";
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (isAuthenticated) {
        window.sessionStorage.removeItem(EXT_REELS_LOCK_KEY);
      } else if (isPublicBhavishyaReelsRoute && hasValidReelsToken) {
        window.sessionStorage.setItem(EXT_REELS_LOCK_KEY, "1");
      }
    } catch {}
  }, [isAuthenticated, isPublicBhavishyaReelsRoute, hasValidReelsToken]);

  const EXT_JANMAVERSE_LOCK_KEY = "baggona_ext_janmaverse_lock_v1";
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (isAuthenticated) {
        window.sessionStorage.removeItem(EXT_JANMAVERSE_LOCK_KEY);
      } else if (isPublicJanmaverseRoute) {
        window.sessionStorage.setItem(EXT_JANMAVERSE_LOCK_KEY, "1");
      }
    } catch {}
  }, [isAuthenticated, isPublicJanmaverseRoute]);

  const isExternallyLockedToJanmaverse =
    typeof window !== "undefined" &&
    !isAuthenticated &&
    (() => {
      try {
        return window.sessionStorage.getItem(EXT_JANMAVERSE_LOCK_KEY) === "1";
      } catch {
        return false;
      }
    })();

  const isExternallyLockedToReels =
    typeof window !== "undefined" &&
    !isAuthenticated &&
    (() => {
      try {
        return window.sessionStorage.getItem(EXT_REELS_LOCK_KEY) === "1";
      } catch {
        return false;
      }
    })();

  const EXT_BALA_LOCK_KEY = "baggona_ext_child_lock_v1";
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      if (isAuthenticated) {
        window.sessionStorage.removeItem(EXT_BALA_LOCK_KEY);
      } else if (isBalaQuestRoute && hasValidBalaToken) {
        window.sessionStorage.setItem(EXT_BALA_LOCK_KEY, "1");
      }
    } catch {}
  }, [isAuthenticated, isBalaQuestRoute, hasValidBalaToken]);

  const isExternallyLockedToChildQuest =
    typeof window !== "undefined" &&
    !isAuthenticated &&
    (() => {
      try {
        return window.sessionStorage.getItem(EXT_BALA_LOCK_KEY) === "1";
      } catch {
        return false;
      }
    })();

  // Auto-fetch priest wallet when authenticated
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      void initWallet(currentUser);
    }
  }, [isAuthenticated, currentUser, initWallet]);

  // MANDATORY SECURITY RBAC GUARD:
  // Non-master users (e.g. Venkataramana Pandit, new priests) are strictly locked to their allowed modules!
  const isMasterOrSuperAdmin =
    role === "superadmin" ||
    currentUser?.toLowerCase() === "baggona" ||
    currentUser?.toLowerCase() === "shrisuma" ||
    currentUser === "$hriSuma" ||
    currentUser?.toLowerCase() === "superadmin";

  useEffect(() => {
    if (isAuthenticated && !isMasterOrSuperAdmin && wallet) {
      const allowed = (wallet.allowedModules && wallet.allowedModules.length > 0)
        ? wallet.allowedModules
        : ["public_kundli"];

      const allowedPages: string[] = [];
      if (allowed.includes("public_kundli")) allowedPages.push("public_kundli", "calendar");
      allowedPages.push("calendar");
      if (allowed.includes("panchanga")) allowedPages.push("priestdashboard", "kundli");
      if (allowed.includes("sankhyashastra")) allowedPages.push("sankhyashastra");
      if (allowed.includes("diksuchi")) allowedPages.push("kaaladiksuchi");
      if (allowed.includes("purva_janma")) allowedPages.push("hindinajanma");
      if (allowed.includes("vahana_muhurtha")) allowedPages.push("vahanamuhurtha", "muhurtha");
      allowedPages.push("settings");
      allowedPages.push("antaranga");
      if (role === "priest") {
        allowedPages.push("consultation_generator");
      }

      // Auto-redirect unauthorized pages back to their designated allowed module
      if (!allowedPages.includes(currentPage)) {
        const targetPage = allowedPages[0] || "public_kundli";
        useAppStore.getState().setPage(targetPage as any);
      }
    }
  }, [isAuthenticated, isMasterOrSuperAdmin, wallet?.allowedModules, currentPage]);

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const pageFromState = e.state?.page;
      if (pageFromState) {
        useAppStore.getState().setPage(pageFromState, true);
      } else if (window.location.hash) {
        const hashPage = window.location.hash.replace(/^#\/?/, "") as any;
        if (hashPage) {
          useAppStore.getState().setPage(hashPage, true);
        }
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const run = async () => {
      // Check for URL parameters (?reset=true or ?reset=false)
      if (typeof window !== "undefined") {
        try {
          const urlParams = new URLSearchParams(window.location.search);
          const resetParam = urlParams.get("reset");
          const refHero = urlParams.get("ref");
          const offerParam = urlParams.get("offer");
          const langParam = urlParams.get("lang");
          const relationParam = urlParams.get("relation");

          if (refHero || offerParam === "family-pack") {
            if (langParam && ["kn", "hi", "en", "ta", "te", "ml", "mr"].includes(langParam)) {
              await useAppStore.getState().setLanguage(langParam as any);
            }
            localStorage.setItem(
              "baggona_family_referral",
              JSON.stringify({
                ref: refHero || "",
                offer: offerParam || "family-pack",
                lang: langParam || "en",
                relation: relationParam || "",
                capturedAt: Date.now(),
              })
            );
            useAppStore.getState().setPageParams({
              ref: refHero || "",
              offer: offerParam || "family-pack",
              lang: langParam || "en",
              relation: relationParam || "",
            });
          }

          if (resetParam === "true" || resetParam === "1") {
            // Explicit reset requested: clear session cache
            localStorage.removeItem("baggona_priest_kundli_active_session");
            localStorage.removeItem("baggona_priest_sankhya_active_session");
            localStorage.removeItem("baggona_public_kundli_active_session");
            localStorage.removeItem("baggona_public_sankhya_active_session");
            localStorage.removeItem("baggona_vedic_grid_active_session");
          }

          // If coming from a deep link URL (token, cq, portal, or reset flag), validate URL once and bypass recurring popups
          if (
            urlParams.has("token") ||
            urlParams.has("cq") ||
            urlParams.has("portal") ||
            urlParams.has("fromCal") ||
            urlParams.has("reset") ||
            urlParams.has("session") ||
            isConsultationRoute ||
            isConsultationGeneratorRoute ||
            isDailyRoute ||
            isAcademyRoute ||
            isBalaQuestRoute ||
            isPublicKundliRoute ||
            isPublisherRoute ||
            isQuickCalendarRoute ||
            isCalendarRoute ||
            isDoshaDeskRoute ||
            isPrashnaOracleRoute ||
            isDoshasRoute ||
            isAstodayaGrahanaRoute ||
            isAstrologyQARoute ||
            isPriestPortalRoute ||
            isGuidedPoojaRoute ||
            isPackageDownloadRoute ||
            isOmkarDeskRoute ||
            isAntarangaRoute ||
            isHotelQrRoute ||
            isQrQaRoute
          ) {
            localStorage.setItem("jk-consent", "accepted");
            setConsentResolved(true);
          }
        } catch (e) {
          console.warn("[App] LocalStorage sandbox notice:", e);
          setConsentResolved(true);
        }
      }

      await hydrateSettings();
      await checkSession();
      initDailyReportScheduler();
      await analytics.init();
      await analytics.track("app_loaded");
    };
    void run();
  }, [hydrateSettings, checkSession, setConsentResolved, isConsultationRoute, isConsultationGeneratorRoute, isKarmaMandalaRoute, isSandhyavandanaRoute, isDailyRoute, isAcademyRoute, isBalaQuestRoute, isPublicKundliRoute, isPublisherRoute, isQuickCalendarRoute, isCalendarRoute, isDoshaDeskRoute, isPrashnaOracleRoute, isDoshasRoute, isAstodayaGrahanaRoute, isAstrologyQARoute, isPriestPortalRoute, isGuidedPoojaRoute, isOmkarDeskRoute, isAntarangaRoute, isHotelQrRoute, isQrQaRoute]);

  // STANDALONE LOCKED PUBLIC BHAVISHYA REELS ENDPOINT (ZERO menus, ZERO system access!)
  if (isPublicJanmaverseRoute) {
    return (
      <ErrorBoundary>
        <PublicJanmaversePage />
      </ErrorBoundary>
    );
  }

  if (isPublicBhavishyaReelsRoute) {
    return (
      <ErrorBoundary>
        <PublicBhavishyaReelsPage />
      </ErrorBoundary>
    );
  }

  // STRICT AUTHENTICATION LOCK FOR EXTERNAL JANMAVERSE, BHAVISHYA REELS & CHILD QUEST RECIPIENTS:
  // If an unauthenticated visitor arrived via /j/:token, /bhavishya-reels or /bala-quest external link,
  // block navigation to ANY other portal, menu, or page (including /voice-studio) unless they authenticate first.
  if (!isAuthenticated && isExternallyLockedToJanmaverse && !isPublicJanmaverseRoute) {
    return <LoginPage />;
  }

  if (!isAuthenticated && isExternallyLockedToReels && !isPublicBhavishyaReelsRoute && !isConsultationRoute) {
    return <LoginPage />;
  }

  if (!isAuthenticated && isExternallyLockedToChildQuest && !isBalaQuestRoute && !isConsultationRoute) {
    return <LoginPage />;
  }

  if (isJanmaverseStudioRoute) {
    if (!isAuthenticated) return <LoginPage />;
    return (
      <ErrorBoundary>
        <Layout>
          <JanmaverseStudioPage />
        </Layout>
      </ErrorBoundary>
    );
  }

  if (isBhavishyaReelsStudioRoute) {
    if (!isAuthenticated) return <LoginPage />;
    return (
      <ErrorBoundary>
        <Layout>
          <BhavishyaReelsStudioPage />
        </Layout>
      </ErrorBoundary>
    );
  }

  if (isVoiceStudioRoute) {
    return (
      <ErrorBoundary>
        <VoiceStudioPage />
      </ErrorBoundary>
    );
  }

  if (isAntarangaRoute) {
    return (
      <ErrorBoundary>
        <AntarangadaSatyaPage />
      </ErrorBoundary>
    );
  }

  if (isHotelQrRoute) {
    if (!isAuthenticated || !isMasterOrSuperAdmin) {
      return <LoginPage />;
    }
    return (
      <ErrorBoundary>
        <HotelTableQrPage />
      </ErrorBoundary>
    );
  }

  if (isQrQaRoute) {
    // STRICT SUPER ADMIN ONLY: Rejects anonymous guests, baggona priest, and omkar!
    if (!isAuthenticated || !isStrictSuperAdmin(role, currentUser)) {
      return <SuperAdminQrQaPage />;
    }
    return (
      <ErrorBoundary>
        <SuperAdminQrQaPage />
      </ErrorBoundary>
    );
  }

  if (isPosterRoute) {
    if (!isAuthenticated || !isMasterOrSuperAdmin) {
      return <LoginPage />;
    }
    return (
      <ErrorBoundary>
        <BaggonaPosterPage />
      </ErrorBoundary>
    );
  }

  if (isOmkarDeskRoute || currentUser?.toLowerCase() === "omkar") {
    return (
      <ErrorBoundary>
        <OmkarDeskPortalPage />
      </ErrorBoundary>
    );
  }

  if (isConsultationRoute) {
    return (
      <ErrorBoundary>
        <ConsultationChatPage />
      </ErrorBoundary>
    );
  }

  if (isConsultationGeneratorRoute) {
    const canAccessConsultationGenerator = isAuthenticated && (isMasterOrSuperAdmin || role === "priest");
    if (!canAccessConsultationGenerator) {
      return <LoginPage />;
    }
    return (
      <ErrorBoundary>
        <ConsultationGeneratorPage />
      </ErrorBoundary>
    );
  }

  if (isPriestPanchangaRoute) {
    return <PriestPanchangaPage />;
  }

  if (isKarmaMandalaRoute) {
    return (
      <ErrorBoundary>
        <KarmaMandalaPage />
      </ErrorBoundary>
    );
  }

  if (isSandhyavandanaRoute) {
    return (
      <ErrorBoundary>
        <SandhyavandanaPage />
      </ErrorBoundary>
    );
  }

  if (isAcademyRoute) {
    return <KundliAcademyStandalonePage />;
  }

  if (isBalaQuestRoute) {
    if (!isAuthenticated && !hasValidBalaToken) {
      return <LoginPage />;
    }
    return (
      <ErrorBoundary>
        <BalaQuestPortalPage />
      </ErrorBoundary>
    );
  }

  if (isDailyRoute) {
    return (
      <ErrorBoundary>
        <DailyDarshanaPage />
      </ErrorBoundary>
    );
  }

  if (isPublicKundliRoute) {
    return <PublicKundliPage />;
  }

  if (isCalendarRoute) {
    return (
      <ErrorBoundary>
        <BaggonaCalendarPage />
      </ErrorBoundary>
    );
  }

  if (isQuickCalendarRoute) {
    return (
      <ErrorBoundary>
        <QuickCalendarPage />
      </ErrorBoundary>
    );
  }

  if (isPublisherRoute) {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-slate-950 p-2 sm:p-4 text-amber-100">
          <BaggonaBookPublisherDashboard />
        </div>
      </ErrorBoundary>
    );
  }

  if (isBhaggonaCreationRoute) {
    if (!isAuthenticated) {
      return <LoginPage />;
    }
    return (
      <ErrorBoundary>
        <BhaggonaPanchangaCreationPage />
      </ErrorBoundary>
    );
  }

  if (isDoshaDeskRoute) {
    return (
      <ErrorBoundary>
        <PriestDoshaPrescriptionPage />
      </ErrorBoundary>
    );
  }

  if (isPrashnaOracleRoute) {
    return (
      <ErrorBoundary>
        <LivePrashnaOraclePage />
      </ErrorBoundary>
    );
  }

  if (isDoshasRoute) {
    return (
      <ErrorBoundary>
        <KundliDoshasPage />
      </ErrorBoundary>
    );
  }

  if (isAstodayaGrahanaRoute) {
    return (
      <ErrorBoundary>
        <GuruShukraAstodayaGrahanaPage />
      </ErrorBoundary>
    );
  }

  if (isGurukulaRoute) {
    return (
      <ErrorBoundary>
        <KundliGurukulaPage />
      </ErrorBoundary>
    );
  }

  if (isPoojaEstimateRoute) {
    return (
      <ErrorBoundary>
        <PoojaEstimatePage />
      </ErrorBoundary>
    );
  }

  if (isGuidedPoojaRoute) {
    return (
      <ErrorBoundary>
        <GuidedPoojaPage />
      </ErrorBoundary>
    );
  }

  if (isAstrologyQARoute) {
    return (
      <ErrorBoundary>
        <Layout>
          <BaggonaAstrologyQAPage />
        </Layout>
      </ErrorBoundary>
    );
  }

  if (isPackageDownloadRoute) {
    return (
      <ErrorBoundary>
        <Layout>
          <DevoteePackageDownloadPage />
        </Layout>
      </ErrorBoundary>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-300">
        <div className="flex items-center gap-3">
          <svg className="animate-spin h-6 w-6 text-amber-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
          <span className="font-semibold text-sm">Loading Baggona Panchanga...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  if (isPriestPortalRoute) {
    return (
      <ErrorBoundary>
        <PriestDashboard />
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <FloatingCoinDeductionBadge />
      {!consentResolved && (
        <PrivacyConsent
          onResolved={() => {
            setConsentResolved(true);
          }}
        />
      )}
      <Layout>
        {currentPage === "home" && <HomePage />}
        {currentPage === "kundli" && <KundliPage />}
        {currentPage === "predictions" && <PredictionsPage />}
        {currentPage === "insights" && <InsightsPage />}
        {currentPage === "settings" && <SettingsPage />}
        {currentPage === "melapak" && <MelapakPage />}
        {currentPage === "baggona" && <BaggonaPredictionsPage />}
        {currentPage === "bhagyodaya" && <BhagyodayaPage />}
        {currentPage === "muhurtha" && <MuhurthaPage />}
        {currentPage === "varshabavishya" && <VarshaBavishyaPage />}
        {currentPage === "ramanbhavishya" && <RamanBhavishyaPage />}
        {currentPage === "aiaastrologer" && <BaggonaAstrologyQAPage />}
        {currentPage === "seva" && <SevaPage />}
        {currentPage === "varamahalakshmi" && <VaramahalakshmiPage />}
        {currentPage === "sankhyashastra" && <SankhyaShastraPage />}
        {currentPage === "palmreading" && <PalmReadingPage />}
        {currentPage === "facereading" && <FaceReadingPage />}
        {currentPage === "maranottara" && <MaranottaraPage />}
        {currentPage === "lifeguidance" && <LifeGuidancePage />}
        {currentPage === "astrogames" && <AstroGamesPage />}
        {currentPage === "kaaladiksuchi" && <DivyaKaalaDiksuchiPage />}
        {currentPage === "hindinajanma" && <HindinaJanmaPage />}
        {currentPage === "ayursanjeevini" && <AyurSanjeeviniPage />}
        {currentPage === "priestdashboard" && (
          (role === "priest" || isMasterOrSuperAdmin) ? <PriestDashboard /> : <LoginPage />
        )}
        {currentPage === "superadmindashboard" && (
          isMasterOrSuperAdmin ? <SuperAdminDashboard /> : <LoginPage />
        )}
        {currentPage === "priest_panchanga" && <PriestPanchangaPage />}
        {currentPage === "instant_reading" && <InstantReadingPage />}
        {currentPage === "public_kundli" && <PublicKundliPage />}
        {currentPage === "quick_calendar" && <QuickCalendarPage />}
        {currentPage === "calendar" && <BaggonaCalendarPage />}
        {currentPage === "doshas" && <KundliDoshasPage />}
        {currentPage === "astodaya_grahana" && <GuruShukraAstodayaGrahanaPage />}
        {currentPage === "gurukula" && <KundliGurukulaPage />}
        {currentPage === "guided_pooja" && <GuidedPoojaPage />}
        {currentPage === "pooja_estimate" && <PoojaEstimatePage />}
        {currentPage === "package_download" && <DevoteePackageDownloadPage />}
        {currentPage === "sandhyavandana" && <SandhyavandanaPage />}
        {currentPage === "karma_mandala" && <KarmaMandalaPage />}
        {currentPage === "consultation_generator" && (
          (isMasterOrSuperAdmin || role === "priest") ? <ConsultationGeneratorPage /> : <LoginPage />
        )}
        {currentPage === "omkar_desk" && <OmkarDeskPortalPage />}
        {currentPage === "poster" && (
          isMasterOrSuperAdmin ? <BaggonaPosterPage /> : <LoginPage />
        )}
        {currentPage === "hotel_qr" && (
          isMasterOrSuperAdmin ? <HotelTableQrPage /> : <LoginPage />
        )}
        {currentPage === "antaranga" && <AntarangadaSatyaPage />}
        {currentPage === "bhavishya_reels_studio" && <BhavishyaReelsStudioPage />}
        {currentPage === "janmaverse_studio" && <JanmaverseStudioPage />}
      </Layout>
    </ErrorBoundary>
  );
}
