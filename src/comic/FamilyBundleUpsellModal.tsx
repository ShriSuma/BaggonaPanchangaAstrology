import React from "react";
import { pick7, toNativeDigits7L, type SevenLang } from "../services/sampoornaMaster25Locale7L";
import {
  buildFamilyReferralUrl,
  shareCoverOnWhatsApp,
  triggerBase64Download,
  type ComicCompleteEvent,
  type FamilyRelationPreset,
} from "./comicStreamClient";
import { DEFAULT_COMIC_EDITION_PAGES, type SupportedComicLanguage } from "./schemas";

interface ModalLocaleCopy {
  celebrationTag: string;
  headline: string;
  subline: string;
  shareWhatsAppBtn: string;
  downloadShareCardBtn: string;
  redownloadPdfBtn: string;
  familySectionTitle: string;
  familyBundlePill: string;
  spousePreset: string;
  spouseDesc: string;
  childPreset: string;
  childDesc: string;
  parentPreset: string;
  parentDesc: string;
  qrCaption: string;
}

const MODAL_LOCALE_7L: Record<SevenLang, ModalLocaleCopy> = {
  kn: {
    celebrationTag: "೩೭-ಪುಟಗಳ ಸಂಗ್ರಹ ಆವೃತ್ತಿ ಸಿದ್ಧ!",
    headline: "ನಿಮ್ಮ ಮಹಾಕಾವ್ಯ ಕಾಮಿಕ್ PDF ಡೌನ್‌ಲೋಡ್ ಆಗಿದೆ!",
    subline: "ಈಗ ನಿಮ್ಮ ಮುಖಪುಟವನ್ನು WhatsApp ಸ್ಟೇಟಸ್‌ನಲ್ಲಿ ಹಂಚಿಕೊಳ್ಳಿ ಮತ್ತು ಕುಟುಂಬದವರಿಗೂ ವಿಶೇಷ ರಿಯಾಯಿತಿಯಲ್ಲಿ ರಚಿಸಿ.",
    shareWhatsAppBtn: "WhatsApp ನಲ್ಲಿ ಮುಖಪುಟ ಹಂಚಿಕೊಳ್ಳಿ",
    downloadShareCardBtn: "1080×1920 ಕವರ್ ಉಳಿಸಿ",
    redownloadPdfBtn: "೩೭-ಪುಟಗಳ PDF ಮತ್ತೆ ಡೌನ್‌ಲೋಡ್",
    familySectionTitle: "ಕುಟುಂಬದವರಿಗೂ ಅವರದೇ ಹೀರೋ ಕಾಮಿಕ್ ಉಡುಗೊರೆ ನೀಡಿ",
    familyBundlePill: "ಕುಟುಂಬ ಬಂಡಲ್ ಉಳಿತಾಯ",
    spousePreset: "ಜೀವನಸಂಗಾತಿಗಾಗಿ ರಚಿಸಿ",
    spouseDesc: "ದಾಂಪತ್ಯ ಯೋಗ ಮತ್ತು ಶುಭ ಕಾಲದ ಕಥೆ",
    childPreset: "ಮಗುವಿಗಾಗಿ ರಚಿಸಿ",
    childDesc: "ವಿದ್ಯಾಭ್ಯಾಸ, ಪ್ರತಿಭೆ ಮತ್ತು ಮಕ್ಕಳ ಕಾಮಿಕ್",
    parentPreset: "ಪೋಷಕರಿಗಾಗಿ ರಚಿಸಿ",
    parentDesc: "ಆರೋಗ್ಯ, ಶಾಂತಿ ಮತ್ತು ಗೌರವದ ಗಾಥೆ",
    qrCaption: "ಕುಟುಂಬದ ರೆಫರಲ್ QR ಕೋಡ್",
  },
  hi: {
    celebrationTag: "३७-पृष्ठ कलेक्टर एडिशन तैयार!",
    headline: "आपकी महाकाव्य कॉमिक PDF डाउनलोड हो गई!",
    subline: "अपना हीरो कवर WhatsApp पर साझा करें और जीवनसाथी, बच्चों व माता-पिता के लिए भी उनकी व्यक्तिगत कॉमिक बनाएं।",
    shareWhatsAppBtn: "WhatsApp पर कवर शेयर करें",
    downloadShareCardBtn: "1080×1920 स्टेटस कार्ड सेव करें",
    redownloadPdfBtn: "३७-पृष्ठ PDF फिर से डाउनलोड करें",
    familySectionTitle: "अपने परिवार के लिए भी हीरो कॉमिक बनाएं",
    familyBundlePill: "फ़ैमिली बंडल ऑफ़र",
    spousePreset: "जीवनसाथी के लिए बनाएं",
    spouseDesc: "साझा सौभाग्य व दांपत्य तालमेल कथा",
    childPreset: "बच्चे के लिए बनाएं",
    childDesc: "शिक्षा, रचनात्मकता व बाल नायक यात्रा",
    parentPreset: "माता-पिता के लिए बनाएं",
    parentDesc: "स्वास्थ्य, शांति व सम्मान की गौरवगाथा",
    qrCaption: "फ़ैमिली रेफ़रल QR कोड",
  },
  mr: {
    celebrationTag: "३७ पानांची संग्राहक आवृत्ती तयार!",
    headline: "तुमची महाकाव्य कॉमिक PDF डाउनलोड झाली!",
    subline: "तुमचा हीरो कव्हर WhatsApp वर शेअर करा आणि कुटुंबातील प्रत्येकासाठी त्यांची स्वतंत्र कॉमिक बुक तयार करा.",
    shareWhatsAppBtn: "WhatsApp वर कव्हर शेअर करा",
    downloadShareCardBtn: "1080×1920 कव्हर सेव्ह करा",
    redownloadPdfBtn: "३७ पानांची PDF पुन्हा डाउनलोड करा",
    familySectionTitle: "कुटुंबासाठीही हीरो कॉमिक बुक तयार करा",
    familyBundlePill: "कौटुंबिक बंडल ऑफर",
    spousePreset: "जोडीदारासाठी तयार करा",
    spouseDesc: "सहजीवन, समृद्धी आणि शुभ योगांची कथा",
    childPreset: "मुलासाठी तयार करा",
    childDesc: "शिक्षण, बुद्धिमत्ता आणि उज्ज्वल भविष्य",
    parentPreset: "आई-वडिलांसाठी तयार करा",
    parentDesc: "आरोग्य, समाधान आणि आशीर्वादांची गाथा",
    qrCaption: "कौटुंबिक रेफरल QR कोड",
  },
  ta: {
    celebrationTag: "37-பக்க சேகரிப்பாளர் பதிப்பு தயார்!",
    headline: "உங்கள் ஜோதிட சித்திரக் கதை PDF பதிவிறக்கப்பட்டது!",
    subline: "உங்கள் ஹீரோ அட்டைப்படத்தை WhatsApp-இல் பகிர்ந்து, குடும்பத்தினருக்கும் அவர்களின் சொந்த காமிக் புத்தகத்தை உருவாக்குங்கள்.",
    shareWhatsAppBtn: "WhatsApp-இல் அட்டையைப் பகிரவும்",
    downloadShareCardBtn: "1080×1920 கவர் சேமிக்கவும்",
    redownloadPdfBtn: "37-பக்க PDF மீண்டும் பதிவிறக்கம்",
    familySectionTitle: "குடும்பத்தினருக்கும் தனிப்பயன் ஹீரோ காமிக் உருவாக்குங்கள்",
    familyBundlePill: "குடும்ப சிறப்புச் சலுகை",
    spousePreset: "துணைவருக்காக உருவாக்கவும்",
    spouseDesc: "இணைந்த யோகம் & குடும்ப வளர்ச்சி கதை",
    childPreset: "குழந்தைக்காக உருவாக்கவும்",
    childDesc: "கல்வி, திறமை & சிறுவர் சாகசக் கதை",
    parentPreset: "பெற்றோருக்காக உருவாக்கவும்",
    parentDesc: "ஆரோக்கியம், அமைதி & ஆசிர்வாதக் கதை",
    qrCaption: "குடும்ப பரிந்துரை QR குறியீடு",
  },
  te: {
    celebrationTag: "37-పేజీల కలెక్టర్ ఎడిషన్ సిద్ధం!",
    headline: "మీ మహాకావ్య కామిక్ PDF డౌన్‌లోడ్ అయింది!",
    subline: "మీ హీరో కవర్‌ను WhatsAppలో షేర్ చేసి, కుటుంబ సభ్యులందరికీ వారి స్వంత 37-పేజీల కామిక్ పుస్తకాన్ని రూపొందించండి.",
    shareWhatsAppBtn: "WhatsApp లో కవర్ షేర్ చేయండి",
    downloadShareCardBtn: "1080×1920 కవర్ సేవ్ చేయండి",
    redownloadPdfBtn: "37-పేజీల PDF మళ్లీ డౌన్‌లోడ్",
    familySectionTitle: "మీ కుటుంబ సభ్యుల కోసం హీరో కామిక్ సృష్టించండి",
    familyBundlePill: "ఫ్యామిలీ బండిల్ ఆఫర్",
    spousePreset: "జీవిత భాగస్వామి కోసం",
    spouseDesc: "దాంపత్య సౌభాగ్యం & శుభ దశల కథ",
    childPreset: "పిల్లల కోసం",
    childDesc: "విద్య, ప్రతిభ & ఉజ్వల భవిష్యత్తు కథ",
    parentPreset: "తల్లిదండ్రుల కోసం",
    parentDesc: "ఆరోగ్యం, శాంతి & ఆశీర్వాద గాథ",
    qrCaption: "ఫ్యామిలీ రిఫరల్ QR కోడ్",
  },
  ml: {
    celebrationTag: "37-പേജ് കളക്ടർ എഡിഷൻ തയ്യാർ!",
    headline: "നിങ്ങളുടെ ഇതിഹാസ കോമിക് PDF ഡൗൺലോഡ് ചെയ്തു!",
    subline: "നിങ്ങളുടെ ഹീറോ കവർ WhatsApp-ൽ പങ്കിടൂ, പങ്കാളിക്കും കുട്ടികൾക്കും മാതാപിതാക്കൾക്കുമായി അവരുടേതായ കോമിക് നിർമ്മിക്കൂ.",
    shareWhatsAppBtn: "WhatsApp-ൽ കവർ പങ്കിടുക",
    downloadShareCardBtn: "1080×1920 കവർ സേവ് ചെയ്യുക",
    redownloadPdfBtn: "37-പേജ് PDF വീണ്ടും ഡൗൺലോഡ്",
    familySectionTitle: "കുടുംബാംഗങ്ങൾക്കും വ്യക്തിഗത ഹീറോ കോമിക് നൽകൂ",
    familyBundlePill: "ഫാമിലി ബണ്ടിൽ ഓഫർ",
    spousePreset: "പങ്കാളിക്കായി നിർമ്മിക്കൂ",
    spouseDesc: "ദാമ്പത്യ ഐക്യവും ശുഭകാലവും",
    childPreset: "കുട്ടിക്കായി നിർമ്മിക്കൂ",
    childDesc: "വിദ്യാഭ്യാസം, കഴിവുകൾ, ഭാവി",
    parentPreset: "മാതാപിതാക്കൾക്കായി",
    parentDesc: "ആരോഗ്യം, ശാന്തി, അനുഗ്രഹ കഥ",
    qrCaption: "ഫാമിലി റഫറൽ QR കോഡ്",
  },
  en: {
    celebrationTag: "37-PAGE COLLECTOR'S EDITION READY!",
    headline: "Your Epic 37-Page Comic PDF Has Downloaded!",
    subline: "Share your Collector's Hero Cover on WhatsApp Status or gift personalized destiny comics to your Spouse, Children & Parents.",
    shareWhatsAppBtn: "Share Cover on WhatsApp",
    downloadShareCardBtn: "Save 1080×1920 Share Card",
    redownloadPdfBtn: "Download 37-Page Comic PDF Again",
    familySectionTitle: "Create Personalized Hero Comics for Your Family",
    familyBundlePill: "FAMILY BUNDLE OFFER",
    spousePreset: "Create for Spouse",
    spouseDesc: "Partner harmony & shared destiny chapters",
    childPreset: "Create for Child",
    childDesc: "Age-tailored education, gifts & joyful hero arc",
    parentPreset: "Create for Parent",
    parentDesc: "Serene longevity, health & family blessings edition",
    qrCaption: "Family Referral QR",
  },
};

export interface FamilyBundleUpsellModalProps {
  open: boolean;
  onClose: () => void;
  result: ComicCompleteEvent | null;
  language: SupportedComicLanguage;
  onSelectFamilyPreset: (params: {
    relation: FamilyRelationPreset;
    referralUrl: string;
    language: SupportedComicLanguage;
  }) => void;
}

export const FamilyBundleUpsellModal: React.FC<FamilyBundleUpsellModalProps> = ({
  open,
  onClose,
  result,
  language,
  onSelectFamilyPreset,
}) => {
  if (!open || !result) return null;

  const copyRaw = pick7(MODAL_LOCALE_7L, language);
  const { scriptMetadata, pdfBase64, shareCardBase64, qrTargetUrl, qrDataUrl } = result;
  const actualPages = result.pageCount || DEFAULT_COMIC_EDITION_PAGES;
  const nativePages = toNativeDigits7L(actualPages, language);
  const copy = {
    ...copyRaw,
    celebrationTag: copyRaw.celebrationTag.replace(/37|೩೭|३७/g, nativePages),
    subline: copyRaw.subline.replace(/37|೩೭|३७/g, nativePages),
    redownloadPdfBtn: copyRaw.redownloadPdfBtn.replace(/37|೩೭|३७/g, nativePages),
  };
  const safeSlug =
    scriptMetadata.heroName.replace(/[^a-zA-Z0-9\u0900-\u0D7F]+/g, "_").replace(/^_|_$/g, "") || "Hero";

  const handlePresetClick = (relation: FamilyRelationPreset) => {
    const referralUrl = buildFamilyReferralUrl({
      heroId: scriptMetadata.scriptId,
      lang: language,
      relation,
    });
    if (typeof window !== "undefined" && window.history?.replaceState) {
      window.history.replaceState({}, "", referralUrl);
    }
    onSelectFamilyPreset({
      relation,
      referralUrl,
      language,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-slate-950/85 backdrop-blur-md p-3 sm:p-5 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl rounded-2xl border-4 border-slate-900 bg-[#FDF8EE] shadow-[10px_10px_0_#0f172a] overflow-hidden text-slate-900 my-auto">
        {/* Top Comic Masthead Banner */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 border-b-4 border-slate-900">
          <div className="flex items-center gap-2 font-black text-xs sm:text-sm tracking-wide text-slate-950">
            <span aria-hidden="true">✨</span>
            <span>{copy.celebrationTag}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-8 h-8 rounded-full bg-white border-2 border-slate-900 flex items-center justify-center hover:bg-amber-100 font-black text-sm"
          >
            ✕
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-5">
          {/* Cover Preview + Share CTA Header */}
          <div className="grid grid-cols-1 sm:grid-cols-[155px_1fr] gap-4 items-center">
            <div className="mx-auto sm:mx-0 w-36 sm:w-full aspect-[3/4] rounded-xl border-3 border-slate-900 overflow-hidden bg-slate-900 shadow-[4px_4px_0_#0f172a]">
              <img
                src={scriptMetadata.page1CoverDataUrl || shareCardBase64}
                alt={scriptMetadata.heroTitle}
                className="w-full h-full object-cover object-top"
              />
            </div>

            <div className="space-y-2.5 text-center sm:text-left">
              <div className="inline-block px-2.5 py-0.5 bg-emerald-100 border-2 border-emerald-700 rounded-md text-xs font-extrabold text-emerald-900">
                {scriptMetadata.heroName} • {scriptMetadata.heroTitle}
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-950 leading-snug">
                {copy.headline}
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 font-medium leading-relaxed">
                {copy.subline}
              </p>

              <div className="flex flex-wrap gap-2 pt-1 justify-center sm:justify-start">
                <button
                  type="button"
                  onClick={() =>
                    void shareCoverOnWhatsApp({
                      shareCardBase64,
                      heroName: scriptMetadata.heroName,
                      heroTitle: scriptMetadata.heroTitle,
                      qrTargetUrl,
                      language,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-black border-2 border-slate-900 shadow-[3px_3px_0_#0f172a] transition-transform active:translate-y-0.5"
                >
                  <span aria-hidden="true">📲</span>
                  <span>{copy.shareWhatsAppBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerBase64Download(
                      shareCardBase64,
                      "image/png",
                      `${safeSlug}_WhatsApp_Comic_Cover.png`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-white hover:bg-amber-50 text-slate-900 text-xs font-bold border-2 border-slate-900"
                >
                  <span aria-hidden="true">🖼️</span>
                  <span>{copy.downloadShareCardBtn}</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    triggerBase64Download(
                      pdfBase64,
                      "application/pdf",
                      `${safeSlug}_${actualPages}Page_Vedic_Comic_${language.toUpperCase()}.pdf`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-950 text-xs font-extrabold border-2 border-slate-900"
                >
                  <span aria-hidden="true">📥</span>
                  <span>{copy.redownloadPdfBtn}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Family Bundle Upsell Box */}
          <div className="rounded-xl border-3 border-slate-900 bg-white p-4 shadow-[4px_4px_0_#0f172a] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span aria-hidden="true">👨‍👩‍👧‍👦</span>
                <span className="font-black text-sm text-slate-950">{copy.familySectionTitle}</span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-black tracking-wider border border-slate-900">
                ★ {copy.familyBundlePill}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-[1fr_112px] gap-3 items-center">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  type="button"
                  data-family-preset="spouse"
                  onClick={() => handlePresetClick("spouse")}
                  className="text-left p-3 rounded-xl border-2 border-slate-900 bg-amber-50 hover:bg-amber-200 transition-colors shadow-[2px_2px_0_#0f172a]"
                >
                  <div className="text-sm mb-1" aria-hidden="true">❤️</div>
                  <div className="font-black text-xs text-slate-950">{copy.spousePreset}</div>
                  <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">{copy.spouseDesc}</div>
                </button>

                <button
                  type="button"
                  data-family-preset="child"
                  onClick={() => handlePresetClick("child")}
                  className="text-left p-3 rounded-xl border-2 border-slate-900 bg-sky-50 hover:bg-sky-200 transition-colors shadow-[2px_2px_0_#0f172a]"
                >
                  <div className="text-sm mb-1" aria-hidden="true">👶</div>
                  <div className="font-black text-xs text-slate-950">{copy.childPreset}</div>
                  <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">{copy.childDesc}</div>
                </button>

                <button
                  type="button"
                  data-family-preset="parent"
                  onClick={() => handlePresetClick("parent")}
                  className="text-left p-3 rounded-xl border-2 border-slate-900 bg-emerald-50 hover:bg-emerald-200 transition-colors shadow-[2px_2px_0_#0f172a]"
                >
                  <div className="text-sm mb-1" aria-hidden="true">🙏</div>
                  <div className="font-black text-xs text-slate-950">{copy.parentPreset}</div>
                  <div className="text-[11px] text-slate-700 mt-0.5 leading-snug">{copy.parentDesc}</div>
                </button>
              </div>

              {qrDataUrl && (
                <div className="mx-auto text-center border-2 border-slate-900 rounded-lg p-1.5 bg-white">
                  <img src={qrDataUrl} alt={copy.qrCaption} className="w-20 h-20 mx-auto block" />
                  <div className="text-[9px] font-black text-slate-800 mt-0.5">{copy.qrCaption}</div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
