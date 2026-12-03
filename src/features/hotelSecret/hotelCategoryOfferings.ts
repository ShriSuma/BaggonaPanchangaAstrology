import type { AntarangaLang } from "./antarangaService";

export type HotelOfferCategoryFilter = "all" | "consult" | "calendar" | "pdfs" | "express";

export interface CategoryDetailBlock {
  icon: string;
  categoryLabel: string;
  description: string;
}

export interface HotelCategoryOfferingsLocale {
  hubBadge: string;
  hubTitle: string;
  hubSubtitle: string;
  tabs: Record<HotelOfferCategoryFilter, string>;
  // Banner quick pills right below Free Reading
  quickStripTitle: string;
  quickPillConsult: string;
  quickPillCalendar: string;
  quickPillPdf: string;
  // Category 1: 20-Min Consultation Link (₹320)
  consultCatTag: string;
  consultBadge: string;
  consultTitle: string;
  consultSubtitle: string;
  consultOldPrice: string;
  consultPriceLabel: string;
  consultDetailsHeader: string;
  consultBreakdown: CategoryDetailBlock[];
  consultSelectBtn: string;
  consultSelectedBtn: string;
  // Category 2: 1-Month (30-Day) Calendar QR Code (₹300)
  calendarCatTag: string;
  calendarBadge: string;
  calendarTitle: string;
  calendarSubtitle: string;
  calendarOldPrice: string;
  calendarPriceLabel: string;
  calendarDetailsHeader: string;
  calendarBreakdown: CategoryDetailBlock[];
  calendarSelectBtn: string;
  calendarSelectedBtn: string;
  // Category 3: Complete PDF Dossiers (₹250 Current / ₹350 5-Year 25-Ch + Optional ₹100 Remedy)
  pdfCatTag: string;
  pdfCategoryHeader: string;
  currentTitle: string;
  currentSubtitle: string;
  currentSelectBtn: string;
  currentSelectedBtn: string;
  remedyAddonLabel: string;
  remedyAddonDesc: string;
  razorpayPayBtn: string;
  razorpayVerifyingMsg: string;
  // Category 4: Quick Standalone Samudrika & Prashna (Legacy reference)
  expressCatTag: string;
  expressCategoryHeader: string;
  expressCategorySubtitle: string;
  expressItems: Array<{
    mode: "hasta_samudrika" | "mukha_samudrika" | "prashna_shastra";
    icon: string;
    title: string;
    price: string;
    summary: string;
    cta: string;
  }>;
  // Unlocked Fulfillment Copy
  consultUnlockedHeader: string;
  consultUnlockedSub: string;
  consultOpenBtn: string;
  consultCopyBtn: string;
  consultCopiedBtn: string;
  consultWhatsappBtn: string;
  consultQrCaption: string;
  consultGeneratingMsg: string;
  consultErrorFallback: string;
  calendarUnlockedHeader: string;
  calendarUnlockedSub: string;
  calendarQrCaption: string;
  calendarOpenDailyBtn: string;
  calendarDownloadIcsBtn: string;
  calendarWhatsappBtn: string;
  calendarLegendGreen: string;
  calendarLegendYellow: string;
  calendarLegendRed: string;
}

const DATA: Record<AntarangaLang, HotelCategoryOfferingsLocale> = {
  kn: {
    hubBadge: "ವರ್ಗವಾರು ಸಂಪೂರ್ಣ ಸೇವೆಗಳು (Category-Wise Offerings)",
    hubTitle: "ನಿಮ್ಮ ಉಚಿತ ದರ್ಶನದ ಮುಂದಿನ ಹಂತವನ್ನು ಆಯ್ಕೆಮಾಡಿ",
    hubSubtitle:
      "ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ & ಜನ್ಮ ಕುಂಡಲಿ PDF (₹೨೫೦), ೨೫-ಅಧ್ಯಾಯ ೫-ವರ್ಷ ಮಹಾ ವರದಿ + ಜನ್ಮ ಕುಂಡಲಿ PDF (₹೩೫೦), ೧ ತಿಂಗಳ ಪಂಚಾಂಗ QR ಕೋಡ್ (₹೨೫೦), ಅಥವಾ ೨೦ ನಿಮಿಷಗಳ ಲೈವ್ ಸಮಾಲೋಚನಾ ಲಿಂಕ್ (₹೨೫೦) ಪಡೆಯಿರಿ. PDF ಜೊತೆಗೆ +₹೧೦೦ ಶ್ರೀ ಗೋಕರ್ಣ ಪರಿಹಾರ ಪಡೆಯಬಹುದು.",
    tabs: {
      all: "✨ ಎಲ್ಲಾ ವರ್ಗಗಳು",
      consult: "💬 ೨೦ ನಿಮಿಷ ಲಿಂಕ್ (₹೨೫೦)",
      calendar: "📅 ೧ ತಿಂಗಳ QR (₹೨೫೦)",
      pdfs: "📜 ಜಾತಕ PDF (₹೨೫೦/₹೩೫೦)",
      express: "✋🔮 ಹಸ್ತ / ಮುಖ / ಪ್ರಶ್ನ"
    },
    quickStripTitle: "ಮುಂದೆ ನಿಮಗೆ ಬೇಕಾದ ಸೇವೆಯನ್ನು ತಕ್ಷಣ ಆಯ್ಕೆಮಾಡಿ:",
    quickPillConsult: "💬 ೨೦ ನಿಮಿಷ ಲೈವ್ ಪ್ರಶ್ನೋತ್ತರ ಲಿಂಕ್ — ₹೨೫೦",
    quickPillCalendar: "📅 ೧ ತಿಂಗಳ (೩೦ ದಿನ) ಪಂಚಾಂಗ QR ಕೋಡ್ — ₹೨೫೦",
    quickPillPdf: "📜 ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ (₹೨೫೦) & ೨೫-ಅಧ್ಯಾಯ ೫-ವರ್ಷ PDF (₹೩೫೦)",
    consultCatTag: "ವರ್ಗ ೧ • ನೇರ ಪ್ರಶ್ನೋತ್ತರ ಸಮಾಲೋಚನೆ",
    consultBadge: "ಅತ್ಯಂತ ಜನಪ್ರಿಯ • ₹೨೫೦ ಮಾತ್ರ",
    consultTitle: "೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಲೈವ್ ಜ್ಯೋತಿಷ್ಯ ಸಮಾಲೋಚನಾ ಲಿಂಕ್",
    consultSubtitle:
      "ನಿಮ್ಮ ಜನ್ಮ ಕುಂಡಲಿಯ ಆಧಾರದಲ್ಲಿ ಯಾವುದೇ ಜೀವನ ಪ್ರಶ್ನೆಯನ್ನು ಕೇಳಿ, ತಕ್ಷಣ ದ್ವಿ-ಹಂತದ ವಿವರಣೆ ಹಾಗೂ ಧ್ವನಿ (Audio) ಉತ್ತರವನ್ನು ಪಡೆಯುವ ಖಾಸಗಿ ಲಿಂಕ್.",
    consultOldPrice: "₹೧,೦೦೦",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "ಈ ₹೨೫೦ ಲಿಂಕ್‌ನಲ್ಲಿ ನಿಮಗೆ ಸಿಗುವ ಸಂಪೂರ್ಣ ಸೌಲಭ್ಯಗಳು (ವರ್ಗವಾರು):",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "೧. ಅನುಕೂಲಕರ ೨೦ ನಿಮಿಷಗಳ ಟೈಮರ್",
        description:
          "ಲಿಂಕ್ ತೆರೆದ ತಕ್ಷಣ ಸಮಯ ಕಳೆಯುವುದಿಲ್ಲ — ಮೊದಲು ನಿಮ್ಮ ಪಂಚಾಂಗ ಪತ್ರಿಕೆ ಓದಿ, ನೀವು 'ಪ್ರಾರಂಭಿಸಿ' ಒತ್ತಿದಾಗ ಮಾತ್ರ ೨೦:೦೦ ನಿಮಿಷಗಳ ಕೌಂಟ್‌ಡೌನ್ ಶುರುವಾಗುತ್ತದೆ."
      },
      {
        icon: "💬",
        categoryLabel: "೨. ಎಲ್ಲಾ ಜೀವನ ಕ್ಷೇತ್ರಗಳ ಅನಿಯಮಿತ ಪ್ರಶ್ನೆಗಳು",
        description:
          "ಉದ್ಯೋಗ, ವ್ಯಾಪಾರ vs ನೌಕರಿ, ವಿವಾಹ & ಜೋಡಿ ಹೊಂದಾಣಿಕೆ, ಹಣಕಾಸು-ಸಾಲ, ಮನೆ/ವಾಹನ, ಆರೋಗ್ಯ, ವಿದೇಶ ಪ್ರಯಾಣ, ಕೋರ್ಟ್ ಹಾಗೂ ಮಕ್ಕಳ ಶಿಕ್ಷಣದ ಬಗ್ಗೆ ಮುಂದುವರಿದ ಪ್ರಶ್ನೆಗಳನ್ನು ಕೇಳಬಹುದು."
      },
      {
        icon: "🪐",
        categoryLabel: "೩. ನಿಖರ ಕುಂಡಲಿ + ಗೋಚಾರ + ದಶಾ ಗಣನೆ",
        description:
          "ನಿಮ್ಮ ನಿಖರ ಲಗ್ನ, ಚಂದ್ರ ರಾಶಿ, ನಕ್ಷತ್ರ, ಮಾಂದಿ, ಪ್ರಸ್ತುತ ಗೋಚಾರ ಮತ್ತು ವಿಂಶೋತ್ತರಿ ಮಹಾದಶಾ-ಭುಕ್ತಿಯ ಆಧಾರದ ಮೇಲೆ ೧೦೦% ವೈಯಕ್ತಿಕ ಉತ್ತರಗಳು."
      },
      {
        icon: "🔊",
        categoryLabel: "೪. ಧ್ವನಿ (Audio) ಆಲಿಕೆ & PDF ರಶೀದಿ",
        description:
          "ಪ್ರತಿ ಉತ್ತರವನ್ನು ೭ ಭಾಷೆಗಳಲ್ಲಿ ಧ್ವನಿ ಮೂಲಕ ಕೇಳಬಹುದು ಮತ್ತು ಸಮಾಲೋಚನೆಯ ನಂತರ ಸಂಪೂರ್ಣ ಪ್ರಶ್ನೋತ್ತರ PDF ಅನ್ನು ಉಚಿತವಾಗಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬಹುದು."
      }
    ],
    consultSelectBtn: "💬 ₹250 — ೨೦ ನಿಮಿಷ ಲಿಂಕ್ ಆಯ್ಕೆಮಾಡಿ",
    consultSelectedBtn: "✓ ₹250 ಲಿಂಕ್ ಆಯ್ಕೆಯಾಗಿದೆ — ಕೆಳಗೆ ಪಾವತಿಸಿ",
    calendarCatTag: "ವರ್ಗ ೨ • ೧ ತಿಂಗಳ ದೈನಂದಿನ ಪಂಚಾಂಗ ಸಬ್‌ಸ್ಕ್ರಿಪ್ಷನ್",
    calendarBadge: "೩೦ ದಿನಗಳ ಸಂಪೂರ್ಣ QR • ₹೨೫೦",
    calendarTitle: "೧ ತಿಂಗಳ (೩೦ ದಿನಗಳ) ವೈಯಕ್ತಿಕ ಪಂಚಾಂಗ QR ಕೋಡ್",
    calendarSubtitle:
      "ಪ್ರತಿದಿನ ಬೆಳಗ್ಗೆ ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರಕ್ಕೆ ತಕ್ಕಂತೆ ಇಂದಿನ ಶುಭ-ಅಶುಭ ಸಮಯ, ತಾರಾಬಲ, ಚಂದ್ರಬಲ ಮತ್ತು ಪಂಚಾಂಗವನ್ನು ತಿಳಿಸುವ ೩೦ ದಿನಗಳ ಸ್ಕ್ಯಾನೆಬಲ್ QR ಕೋಡ್.",
    calendarOldPrice: "₹೯೦೦",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "ಈ ೧ ತಿಂಗಳ (೩೦ ದಿನ) QR ಕೋಡ್‌ನಲ್ಲಿ ಏನೆಲ್ಲಾ ವಿವರಗಳಿರುತ್ತವೆ (ವರ್ಗವಾರು):",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "೧. ನಿತ್ಯ ೫-ಅಂಗ ಪಂಚಾಂಗ & ಕಾಲ ವಿವರ (ಬೆಳಗ್ಗೆ ೭:೦೦ ಅಲರ್ಟ್)",
        description:
          "ನಿಮ್ಮ ನಗರದ ನಿಖರ ಸೂರ್ಯೋದಯ/ಸೂರ್ಯಾಸ್ತ, ತಿಥಿ, ವಾರ, ನಕ್ಷತ್ರ, ಯೋಗ, ಕರಣ ಹಾಗೂ ರಾಹು ಕಾಲ, ಗುಳಿಕ ಕಾಲ, ಯಮಗಂಡ, ಅಭಿಜಿತ್ & ಅಮೃತ ಕಾಲದ ಸಮಯ."
      },
      {
        icon: "🟢",
        categoryLabel: "೨. ಹಸಿರು / ಹಳದಿ / ಕೆಂಪು ದೈನಂದಿನ ಶಕ್ತಿ ಬಣ್ಣಗಳು",
        description:
          "ನಿಮ್ಮ ಜನ್ಮ ನಕ್ಷತ್ರ-ರಾಶಿಯಿಂದ ಲೆಕ್ಕಹಾಕಿದ ತಾರಾಬಲ & ಚಂದ್ರಬಲ: 🟢 ಹಸಿರು = ಶುಭ ಕಾರ್ಯಗಳಿಗೆ ಉತ್ತಮ, 🟡 ಹಳದಿ = ಸಮತೋಲನ ದಿನ, 🔴 ಕೆಂಪು = ಚಂದ್ರಾಷ್ಟಮ/ಎಚ್ಚರಿಕೆ."
      },
      {
        icon: "🪔",
        categoryLabel: "೩. ವಿಶೇಷ ವ್ರತ, ಇಷ್ಟದೇವತಾ ಮಂತ್ರ & ಶುಭ ಬಣ್ಣ",
        description:
          "ಏಕಾದಶಿ, ಪ್ರದೋಷ, ಸಂಕಷ್ಟಹರ ಚತುರ್ಥಿ, ಅಮಾವಾಸ್ಯೆ-ಪೌರ್ಣಮಿ ಎಚ್ಚರಿಕೆ ಜೊತೆಗೆ ಪ್ರತಿದಿನದ ದೇವತೆ, ಬೀಜ ಮಂತ್ರ, ಶುಭ ಬಣ್ಣ ಮತ್ತು ಶುಭ ದಿಕ್ಕು."
      },
      {
        icon: "📲",
        categoryLabel: "೪. ಫೋನ್ ಕ್ಯಾಲೆಂಡರ್ ಸಿಂಕ್ & ಲೈವ್ /daily ಪೋರ್ಟಲ್",
        description:
          "ಒಮ್ಮೆ ಸ್ಕ್ಯಾನ್ ಮಾಡಿದರೆ ೩೦ ದಿನಗಳ ಅಲರ್ಟ್‌ಗಳು Google / Apple ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರುತ್ತವೆ + ಶ್ರೀರಾಮ್ ಪಂಡಿತ್ (9972339362) ಮಾರ್ಗದರ್ಶನದೊಂದಿಗೆ ನೇರ ವೆಬ್ ಲಿಂಕ್ ಲಭ್ಯ."
      }
    ],
    calendarSelectBtn: "📅 ₹250 — ೧ ತಿಂಗಳ QR ಕೋಡ್ ಆಯ್ಕೆಮಾಡಿ",
    calendarSelectedBtn: "✓ ₹250 QR ಕೋಡ್ ಆಯ್ಕೆಯಾಗಿದೆ — ಕೆಳಗೆ ಪಾವತಿಸಿ",
    pdfCatTag: "ವರ್ಗ ೩ • ಜನ್ಮ ಕುಂಡಲಿ, ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ & ೨೫-ಅಧ್ಯಾಯ ಮಹಾ PDF",
    pdfCategoryHeader: "ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ + ಜನ್ಮ ಕುಂಡಲಿ PDF (₹೨೫೦) & ಮುಂದಿನ ೫ ವರ್ಷಗಳ ೨೫-ಅಧ್ಯಾಯ ಮಹಾ ವರದಿ (₹೩೫೦)",
    currentTitle: "ಪ್ರಸ್ತುತ ಜೀವನ ಸ್ಥಿತಿ & ಜನ್ಮ ಕುಂಡಲಿ PDF",
    currentSubtitle: "ಪ್ರಸ್ತುತ ನಿಮ್ಮ ಜೀವನದಲ್ಲಿ ಏನಾಗುತ್ತಿದೆ (ದಶಾ-ಭುಕ್ತಿ, ಶನಿ-ಗುರು ಗೋಚಾರ, ತಾರಾಬಲ & ವರ್ಷ-೧ ಫಲ) + ಅಧಿಕೃತ ಬಗ್ಗೋಣ ಜನ್ಮ ಕುಂಡಲಿ PDF.",
    currentSelectBtn: "📜 ₹250 — ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ & ಕುಂಡಲಿ ಆಯ್ಕೆಮಾಡಿ",
    currentSelectedBtn: "✓ ₹250 ಪ್ರಸ್ತುತ ಸ್ಥಿತಿ + ಕುಂಡಲಿ ಆಯ್ಕೆಯಾಗಿದೆ",
    remedyAddonLabel: "🪔 +₹100 ಶ್ರೀ ಕ್ಷೇತ್ರ ಗೋಕರ್ಣ ಪರಿಹಾರ & ಮಂತ್ರ PDF ಸೇರಿಸಿ",
    remedyAddonDesc: "ನಿಮ್ಮ ಗ್ರಹ ದೋಷ ನಿವಾರಣೆಗೆ ನಿರ್ದಿಷ್ಟ ದೇವಸ್ಥಾನ ಸೇವೆ, ಜಪ ಮಂತ್ರ & ಪರಿಹಾರ ವಿಧಿ PDF (+₹100 ಹೆಚ್ಚುವರಿ).",
    razorpayPayBtn: "💳 Razorpay ಮೂಲಕ ತಕ್ಷಣ ₹{amount} ಪಾವತಿಸಿ (UPI / GPay / Card)",
    razorpayVerifyingMsg: "⏳ ನಿಮ್ಮ ಪಾವತಿ ಸುರಕ್ಷಿತವಾಗಿ ದೃಢೀಕರಿಸಲಾಗುತ್ತಿದೆ...",
    expressCatTag: "ವರ್ಗ ೪ • ತತ್‌ಕ್ಷಣ ಹಸ್ತ, ಮುಖ & ಪ್ರಶ್ನ ಸೇವೆಗಳು",
    expressCategoryHeader: "ಹಸ್ತ ಸಾಮುದ್ರಿಕ, ಮುಖ ಸಾಮುದ್ರಿಕ & ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ (ಮೊದಲ ೨ ಫಲ ಉಚಿತ)",
    expressCategorySubtitle: "ಮೇಲಿನ ಯಾವುದೇ ವಿಭಾಗಕ್ಕೆ ತಕ್ಷಣ ಬದಲಿಸಿ ಉಚಿತ ಪ್ರಿವ್ಯೂ ಹಾಗೂ ಪ್ರತ್ಯೇಕ PDF ಪಡೆಯಿರಿ:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "ಹಸ್ತ ಸಾಮುದ್ರಿಕ PDF",
        price: "₹150",
        summary: "ಸಪ್ತ ಪರ್ವತ, ಪಂಚ ರೇಖೆ & ವಿವಾಹ ರೇಖೆ (ಮೊದಲ ೨ ಫಲ ಉಚಿತ)",
        cta: "ಹಸ್ತ ಪರೀಕ್ಷೆ ತೆರೆಯಿರಿ →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "ಮುಖ ಸಾಮುದ್ರಿಕ PDF",
        price: "₹150",
        summary: "ಲಲಾಟ ರೇಖೆ, ತೇಜಸ್ಸು & ೧೦೦-ವರ್ಷ ಚಕ್ರ (ಮೊದಲ ೨ ಫಲ ಉಚಿತ)",
        cta: "ಮುಖ ಪರೀಕ್ಷೆ ತೆರೆಯಿರಿ →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ PDF",
        price: "₹200",
        summary: "೧–೧೦೮ ತಾಜಿಕ ಪ್ರಶ್ನೆ & ತತ್‌ಕ್ಷಣ ಕಾಲ ನಿರ್ಣಯ (ಮೊದಲ ೨ ಉತ್ತರ ಉಚಿತ)",
        cta: "ಪ್ರಶ್ನ ಶಾಸ್ತ್ರ ತೆರೆಯಿರಿ →"
      }
    ],
    consultUnlockedHeader: "🎉 ನಿಮ್ಮ ₹೨೫೦ — ೨೦ ನಿಮಿಷಗಳ ಖಾಸಗಿ ಸಮಾಲೋಚನಾ ಲಿಂಕ್ ಸಿದ್ಧವಾಗಿದೆ!",
    consultUnlockedSub:
      "ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ ನಿಮ್ಮ ಲೈವ್ ಸಮಾಲೋಚನೆ ತೆರೆಯಿರಿ, ಅಥವಾ ಲಿಂಕ್ ನಕಲಿಸಿ / WhatsApp ಗೆ ಕಳುಹಿಸಿ (ನೀವು 'ಪ್ರಾರಂಭಿಸಿ' ಒತ್ತುವವರೆಗೂ ೨೦:೦೦ ಟೈಮರ್ ಶುರುವಾಗುವುದಿಲ್ಲ).",
    consultOpenBtn: "💬 ೨೦ ನಿಮಿಷಗಳ ಲೈವ್ ಸಮಾಲೋಚನೆ ತೆರೆಯಿರಿ →",
    consultCopyBtn: "📋 ಲಿಂಕ್ ಕಾಪಿ ಮಾಡಿ",
    consultCopiedBtn: "✓ ಲಿಂಕ್ ಕಾಪಿಯಾಗಿದೆ",
    consultWhatsappBtn: "📲 WhatsApp ಗೆ ಲಿಂಕ್ ಕಳುಹಿಸಿ",
    consultQrCaption: "ಬೇರೆ ಫೋನ್‌ನಲ್ಲಿ ತೆರೆಯಲು ಈ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ",
    consultGeneratingMsg: "⏳ ನಿಮ್ಮ ಖಾಸಗಿ ೨೦ ನಿಮಿಷಗಳ ಸಮಾಲೋಚನಾ ಲಿಂಕ್ ಸಿದ್ಧವಾಗುತ್ತಿದೆ...",
    consultErrorFallback: "ಲಿಂಕ್ ರಚನೆಯಲ್ಲಿ ವಿಳಂಬವಾಯಿತು. ದಯವಿಟ್ಟು ಪುನಃ ಪ್ರಯತ್ನಿಸಿ.",
    calendarUnlockedHeader: "📅 ನಿಮ್ಮ ₹೨೫೦ — ೧ ತಿಂಗಳ (೩೦ ದಿನ) ವೈಯಕ್ತಿಕ ಪಂಚಾಂಗ QR ಕೋಡ್ ಸಿದ್ಧ!",
    calendarUnlockedSub:
      "ನಿಮ್ಮ ಫೋನ್ ಕ್ಯಾಮೆರಾ ಅಥವಾ Google Lens ನಿಂದ ಈ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಮುಂದಿನ ೩೦ ದಿನಗಳ ಪಂಚಾಂಗವನ್ನು ನೇರ ಕ್ಯಾಲೆಂಡರ್‌ಗೆ ಸೇರಿಸಿ.",
    calendarQrCaption: "೩೦ ದಿನಗಳ ಪಂಚಾಂಗ & ಶುಭ ಮುಹೂರ್ತ QR",
    calendarOpenDailyBtn: "🌅 ೩೦ ದಿನಗಳ ಲೈವ್ ವೆಬ್ ದರ್ಶನ ತೆರೆಯಿರಿ →",
    calendarDownloadIcsBtn: "📥 ೩೦ ದಿನಗಳ ಕ್ಯಾಲೆಂಡರ್ (.ics) ಡೌನ್‌ಲೋಡ್",
    calendarWhatsappBtn: "📲 WhatsApp ನಲ್ಲಿ ೧ ತಿಂಗಳ ಲಿಂಕ್ ಉಳಿಸಿ",
    calendarLegendGreen: "🟢 ಹಸಿರು: ಉತ್ತಮ ಶುಭ ಶಕ್ತಿ",
    calendarLegendYellow: "🟡 ಹಳದಿ: ಸಮತೋಲನ ದಿನ",
    calendarLegendRed: "🔴 ಕೆಂಪು: ಚಂದ್ರಾಷ್ಟಮ/ಜಾಗರೂಕತೆ"
  },
  en: {
    hubBadge: "Category-Wise Complete Services",
    hubTitle: "Choose Your Next Step Beyond the Free Reading",
    hubSubtitle:
      "Unlock Current Situation + Janma Kundali PDF (₹250), 25-Chapter 5-Year Master + Kundali PDF (₹350), 1-Month Personal Calendar QR Code (₹250), or 20-Minute Live Astrologer Consultation Link (₹250). Optional +₹100 Sacred Remedy with PDFs.",
    tabs: {
      all: "✨ All Categories",
      consult: "💬 20-Min Link (₹250)",
      calendar: "📅 1-Month QR (₹250)",
      pdfs: "📜 Kundali PDFs (₹250/₹350)",
      express: "✋🔮 Palm / Face / Prashna"
    },
    quickStripTitle: "Quick Jump to Any Category:",
    quickPillConsult: "💬 20-Min Private Consultation Link — ₹250",
    quickPillCalendar: "📅 1-Month (30-Day) Panchanga QR Code — ₹250",
    quickPillPdf: "📜 Current (₹250) & 25-Ch 5-Year + Kundali PDFs (₹350)",
    consultCatTag: "Category 1 • Live Interactive Q&A Session",
    consultBadge: "POPULAR • ₹250 ONLY",
    consultTitle: "20-Minute Private Astrologer Consultation Link",
    consultSubtitle:
      "Get a personal private consultation link powered by your exact birth chart where you can ask any life question, ask follow-ups, and listen to audio answers.",
    consultOldPrice: "₹1,000",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "What This ₹250 20-Minute Link Gives You (Category-Wise):",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "1. On-Demand 20:00 Timer (Zero Time Wasted)",
        description:
          "Stays in Pending mode while you review your free Patrika summary. Your 20-minute countdown begins ONLY when you tap 'Start Consultation'."
      },
      {
        icon: "💬",
        categoryLabel: "2. Unlimited Questions Across All Life Categories",
        description:
          "Ask freely about Career & Promotions, Business vs Job, Marriage & Compatibility, Wealth & Debt, Property/Vehicles, Health, Foreign Settlement, Court & Education — including follow-up questions."
      },
      {
        icon: "🪐",
        categoryLabel: "3. Authentic Natal Chart + Gochara + Dasha Timing",
        description:
          "Every answer is computed from your verified Lagna, Moon Rashi, Nakshatra, Maandi, current planetary transits, and Vimshottari Mahadasha-Bhukti."
      },
      {
        icon: "🔊",
        categoryLabel: "4. Voice Audio Answers & Printable Q&A PDF",
        description:
          "Hear natural voice playback in all 7 Indian languages for every reply, and download your full Q&A session transcript PDF afterwards."
      }
    ],
    consultSelectBtn: "💬 Select ₹250 — 20-Minute Live Link",
    consultSelectedBtn: "✓ ₹250 Live Link Selected — Pay Below",
    calendarCatTag: "Category 2 • One-Month Personal Daily Panchanga Subscription",
    calendarBadge: "FULL 30-DAY QR • ₹250",
    calendarTitle: "1-Month (30-Day) Personal Daily Panchanga QR Code",
    calendarSubtitle:
      "One scannable QR code tailored to your Janma Nakshatra & city that delivers complete daily Panchanga, personal auspicious color coding, and morning reminders for the next 30 days.",
    calendarOldPrice: "₹900",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "All Details Included Inside Your 1-Month QR Code (Category-Wise):",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "1. Daily 5-Anga Panchanga & Exact Timings (7:00 AM Alert)",
        description:
          "Daily Tithi, Vara, Nakshatra, Yoga, Karana, city-accurate Sunrise/Sunset, plus IST Rahu Kaala, Gulika Kaala, Yamaganda, Abhijit Muhurta & Amrita Kaala."
      },
      {
        icon: "🟢",
        categoryLabel: "2. Green / Yellow / Red Personal Energy Classification",
        description:
          "Computed daily from your birth Nakshatra Tara Bala & Chandra Bala: 🟢 Green = High-Energy Auspicious Days, 🟡 Yellow = Steady Balanced Days, 🔴 Red = Chandrashtama / Caution Days."
      },
      {
        icon: "🪔",
        categoryLabel: "3. Vrata Alerts, Daily Mantra, Lucky Color & Direction",
        description:
          "Automatic Ekadashi, Pradosha, Sankashti, Amavasya/Purnima reminders along with that day's presiding Deity, Beeja Mantra, lucky color, and lucky direction."
      },
      {
        icon: "📲",
        categoryLabel: "4. 1-Scan Phone Calendar Import + Live /daily Web Portal",
        description:
          "Scan once to import 30 personalized days into Google or Apple Calendar (.ics) plus instant web access to Daily Darshana & direct Shreeram Pandit (9972339362) support."
      }
    ],
    calendarSelectBtn: "📅 Select ₹250 — 1-Month (30-Day) QR Code",
    calendarSelectedBtn: "✓ ₹250 1-Month QR Selected — Pay Below",
    pdfCatTag: "Category 3 • Janma Kundali, Current Situation & 5-Year 25-Chapter PDFs",
    pdfCategoryHeader: "Current Situation + Janma Kundali PDF (₹250) & Next 5 Years 25-Chapter + Kundali PDF (₹350)",
    currentTitle: "Currently What Is Happening + Janma Kundali PDF",
    currentSubtitle: "Detailed Present Mahadasha-Bhukti, live Shani/Guru Gochara transits, today's turning points & complete Baggona Janma Kundali PDF.",
    currentSelectBtn: "📜 Select ₹250 — Current Situation + Kundali PDF",
    currentSelectedBtn: "✓ ₹250 Current Situation + Kundali Selected",
    remedyAddonLabel: "🪔 +₹100 Add Sacred Gokarna Remedy & Mantra Dossier PDF",
    remedyAddonDesc: "Get specific dosha remedies, mantra japa, and temple parihara guidance (+₹100 optional add-on).",
    razorpayPayBtn: "💳 Pay ₹{amount} via Razorpay (UPI / GPay / PhonePe / Card)",
    razorpayVerifyingMsg: "⏳ Verifying your Razorpay payment signature securely...",
    expressCatTag: "Category 4 • Instant Palm, Face & Horary Quick Readings",
    expressCategoryHeader: "Hasta Samudrika, Mukha Samudrika & Prashna Shastra (First 2 Insights Free)",
    expressCategorySubtitle: "Switch straight to any standalone quick analysis and unlock its dedicated PDF:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "Hasta Samudrika PDF",
        price: "₹150",
        summary: "7 Mounts, 5 Primary Lines, Marriage Line & Remedy (First 2 Free)",
        cta: "Open Palm Reading →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "Mukha Samudrika PDF",
        price: "₹150",
        summary: "7 Forehead Lines, Vertical Thirds & Aura Archetype (First 2 Free)",
        cta: "Open Face Reading →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "Prashna Shastra PDF",
        price: "₹200",
        summary: "KP 1–108 Horary Seed, Tajika Yogas & Exact Timing (First 2 Free)",
        cta: "Open Prashna Oracle →"
      }
    ],
    consultUnlockedHeader: "🎉 Your ₹250 — 20-Minute Private Consultation Link Is Unlocked!",
    consultUnlockedSub:
      "Tap below to enter your private consultation sanctum, or copy / WhatsApp the link for later (your 20:00 timer starts ONLY when you tap Start Inside).",
    consultOpenBtn: "💬 Open My 20-Minute Consultation Link →",
    consultCopyBtn: "📋 Copy Live Link",
    consultCopiedBtn: "✓ Link Copied",
    consultWhatsappBtn: "📲 Send Link to WhatsApp",
    consultQrCaption: "Scan QR to open on another phone",
    consultGeneratingMsg: "⏳ Preparing your private 20-minute consultation link...",
    consultErrorFallback: "Could not initialize consultation link automatically. Please retry.",
    calendarUnlockedHeader: "📅 Your ₹250 — 1-Month (30-Day) Personal Panchanga QR Code Is Ready!",
    calendarUnlockedSub:
      "Scan this QR code with your smartphone Camera / Google Lens or tap below to sync all 30 personalized days directly into your Calendar.",
    calendarQrCaption: "30-Day Personal Panchanga & Muhurta QR",
    calendarOpenDailyBtn: "🌅 Open 30-Day Daily Darshana Web View →",
    calendarDownloadIcsBtn: "📥 Download 30-Day Calendar (.ics)",
    calendarWhatsappBtn: "📲 Save 1-Month Link on WhatsApp",
    calendarLegendGreen: "🟢 Green: High Energy / Auspicious",
    calendarLegendYellow: "🟡 Yellow: Balanced Routine",
    calendarLegendRed: "🔴 Red: Caution / Chandrashtama"
  },
  hi: {
    hubBadge: "श्रेणीवार संपूर्ण सेवाएं (Category-Wise Offerings)",
    hubTitle: "अपने निःशुल्क दर्शन के बाद अगला चरण चुनें",
    hubSubtitle:
      "वर्तमान स्थिति + जन्म कुंडली PDF (₹250), 25-अध्याय 5-वर्षीय महा रिपोर्ट + कुंडली PDF (₹350), 1-माह पंचांग QR कोड (₹250), या 20-मिनट लाइव परामर्श लिंक (₹250) प्राप्त करें। PDF के साथ +₹100 में विशेष उपाय जोड़ सकते हैं।",
    tabs: {
      all: "✨ सभी श्रेणियाँ",
      consult: "💬 20-मिनट लिंक (₹250)",
      calendar: "📅 1-माह QR (₹250)",
      pdfs: "📜 कुंडली PDF (₹250/₹350)",
      express: "✋🔮 हस्त / मुख / प्रश्न"
    },
    quickStripTitle: "सीधे अपनी आवश्यक श्रेणी चुनें:",
    quickPillConsult: "💬 20-मिनट लाइव प्रश्नोत्तर लिंक — ₹250",
    quickPillCalendar: "📅 1-माह (30 दिन) पंचांग QR कोड — ₹250",
    quickPillPdf: "📜 वर्तमान (₹250) व 25-अध्याय 5-वर्षीय PDF (₹350)",
    consultCatTag: "श्रेणी 1 • लाइव प्रश्नोत्तर ज्योतिष परामर्श",
    consultBadge: "लोकप्रिय • मात्र ₹250",
    consultTitle: "20-मिनट का निजी लाइव वैदिक परामर्श लिंक",
    consultSubtitle:
      "आपकी सटीक जन्मकुंडली पर आधारित एक निजी परामर्श लिंक जहाँ आप जीवन से जुड़े कोई भी प्रश्न और अनुवर्ती सवाल पूछकर ऑडियो उत्तर सुन सकते हैं।",
    consultOldPrice: "₹1,000",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "इस ₹250 के 20-मिनट लिंक में आपको क्या-क्या मिलेगा (श्रेणीवार):",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "1. सुविधानुसार 20:00 टाइमर (तुरंत शुरू नहीं होता)",
        description:
          "लिंक खोलते ही टाइमर शुरू नहीं होता — पहले अपनी पंचांग पत्रिका पढ़ें, जब आप 'शुरू करें' दबाएंगे तभी 20 मिनट की गिनती आरंभ होगी।"
      },
      {
        icon: "💬",
        categoryLabel: "2. जीवन के हर क्षेत्र पर असीमित प्रश्न",
        description:
          "करियर व पदोन्नति, व्यापार बनाम नौकरी, विवाह व मिलान, धन-कर्ज, संपत्ति/वाहन, स्वास्थ्य, विदेश यात्रा, कानूनी मामले एवं संतान/शिक्षा पर सवाल पूछें।"
      },
      {
        icon: "🪐",
        categoryLabel: "3. वास्तविक कुंडली + गोचर + महादशा गणना",
        description:
          "आपके लग्न, चंद्र राशि, नक्षत्र, मांदी, वर्तमान गोचर और विंशोत्तरी महादशा-भुक्ति से 100% सटीक उत्तर।"
      },
      {
        icon: "🔊",
        categoryLabel: "4. 7-भाषा वॉइस ऑडियो व प्रश्नोत्तर PDF",
        description:
          "हर उत्तर को प्राकृतिक आवाज़ में सुनें और सत्र के बाद संपूर्ण प्रश्नोत्तर की प्रिंटेबल PDF सहेजें।"
      }
    ],
    consultSelectBtn: "💬 ₹250 चुनें — 20-मिनट लाइव लिंक",
    consultSelectedBtn: "✓ ₹250 लिंक चयनित — नीचे भुगतान करें",
    calendarCatTag: "श्रेणी 2 • 1-माह व्यक्तिगत दैनिक पंचांग सदस्यता",
    calendarBadge: "पूर्ण 30-दिन QR • ₹250",
    calendarTitle: "1 माह (30 दिन) का व्यक्तिगत दैनिक पंचांग QR कोड",
    calendarSubtitle:
      "आपके जन्म नक्षत्र व शहर के अनुसार तैयार स्कैनेबल QR कोड जो अगले 30 दिनों का दैनिक पंचांग, शुभ-अशुभ रंग और सुबह का अलर्ट देता है।",
    calendarOldPrice: "₹900",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "इस 1-माह (30 दिन) के QR कोड में शामिल सभी विवरण (श्रेणीवार):",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "1. दैनिक पंचांग व सटीक काल (प्रातः 7:00 बजे अलर्ट)",
        description:
          "दैनिक तिथि, वार, नक्षत्र, योग, करण, सूर्योदय/सूर्यास्त तथा IST राहु काल, गुलिक काल, यमगंड, अभिजीत व अमृत काल।"
      },
      {
        icon: "🟢",
        categoryLabel: "2. हरा / पीला / लाल व्यक्तिगत ऊर्जा वर्गीकरण",
        description:
          "आपके नक्षत्र के ताराबल व चंद्रबल से गणना: 🟢 हरा = अत्यंत शुभ कार्य दिवस, 🟡 पीला = सामान्य संतुलित दिन, 🔴 लाल = चंद्र अष्टम/सावधानी दिवस।"
      },
      {
        icon: "🪔",
        categoryLabel: "3. विशेष व्रत, इष्ट मंत्र, शुभ रंग व दिशा",
        description:
          "एकादशी, प्रदोष, संकष्टी, अमावस्या-पूर्णिमा सूचना के साथ दैनिक देवता, बीज मंत्र, शुभ रंग व दिशा।"
      },
      {
        icon: "📲",
        categoryLabel: "4. 1-स्कैन कैलेंडर सिंक व लाइव /daily पोर्टल",
        description:
          "एक स्कैन में 30 दिनों का कैलेंडर Google / Apple Calendar (.ics) में जोड़ें तथा श्रीराम पंडित (9972339362) सहायता पाएं।"
      }
    ],
    calendarSelectBtn: "📅 ₹250 चुनें — 1-माह (30-दिन) QR कोड",
    calendarSelectedBtn: "✓ ₹250 QR कोड चयनित — नीचे भुगतान करें",
    pdfCatTag: "श्रेणी 3 • जन्मकुंडली, वर्तमान स्थिति व 25-अध्याय PDF",
    pdfCategoryHeader: "वर्तमान स्थिति + जन्मकुंडली PDF (₹250) व 25-अध्याय 5-वर्षीय रिपोर्ट (₹350)",
    currentTitle: "वर्तमान जीवन स्थिति एवं जन्म कुंडली PDF",
    currentSubtitle: "वर्तमान महादशा-भुक्ति, शनि-गुरु गोचर प्रभाव व आपकी संपूर्ण बग्गोण जन्म कुंडली PDF।",
    currentSelectBtn: "📜 ₹250 चुनें — वर्तमान स्थिति + कुंडली PDF",
    currentSelectedBtn: "✓ ₹250 वर्तमान स्थिति + कुंडली चयनित",
    remedyAddonLabel: "🪔 +₹100 में पवित्र गोकर्ण उपाय व मंत्र PDF जोड़ें",
    remedyAddonDesc: "दोष निवारण हेतु विशेष मंत्र जप व मंदिर परिहार विधि PDF (+₹100 अतिरिक्त)।",
    razorpayPayBtn: "💳 Razorpay से ₹{amount} तुरंत भुगतान करें (UPI / कार्ड)",
    razorpayVerifyingMsg: "⏳ Razorpay भुगतान की सुरक्षा जांच हो रही है...",
    expressCatTag: "श्रेणी 4 • त्वरित हस्त, मुख व प्रश्न शास्त्र",
    expressCategoryHeader: "हस्त सामुद्रिक, मुख सामुद्रिक व प्रश्न शास्त्र (प्रथम 2 फल मुफ़्त)",
    expressCategorySubtitle: "किसी भी त्वरित सेवा पर जाकर मुफ़्त झलक व पृथक PDF प्राप्त करें:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "हस्त सामुद्रिक PDF",
        price: "₹150",
        summary: "७ पर्वत, ५ रेखाएं व विवाह संकेत (प्रथम 2 फल मुफ़्त)",
        cta: "हस्त परीक्षा खोलें →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "मुख सामुद्रिक PDF",
        price: "₹150",
        summary: "ललाट रेखा, तेज व 100-वर्ष चक्र (प्रथम 2 फल मुफ़्त)",
        cta: "मुख परीक्षा खोलें →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "प्रश्न शास्त्र PDF",
        price: "₹200",
        summary: "१–१०८ ताजिक प्रश्न व समय निर्णय (प्रथम 2 उत्तर मुफ़्त)",
        cta: "प्रश्न शास्त्र खोलें →"
      }
    ],
    consultUnlockedHeader: "🎉 आपका ₹250 — 20-मिनट का निजी परामर्श लिंक तैयार है!",
    consultUnlockedSub:
      "नीचे दिए बटन से अपना परामर्श कक्ष खोलें, या लिंक कॉपी / WhatsApp करें (जब तक आप 'शुरू करें' नहीं दबाते तब तक 20:00 टाइमर चालू नहीं होगा)।",
    consultOpenBtn: "💬 मेरा 20-मिनट लाइव परामर्श लिंक खोलें →",
    consultCopyBtn: "📋 लिंक कॉपी करें",
    consultCopiedBtn: "✓ लिंक कॉपी हो गया",
    consultWhatsappBtn: "📲 WhatsApp पर लिंक भेजें",
    consultQrCaption: "दूसरे फोन पर खोलने के लिए स्कैन करें",
    consultGeneratingMsg: "⏳ आपका निजी 20-मिनट परामर्श लिंक तैयार हो रहा है...",
    consultErrorFallback: "लिंक बनाने में देरी हुई, कृपया पुनः प्रयास करें।",
    calendarUnlockedHeader: "📅 आपका ₹250 — 1 माह (30 दिन) का पंचांग QR कोड तैयार है!",
    calendarUnlockedSub:
      "अपने मोबाइल कैमरा / Google Lens से QR स्कैन करें या नीचे क्लिक कर 30 दिनों का कैलेंडर सिंक करें।",
    calendarQrCaption: "30-दिवसीय पंचांग व शुभ मुहूर्त QR",
    calendarOpenDailyBtn: "🌅 30-दिवसीय दैनिक दर्शन वेब पोर्टल खोलें →",
    calendarDownloadIcsBtn: "📥 30-दिन कैलेंडर (.ics) डाउनलोड करें",
    calendarWhatsappBtn: "📲 WhatsApp पर 1-माह लिंक सहेजें",
    calendarLegendGreen: "🟢 हरा: शुभ व उच्च ऊर्जा",
    calendarLegendYellow: "🟡 पीला: संतुलित सामान्य दिन",
    calendarLegendRed: "🔴 लाल: चंद्र अष्टम / सावधानी"
  },
  te: {
    hubBadge: "విభాగాల వారీగా పూర్తి సేవలు (Category-Wise Offerings)",
    hubTitle: "మీ ఉచిత ఫలితం తర్వాత తదుపరి విభాగాన్ని ఎంచుకోండి",
    hubSubtitle:
      "ప్రస్తుత పరిస్థితి + జన్మ కుండలి PDF (₹250), 25-అధ్యాయాల 5-సంవత్సరాల మహా రిపోర్ట్ + కుండలి PDF (₹350), 1-నెల పంచాంగం QR కోడ్ (₹250), లేదా 20 నిమిషాల లైవ్ లింక్ (₹250) పొందండి. PDF లతో +₹100 పరిహార PDF జోడించవచ్చు.",
    tabs: {
      all: "✨ అన్ని విభాగాలు",
      consult: "💬 20 నిమిషాల లింక్ (₹250)",
      calendar: "📅 1 నెల QR కోడ్ (₹250)",
      pdfs: "📜 జాతక PDF (₹250/₹350)",
      express: "✋🔮 హస్త / ముఖ / ప్రశ్న"
    },
    quickStripTitle: "మీకు కావలసిన విభాగాన్ని వెంటనే ఎంచుకోండి:",
    quickPillConsult: "💬 20 నిమిషాల లైవ్ ప్రశ్నోత్తర లింక్ — ₹250",
    quickPillCalendar: "📅 1 నెల (30 రోజులు) పంచాంగం QR కోడ్ — ₹250",
    quickPillPdf: "📜 ప్రస్తుత (₹250) & 25-అధ్యాయాల 5-సం॥ PDF (₹350)",
    consultCatTag: "విభాగం 1 • లైవ్ వ్యక్తిగత జ్యోతిష్య సంప్రదింపు",
    consultBadge: "ప్రత్యేకమైనది • ₹250 మాత్రమే",
    consultTitle: "20 నిమిషాల వ్యక్తిగత లైవ్ జ్యోతిష్య సంప్రదింపు లింక్",
    consultSubtitle:
      "మీ ఖచ్చితమైన జన్మ కుండలి ఆధారంగా జీవితంలోని ఏ ప్రశ్నైనా అడిగి, తక్షణ వివరణ & వాయిస్ ఆడియో సమాధానాలు పొందే ప్రైవేట్ లింక్.",
    consultOldPrice: "₹1,000",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "ఈ ₹250 — 20 నిమిషాల లింక్ ద్వారా మీకు లభించే పూర్తి వివరాలు:",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "1. మీ సౌలభ్యం మేరకు 20:00 టైమర్",
        description:
          "లింక్ ఓపెన్ చేసిన వెంటనే టైమర్ ప్రారంభం కాదు — ముందుగా మీ పంచాంగ పత్రిక చదివి, మీరు 'ప్రారంభించు' నొక్కినప్పుడే 20 నిమిషాల కౌంట్‌డౌన్ మొదలవుతుంది."
      },
      {
        icon: "💬",
        categoryLabel: "2. అన్ని జీవిత రంగాలపై అపరిమిత ప్రశ్నలు",
        description:
          "ఉద్యోగం, వ్యాపారం vs నౌకరీ, వివాహం & జాతక పొంతన, ధనం-అప్పులు, ఆస్తి/వాహనం, ఆరోగ్యం, విదేశీ ప్రయాణం, కోర్టు మరియు పిల్లల చదువుపై సందేహాలు అడగండి."
      },
      {
        icon: "🪐",
        categoryLabel: "3. నిజమైన కుండలి + గోచారం + దశ గణన",
        description:
          "మీ లగ్నం, చంద్ర రాశి, నక్షత్రం, మాంది, గోచారం మరియు వింశోత్తరి మహాదశ-భుక్తి ఆధారంగా 100% ఖచ్చితమైన సమాధానాలు."
      },
      {
        icon: "🔊",
        categoryLabel: "4. 7 భాషల ఆడియో & పూర్తి Q&A PDF",
        description:
          "ప్రతి సమాధానాన్ని సహజమైన వాయిస్ ఆడియోలో వినవచ్చు మరియు సంప్రదింపు అనంతరం పూర్తి Q&A ట్రాన్స్‌క్రిప్ట్ PDF డౌన్‌లోడ్ చేసుకోవచ్చు."
      }
    ],
    consultSelectBtn: "💬 ₹250 — 20 నిమిషాల లింక్ ఎంచుకోండి",
    consultSelectedBtn: "✓ ₹250 లింక్ ఎంచుకోబడింది — క్రింద చెల్లించండి",
    calendarCatTag: "విభాగం 2 • 1 నెల వ్యక్తిగత పంచాంగ క్యాలెండర్ QR",
    calendarBadge: "30 రోజుల పూర్తి QR • ₹250",
    calendarTitle: "1 నెల (30 రోజుల) వ్యక్తిగత దైనందిన పంచాంగం QR కోడ్",
    calendarSubtitle:
      "మీ జన్మ నక్షత్రం & నగరానికి తగినట్లు తయారు చేసిన 30 రోజుల స్కానబుల్ QR కోడ్ — రోజువారీ పంచాంగం, శుభ-అశుభ రంగులు మరియు ఉదయ అలర్ట్‌లు అందిస్తుంది.",
    calendarOldPrice: "₹900",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "ఈ 1 నెల (30 రోజుల) QR కోడ్‌లో ఉండే పూర్తి వివరాలు:",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "1. నిత్య పంచాంగం & శుభ-అశుభ కాలాలు (ఉదయం 7:00 అలర్ట్)",
        description:
          "తిథి, వారం, నక్షత్రం, యోగం, కరణం, సూర్యోదయ/సూర్యాస్త సమయాలు, రాహు కాలం, గుళిక కాలం, యమగండం, అభిజిత్ & అమృత ఘడియలు."
      },
      {
        icon: "🟢",
        categoryLabel: "2. ఆకుపచ్చ / పసుపు / ఎరుపు వ్యక్తిగత శక్తి రోజులు",
        description:
          "మీ జన్మ నక్షత్ర తారాబలం & చంద్రబలం ప్రకారం: 🟢 ఆకుపచ్చ = అత్యంత శుభదినం, 🟡 పసుపు = సమతుల్య దినం, 🔴 ఎరుపు = చంద్రాష్టమ/జాగ్రత్త."
      },
      {
        icon: "🪔",
        categoryLabel: "3. ప్రత్యేక వ్రతాలు, ఇష్టదైవ మంత్రం & శుభ రంగు",
        description:
          "ఏకాదశి, ప్రదోషం, సంకష్టహర చతుర్థి, అమావాస్య-పౌర్ణమి వివరాలతో పాటు రోజువారీ దైవం, బీజ మంత్రం, శుభ రంగు & దిశ."
      },
      {
        icon: "📲",
        categoryLabel: "4. 1-స్కాన్ క్యాలెండర్ సింక్ & లైవ్ /daily పోర్టల్",
        description:
          "ఒక్కసారి స్కాన్ చేస్తే 30 రోజుల అలర్ట్‌లు Google / Apple క్యాలెండర్ (.ics) లోకి చేరుతాయి మరియు శ్రీరామ్ పండిత్ (9972339362) వెబ్ లింక్ లభిస్తుంది."
      }
    ],
    calendarSelectBtn: "📅 ₹250 — 1 నెల QR కోడ్ ఎంచుకోండి",
    calendarSelectedBtn: "✓ ₹250 QR కోడ్ ఎంచుకోబడింది — క్రింద చెల్లించండి",
    pdfCatTag: "విభాగం 3 • జన్మ కుండలి, ప్రస్తుత పరిస్థితి & 25-అధ్యాయాల PDF",
    pdfCategoryHeader: "ప్రస్తుత పరిస్థితి + జన్మ కుండలి PDF (₹250) & 25-అధ్యాయాల 5-సం॥ PDF (₹350)",
    currentTitle: "ప్రస్తుత జీవిత పరిస్థితి & జన్మ కుండలి PDF",
    currentSubtitle: "ప్రస్తుతం మీ జీవితంలో ఏమి జరుగుతోంది (మహాదశ, శని-గురు గోచారం, తక్షణ ఫలితం) + పూర్తి బగ్గోణ జన్మ కుండలి PDF.",
    currentSelectBtn: "📜 ₹250 — ప్రస్తుత పరిస్థితి + కుండలి PDF",
    currentSelectedBtn: "✓ ₹250 ప్రస్తుత పరిస్థితి + కుండలి ఎంచుకోబడింది",
    remedyAddonLabel: "🪔 +₹100 పవిత్ర గోకర్ణ పరిహారం & మంత్ర PDF జోడించండి",
    remedyAddonDesc: "గ్రహ దోష నివారణ కోసం ప్రత్యేక మంత్ర జపం & పరిహార మార్గదర్శి PDF (+₹100 అదనం).",
    razorpayPayBtn: "💳 Razorpay ద్వారా ₹{amount} వెంటనే చెల్లించండి (UPI / కార్డ్)",
    razorpayVerifyingMsg: "⏳ మీ Razorpay చెల్లింపు భద్రంగా ధృవీకరించబడుతోంది...",
    expressCatTag: "విభాగం 4 • తక్షణ హస్త, ముఖ & ప్రశ్న శాస్త్రం",
    expressCategoryHeader: "హస్త సాముద్రికం, ముఖ సాముద్రికం & ప్రశ్న శాస్త్రం (మొదటి 2 ఉచితం)",
    expressCategorySubtitle: "తక్షణ ప్రత్యేక విశ్లేషణ కోసం క్రింది సేవల్లో ఒకదాన్ని ఎంచుకోండి:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "హస్త సాముద్రికం PDF",
        price: "₹150",
        summary: "7 పర్వతాలు, 5 రేఖలు & వివాహ రేఖ (మొదటి 2 ఉచితం)",
        cta: "హస్త పరీక్ష తెరవండి →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "ముఖ సాముద్రికం PDF",
        price: "₹150",
        summary: "లలాట రేఖలు, తేజస్సు & 100-సం॥ చక్రం (మొదటి 2 ఉచితం)",
        cta: "ముఖ పరీక్ష తెరవండి →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "ప్రశ్న శాస్త్రం PDF",
        price: "₹200",
        summary: "1–108 తాజిక ప్రశ్న & తక్షణ సమయ నిర్ణయం (మొదటి 2 ఉచితం)",
        cta: "ప్రశ్న శాస్త్రం తెరవండి →"
      }
    ],
    consultUnlockedHeader: "🎉 మీ ₹250 — 20 నిమిషాల ప్రైవేట్ సంప్రదింపు లింక్ సిద్ధమైంది!",
    consultUnlockedSub:
      "క్రింది బటన్ ద్వారా మీ లైవ్ సంప్రదింపును తెరవండి లేదా లింక్ కాపీ / WhatsApp చేసుకోండి.",
    consultOpenBtn: "💬 20 నిమిషాల లైవ్ సంప్రదింపు తెరవండి →",
    consultCopyBtn: "📋 లింక్ కాపీ",
    consultCopiedBtn: "✓ కాపీ అయింది",
    consultWhatsappBtn: "📲 WhatsApp లో పంపండి",
    consultQrCaption: "వేరే ఫోన్‌లో తెరవడానికి స్కాన్ చేయండి",
    consultGeneratingMsg: "⏳ మీ 20 నిమిషాల ప్రైవేట్ సంప్రదింపు లింక్ తయారవుతోంది...",
    consultErrorFallback: "లింక్ తయారీలో ఆలస్యం జరిగింది, దయచేసి మళ్లీ ప్రయత్నించండి.",
    calendarUnlockedHeader: "📅 మీ ₹250 — 1 నెల (30 రోజుల) పంచాంగం QR కోడ్ సిద్ధం!",
    calendarUnlockedSub:
      "మీ ఫోన్ కెమెరాతో ఈ QR కోడ్ స్కాన్ చేసి 30 రోజుల పంచాంగాన్ని మీ క్యాలెండర్‌లో సేవ్ చేసుకోండి.",
    calendarQrCaption: "30 రోజుల పంచాంగం & ముహూర్త QR",
    calendarOpenDailyBtn: "🌅 30 రోజుల డైలీ దర్శన వెబ్ పోర్టల్ తెరవండి →",
    calendarDownloadIcsBtn: "📥 30 రోజుల క్యాలెండర్ (.ics) డౌన్‌లోడ్",
    calendarWhatsappBtn: "📲 WhatsApp లో సేవ్ చేయండి",
    calendarLegendGreen: "🟢 ఆకుపచ్చ: శుభ శక్తి దినం",
    calendarLegendYellow: "🟡 పసుపు: సమతుల్య దినం",
    calendarLegendRed: "🔴 ఎరుపు: చంద్రాష్టమ జాగ్రత్త"
  },
  ta: {
    hubBadge: "பிரிவு வாரியான முழு சேவைகள் (Category-Wise Offerings)",
    hubTitle: "இலவச பலனுக்குப் பிறகு உங்கள் அடுத்த படியைத் தேர்ந்தெடுக்கவும்",
    hubSubtitle:
      "தற்போதைய நிலை + ஜென்ம குண்டலி PDF (₹250), 25-அத்தியாய 5-ஆண்டு மகா அறிக்கை + குண்டலி PDF (₹350), 1-மாத பஞ்சாங்க QR குறியீடு (₹250), அல்லது 20 நிமிட நேரடி இணைப்பு (₹250). PDF உடன் +₹100 பரிகார PDF சேர்க்கலாம்.",
    tabs: {
      all: "✨ அனைத்து பிரிவுகள்",
      consult: "💬 20-நிமிட இணைப்பு (₹250)",
      calendar: "📅 1-மாத QR (₹250)",
      pdfs: "📜 ஜாதக PDF (₹250/₹350)",
      express: "✋🔮 கை / முகம் / பிரசன்னம்"
    },
    quickStripTitle: "விரும்பிய சேவை பிரிவுக்கு உடனே செல்லவும்:",
    quickPillConsult: "💬 20 நிமிட நேரடி கேள்வி-பதில் இணைப்பு — ₹250",
    quickPillCalendar: "📅 1 மாத (30-நாள்) பஞ்சாங்க QR குறியீடு — ₹250",
    quickPillPdf: "📜 தற்போதைய (₹250) & 25-அத்தியாய 5-ஆண்டு PDF (₹350)",
    consultCatTag: "பிரிவு 1 • நேரடி தனிப்பட்ட ஜோதிட ஆலோசனை",
    consultBadge: "சிறப்புத் தேர்வு • ₹250 மட்டும்",
    consultTitle: "20 நிமிட தனிப்பட்ட நேரடி ஜோதிட ஆலோசனை இணைப்பு",
    consultSubtitle:
      "உங்கள் துல்லிய ஜாதகத்தின் அடிப்படையில் எந்தக் கேள்வியையும் கேட்டு உடனுக்குடன் தெளிவான மற்றும் குரல் (Audio) பதில்களைப் பெறும் பிரத்யேக இணைப்பு.",
    consultOldPrice: "₹1,000",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "இந்த ₹250 — 20 நிமிட இணைப்பில் கிடைக்கும் முழு விவரங்கள்:",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "1. வசதியான 20:00 டைமர் (நீங்கள் தொடங்கினால் மட்டுமே)",
        description:
          "இணைப்பைத் திறந்தவுடன் நேரம் குறையாது — முதலில் உங்கள் பஞ்சாங்க சுருக்கத்தைப் படித்து, 'தொடங்கு' பொத்தானை அழுத்திய பிறகே 20 நிமிட கவுண்ட்டவுன் தொடங்கும்."
      },
      {
        icon: "💬",
        categoryLabel: "2. அனைத்து வாழ்க்கைத் துறைகளிலும் வரம்பற்ற கேள்விகள்",
        description:
          "தொழில், வியாபாரம் vs வேலை, திருமணம் & பொருத்தம், பணம்-கடன், சொத்து/வாகனம், ஆரோக்கியம், வெளிநாடு, வழக்கு மற்றும் குழந்தை கல்வி குறித்து தொடர் கேள்விகள் கேட்கலாம்."
      },
      {
        icon: "🪐",
        categoryLabel: "3. துல்லிய ஜாதகம் + கோச்சாரம் + தசா கணிப்பு",
        description:
          "உங்கள் லக்னம், சந்திர ராசி, நட்சத்திரம், மாந்தி, தற்போதைய கோச்சாரம் மற்றும் விம்ஷோத்தரி மகா தசா-புக்தி அடிப்படையில் 100% துல்லிய பலன்கள்."
      },
      {
        icon: "🔊",
        categoryLabel: "4. 7-மொழி குரல் ஒலி & Q&A PDF பதிவிறக்கம்",
        description:
          "ஒவ்வொரு பதிலையும் உங்கள் மொழியில் குரல் வழியாகக் கேட்கலாம் மற்றும் முடிந்ததும் முழு கேள்வி-பதில் PDF-ஐப் பதிவிறக்கலாம்."
      }
    ],
    consultSelectBtn: "💬 ₹250 — 20 நிமிட இணைப்பைத் தேர்ந்தெடுக்கவும்",
    consultSelectedBtn: "✓ ₹250 இணைப்பு தேர்வு செய்யப்பட்டது — கீழே செலுத்தவும்",
    calendarCatTag: "பிரிவு 2 • 1 மாத தினசரி பஞ்சாங்க சந்தா QR",
    calendarBadge: "முழு 30-நாள் QR • ₹250",
    calendarTitle: "1 மாத (30-நாள்) தனிப்பட்ட தினசரி பஞ்சாங்க QR குறியீடு",
    calendarSubtitle:
      "உங்கள் ஜென்ம நட்சத்திரம் மற்றும் ஊருக்கு ஏற்ப அடுத்த 30 நாட்களின் தினசரி பஞ்சாங்கம், சுப-அசுப நிறக் குறியீடு மற்றும் காலை நினைவூட்டல்களைத் தரும் QR குறியீடு.",
    calendarOldPrice: "₹900",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "இந்த 1 மாத (30-நாள்) QR குறியீட்டில் உள்ள முழு விவரங்கள்:",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "1. தினசரி 5-அங்க பஞ்சாங்கம் & நேரங்கள் (காலை 7:00 அலர்ட்)",
        description:
          "திதி, வாரம், நட்சத்திரம், யோகம், கரணம், சூரிய உதயம்/அஸ்தமனம், ராகு காலம், குளிகை, எமகண்டம், அபிஜித் & அமிர்த காலம்."
      },
      {
        icon: "🟢",
        categoryLabel: "2. பச்சை / மஞ்சள் / சிவப்பு ஆற்றல் நிறக் குறியீடு",
        description:
          "தாராபலம் & சந்திரபலம் கணக்கீடு: 🟢 பச்சை = சுப காரிய உயர்ந்த ஆற்றல் நாள், 🟡 மஞ்சள் = சமநிலை நாள், 🔴 சிவப்பு = சந்திராஷ்டம/கவன நாள்."
      },
      {
        icon: "🪔",
        categoryLabel: "3. விரத நாட்கள், மந்திரம், அதிர்ஷ்ட நிறம் & திசை",
        description:
          "ஏகாதசி, பிரதோஷம், சங்கடஹர சதுர்த்தி, அமாவாசை-பௌர்ணமி அறிவிப்புகள் மற்றும் தினசரி தெய்வம், பீஜ மந்திரம், அதிர்ஷ்ட நிறம்."
      },
      {
        icon: "📲",
        categoryLabel: "4. 1-ஸ்கேன் காலண்டர் இணைப்பு & நேரடி /daily தளம்",
        description:
          "ஒருமுறை ஸ்கேன் செய்தால் 30 நாட்களும் Google / Apple காலண்டரில் (.ics) சேரும் + ஸ்ரீராம் பண்டிதர் (9972339362) வழிகாட்டுதல் இணைப்பு."
      }
    ],
    calendarSelectBtn: "📅 ₹250 — 1 மாத QR குறியீட்டைத் தேர்ந்தெடுக்கவும்",
    calendarSelectedBtn: "✓ ₹250 QR குறியீடு தேர்வு செய்யப்பட்டது — கீழே செலுத்தவும்",
    pdfCatTag: "பிரிவு 3 • ஜென்ம குண்டலி, தற்போதைய நிலை & 25-அத்தியாய PDF",
    pdfCategoryHeader: "தற்போதைய நிலை + ஜென்ம குண்டலி PDF (₹250) & 25-அத்தியாய 5-ஆண்டு அறிக்கை (₹350)",
    currentTitle: "தற்போதைய வாழ்க்கை நிலை & ஜென்ம குண்டலி PDF",
    currentSubtitle: "தற்போதைய மகா தசா-புக்தி, சனி-குரு கோசார பலன் மற்றும் முழுமையான பக்கோணா ஜென்ம குண்டலி PDF.",
    currentSelectBtn: "📜 ₹250 — தற்போதைய நிலை + குண்டலி PDF",
    currentSelectedBtn: "✓ ₹250 தற்போதைய நிலை + குண்டலி தேர்வு செய்யப்பட்டது",
    remedyAddonLabel: "🪔 +₹100 புனித கோகர்ணம் பரிகார & மந்திர PDF சேர்க்கவும்",
    remedyAddonDesc: "கிரக தோஷ நிவர்த்திக்கான மந்திரம் மற்றும் கோவில் பரிகார PDF (+₹100 கூடுதல்).",
    razorpayPayBtn: "💳 Razorpay வழியாக ₹{amount} உடனே செலுத்தவும் (UPI / கார்டு)",
    razorpayVerifyingMsg: "⏳ Razorpay கட்டணம் பாதுகாப்பாக சரிபார்க்கப்படுகிறது...",
    expressCatTag: "பிரிவு 4 • உடனடி கைரேகை, முகம் & பிரசன்னம்",
    expressCategoryHeader: "ஹஸ்த சாமுத்ரிகா, முக சாமுத்ரிகா & பிரசன்ன சாஸ்திரம் (முதல் 2 இலவசம்)",
    expressCategorySubtitle: "தனி விரைவுப் பகுப்பாய்வுக்கு கீழே ஒன்றைத் தேர்ந்தெடுக்கவும்:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "ஹஸ்த சாமுத்ரிகா PDF",
        price: "₹150",
        summary: "7 மேடுகள், 5 ரேகைகள் & திருமண ரேகை (முதல் 2 இலவசம்)",
        cta: "கைரேகை திறக்கவும் →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "முக சாமுத்ரிகா PDF",
        price: "₹150",
        summary: "நெற்றி ரேகைகள், தேஜஸ் & 100-ஆண்டு சக்கரம் (முதல் 2 இலவசம்)",
        cta: "முக ரேகை திறக்கவும் →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "பிரசன்ன சாஸ்திரம் PDF",
        price: "₹200",
        summary: "1–108 பிரசன்ன எண் & நேரத் தீர்வு (முதல் 2 இலவசம்)",
        cta: "பிரசன்னம் திறக்கவும் →"
      }
    ],
    consultUnlockedHeader: "🎉 உங்கள் ₹250 — 20 நிமிட தனிப்பட்ட ஆலோசனை இணைப்பு தயார்!",
    consultUnlockedSub:
      "கீழே தட்டி உங்கள் நேரடி ஆலோசனையைத் திறக்கவும் அல்லது இணைப்பை நகலெடுத்து WhatsApp-இல் சேமிக்கவும்.",
    consultOpenBtn: "💬 20 நிமிட நேரடி ஆலோசனையைத் திறக்கவும் →",
    consultCopyBtn: "📋 இணைப்பை நகலெடு",
    consultCopiedBtn: "✓ நகலெடுக்கப்பட்டது",
    consultWhatsappBtn: "📲 WhatsApp-இல் அனுப்பு",
    consultQrCaption: "மற்றொரு போனில் திறக்க ஸ்கேன் செய்யவும்",
    consultGeneratingMsg: "⏳ உங்கள் 20 நிமிட ஆலோசனை இணைப்பு தயாராகிறது...",
    consultErrorFallback: "இணைப்பு உருவாக்கத்தில் தாமதம். மீண்டும் முயற்சிக்கவும்.",
    calendarUnlockedHeader: "📅 உங்கள் ₹250 — 1 மாத (30-நாள்) பஞ்சாங்க QR குறியீடு தயார்!",
    calendarUnlockedSub:
      "உங்கள் போன் கேமராவில் இந்த QR-ஐ ஸ்கேன் செய்து 30 நாட்கள் பஞ்சாங்கத்தை காலண்டரில் சேர்க்கவும்.",
    calendarQrCaption: "30-நாள் தனிப்பட்ட பஞ்சாங்க QR",
    calendarOpenDailyBtn: "🌅 30-நாள் தினசரி தரிசனம் இணையதளம் திறக்கவும் →",
    calendarDownloadIcsBtn: "📥 30-நாள் காலண்டர் (.ics) பதிவிறக்கு",
    calendarWhatsappBtn: "📲 WhatsApp-இல் சேமிக்கவும்",
    calendarLegendGreen: "🟢 பச்சை: உயர்ந்த சுப ஆற்றல்",
    calendarLegendYellow: "🟡 மஞ்சள்: சமநிலை நாள்",
    calendarLegendRed: "🔴 சிவப்பு: சந்திராஷ்டம எச்சரிக்கை"
  },
  ml: {
    hubBadge: "വിഭാഗം തിരിച്ചുള്ള സമ്പൂർണ്ണ സേവനങ്ങൾ",
    hubTitle: "സൗജന്യ ഫലത്തിന് ശേഷം നിങ്ങളുടെ അടുത്ത പടി തിരഞ്ഞെടുക്കുക",
    hubSubtitle:
      "ഇപ്പോഴത്തെ അവസ്ഥ + ജന്മകുണ്ഡലി PDF (₹250), 25-അധ്യായ 5-വർഷത്തെ മഹാ ജാതകം + കുണ്ഡലി PDF (₹350), 1-മാസത്തെ പഞ്ചാംഗ QR കോഡ് (₹250), അല്ലെങ്കിൽ 20 മിനിറ്റ് ലൈവ് ലിങ്ക് (₹250). PDF-നൊപ്പം +₹100 പരിഹാര PDF ചേർക്കാം.",
    tabs: {
      all: "✨ എല്ലാ വിഭാഗങ്ങളും",
      consult: "💬 20-മിനിറ്റ് ലിങ്ക് (₹250)",
      calendar: "📅 1-മാസം QR (₹250)",
      pdfs: "📜 ജാതക PDF (₹250/₹350)",
      express: "✋🔮 കൈ / മുഖം / പ്രശ്നം"
    },
    quickStripTitle: "ആവശ്യമുള്ള വിഭാഗത്തിലേക്ക് വേഗത്തിൽ പോകുക:",
    quickPillConsult: "💬 20 മിനിറ്റ് ലൈവ് ചോദ്യോത്തര ലിങ്ക് — ₹250",
    quickPillCalendar: "📅 1 മാസത്തെ (30 ദിവസം) പഞ്ചാംഗ QR കോഡ് — ₹250",
    quickPillPdf: "📜 ഇപ്പോഴത്തെ (₹250) & 25-അധ്യായ 5-വർഷ PDF (₹350)",
    consultCatTag: "വിഭാഗം 1 • ലൈവ് വ്യക്തിഗത ജ്യോതിഷ കൺസൾട്ടേഷൻ",
    consultBadge: "ജനപ്രിയം • ₹250 മാത്രം",
    consultTitle: "20 മിനിറ്റ് സ്വകാര്യ ലൈവ് ജ്യോതിഷ കൺസൾട്ടേഷൻ ലിങ്ക്",
    consultSubtitle:
      "നിങ്ങളുടെ കൃത്യമായ ജാതകത്തെ അടിസ്ഥാനമാക്കി ഏത് ചോദ്യവും ചോദിക്കാനും തുടർ ചോദ്യങ്ങൾക്കും ശബ്ദ (Audio) മറുപടികൾക്കും സഹായിക്കുന്ന സ്വകാര്യ ലിങ്ക്.",
    consultOldPrice: "₹1,000",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "ഈ ₹250 — 20 മിനിറ്റ് ലിങ്കിലൂടെ ലഭിക്കുന്ന മുഴുവൻ വിവരങ്ങളും:",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "1. സൗകര്യപ്രദമായ 20:00 ടൈമർ",
        description:
          "ലിങ്ക് തുറന്നാലുടൻ സമയം തുടങ്ങില്ല — ആദ്യം നിങ്ങളുടെ പഞ്ചാംഗ പത്രിക വായിച്ച് 'ആരംഭിക്കുക' അമർത്തുമ്പോൾ മാത്രമേ 20 മിനിറ്റ് കൗണ്ട്ഡൗൺ തുടങ്ങൂ."
      },
      {
        icon: "💬",
        categoryLabel: "2. എല്ലാ ജീവിത മേഖലകളിലും പരിധിയില്ലാത്ത ചോദ്യങ്ങൾ",
        description:
          "ജോലി, ബിസിനസ്സ് vs ഉദ്യോഗം, വിവാഹം & പൊരുത്തം, ധനം-കടം, വസ്തു/വാഹനം, ആരോഗ്യം, വിദേശയാത്ര, കോടതി, മക്കളുടെ വിദ്യാഭ്യാസം എന്നിവയെല്ലാം ചോദിക്കാം."
      },
      {
        icon: "🪐",
        categoryLabel: "3. യഥാർത്ഥ കുണ്ഡലി + ഗോചാരം + ദശ ഗണനം",
        description:
          "നിങ്ങളുടെ ലഗ്നം, ചന്ദ്രരാശി, നക്ഷത്രം, മാന്ദി, ഗോചാരം, വിംശോത്തരി മഹാദശ-അപഹാരം എന്നിവയിലൂടെ 100% കൃത്യമായ ഫലങ്ങൾ."
      },
      {
        icon: "🔊",
        categoryLabel: "4. 7-ഭാഷാ ഓഡിയോ & Q&A PDF റിപ്പോർട്ട്",
        description:
          "ഓരോ ഉത്തരവും നിങ്ങളുടെ ഭാഷയിൽ ഓഡിയോയായി കേൾക്കാനും, ശേഷം മുഴുവൻ ചോദ്യോത്തര PDF ഡൗൺലോഡ് ചെയ്യാനും സാധിക്കും."
      }
    ],
    consultSelectBtn: "💬 ₹250 — 20 മിനിറ്റ് ലിങ്ക് തിരഞ്ഞെടുക്കുക",
    consultSelectedBtn: "✓ ₹250 ലിങ്ക് തിരഞ്ഞെടുത്തു — താഴെ പണമടയ്ക്കുക",
    calendarCatTag: "വിഭാഗം 2 • 1 മാസത്തെ വ്യക്തിഗത പഞ്ചാംഗ QR സബ്സ്ക്രിപ്ഷൻ",
    calendarBadge: "മുഴുവൻ 30-ദിവസ QR • ₹250",
    calendarTitle: "1 മാസത്തെ (30 ദിവസം) വ്യക്തിഗത ദൈനംദിന പഞ്ചാംഗ QR കോഡ്",
    calendarSubtitle:
      "നിങ്ങളുടെ ജന്മനക്ഷത്രത്തിനും നഗരത്തിനും അനുസൃതമായി അടുത്ത 30 ദിവസത്തെ പഞ്ചാംഗം, ശുഭ-അശുഭ നിറങ്ങൾ, പ്രഭാത അലർട്ടുകൾ എന്നിവ നൽകുന്ന സ്കാനബിൾ QR കോഡ്.",
    calendarOldPrice: "₹900",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "ഈ 1 മാസത്തെ (30 ദിവസം) QR കോഡിൽ ഉൾപ്പെടുന്ന എല്ലാ വിവരങ്ങളും:",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "1. പ്രതിദിന പഞ്ചാംഗവും സമയങ്ങളും (രാവിലെ 7:00 അലർട്ട്)",
        description:
          "തിഥി, വാരം, നക്ഷത്രം, യോഗം, കരണം, സൂര്യോദയം/അസ്തമയം, രാഹുകാലം, ഗുളികകാലം, യമകണ്ടകം, അഭിജിത് & അമൃതകാലം."
      },
      {
        icon: "🟢",
        categoryLabel: "2. പച്ച / മഞ്ഞ / ചുവപ്പ് വ്യക്തിഗത ഊർജ്ജ വർഗ്ഗീകരണം",
        description:
          "താരാബലവും ചന്ദ്രബലവും അനുസരിച്ച്: 🟢 പച്ച = ശുഭകാര്യങ്ങൾക്ക് ഉത്തമം, 🟡 മഞ്ഞ = സാധാരണ ദിവസം, 🔴 ചുവപ്പ് = ചന്ദ്രാഷ്ടമം/ജാഗ്രത."
      },
      {
        icon: "🪔",
        categoryLabel: "3. വ്രതങ്ങൾ, ഇഷ്ടദേവതാ മന്ത്രം & ശുഭ നിറം",
        description:
          "ഏകാദശി, പ്രദോഷം, സങ്കഷ്ടി, അമാവാസി-പൗർണ്ണമി അറിയിപ്പുകളും അന്നത്തെ ദേവത, ബീജമന്ത്രം, ഭാഗ്യ നിറം & ദിശയും."
      },
      {
        icon: "📲",
        categoryLabel: "4. 1-സ്കാൻ കലണ്ടർ സിങ്ക് & ലൈവ് /daily പോർട്ടൽ",
        description:
          "ഒരിക്കൽ സ്കാൻ ചെയ്താൽ 30 ദിവസവും Google / Apple കലണ്ടറിൽ (.ics) എത്തും + ശ്രീറാം പണ്ഡിറ്റ് (9972339362) വെബ് ലിങ്ക് ലഭിക്കും."
      }
    ],
    calendarSelectBtn: "📅 ₹250 — 1 മാസത്തെ QR കോഡ് തിരഞ്ഞെടുക്കുക",
    calendarSelectedBtn: "✓ ₹250 QR കോഡ് തിരഞ്ഞെടുത്തു — താഴെ പണമടയ്ക്കുക",
    pdfCatTag: "വിഭാഗം 3 • ജന്മകുണ്ഡലി, ഇപ്പോഴത്തെ അവസ്ഥ & 25-അധ്യായ PDF",
    pdfCategoryHeader: "ഇപ്പോഴത്തെ അവസ്ഥ + ജന്മകുണ്ഡലി PDF (₹250) & 25-അധ്യായ 5-വർഷ PDF (₹350)",
    currentTitle: "ഇപ്പോഴത്തെ ജീവിതാവസ്ഥ & ജന്മകുണ്ഡലി PDF",
    currentSubtitle: "നിലവിലെ മഹാദശ-അപഹാരം, ശനി-ഗുരു ഗോചാര ഫലം & സമ്പൂർണ്ണ ബഗ്ഗോണ ജന്മകുണ്ഡലി PDF.",
    currentSelectBtn: "📜 ₹250 — ഇപ്പോഴത്തെ അവസ്ഥ + കുണ്ഡലി PDF",
    currentSelectedBtn: "✓ ₹250 ഇപ്പോഴത്തെ അവസ്ഥ + കുണ്ഡലി തിരഞ്ഞെടുത്തു",
    remedyAddonLabel: "🪔 +₹100 ഗോകർണം പരിഹാര & മന്ത്ര PDF ചേർക്കുക",
    remedyAddonDesc: "ദോഷനിവാരണത്തിനുള്ള മന്ത്രജപവും ക്ഷേത്ര പരിഹാര PDF-ഉം (+₹100 അധികം).",
    razorpayPayBtn: "💳 Razorpay വഴി ₹{amount} ഉടൻ അടയ്ക്കുക (UPI / കാർഡ്)",
    razorpayVerifyingMsg: "⏳ Razorpay പേയ്‌മെന്റ് സുരക്ഷിതമായി പരിശോധിക്കുന്നു...",
    expressCatTag: "വിഭാഗം 4 • തൽക്ഷണ കൈ, മുഖ & പ്രശ്നശാസ്ത്ര സേവനങ്ങൾ",
    expressCategoryHeader: "ഹസ്തസാമുദ്രികം, മുഖസാമുദ്രികം & പ്രശ്നശാസ്ത്രം (ആദ്യ 2 സൗജന്യം)",
    expressCategorySubtitle: "പ്രത്യേക വിശകലനത്തിനായി താഴെ ഒന്ന് തിരഞ്ഞെടുക്കുക:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "ഹസ്തസാമുദ്രിക PDF",
        price: "₹150",
        summary: "7 മണ്ഡലങ്ങൾ, 5 രേഖകൾ & വിവാഹരേഖ (ആദ്യ 2 സൗജന്യം)",
        cta: "ഹസ്ത പരിശോധന →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "മുഖസാമുദ്രിക PDF",
        price: "₹150",
        summary: "നെറ്റിരേഖകൾ, തേജസ്സ് & 100-വർഷ ചക്രം (ആദ്യ 2 സൗജന്യം)",
        cta: "മുഖ പരിശോധന →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "പ്രശ്നശാസ്ത്ര PDF",
        price: "₹200",
        summary: "1–108 പ്രശ്ന സംഖ്യ & സമയ നിർണ്ണയം (ആദ്യ 2 സൗജന്യം)",
        cta: "പ്രശ്നശാസ്ത്രം →"
      }
    ],
    consultUnlockedHeader: "🎉 നിങ്ങളുടെ ₹250 — 20 മിനിറ്റ് സ്വകാര്യ കൺസൾട്ടേഷൻ ലിങ്ക് തയ്യാർ!",
    consultUnlockedSub:
      "താഴെയുള്ള ബട്ടൺ അമർത്തി ലൈവ് കൺസൾട്ടേഷൻ തുറക്കുക, അല്ലെങ്കിൽ ലിങ്ക് കോപ്പി / WhatsApp ചെയ്യുക.",
    consultOpenBtn: "💬 20 മിനിറ്റ് ലൈവ് കൺസൾട്ടേഷൻ തുറക്കുക →",
    consultCopyBtn: "📋 ലിങ്ക് കോപ്പി",
    consultCopiedBtn: "✓ കോപ്പി ചെയ്തു",
    consultWhatsappBtn: "📲 WhatsApp വഴി അയയ്ക്കുക",
    consultQrCaption: "മറ്റൊരു ഫോണിൽ തുറക്കാൻ സ്കാൻ ചെയ്യുക",
    consultGeneratingMsg: "⏳ നിങ്ങളുടെ 20 മിനിറ്റ് കൺസൾട്ടേഷൻ ലിങ്ക് തയ്യാറാകുന്നു...",
    consultErrorFallback: "ലിങ്ക് നിർമ്മിക്കുന്നതിൽ കാലതാമസം. വീണ്ടും ശ്രമിക്കുക.",
    calendarUnlockedHeader: "📅 നിങ്ങളുടെ ₹250 — 1 മാസത്തെ (30 ദിവസം) പഞ്ചാംഗ QR കോഡ് തയ്യാർ!",
    calendarUnlockedSub:
      "നിങ്ങളുടെ ഫോൺ ക്യാമറ ഉപയോഗിച്ച് QR സ്കാൻ ചെയ്യുകയോ താഴെ ക്ലിക്ക് ചെയ്ത് കലണ്ടറിലേക്ക് ചേർക്കുകയോ ചെയ്യുക.",
    calendarQrCaption: "30-ദിവസ വ്യക്തിഗത പഞ്ചാംഗ QR",
    calendarOpenDailyBtn: "🌅 30-ദിവസ ഡെയ്‌ലി ദർശന വെബ് പോർട്ടൽ തുറക്കുക →",
    calendarDownloadIcsBtn: "📥 30-ദിവസ കലണ്ടർ (.ics) ഡൗൺലോഡ്",
    calendarWhatsappBtn: "📲 WhatsApp-ൽ സേവ് ചെയ്യുക",
    calendarLegendGreen: "🟢 പച്ച: ശുഭ ഊർജ്ജ ദിനം",
    calendarLegendYellow: "🟡 മഞ്ഞ: സന്തുലിത ദിനം",
    calendarLegendRed: "🔴 ചുവപ്പ്: ചന്ദ്രാഷ്ടമ ജാഗ്രത"
  },
  mr: {
    hubBadge: "वर्गवार संपूर्ण सेवा (Category-Wise Offerings)",
    hubTitle: "मोफत दर्शनानंतर तुमची पुढील सेवा निवडा",
    hubSubtitle:
      "सध्याची स्थिती + जन्म कुंडली PDF (₹250), २५-अध्याय ५-वर्षीय महा अहवाल + कुंडली PDF (₹350), १-महिना पंचांग QR कोड (₹250), किंवा २० मिनिटे थेट सल्ला लिंक (₹250). PDF सोबत +₹100 विशेष उपाय जोडू शकता.",
    tabs: {
      all: "✨ सर्व वर्गवारी",
      consult: "💬 २०-मिनिट लिंक (₹250)",
      calendar: "📅 १-महिना QR (₹250)",
      pdfs: "📜 कुंडली PDF (₹250/₹350)",
      express: "✋🔮 हस्त / मुख / प्रश्न"
    },
    quickStripTitle: "थेट तुमच्या आवडीच्या विभागात जा:",
    quickPillConsult: "💬 २० मिनिटांची थेट प्रश्नोत्तर लिंक — ₹250",
    quickPillCalendar: "📅 १ महिना (३० दिवस) पंचांग QR कोड — ₹250",
    quickPillPdf: "📜 सध्याची (₹250) व २५-अध्याय ५-वर्षे PDF (₹350)",
    consultCatTag: "विभाग १ • थेट वैयक्तिक ज्योतिष सल्ला",
    consultBadge: "विशेष लोकप्रिय • फक्त ₹250",
    consultTitle: "२० मिनिटांची खाजगी थेट वैदिक सल्ला लिंक",
    consultSubtitle:
      "तुमच्या अचूक जन्मकुंडलीवर आधारित खाजगी लिंक — जिथे तुम्ही कोणताही प्रश्न, पुढील शंका आणि आवाजात (Audio) सविस्तर उत्तरे मिळवू शकता.",
    consultOldPrice: "₹1,000",
    consultPriceLabel: "₹250",
    consultDetailsHeader: "या ₹250 च्या २०-मिनिट लिंकमध्ये तुम्हाला काय-काय मिळेल (वर्गवारीनुसार):",
    consultBreakdown: [
      {
        icon: "⏱️",
        categoryLabel: "१. सोयीस्कर २०:०० मिनिटांचा टाइमर",
        description:
          "लिंक उघडल्याबरोबर वेळ सुरू होत नाही — आधी तुमची पंचांग पत्रिका वाचा, तुम्ही 'सुरू करा' दाबाल तेव्हाच २० मिनिटांचे काउंटडाउन सुरू होते."
      },
      {
        icon: "💬",
        categoryLabel: "२. सर्व जीवनक्षेत्रांबद्दल अमर्यादित प्रश्न",
        description:
          "करिअर व बढती, व्यवसाय vs नोकरी, विवाह व गुणमिलन, धन-कर्ज, मालमत्ता/वाहन, आरोग्य, परदेश प्रवास, कोर्ट व मुलांचे शिक्षण यावर थेट प्रश्न विचारा."
      },
      {
        icon: "🪐",
        categoryLabel: "३. अचूक कुंडली + गोचर + महादशा गणित",
        description:
          "तुमचे लग्न, चंद्र राशी, नक्षत्र, मांदी, चालू गोचर आणि विंशोत्तरी महादशा-अंतर्दशा यांवर आधारित १००% खात्रीशीर उत्तरे."
      },
      {
        icon: "🔊",
        categoryLabel: "४. ७-भाषी ऑडिओ उत्तर व प्रश्नोत्तर PDF",
        description:
          "प्रत्येक उत्तर आवाजात ऐका आणि सत्रानंतर संपूर्ण प्रश्नोत्तराची प्रिंटेबल PDF डाउनलोड करा."
      }
    ],
    consultSelectBtn: "💬 ₹250 निवडा — २०-मिनिट थेट लिंक",
    consultSelectedBtn: "✓ ₹250 लिंक निवडली आहे — खाली पेमेंट करा",
    calendarCatTag: "विभाग २ • १ महिन्याचा वैयक्तिक पंचांग QR",
    calendarBadge: "पूर्ण ३०-दिवस QR • ₹250",
    calendarTitle: "१ महिना (३० दिवस) वैयक्तिक दैनिक पंचांग QR कोड",
    calendarSubtitle:
      "तुमच्या जन्म नक्षत्र व शहराप्रमाणे पुढील ३० दिवसांचे पंचांग, शुभ-अशुभ रंग आणि सकाळचे अलर्ट देणारा स्कॅनेबल QR कोड.",
    calendarOldPrice: "₹900",
    calendarPriceLabel: "₹250",
    calendarDetailsHeader: "या १ महिना (३० दिवस) QR कोडमधील सर्व सविस्तर माहिती (वर्गवारीनुसार):",
    calendarBreakdown: [
      {
        icon: "🌅",
        categoryLabel: "१. दैनिक पंचांग व अचूक काळ (सकाळी ७:०० अलर्ट)",
        description:
          "तिथी, वार, नक्षत्र, योग, करण, सूर्योदय/सूर्यास्त, राहू काळ, गुलिक काळ, यमगंड, अभिजीत व अमृत काळ."
      },
      {
        icon: "🟢",
        categoryLabel: "२. हिरवा / पिवळा / लाल वैयक्तिक ऊर्जा दिनदर्शिका",
        description:
          "तुमच्या जन्म नक्षत्र ताराबल व चंद्रबलावरून गणना: 🟢 हिरवा = उत्तम शुभ दिवस, 🟡 पिवळा = मध्यम संतुलित दिवस, 🔴 लाल = चंद्राष्टम/सावध दिवस."
      },
      {
        icon: "🪔",
        categoryLabel: "३. विशेष व्रत, इष्ट देवता मंत्र, शुभ रंग व दिशा",
        description:
          "एकादशी, प्रदोष, संकष्टी, अमावस्या-पौर्णिमा अलर्ट सोबत दैनंदिन देवता, बीज मंत्र, भाग्यवान रंग व दिशा."
      },
      {
        icon: "📲",
        categoryLabel: "४. १-स्कॅन कॅलेंडर सिंक व थेट /daily पोर्टल",
        description:
          "एकदा स्कॅन केल्यास ३० दिवसांचे अलर्ट Google / Apple कॅलेंडरमध्ये (.ics) जतन होतात व श्रीराम पंडित (9972339362) यांची थेट वेब लिंक मिळते."
      }
    ],
    calendarSelectBtn: "📅 ₹250 निवडा — १-महिना QR कोड",
    calendarSelectedBtn: "✓ ₹250 QR कोड निवडला आहे — खाली पेमेंट करा",
    pdfCatTag: "विभाग ३ • जन्म कुंडली, सध्याची स्थिती व २५-अध्याय PDF",
    pdfCategoryHeader: "सध्याची स्थिती + जन्म कुंडली PDF (₹250) व २५-अध्याय ५-वर्षे अहवाल (₹350)",
    currentTitle: "सध्याची जीवन स्थिती आणि जन्म कुंडली PDF",
    currentSubtitle: "सध्या चालू महादशा-अंतर्दशा, शनि-गुरु गोचर व तुमची संपूर्ण बग्गोण जन्म कुंडली PDF.",
    currentSelectBtn: "📜 ₹250 निवडा — सध्याची स्थिती + कुंडली PDF",
    currentSelectedBtn: "✓ ₹250 सध्याची स्थिती + कुंडली निवडली आहे",
    remedyAddonLabel: "🪔 +₹100 पवित्र गोकर्ण उपाय आणि मंत्र PDF जोडा",
    remedyAddonDesc: "ग्रह दोष निवारणासाठी विशेष मंत्र जप व मंदिर परिहार PDF (+₹100 अतिरिक्त).",
    razorpayPayBtn: "💳 Razorpay ने ₹{amount} त्वरित भरा (UPI / कार्ड)",
    razorpayVerifyingMsg: "⏳ Razorpay पेमेंट सुरक्षितपणे तपासले जात आहे...",
    expressCatTag: "विभाग ४ • त्वरित हस्त, मुख व प्रश्न शास्त्र",
    expressCategoryHeader: "हस्तसामुद्रिक, मुखसामुद्रिक व प्रश्न शास्त्र (पहिले २ मोफत)",
    expressCategorySubtitle: "तात्काळ विशेष विश्लेषणासाठी खालीलपैकी एक निवडा:",
    expressItems: [
      {
        mode: "hasta_samudrika",
        icon: "✋",
        title: "हस्तसामुद्रिक PDF",
        price: "₹150",
        summary: "७ पर्वत, ५ रेषा व विवाह रेषा (पहिले २ फलादेश मोफत)",
        cta: "हस्त चाचणी उघडा →"
      },
      {
        mode: "mukha_samudrika",
        icon: "👤",
        title: "मुखसामुद्रिक PDF",
        price: "₹150",
        summary: "ललाट रेषा, तेज व १००-वर्ष चक्र (पहिले २ फलादेश मोफत)",
        cta: "मुख चाचणी उघडा →"
      },
      {
        mode: "prashna_shastra",
        icon: "🔮",
        title: "प्रश्न शास्त्र PDF",
        price: "₹200",
        summary: "१–१०८ ताजिक प्रश्न व काळ निर्णय (पहिले २ मोफत)",
        cta: "प्रश्न शास्त्र उघडा →"
      }
    ],
    consultUnlockedHeader: "🎉 तुमची ₹250 — २० मिनिटांची खाजगी सल्ला लिंक सज्ज आहे!",
    consultUnlockedSub:
      "खालील बटणावर क्लिक करून थेट सल्ला सुरू करा किंवा लिंक कॉपी / WhatsApp करा.",
    consultOpenBtn: "💬 २० मिनिटांची थेट सल्ला लिंक उघडा →",
    consultCopyBtn: "📋 लिंक कॉपी करा",
    consultCopiedBtn: "✓ कॉपी केली",
    consultWhatsappBtn: "📲 WhatsApp वर लिंक पाठवा",
    consultQrCaption: "दुसऱ्या फोनवर उघडण्यासाठी स्कॅन करा",
    consultGeneratingMsg: "⏳ तुमची खाजगी २० मिनिटांची लिंक तयार होत आहे...",
    consultErrorFallback: "लिंक तयार करण्यात विलंब झाला, कृपया पुन्हा प्रयत्न करा.",
    calendarUnlockedHeader: "📅 तुमचा ₹250 — १ महिना (३० दिवस) पंचांग QR कोड तयार आहे!",
    calendarUnlockedSub:
      "तुमच्या मोबाईल कॅमेऱ्याने हा QR कोड स्कॅन करा किंवा खाली क्लिक करून ३० दिवसांचे कॅलेंडर सिंक करा.",
    calendarQrCaption: "३०-दिवस वैयक्तिक पंचांग QR",
    calendarOpenDailyBtn: "🌅 ३०-दिवस दैनिक दर्शन वेब पोर्टल उघडा →",
    calendarDownloadIcsBtn: "📥 ३०-दिवस कॅलेंडर (.ics) डाउनलोड करा",
    calendarWhatsappBtn: "📲 WhatsApp वर जतन करा",
    calendarLegendGreen: "🟢 हिरवा: उच्च शुभ ऊर्जा",
    calendarLegendYellow: "🟡 पिवळा: संतुलित दिवस",
    calendarLegendRed: "🔴 लाल: चंद्राष्टम काळजी"
  }
};

export function getHotelCategoryOfferingsI18n(lang: AntarangaLang): HotelCategoryOfferingsLocale {
  return DATA[lang] || DATA.en;
}
