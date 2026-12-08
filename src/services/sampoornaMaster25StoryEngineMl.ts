/**
 * Native Malayalam (ml) Offline & Deterministic Story Builder for Sampoorna 25-Chapter Booklet.
 * Produces 100% pure Malayalam script (zero Devanagari/Latin leakage), chart-grounded mathematics,
 * full 5-tier human-lifecycle personalization (Child, Teen, Gen-Z 18-26, Adult, Senior 60+),
 * aligned 25-chapter structure across all 7 languages, 4 distinct editions, and zero duplicate prose.
 */

import type { BookletCoverContent } from "./sampoornaMaster25BookletEngine";
import type {
  ActiveDoshaProfile,
  ChapterVisualType,
  GeneratedStoryChapter,
  NarrativeThemeKey,
  StoryEngineInput,
} from "./sampoornaMaster25StoryEngine";
import { DOSHA_NAMES_ML } from "./sampoornaMaster25Locale7L";

const VISUAL_TYPES_BY_CHAPTER: readonly ChapterVisualType[] = [
  "energy-gauge",     // 1
  "rashi-mandala",    // 2
  "power-compass",    // 3
  "sav-pillars",      // 4
  "element-radar",    // 5
  "rashi-mandala",    // 6
  "timeline-meter",   // 7
  "timeline-meter",   // 8
  "sav-pillars",      // 9
  "sav-pillars",      // 10
  "rashi-mandala",    // 11
  "sav-pillars",      // 12
  "sav-pillars",      // 13
  "sav-pillars",      // 14
  "sav-pillars",      // 15
  "element-radar",    // 16
  "horizon-wave",     // 17
  "horizon-wave",     // 18
  "horizon-wave",     // 19
  "horizon-wave",     // 20
  "horizon-wave",     // 21
  "horizon-wave",     // 22
  "rashi-mandala",    // 23
  "power-compass",    // 24
  "power-compass",    // 25
];

export const ML_SECTION_TITLES = [
  "വിഭാഗം 1: ആന്തരിക കണ്ണാടിയും മറഞ്ഞിരിക്കുന്ന ശക്തികളും",
  "വിഭാഗം 2: ദശാചക്രവും ഗോചര വിന്യാസവും",
  "വിഭാഗം 3: ജീവിതത്തിലെ 5 പ്രധാന തൂണുകൾ",
  "വിഭാഗം 4: അടുത്ത 5 വർഷത്തെ ഭാവി സഞ്ചാരപഥം",
  "വിഭാഗം 5: ദോഷ പരിശോധന, നിത്യ സാധന & മഹാ ആശിസ്സ്",
] as const;

type LifeStageMl = "child" | "teen" | "genz" | "adult" | "senior";

function getLifeStageMl(ageYears: number): LifeStageMl {
  if (ageYears < 13) return "child";
  if (ageYears < 18) return "teen";
  if (ageYears < 27) return "genz";
  if (ageYears >= 60) return "senior";
  return "adult";
}

function getGrahaToneMl(rawPlanet?: string): string {
  const key = String(rawPlanet || "").trim().toLowerCase();
  switch (key) {
    case "sun":
    case "surya":
      return "സ്വന്തം വ്യക്തിത്വവും നേതൃത്വവും പുറത്തുകൊണ്ടുവരുന്ന ആത്മവിശ്വാസത്തിന്റെ ഘട്ടം";
    case "moon":
    case "chandra":
      return "വൈകാരിക വ്യക്തതയും കുടുംബബന്ധങ്ങളുടെ ആഴവും മനസ്സിലാക്കുന്ന ശാന്തമായ ഘട്ടം";
    case "mars":
    case "kuja":
    case "mangala":
      return "ധൈര്യത്തോടെ തടസ്സങ്ങൾ നീക്കി വേഗത്തിൽ തീരുമാനങ്ങൾ നടപ്പാക്കുന്ന കർമ്മഘട്ടം";
    case "mercury":
    case "budha":
      return "ബുദ്ധികൂർമ്മതയും ആശയവിനിമയവും പുതിയ നൈപുണ്യങ്ങളും വളരുന്ന കൗശലഘട്ടം";
    case "jupiter":
    case "guru":
      return "അറിവും ധാർമ്മിക പിന്തുണയും ശരിയായ വഴികാട്ടികളെയും സമ്മാനിക്കുന്ന വളർച്ചാഘട്ടം";
    case "venus":
    case "shukra":
      return "സർഗ്ഗാത്മകതയും സൗഹൃദവും ജീവിതസൗന്ദര്യവും സാമ്പത്തിക സുഖവും വികസിക്കുന്ന ഘട്ടം";
    case "saturn":
    case "shani":
      return "കുറുക്കുവഴികൾ മാറ്റി ക്ഷമയും സ്ഥിരതയും ദീർഘകാല ഭദ്രതയും പണിയുന്ന ഘട്ടം";
    case "rahu":
      return "പുതിയ ചക്രവാളങ്ങൾ തേടാനും പരമ്പരാഗത പരിധികൾ മറികടക്കാനും പ്രേരിപ്പിക്കുന്ന ഘട്ടം";
    case "ketu":
      return "പൊള്ളയായ തിരക്കുകൾ ഉപേക്ഷിച്ച് അന്തർജ്ഞാനവും യഥാർത്ഥ ലക്ഷ്യബോധവും തെളിയുന്ന ഘട്ടം";
    default:
      return "പക്വമായ ചിന്തയും വ്യക്തമായ മുൻഗണനകളും രൂപപ്പെടുന്ന പരിവർത്തന ഘട്ടം";
  }
}

function resolveDoshaNameMl(rawId: string, rawEnglishName?: string): string {
  if (DOSHA_NAMES_ML[rawId]) return DOSHA_NAMES_ML[rawId];
  const low = `${rawId} ${rawEnglishName || ""}`.toLowerCase();
  if (low.includes("tithi") || low.includes("shunya")) return "തിഥി ശൂന്യ ദോഷം";
  if (low.includes("yoga")) return "പഞ്ചാംഗ യോഗ ദോഷം";
  if (low.includes("karana") || low.includes("vishti") || low.includes("bhadra")) return "പഞ്ചാംഗ കരണ ദോഷം";
  if (low.includes("kuja") || low.includes("mang")) return "കുജ ദോഷം (ചൊവ്വാ ദോഷം)";
  if (low.includes("sarpa") || low.includes("kaal")) return "കാളസർപ്പ ദോഷം";
  if (low.includes("pitru") || low.includes("pitra")) return "പിതൃ ദോഷം";
  if (low.includes("chandala") || low.includes("chandal")) return "ഗുരു-ചണ്ഡാല ദോഷം";
  if (low.includes("grahan") || low.includes("eclipse")) return "ഗ്രഹണ ദോഷം";
  if (low.includes("shrapit")) return "ശാപിത ദോഷം (ശനി-രാഹു)";
  if (low.includes("kemadruma")) return "കേമദ്രുമ ദോഷം";
  if (low.includes("gandanta")) return "ഗണ്ഡാന്ത ദോഷം";
  if (low.includes("sandhi")) return "ദശാസന്ധി ദോഷം";
  if (low.includes("shani") || low.includes("sade") || low.includes("ashtama")) return "ശനി ഗോചര ദോഷം";
  if (low.includes("guru") || low.includes("jupiter")) return "വ്യാഴ ഗോചര പ്രതികൂലത";
  if (low.includes("rahu") || low.includes("ketu")) return "രാഹു-കേതു ഗോചര ദോഷം";
  return "സൂക്ഷ്മ ഗ്രഹനില വ്യതിയാനം";
}

export function buildMalayalamBookletCover(ctx: StoryEngineInput, edition: number): BookletCoverContent {
  const ed = ((edition % 4) + 4) % 4;
  const stage = getLifeStageMl(ctx.ageYears);
  const lagnaBindus = ctx.extendedPrecision.savByHouse[1];

  const exclList = [
    `${ctx.devoteeName}-നായി മാത്രം ഗണിച്ച വ്യക്തിഗത ജാതക ഗ്രന്ഥം (${ctx.lagnaRashiName} ലഗ്നം)`,
    `${ctx.devoteeName}-ന്റെ ${ctx.nakshatraName} നക്ഷത്ര പ്രത്യേക ജീവിത രേഖ`,
    `${ctx.devoteeName}-ന്റെ സ്വന്തം സൂക്ഷിപ്പിനായുള്ള സമ്പൂർണ്ണ 25-അധ്യായ പത്രിക`,
    `${ctx.devoteeName} • ${ctx.moonRashiName} ചന്ദ്രരാശി • ഗോകർണ്ണ പ്രസാദ പതിപ്പ്`,
  ];
  const editionLines = [
    `${ctx.weekdayName} • ${ctx.tithiName} • ${ctx.yogaName} യോഗം • ${ctx.karanaName} കരണം • ${ctx.janmaHora}`,
    `${ctx.lagnaRashiName} ലഗ്നം • ${ctx.moonRashiName} ചന്ദ്രരാശി • ${ctx.nakshatraName} നക്ഷത്രം • ${lagnaBindus} ബിന്ദു`,
    `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ദശ • യോഗി ${ctx.yogiPlanetName} • പവിത്ര ഗോകർണ്ണ പതിപ്പ്`,
    `${ctx.birthDate} • ${ctx.birthPlace} • ${ctx.currentMahadasha} മഹാദശ സമ്പൂർണ്ണ മാർഗ്ഗരേഖ`,
  ];

  const stageNote =
    stage === "child"
      ? "കുട്ടിയുടെ സ്വാഭാവിക കൗതുകവും ആരോഗ്യവും പഠനഭിരുചിയും സുരക്ഷിതമായി വളർത്തുന്ന കുടുംബ മാർഗ്ഗരേഖയാണിത്."
      : stage === "teen"
      ? "പരീക്ഷാ സമ്മർദ്ദവും ചുറ്റുമുള്ളവരുമായുള്ള താരതമ്യവും മാറ്റി സ്വന്തം കഴിവുകളിൽ ആത്മവിശ്വാസം വളർത്തുന്ന യുവ മാർഗ്ഗരേഖയാണിത്."
      : stage === "genz"
      ? "ഭാവിയെക്കുറിച്ചുള്ള തിരക്കും താരതമ്യചിന്തയും മാറ്റി കരിയർ, സൗഹൃദം, പണം, മനഃശാന്തി എന്നിവയിൽ വ്യക്തത നൽകുന്ന ആധുനിക ജീവിതരേഖയാണിത്."
      : stage === "senior"
      ? "അനുഭവസമ്പത്തും പക്വതയും ആരോഗ്യശാന്തിയും പുതുതലമുറയ്ക്കുള്ള മാർഗ്ഗനിർദ്ദേശവുമായി ഇണക്കുന്ന സമാധാന ഗ്രന്ഥമാണിത്."
      : "പ്രൊഫഷണൽ വളർച്ചയും കുടുംബ ഭദ്രതയും സാമ്പത്തിക സുരക്ഷിതത്വവും ഒരേ താളത്തിൽ നയിക്കുന്ന സമ്പൂർണ്ണ ജീവിതരേഖയാണിത്.";

  return {
    brandBannerTitle: "✦ ബഗ്ഗോണ പഞ്ചാംഗം ✦",
    kshetraSubtitle: "ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വര സന്നിധി • പ്രാമാണിക പരാശര & ദക്ഷിണേന്ത്യൻ ജ്യോതിഷ പീഠം",
    exclusiveForTag: exclList[ed]!,
    bookletEditionLine: editionLines[ed]!,
    personalAssurancePara1: `പ്രിയ ${ctx.devoteeName}, ഈ 25 അധ്യായങ്ങളടങ്ങിയ സമഗ്ര ഗ്രന്ഥം ഒരു സാധാരണ പൊതുവായ ഫലപ്രവചനമല്ല. ${ctx.birthDate} തീയതി ${ctx.birthTime}-ന് ${ctx.birthPlace}-ൽ നിങ്ങൾ പിറന്ന ശുഭമുഹൂർത്തത്തിലെ ${ctx.lagnaRashiName} ലഗ്നവും ${ctx.moonRashiName} ചന്ദ്രരാശിയും ${ctx.nakshatraName} നക്ഷത്രവും കൃത്യമായി ഗണിച്ച് തയ്യാറാക്കിയ പ്രത്യേക മാർഗ്ഗരേഖയാണിത്. ${stageNote}`,
    personalAssurancePara2: `പുറമെ പറയാത്ത ചോദ്യങ്ങൾക്കും നിശബ്ദമായ പ്രയത്നങ്ങൾക്കും ഈ ഗ്രന്ഥം വ്യക്തമായ ഉത്തരവും ദിശാബോധവും നൽകുന്നു. നിലവിലെ ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ദശാഘട്ടത്തിലും വരാനിരിക്കുന്ന അഞ്ച് വർഷങ്ങളിലും ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വരന്റെ അനുഗ്രഹവും യോഗി ഗ്രഹമായ ${ctx.yogiPlanetName}-ന്റെ അനുകൂല ബലവും നിങ്ങൾക്ക് ഉറച്ച സംരക്ഷണം നൽകും.`,
    sealHeading: "അനുഗ്രഹ മുദ്ര • വേദമൂർത്തി ചൈതന്യ പണ്ഡിറ്റ് • ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം",
    confidentialFooterNote: "വ്യക്തിഗത ജാതക ഗ്രന്ഥം • ശ്രീ ക്ഷേത്ര ഗോകർണ്ണം • കുടുംബാംഗങ്ങളുടെ സുരക്ഷയ്ക്കായി സൂക്ഷിക്കുക",
  };
}

export function buildMalayalamDoshaProfiles(ctx: StoryEngineInput): ActiveDoshaProfile[] {
  const out: ActiveDoshaProfile[] = [];
  const rawList = (ctx.activeRawDoshas || []).filter((d) => d?.isDetected);
  const stage = getLifeStageMl(ctx.ageYears);
  const isMinor = stage === "child" || stage === "teen";

  const severityLabelMl = (sev: string) => {
    const s = String(sev || "").toLowerCase();
    if (s.includes("critical") || s.includes("high") || s.includes("severe")) return "പ്രധാന ശ്രദ്ധ വേണ്ടത്";
    if (s.includes("moderate") || s.includes("medium")) return "മിതമായ സ്വാധീനം";
    return "സൂക്ഷ്മ സ്വാധീനം";
  };

  const mapDoshaDetailsMl = (id: string, englishName?: string) => {
    const low = `${id} ${englishName || ""}`.toLowerCase();
    if (low.includes("kuja") || low.includes("mang")) {
      return {
        doingNow: isMinor
          ? "ചൊവ്വയുടെ ബലത്താൽ പെട്ടെന്നുള്ള ദേഷ്യവും കായികാവേശവും വാശിയും ഉയരാം; ശാന്തമായ ദിനചര്യയിലൂടെ അത് വലിയ കരുത്തായി മാറും."
          : stage === "genz"
          ? `ചൊവ്വയുടെ ഊർജ്ജം ${ctx.lagnaRashiName} ലഗ്നത്തിൽ ധൃതിയും തർക്കസ്വഭാവവും ഉണർത്താം; തിടുക്കത്തിൽ സന്ദേശങ്ങൾ അയക്കുന്നതും തീരുമാനമെടുക്കുന്നതും നിയന്ത്രിക്കണം.`
          : `ചൊവ്വയുടെ ബലത്താൽ സംഭാഷണത്തിൽ കടുപ്പവും ധൃതിയും ഉണ്ടാകാതിരിക്കാൻ സംയമനവും ക്ഷമയും അനിവാര്യമാണ്.`,
        affectingArea: isMinor ? "കായിക ഊർജ്ജവും സുഹൃദ്ബന്ധങ്ങളും" : "സംസാരശൈലി, പങ്കാളിത്തം, തീരുമാന വേഗത",
        exactAction: `ചൊവ്വാഴ്ചകളിൽ കോപം നിയന്ത്രിക്കാനും ശാന്തമായി സംസാരിക്കാനും ശ്രദ്ധിക്കുക; രാവിലെ ${ctx.localizedYogiDirection} ദിശയിൽ വിളക്ക് തെളിയിക്കുക.`,
      };
    }
    if (low.includes("sarpa") || low.includes("kaal")) {
      return {
        doingNow: isMinor
          ? "പ്രയത്നത്തിന് ഫലം കാണാൻ ചെറിയ കാത്തിരിപ്പ് വേണ്ടിവരുമെങ്കിലും സ്ഥിരതയുള്ള പരിശീലനം വഴി മികച്ച മികവ് നേടാം."
          : "രാഹു-കേതു അച്ചുതണ്ടിന്റെ പ്രഭാവം കാരണം അവസാന നിമിഷങ്ങളിൽ പ്രതീക്ഷിച്ചതിലും കൂടുതൽ കാത്തിരിപ്പും സൂക്ഷ്മ പരിശോധനയും ആവശ്യമായി വരുന്നു.",
        affectingArea: isMinor ? "ഏകാഗ്രതയും തുടർച്ചയായ പരിശീലനവും" : "ദീർഘകാല ലക്ഷ്യങ്ങളും പ്രധാന തീരുമാനങ്ങളിലെ സമയക്രമവും",
        exactAction: "ഏതൊരു വലിയ ചുവടും ചുറ്റുമുള്ള ബഹളത്തിൽ ചാടാതെ രേഖാമൂലം പ്ലാൻ ചെയ്ത് തുടങ്ങുക; ശനിയാഴ്ചകളിൽ പ്രാർത്ഥന മുടക്കാതെ സൂക്ഷിക്കുക.",
      };
    }
    if (low.includes("shani") || low.includes("sade") || low.includes("ashtama")) {
      return {
        doingNow: isMinor
          ? `ചന്ദ്രനിൽ നിന്ന് ${ctx.shaniHouseFromMoon}-ാം ഭാവത്തിലെ ശനി സഞ്ചാരം കുട്ടിയോട് കൃത്യനിഷ്ഠയും സ്ഥിരോത്സാഹവും പഠിപ്പിക്കുന്നു.`
          : `ചന്ദ്രനിൽ നിന്ന് ${ctx.shaniHouseFromMoon}-ാം ഭാവത്തിലുള്ള ശനി കുറുക്കുവഴികൾ അടച്ച് കൃത്യനിഷ്ഠയും പക്വതയും ഉറപ്പാക്കുകയാണ്.`,
        affectingArea: isMinor ? "ദിവസേനയുള്ള പഠന ചിട്ടയും ഉറക്കവും" : "ജോലിഭാരം, ഉത്തരവാദിത്തം, ക്ഷമാപരീക്ഷണം",
        exactAction: "ശനിയാഴ്ചകളിൽ ചെറിയ സന്നദ്ധസേവനമോ പ്രായമായവർക്കുള്ള സഹായമോ ചെയ്ത് കർത്തവ്യങ്ങൾ അന്നന്നു തീർക്കുക.",
      };
    }
    if (low.includes("tithi") || low.includes("shunya")) {
      return {
        doingNow: isMinor
          ? "ജന്മതിഥിയുടെ സൂക്ഷ്മ സ്വഭാവം കാരണം തുടക്കത്തിൽ മടിയുണ്ടായാലും ഒരിക്കൽ തുടങ്ങിയാൽ കാര്യങ്ങൾ ഭംഗിയായി പൂർത്തിയാക്കും."
          : "തിഥി ശൂന്യ പ്രഭാവം കൊണ്ട് പ്രധാന കരാറുകളിലും ധനവിനിമയത്തിലും രണ്ടുതവണ പരിശോധിക്കേണ്ട സാഹചര്യം ഉണ്ടാകുന്നു.",
        affectingArea: isMinor ? "തുടക്കത്തിലെ മടിയും ആത്മവിശ്വാസവും" : "കരാറുകൾ, സാമ്പത്തിക രേഖകൾ, സമയനിഷ്ഠ",
        exactAction: `പ്രധാന കരാറുകളും അപേക്ഷകളും ${ctx.localizedYogiDay} ദിവസത്തിൽ ശാന്തമായി പരിശോധിച്ച ശേഷം മാത്രം ഉറപ്പിക്കുക.`,
      };
    }
    if (low.includes("yoga")) {
      return {
        doingNow: isMinor
          ? "ജന്മയോഗത്തിന്റെ സ്വഭാവത്താൽ ചിന്തകൾ വേഗം മാറാമെങ്കിലും ഇഷ്ടമുള്ള വിഷയത്തിൽ വലിയ പ്രതിഭ കാണിക്കുന്നു."
          : "പഞ്ചാംഗ യോഗ വ്യതിയാനം കാരണം അമിത പ്രതീക്ഷയും തിരക്കും വിചാരിച്ചിടത്തേക്ക് ശ്രദ്ധ തെറ്റിക്കാൻ ഇടയുണ്ട്.",
        affectingArea: isMinor ? "ശ്രദ്ധാകേന്ദ്രീകരണവും മനോഭാവവും" : "മാനസിക സ്വസ്ഥതയും ദിനചര്യയിലെ ക്രമവും",
        exactAction: "പ്രഭാതത്തിൽ 5 മിനിറ്റ് ദീർഘശ്വാസ പരിശീലനവും ശുഭചിന്തയും ശീലമാക്കി വലിയ തീരുമാനങ്ങൾ ശാന്തതയോടെ എടുക്കുക.",
      };
    }
    if (low.includes("karana") || low.includes("vishti") || low.includes("bhadra")) {
      return {
        doingNow: isMinor
          ? "ജന്മകരണ പ്രഭാവത്താൽ വേഗത്തിൽ കാര്യങ്ങൾ തീർക്കാനുള്ള പ്രവണതയുണ്ട്; തിരക്കില്ലാതെ ശ്രദ്ധിച്ചാൽ പിഴവുകൾ ഒഴിയും."
          : "കരണ സ്വാധീനം അവസാന ഘട്ടത്തിലുള്ള ചെറിയ ആശയക്കുഴപ്പങ്ങളും യാത്രാ-സമയ തടസ്സങ്ങളും ഒഴിവാക്കാൻ ജാഗ്രത ആവശ്യപ്പെടുന്നു.",
        affectingArea: isMinor ? "പരീക്ഷാ സമയക്രമവും സൂക്ഷ്മതയും" : "യാത്രകൾ, സമയക്രമീകരണം, അവസാനവട്ട പരിശോധന",
        exactAction: "യാത്രകൾക്കും കൂടിക്കാഴ്ചകൾക്കും 15 മിനിറ്റ് അധിക സമയം കരുതുകയും രേഖകൾ മുൻകൂട്ടി തയ്യാറാക്കുകയും ചെയ്യുക.",
      };
    }
    if (low.includes("chandala") || low.includes("grahan") || low.includes("pitru")) {
      return {
        doingNow: isMinor
          ? "വ്യത്യസ്തമായി ചിന്തിക്കാനുള്ള കഴിവും അസാധാരണ കൗതുകവും ഈ യോഗം നൽകുന്നു; ശരിയായ ഗുരുക്കന്മാരുടെ ഉപദേശം വലിയ ഗുണം ചെയ്യും."
          : "പരമ്പരാഗത രീതികളിൽ നിന്ന് വ്യത്യസ്തമായ ചിന്തയും ചിലപ്പോൾ അകാരണമായ സന്ദേഹവും ഉണ്ടാകാം; ഗുരുജനങ്ങളുടെ ഉപദേശം വ്യക്തത നൽകും.",
        affectingArea: isMinor ? "മുതിർന്നവരുടെ മാർഗ്ഗനിർദ്ദേശവും പഠനവഴിയും" : "കുടുംബ പാരമ്പര്യം, ഉപദേശ സ്വീകരണം, ആത്മവിശ്വാസം",
        exactAction: "കുടുംബത്തിലെ മുതിർന്നവരോട് ആദരവും നന്ദിയും പുലർത്തുകയും വ്യാഴാഴ്ചകളിൽ പ്രാർത്ഥനയും വായനയും മുടക്കാതിരിക്കുകയും ചെയ്യുക.",
      };
    }
    if (low.includes("kemadruma") || low.includes("gandanta") || low.includes("sandhi")) {
      return {
        doingNow: isMinor
          ? "വൈകാരികമായി അല്പം സംവേദനക്ഷമത കൂടുതലുള്ള ഘട്ടമാണ്; കുടുംബത്തിലെ സ്നേഹപൂർണ്ണമായ സംസാരം മനസ്സിന് ഉണർവ് നൽകും."
          : `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} മാറ്റഘട്ടത്തിൽ മനസ്സിന് ഒറ്റപ്പെടലോ ആശയക്കുഴപ്പമോ തോന്നാമെങ്കിലും പുതിയ വാതിലുകൾ തുറക്കപ്പെടുകയാണ്.`,
        affectingArea: isMinor ? "വൈകാരിക സുരക്ഷിതത്വവും ഉറക്കവും" : "മാനസിക സന്തുലനവും ദശാമാറ്റത്തിലെ തീരുമാനങ്ങളും",
        exactAction: "തിങ്കളാഴ്ചകളിൽ മനസ്സിലെ ചിന്തകൾ ഡയറിയിൽ എഴുതുകയും വിശ്വസ്തരായവരുമായി തുറന്നു സംസാരിക്കുകയും ചെയ്യുക.",
      };
    }
    return {
      doingNow: isMinor
        ? `${ctx.devoteeName}-ന്റെ പ്രായത്തിനനുസരിച്ച് ചെറിയ അശ്രദ്ധയും ഉറക്കത്തിലെ ചഞ്ചലതയും ചിട്ടപ്പെടുത്തേണ്ട ഘട്ടം.`
        : `${ctx.currentMahadasha} ദശയിൽ അനാവശ്യ ചിന്താഭാരം ഒഴിവാക്കി വ്യക്തമായ ദിനചര്യയിലൂടെ മനഃശാന്തി നിലനിർത്തേണ്ട സമയം.`,
      affectingArea: isMinor ? "പഠന ശ്രദ്ധയും ശാരീരിക ഉന്മേഷവും" : "കുടുംബ സമാധാനവും തൊഴിൽ-സാമ്പത്തിക സ്ഥിരതയും",
      exactAction: `${ctx.localizedYogiDay} ദിവസങ്ങളിൽ ശുദ്ധമനസ്സോടെ ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വര സ്മരണയും ദീപാരാധനയും നടത്തുക.`,
    };
  };

  for (const d of rawList.slice(0, 3)) {
    const title = resolveDoshaNameMl(d.id, d.name?.en);
    const details = mapDoshaDetailsMl(d.id, d.name?.en);
    out.push({
      id: d.id,
      title,
      severityLabel: severityLabelMl(d.severity),
      doingNow: details.doingNow,
      affectingArea: details.affectingArea,
      exactAction: details.exactAction,
    });
  }

  const maandiSav = ctx.savTable[(ctx.lagnaRashiIdx + ctx.maandiHouse - 1) % 12] ?? 28;
  out.push({
    id: "maandi_knot_audit",
    title: `മാന്ദി (ഗുളിക) സ്ഥാന പരിശോധന (${ctx.maandiHouse}-ാം ഭാവം • ${ctx.maandiRashiName})`,
    severityLabel: "സൂക്ഷ്മ വിന്യാസം",
    doingNow: isMinor
      ? `${ctx.maandiDomainAffected} മേഖലയിൽ കുട്ടിക്ക് ചെറിയ കൗതുകവും അവസാന നിമിഷത്തെ ജാഗ്രതയും പ്രകടമാകുന്നു (${maandiSav} ബിന്ദു).`
      : stage === "genz"
      ? `${ctx.maandiDomainAffected} കാര്യങ്ങളിൽ പ്രോജക്റ്റുകളോ അപേക്ഷകളോ അവസാന ഘട്ടത്തിൽ ഒന്ന് സൂക്ഷ്മമായി പരിശോധിക്കാൻ മാന്ദി ഓർമ്മിപ്പിക്കുന്നു (${maandiSav} ബിന്ദു).`
      : `${ctx.maandiDomainAffected} മേഖലയിൽ മറ്റുള്ളവരോട് തുറന്നു പറയാത്ത സൂക്ഷ്മമായ ആശങ്കകൾ മനസ്സിൽ തങ്ങാതിരിക്കാൻ സ്വന്തം മേൽനോട്ടം ഗുണം ചെയ്യും (${maandiSav} ബിന്ദു).`,
    affectingArea: ctx.maandiDomainAffected,
    exactAction: `നിത്യേന രാവിലെ 10 മിനിറ്റ് ശാന്തമായി വിളക്കു തെളിയിച്ച് ${ctx.yogiPlanetName} സ്മരണയും സത്കർമ്മവും ചെയ്യുക.`,
  });

  return out;
}

export function buildMalayalamStoryChapters(
  ctx: StoryEngineInput,
  edition: number
): GeneratedStoryChapter[] {
  const ed = ((edition % 4) + 4) % 4;
  const stage = getLifeStageMl(ctx.ageYears);
  const isChild = stage === "child";
  const isTeen = stage === "teen";
  const isMinor = isChild || isTeen;
  const isGenZ = stage === "genz";
  const isSenior = stage === "senior";
  const marital = ctx.maritalContext || (isMinor ? "unmarried" : "unspecified");

  const savAt = (hNum: number) => ctx.savTable[(ctx.lagnaRashiIdx + hNum - 1) % 12] ?? 28;
  const {
    badhakaHouse,
    badhakaInfo,
    house1Info,
    house4Info,
    house9Info,
    reportDateDisplay,
    precisionProfileSummary,
    taraLabelLocalized,
    liveTarabala,
  } = ctx.extendedPrecision;

  const saturnHouse = ((ctx.saturnRashiIdx - ctx.lagnaRashiIdx + 12) % 12) + 1;
  const jupiterHouse = ((ctx.jupiterRashiIdx - ctx.lagnaRashiIdx + 12) % 12) + 1;
  const bhriguHouse = Math.max(1, Math.min(12, Number(ctx.bhriguBinduHouseFromMoon || 9)));
  const yogasStr = ctx.detectedYogasSummary || "ശുഭ ധന-കർമ്മ ഗ്രഹബന്ധം";
  const hero = ctx.heroPlanetName;
  const ally = ctx.nearestColleagueName === hero ? house1Info.lordName : ctx.nearestColleagueName;
  const creativePartner = ctx.house5Info.lordName === hero ? ally : ctx.house5Info.lordName;
  const heroAllyLabel = hero === ally ? `${hero} (${house1Info.lordName} പിന്തുണയോടെ)` : `${hero}, ${ally}`;
  const ch9AltHouse = saturnHouse === 6 ? 10 : 6;
  const ch10AltHouse = jupiterHouse === 9 ? 5 : 9;
  const ch21FocusHouse = badhakaHouse === 8 ? 11 : 8;

  const mahaTone = getGrahaToneMl(ctx.rawMaha);
  const bhuktiTone = getGrahaToneMl(ctx.rawBhukti);
  const tarabalaNoDate = `${taraLabelLocalized} (${liveTarabala.score}%)`;
  const vedhaStr = ctx.guruVedhaObstructed ? "സൂക്ഷ്മ വേധ ജാഗ്രത ആവശ്യമാണ്" : "വേധ തടസ്സങ്ങളില്ലാതെ തുറന്ന അനുകൂലത";

  const sadeLine = [12, 1, 2].includes(ctx.shaniHouseFromMoon)
    ? `നിലവിൽ ഏഴരശനി കാലഘട്ടമായതിനാൽ (ചന്ദ്രനിൽ നിന്ന് ${ctx.shaniHouseFromMoon}-ാം ഭാവം)`
    : ctx.shaniHouseFromMoon === 8
    ? "അഷ്ടമശനി കാലഘട്ടമായതിനാൽ (ചന്ദ്രനിൽ നിന്ന് 8-ാം ഭാവം)"
    : ctx.shaniHouseFromMoon === 4
    ? "അർദ്ധാഷ്ടമശനി സഞ്ചാരമായതിനാൽ (ചന്ദ്രനിൽ നിന്ന് 4-ാം ഭാവം)"
    : `ചന്ദ്രനിൽ നിന്ന് ${ctx.shaniHouseFromMoon}-ാം ഭാവത്തിൽ ശനി സഞ്ചരിക്കുന്നതിനാൽ`;

  const eyebrowCycle = [
    "ജന്മനക്ഷത്ര മനഃശാസ്ത്ര ദർശനം",
    "ഗ്രഹനില പ്രായോഗിക വായന",
    "നിത്യജീവിത ജ്യോതിഷ കണ്ണാടി",
    "പരാശര അഷ്ടകവർഗ്ഗ സന്ദേശം",
    "ദശാ-ഗോചര സമയവിചാരം",
  ];
  const promptLabels = ["പ്രധാന ചോദ്യം:", "ചിന്താവിഷയം:", "ഹൃദയചോദ്യം:", "വഴികാട്ടി ചോദ്യം:"];
  const themeCycle: NarrativeThemeKey[] = ["cinema", "nakshatra", "yoga_karana", "near_far", "parable"];

  const pickHook = (variants: [string, string, string, string], chIdx: number) => variants[(ed + chIdx * 0) % 4]!;
  const pickP2Lead = (chNum: number): string => {
    const leads = [
      "പ്രായോഗികമായി ചിന്തിക്കുമ്പോൾ,",
      "ജാതക ഗണിതത്തിനപ്പുറം ജീവിതത്തിൽ,",
      "ദൈനംദിന അനുഭവങ്ങളുമായി ചേർത്തുവായിക്കുമ്പോൾ,",
      "പലരും ശ്രദ്ധിക്കാതെ പോകുന്ന കാര്യം ഇതാണ് —",
      "സൂക്ഷ്മമായ ഈ ഗ്രഹബന്ധം പറയുന്നതനുസരിച്ച്,",
      "തിടുക്കമില്ലാതെ വിലയിരുത്തുമ്പോൾ,",
      "മനഃശാസ്ത്രപരമായി നോക്കുമ്പോൾ,",
      "നിങ്ങളുടെ പ്രായവും സാഹചര്യവും ചേരുമ്പോൾ,",
      "ചുറ്റുപാടുകളുടെ സമ്മർദ്ദം മാറ്റി ചിന്തിച്ചാൽ,",
      "ശാന്തമായ ഒരു നിരീക്ഷണത്തിൽ തെളിയുന്നത്,",
    ];
    return leads[(chNum + ed) % leads.length]!;
  };

  interface ChapterSpecMl {
    num: number;
    sec: 1 | 2 | 3 | 4 | 5;
    icon: string;
    title: string;
    badge: string;
    question: string;
    hooks: [string, string, string, string];
    p1: string;
    p2: string;
    p3: string;
    p4: string;
    guidance: string;
    anchors: string[];
    nearLabel: string;
    nearValue: string;
    farLabel: string;
    farValue: string;
    verdict: string;
    focusHouse?: number;
    focusYearOffset?: number;
  }

  const chapterSpecs: ChapterSpecMl[] = [
    {
      num: 1,
      sec: 1,
      icon: "🪞",
      title: `ആദ്യ ദർശനം: മനസ്സിലെ നിശബ്ദ ചോദ്യവും [${reportDateDisplay}] താരാബലവും`,
      badge: "ആന്തരിക ഉണർവ്",
      question: `${ctx.devoteeName}, [${reportDateDisplay}] തീയതിയിലെ ${tarabalaNoDate} നൽകുന്ന പ്രത്യേക സൂചനയെന്താണ്?`,
      hooks: [
        isGenZ
          ? "പുറമെ എല്ലാം സാധാരണമാണെന്ന് തോന്നുമ്പോഴും ഉള്ളിൽ 'അടുത്ത ചുവട് എന്തായിരിക്കണം' എന്ന ഒരൊറ്റ ചോദ്യം മനസ്സിൽ തിരിയുന്നുണ്ടല്ലേ?"
          : isMinor
          ? "പുതിയ കാര്യങ്ങൾ വേഗം മനസ്സിലാക്കുമ്പോഴും ഉള്ളിൽ ചെറിയ മടിയും സന്തോഷവും ഒരുമിച്ച് തോന്നുന്ന മനസ്സാണ് നിങ്ങളുടേത്."
          : `${ctx.lagnaRashiName} ലഗ്നത്തിൽ ജനിച്ച നിങ്ങൾക്ക് ജീവിതത്തിലെ വലിയ തീരുമാനങ്ങളിൽ എപ്പോഴും തെളിഞ്ഞ വ്യക്തത നിർണ്ണായകമാണ്.`,
        `${ctx.nakshatraName} നക്ഷത്രത്തിന്റെ സ്പന്ദനം കൊണ്ട് ചുറ്റുമുള്ളവരുടെ മനസ്സിലെ മാറ്റങ്ങൾ വാക്കുകൾക്ക് മുമ്പേ തിരിച്ചറിയാൻ നിങ്ങൾക്ക് കഴിയുന്നു.`,
        "വലിയ ശബ്ദമുണ്ടാക്കാതെ നിശബ്ദമായി കാര്യങ്ങൾ പ്ലാൻ ചെയ്യുന്ന സ്വഭാവമാണ് നിങ്ങളുടെ യഥാർത്ഥ കരുത്ത്.",
        "മറ്റുള്ളവരുടെ തിരക്കിന് അനുസരിച്ച് ഓടുന്നതിനേക്കാൾ സ്വന്തം താളം കണ്ടെത്തുമ്പോഴാണ് നിങ്ങൾ ഏറ്റവും തിളങ്ങുന്നത്.",
      ],
      p1: `പുറമെ ശാന്തമായി സംസാരിക്കുമ്പോഴും ${ctx.devoteeName}-ന്റെ മനസ്സിൽ പരിഹാരം കാത്തിരിക്കുന്ന ഒരു പ്രധാന തീരുമാനമുണ്ട്. [${reportDateDisplay}] തീയതിയിലെ ${precisionProfileSummary.liveTarabalaHeadline} സ്ഥിതി മനസ്സിലെ ആശയക്കുഴപ്പം നീക്കി വ്യക്തമായ ദിശ നൽകുന്നു.`,
      p2: `${pickP2Lead(1)} ${ctx.moonRashiName} ചന്ദ്രരാശിയും ${ctx.nakshatraName} നക്ഷത്രവും ചേർന്ന് ചുറ്റുപാടുകളെ ആഴത്തിൽ വായിക്കാനുള്ള കഴിവ് നൽകുന്നു. ലഗ്നത്തിൽ ${savAt(1)} ബിന്ദുക്കൾ ഉള്ളതിനാൽ പ്രതിരോധശേഷി ഉറച്ചതാണ്.`,
      p3: isGenZ
        ? "ചുറ്റുമുള്ളവരുടെ തിരക്കും സമൂഹമാധ്യമങ്ങളിലെ താരതമ്യവും കണ്ട് സ്വന്തം വേഗതയെ സംശയിക്കരുത്; നിങ്ങളുടെ പ്രധാന ആശയങ്ങൾ ഒരു നോട്ടുബുക്കിൽ എഴുതി ക്രമപ്പെടുത്തുക."
        : isMinor
        ? "ചെറിയ ആശയങ്ങൾ പോലും മടിക്കാതെ മാതാപിതാക്കളോടും അദ്ധ്യാപകരോടും പങ്കുവെക്കുന്നത് ആത്മവിശ്വാസം വളർത്തും."
        : "തിടുക്കത്തിൽ മറുപടി പറയുന്നതിന് പകരം തീരുമാനങ്ങൾ എഴുതി വിലയിരുത്തുന്നത് അനാവശ്യ പിഴവുകൾ ഒഴിവാക്കും.",
      p4: `നിലവിലെ ${ctx.currentMahadasha} മഹാദശയും ${ctx.currentBhuktiLord} അപഹാരവും മനസ്സിലെ ആഴത്തിലുള്ള ചോദ്യങ്ങൾക്ക് പ്രായോഗിക ഉത്തരം കൊണ്ടുവരുന്ന സമയമാണിത്.`,
      guidance: `[${reportDateDisplay}] താരാബല പ്രകാരം ഇന്ന് തിരക്കിട്ട മാറ്റങ്ങളേക്കാൾ ശാന്തമായ വ്യക്തതയാണ് വിജയം തരുന്നത്.`,
      anchors: [ctx.lagnaRashiName, ctx.nakshatraName, `[${reportDateDisplay}]`],
      nearLabel: "ഇപ്പോൾ അരികിൽ",
      nearValue: `താരാബലം ${liveTarabala.score}% (${reportDateDisplay})`,
      farLabel: "പിന്നിലാകുന്നത്",
      farValue: "പഴയ മനക്ലേശം",
      verdict: `${taraLabelLocalized} • ${liveTarabala.score}%`,
      focusHouse: 1,
    },
    {
      num: 2,
      sec: 1,
      icon: "🧭",
      title: `ജാതക നായകൻ ${hero} ഗ്രഹവും സഹായി ${ally} ബലവും`,
      badge: "നായക ഗ്രഹശക്തി",
      question: `എന്റെ പ്രയത്നങ്ങളിൽ ${hero} ഗ്രഹത്തിനൊപ്പം ${ally} ഗ്രഹത്തിന് ഇത്ര പ്രാധാന്യം വരുന്നത് എന്തുകൊണ്ട്?`,
      hooks: [
        "ഒറ്റയ്ക്ക് എല്ലാം ചുമലിലേറ്റാൻ ശ്രമിക്കുമ്പോൾ തളർച്ച തോന്നും — ശരിയായ കൂട്ടാളിയെ ചേർക്കുമ്പോൾ അതേ പ്രയത്നം ഇരട്ടി വേഗത്തിലാകും.",
        `നിങ്ങളുടെ ജാതകത്തിലെ നായകൻ ${hero} വലിയ സ്വപ്നങ്ങൾ കാണിക്കുമ്പോൾ, ${ally} അത് പ്രാവർത്തികമാക്കുന്ന പ്രായോഗിക ബുദ്ധി നൽകുന്നു.`,
        "ടീം വർക്കും ശരിയായ മാർഗ്ഗനിർദ്ദേശവും ചേരുമ്പോൾ നിങ്ങളുടെ കഴിവുകൾ പതിന്മടങ്ങ് തിളങ്ങും.",
        `കഠിനാധ്വാനവും കൃത്യമായ ആസൂത്രണവും കൈകോർക്കുന്ന നിമിഷമാണ് ${hero}–${ally} സമവാക്യം.`,
      ],
      p1: `നിത്യജീവിതത്തിൽ പ്രയത്നവും കൃത്യമായ പ്ലാനിംഗും ഒരുമിക്കുമ്പോഴാണ് ഫലം വേഗത്തിൽ കിട്ടുന്നത്; അതുപോലെ നിങ്ങളുടെ ജാതകത്തിൽ ${hero} (${ctx.heroPlanetHouse}-ാം ഭാവം, ${ctx.heroPlanetRashi}) ഉറച്ച തീരുമാനശേഷിയും ${ally} (${ctx.nearestColleagueHouse}-ാം ഭാവം) പ്രായോഗിക പിന്തുണയും നൽകുന്നു.`,
      p2: `${pickP2Lead(2)} ${hero} ഒറ്റയ്ക്ക് പ്രവർത്തിക്കുമ്പോൾ വരുന്ന സമയതാമസം ${ally} ഗ്രഹത്തിന്റെ സദ്ഭാവങ്ങൾ ചേരുമ്പോൾ മാറുന്നു. ശരിയായ സുഹൃത്തുക്കളെയും ഉപദേശകരെയും കൂടെ നിർത്തുന്നത് വലിയ നേട്ടമാണ്.`,
      p3: isGenZ
        ? "പഠനത്തിലോ പ്രോജക്റ്റുകളിലോ എല്ലാം സ്വയം ചെയ്യണമെന്ന വാശി വിട്ട് മികച്ച ഉപദേഷ്ടാക്കളെയും സഹപ്രവർത്തകരെയും വിശ്വസിക്കുക."
        : isMinor
        ? "കൂട്ടുകാരുമൊത്തും വീട്ടുകാരുമൊത്തും ചേർന്ന് പ്രവർത്തിക്കുമ്പോൾ നിങ്ങളുടെ നേതൃത്വഗുണം തിളങ്ങും."
        : "പ്രധാന ചുമതലകൾ വിശ്വസ്തരുമായി പങ്കിട്ട് കൃത്യതയോടെ നയിക്കുന്നത് വലിയ വിശ്വാസം നേടിത്തരും.",
      p4: `ലഗ്നാധിപൻ ${house1Info.lordName} (${house1Info.placedHouse}-ാം ഭാവം) നൽകുന്ന ഈ പിന്തുണ ജീവിതത്തിൽ സ്ഥിരമായ ഉയർച്ച ഉറപ്പാക്കുന്നു.`,
      guidance: `${heroAllyLabel} എന്നീ ബലങ്ങളെ ക്ഷമയോടും ബുദ്ധിയോടും യോജിപ്പിച്ചാൽ തടസ്സങ്ങൾ അനായാസം മറികടക്കാം.`,
      anchors: [hero, ally, `${house1Info.placedHouse}-ാം ഭാവം`],
      nearLabel: "ഇപ്പോൾ അരികിൽ",
      nearValue: heroAllyLabel,
      farLabel: "പിന്നിലാകുന്നത്",
      farValue: "ഒറ്റയ്ക്കുള്ള ആശയക്കുഴപ്പം",
      verdict: hero,
      focusHouse: ctx.heroPlanetHouse,
    },
    {
      num: 3,
      sec: 1,
      icon: "🔑",
      title: `രഹസ്യ ഭാഗ്യകവാടം: യോഗി ${ctx.yogiPlanetName} & അവയോഗി ${ctx.avayogiPlanetName}`,
      badge: "യോഗി-അവയോഗി സമവാക്യം",
      question: `ഭാഗ്യം തുറക്കുന്ന യോഗി ഗ്രഹമായ ${ctx.yogiPlanetName}-ന്റെ കരുത്ത് എങ്ങനെ ഉപയോഗിക്കാം?`,
      hooks: [
        "ചില ദിവസങ്ങളിൽ എല്ലാം ഒരു ഫോൺ കോളിൽ ശരിയാവുകയും മറ്റു ചില ദിവസങ്ങളിൽ ചെറിയ കാര്യം പോലും വൈകുകയും ചെയ്യുന്നതിന് കൃത്യമായ കാരണമുണ്ട്.",
        `ശരിയായ ദിവസവും നിറവും ദിശയും ഉപയോഗിക്കുമ്പോൾ യോഗി ${ctx.yogiPlanetName} നിശബ്ദമായി വാതിലുകൾ തുറക്കുന്നു.`,
        `തിടുക്കത്തിലെ പിഴവുകളിൽ നിന്ന് രക്ഷപ്പെടാൻ അവയോഗി ${ctx.avayogiPlanetName} നൽകുന്ന സൂക്ഷ്മ മുന്നറിയിപ്പ് ശ്രദ്ധിച്ചാൽ മതി.`,
        "നല്ല ആശയങ്ങൾക്ക് ശരിയായ സമയം കൂടി ചേരുമ്പോഴാണ് ഭാഗ്യം പ്രയത്നത്തിനൊപ്പം നിൽക്കുന്നത്.",
      ],
      p1: `ചില ദിവസങ്ങളിൽ കാര്യങ്ങൾ എളുപ്പത്തിൽ നടക്കുകയും ചിലപ്പോൾ ചെറിയ തടസ്സങ്ങൾ വരുകയും ചെയ്യുന്നത് യോഗി ഗ്രഹമായ ${ctx.yogiPlanetName}-ന്റെ താളം കൊണ്ടാണ്. ${ctx.localizedYogiColor} നിറവും ${ctx.localizedYogiDirection} ദിശയും നിങ്ങൾക്ക് സ്വാഭാവിക പിന്തുണ നൽകുന്നു.`,
      p2: `${pickP2Lead(3)} മറുവശത്ത് അവയോഗി ഗ്രഹമായ ${ctx.avayogiPlanetName} തിടുക്കത്തിലും അശ്രദ്ധയിലും ചെറിയ പിഴവുകൾ വരുത്താൻ ശ്രമിച്ചേക്കാം. പ്രധാന സന്ദേശങ്ങളും കണക്കുകളും രണ്ടുതവണ പരിശോധിക്കുന്ന ശീലം ഇതിനെ തടയും.`,
      p3: isMinor
        ? `${ctx.localizedYogiDay} ദിവസങ്ങളിൽ പുതിയ പഠനവും നല്ല ശീലങ്ങളും തുടങ്ങുന്നത് മനസ്സിന് ഉണർവും സന്തോഷവും നൽകും.`
        : `പ്രധാന കൂടിക്കാഴ്ചകളും പുതിയ തുടക്കങ്ങളും ${ctx.localizedYogiDay} ദിവസത്തിൽ ക്രമീകരിക്കുന്നത് ആത്മവിശ്വാസവും ഫലസിദ്ധിയും ഇരട്ടിയാക്കും.`,
      p4: `അഷ്ടകവർഗ്ഗ പ്രകാരം 9-ാം ഭാഗ്യഭാവത്തിലെ ${savAt(9)} ബിന്ദുക്കളും 11-ാം ലാഭഭാവത്തിലെ ${savAt(11)} ബിന്ദുക്കളും ഈ യോഗിബലത്തെ കൂടുതൽ ശക്തിപ്പെടുത്തുന്നു.`,
      guidance: `${ctx.localizedYogiDay} ദിവസം പ്രധാന ലക്ഷ്യങ്ങൾക്കും ${ctx.avayogiPlanetName} സംബന്ധിച്ച തിരക്ക് ഒഴിവാക്കാനും പ്രയോജനപ്പെടുത്തുക.`,
      anchors: [ctx.yogiPlanetName, ctx.avayogiPlanetName, ctx.localizedYogiDay],
      nearLabel: "അനുകൂല ശക്തി",
      nearValue: `${ctx.yogiPlanetName} • ${ctx.localizedYogiDay}`,
      farLabel: "ഒഴിവാക്കേണ്ടത്",
      farValue: `${ctx.avayogiPlanetName} അശ്രദ്ധ`,
      verdict: ctx.yogiPlanetName,
      focusHouse: 9,
    },
    {
      num: 4,
      sec: 1,
      icon: "🌑",
      title: `${ctx.maandiHouse}-ാം ഭാവത്തിലെ മാന്ദി (${ctx.maandiRashiName}) സന്ദേശം`,
      badge: "മാന്ദി സൂക്ഷ്മത",
      question: `എന്തുകൊണ്ടാണ് ${ctx.maandiDomainAffected} എന്ന വിഷയത്തിൽ അവസാന നിമിഷം ചെറിയൊരു ജാഗ്രത വേണ്ടിവരുന്നത്?`,
      hooks: [
        "സന്ദേശം അയക്കും മുമ്പ് ഒരിക്കൽ കൂടി വായിക്കുന്നതുപോലെ, പ്രധാന കാര്യങ്ങളിൽ അവസാനവട്ട പരിശോധന നടത്താൻ പ്രേരിപ്പിക്കുന്ന ജാഗ്രതയാണ് മാന്ദി.",
        "ഭയപ്പെടേണ്ട ഒരു ഗ്രഹനിലയല്ല മാന്ദി — മറിച്ച് നിങ്ങളെ സൂക്ഷ്മതയുള്ള വിദഗ്ദ്ധനാക്കുന്ന ജാഗ്രതാ സംവിധാനമാണത്.",
        `${ctx.maandiHouse}-ാം ഭാവത്തിലെ മാന്ദി ചെറിയ അശ്രദ്ധകളിൽ നിന്ന് വലിയ നഷ്ടങ്ങൾ തടയുന്ന നിശബ്ദ കാവൽക്കാരനാണ്.`,
        "വിശദാംശങ്ങളിൽ ശ്രദ്ധ വെക്കുന്ന നിങ്ങളുടെ സ്വഭാവം തന്നെ പല വലിയ അബദ്ധങ്ങളിൽ നിന്നും നിങ്ങളെ രക്ഷിക്കുന്നു.",
      ],
      p1: `നിങ്ങളുടെ ${ctx.maandiHouse}-ാം ഭാവത്തിൽ (${ctx.maandiRashiName}) സ്ഥിതിചെയ്യുന്ന മാന്ദി, പ്രധാന രേഖകളിലും വാഗ്ദാനങ്ങളിലും സ്വന്തം മേൽനോട്ടം അനിവാര്യമാണെന്ന് കൃത്യമായി ഓർമ്മിപ്പിക്കുന്നു. ഇവിടെ ${savAt(ctx.maandiHouse)} ബിന്ദുക്കൾ ഉള്ളതിനാൽ ശരിയായ പരിശോധന വലിയ നേട്ടം തരും.`,
      p2: `${pickP2Lead(4)} പലരും മാന്ദിയെ ഭയത്തോടെ കാണാറുണ്ടെങ്കിലും വാസ്തവത്തിൽ അത് ആഴത്തിലുള്ള ഉത്തരവാദിത്തബോധവും വിശകലനശേഷിയും നൽകുന്ന ഗ്രഹബിന്ദുവാണ്. ${ctx.maandiDomainAffected} വിഷയങ്ങളിൽ അന്ധമായ വിശ്വാസം ഒഴിവാക്കാനാണ് ഇതിന്റെ സന്ദേശം.`,
      p3: isGenZ
        ? "ഓൺലൈൻ ഇടപാടുകളിലും പുതിയ കരാറുകളിലും നിബന്ധനകൾ വായിക്കാതെ സമ്മതിക്കുന്ന ശീലം മാറ്റുക — നിങ്ങളുടെ 5 മിനിറ്റ് പരിശോധന വലിയ സമാധാനം നൽകും."
        : isMinor
        ? "ചെറിയ കാര്യങ്ങളിൽ പോലും കൃത്യമായ ശ്രദ്ധയും വസ്തുക്കൾ അടുക്കിവെക്കുന്ന ശീലവും വലിയ മികവായി വളരും."
        : "പ്രധാന ഉത്തരവാദിത്തങ്ങൾ പൂർണ്ണമായും മറ്റുള്ളവരെ ഏൽപ്പിക്കാതെ സ്വന്തം മേൽനോട്ടം കൂടി നിലനിർത്തുക.",
      p4: `10-ാം കർമ്മഭാവത്തിലെ ${savAt(10)} ബിന്ദുക്കൾ ഈ സൂക്ഷ്മതയെ സ്ഥിരമായ പ്രൊഫഷണൽ നേട്ടമാക്കി മാറ്റാൻ പിന്തുണ നൽകുന്നു.`,
      guidance: `${ctx.maandiDomainAffected} മേഖലയിൽ വ്യക്തമായ കണക്കുകളും ശാന്തമായ അവസാനവട്ട പരിശോധനയും പിന്തുടരുക.`,
      anchors: [`${ctx.maandiHouse}-ാം ഭാവം`, ctx.maandiRashiName, `${savAt(ctx.maandiHouse)} ബിന്ദു`],
      nearLabel: "ശ്രദ്ധാ കേന്ദ്രം",
      nearValue: `${ctx.maandiHouse}-ാം ഭാവ ജാഗ്രത`,
      farLabel: "അകലുന്നത്",
      farValue: "അകാരണ ആശങ്ക",
      verdict: `${ctx.maandiHouse}-ാം ഭാവം`,
      focusHouse: ctx.maandiHouse,
    },
    {
      num: 5,
      sec: 1,
      icon: "🌀",
      title: `പഞ്ചഭൂത സ്വഭാവം: ${ctx.dominantElement} പ്രഭാവം`,
      badge: "പഞ്ചഭൂത സമന്വയം",
      question: `${ctx.dominantElement} എന്റെ ചിന്തകളെയും ഊർജ്ജ നിലയെയും എങ്ങനെയാണ് നിയന്ത്രിക്കുന്നത്?`,
      hooks: [
        "നിങ്ങൾ പെട്ടെന്ന് കത്തിപ്പടരുന്ന തീപോലെയാണോ, അതോ എല്ലാം ഉള്ളിലൊതുക്കി ആഴത്തിൽ ചിന്തിക്കുന്ന ജലം പോലെയാണോ? നിങ്ങളുടെ മൂലകം അതിന് ഉത്തരം നൽകും.",
        "ചിലർക്കൊപ്പം സംസാരിക്കുമ്പോൾ ഊർജ്ജം കൂടുന്നതും മറ്റു ചിലപ്പോൾ മനസ്സ് വേഗം തളരുന്നതും ജാതകത്തിലെ പഞ്ചഭൂത അനുപാതം കൊണ്ടാണ്.",
        `നിങ്ങളുടെ ഉള്ളിലെ ${ctx.dominantElement} ബലത്തെ എങ്ങനെ തളരാതെ ക്രിയാത്മകമാക്കാം എന്നതാണ് ഈ അധ്യായം പറയുന്നത്.`,
        "വ്യക്തിത്വത്തിലെ ശക്തിയും അമിത വേഗതയും തമ്മിലുള്ള സന്തുലിതാവസ്ഥയാണ് ശരിയായ മനോബലം.",
      ],
      p1: `നിത്യജീവിതത്തിലെ സമ്മർദ്ദങ്ങളിൽ നിങ്ങളുടെ മനസ്സ് എങ്ങനെ പ്രതികരിക്കുന്നുവെന്നത് ജാതകത്തിലെ ${ctx.dominantElement} പ്രാബല്യം വ്യക്തമാക്കുന്നു. ഇത് തീരുമാനങ്ങളിലും സംസാരരീതിയിലും നിങ്ങൾക്ക് തനതായ വ്യക്തിത്വം നൽകുന്നു.`,
      p2: `${pickP2Lead(5)} നക്ഷത്രാധിപന്റെയും ${ctx.lagnaRashiName} ലഗ്നത്തിന്റെയും സ്വഭാവമനുസരിച്ച്, അമിത ആവേശമോ അമിത ചിന്തയോ വരുമ്പോൾ സ്വയം സമനില വീണ്ടെടുക്കാൻ നിങ്ങൾക്ക് പ്രത്യേക കഴിവുണ്ട്.`,
      p3: isGenZ
        ? "മണിക്കൂറുകളോളം സ്ക്രീനിന് മുന്നിൽ ഇരുന്ന് മനസ്സ് ചൂടാകുമ്പോൾ 10 മിനിറ്റ് പുറത്തെ ശുദ്ധവായുവിൽ നടക്കുന്നത് നിങ്ങളുടെ മൂലകബലം ഉടനടി പുനഃസ്ഥാപിക്കും."
        : "ദിവസവും രാവിലെ ശുദ്ധവായു ശ്വസിച്ച് ശാന്തമായി നടക്കുന്നതും കൃത്യസമയത്ത് വെള്ളം കുടിക്കുന്നതും ശാരീരിക-മാനസിക സന്തുലനം നിലനിർത്തും.",
      p4: `ചന്ദ്രരാശിയായ ${ctx.moonRashiName} മനസ്സിലെ വൈകാരിക തിരമാലകളെ ശാന്തമാക്കി ചിന്തകളിൽ തെളിമ നിറയ്ക്കുന്നു.`,
      guidance: `നിങ്ങളുടെ സ്വാഭാവിക ${ctx.dominantElement} ഊർജ്ജത്തെ തർക്കങ്ങളിലല്ല, ക്രിയാത്മക ലക്ഷ്യങ്ങളിലേക്ക് നയിക്കുക.`,
      anchors: [ctx.dominantElement, ctx.lagnaRashiName, ctx.moonRashiName],
      nearLabel: "സ്വാഭാവിക ബലം",
      nearValue: ctx.dominantElement,
      farLabel: "അകലുന്നത്",
      farValue: "മാനസിക ചാഞ്ചല്യം",
      verdict: ctx.dominantElement,
      focusHouse: 4,
    },
    {
      num: 6,
      sec: 1,
      icon: "📜",
      title: `ഷഡംഗ പഞ്ചാംഗ രഹസ്യം: ${ctx.tithiName} തിഥിയും ${ctx.yogaName} യോഗവും`,
      badge: "ജന്മ പഞ്ചാംഗ ശക്തി",
      question: `ജനന സമയത്തെ ${ctx.tithiName}, ${ctx.weekdayName}, ${ctx.yogaName} യോഗം എന്നിവ നൽകുന്ന വ്യക്തിത്വ രഹസ്യം എന്താണ്?`,
      hooks: [
        "നിങ്ങൾ ജനിച്ച ആഴ്‌ചയും തിഥിയും നിങ്ങളുടെ പ്രവൃത്തിവേഗതയിലും ഭാഗ്യതാളത്തിലും മറഞ്ഞിരിക്കുന്ന ഒരു വിരലടയാളം പോലെയാണ്.",
        `${ctx.weekdayName} വാരത്തിന്റെ കരുത്തും ${ctx.tithiName} തിഥിയുടെ ഭാവവും നിങ്ങളുടെ ആഴ്ചതോറുമുള്ള ഊർജ്ജ ചക്രത്തെ നിയന്ത്രിക്കുന്നു.`,
        "രാവിലെ എഴുന്നേറ്റ് ആദ്യ മണിക്കൂറിൽ എന്തു ചെയ്യുന്നു എന്നതിൽ നിന്ന് നിങ്ങളുടെ ജന്മപഞ്ചാംഗ ശക്തി ഉണരുന്നു.",
        `${ctx.yogaName} നിത്യയോഗവും ${ctx.karanaName} കരണവും ചേർന്ന് നിങ്ങൾക്ക് സഹജമായ കാര്യശേഷി നൽകുന്നു.`,
      ],
      p1: `നിങ്ങളുടെ ജന്മസമയത്തെ ${ctx.tithiName} തിഥിയും ${ctx.yogaName} നിത്യയോഗവും ${ctx.karanaName} കരണവും നിങ്ങളുടെ സ്വാഭാവിക പ്രവർത്തന ശൈലിയെ രൂപപ്പെടുത്തുന്നു. ${ctx.janmaHora} ഹോര ഇതിന് വ്യക്തമായ വേഗതയും പ്രായോഗികതയും പകരുന്നു.`,
      p2: `${pickP2Lead(6)} ${ctx.weekdayName} ജനനവാരം നിങ്ങളുടെ ആത്മവിശ്വാസത്തിന്റെ നട്ടെല്ലാണ്. മറ്റുള്ളവർ കാണാതെ വിടുന്ന സൂക്ഷ്മമായ അവസരങ്ങൾ തിരിച്ചറിയാൻ ഈ ജന്മപഞ്ചാംഗ ബലം സഹായിക്കുന്നു.`,
      p3: `ആഴ്ചതോറും ${ctx.weekdayName} പ്രഭാതത്തിൽ ആ ആഴ്ചയിലെ പ്രധാന ലക്ഷ്യങ്ങൾ മനസ്സിൽ ഉറപ്പിച്ച് പ്രവർത്തിക്കുന്നത് വലിയ ഏകാഗ്രത നൽകും. ആദ്യ ഒരു മണിക്കൂർ അനാവശ്യ ശ്രദ്ധാഭംഗങ്ങളില്ലാതെ സൂക്ഷിക്കുക.`,
      p4: `ഈ പഞ്ചാംഗ ഘടകങ്ങൾ 2-ാം ഭാവത്തിലെ ${savAt(2)} ബിന്ദുക്കളുമായി ചേർന്ന് സംസാരത്തിൽ മാന്യതയും വിശ്വാസ്യതയും വർദ്ധിപ്പിക്കുന്നു.`,
      guidance: `${ctx.weekdayName} പ്രഭാതത്തിൽ പ്രധാന ലക്ഷ്യങ്ങൾ കുറിച്ചുവെച്ച് പ്രവർത്തിക്കുന്നത് ഇരട്ടി ഫലം തരും.`,
      anchors: [ctx.tithiName, ctx.yogaName, ctx.weekdayName],
      nearLabel: "ജന്മ താളം",
      nearValue: `${ctx.tithiName} • ${ctx.weekdayName}`,
      farLabel: "പിന്നിലാകുന്നത്",
      farValue: "അനിയന്ത്രിത തിരക്ക്",
      verdict: ctx.weekdayName,
      focusHouse: 2,
    },
    {
      num: 7,
      sec: 2,
      icon: "🌌",
      title: `നിലവിലെ ${ctx.currentMahadasha} മഹാദശയുടെ കാലാവസ്ഥയും ലക്ഷ്യവും`,
      badge: "മഹാദശാ പ്രവാഹം",
      question: `${ctx.currentMahadasha} മഹാദശ ഇപ്പോൾ എന്റെ ജീവിതത്തിൽ എന്താണ് രൂപപ്പെടുത്തിക്കൊണ്ടിരിക്കുന്നത്?`,
      hooks: [
        "ജീവിതത്തിലെ ഓരോ കാലഘട്ടത്തിനും ഓരോ പശ്ചാത്തല സംഗീതമുണ്ട് — ഇപ്പോൾ നടക്കുന്ന പ്രമേയം അറിഞ്ഞാൽ അനാവശ്യ ഭയം മാറും.",
        `ഇപ്പോഴത്തെ ${ctx.currentMahadasha} മഹാദശ നിങ്ങളിൽ നിന്ന് എന്തു പ്രതീക്ഷിക്കുന്നുവെന്ന് അറിഞ്ഞാൽ പ്രയത്നങ്ങൾ പാഴാകില്ല.`,
        "മഴക്കാലത്ത് കുട പിടിക്കുന്നതുപോലെ, നടപ്പ് ദശാ കാലാവസ്ഥയ്ക്ക് അനുസരിച്ച് ചിന്തിക്കുമ്പോഴാണ് വിജയം എളുപ്പമാകുന്നത്.",
        `${ctx.currentMahadasha} ദശാധിപൻ നിങ്ങളുടെ ദീർഘകാല വളർച്ചയ്ക്ക് ഉറച്ച അടിത്തറ ഒരുക്കുകയാണ്.`,
      ],
      p1: `നിങ്ങളുടെ ഇപ്പോഴത്തെ ${ctx.currentMahadasha} മഹാദശ ജീവിതത്തിൽ വ്യക്തമായൊരു ദിശാമാറ്റം കൊണ്ടുവന്നിരിക്കുന്നു. ഇതിന്റെ പ്രധാന സ്വഭാവം ${mahaTone} എന്നതായതിനാൽ നിങ്ങളുടെ ചിന്തകളും മുൻഗണനകളും സ്വാഭാവികമായി മാറുന്നു.`,
      p2: `${pickP2Lead(7)} പലപ്പോഴും നമ്മൾ ആഗ്രഹിക്കുന്ന വേഗതയിലല്ലാതെ, നമ്മെ കൂടുതൽ പക്വതയുള്ളവരാക്കാനാണ് ദശാധിപൻ ശ്രമിക്കുന്നത്. ${ctx.lagnaRashiName} ലഗ്നത്തിന് ഈ കാലഘട്ടം ഉറച്ച അടിത്തറ പാകുന്ന സമയമാണ്.`,
      p3: isMinor
        ? "പഠനത്തിലും സ്വഭാവരൂപീകരണത്തിലും പുതിയ കാര്യങ്ങൾ പരീക്ഷിക്കാനും ഭയം കൂടാതെ മുന്നോട്ടുപോകാനും ഈ ദശാകാലം നല്ല ഉണർവ് നൽകുന്നു."
        : "താൽക്കാലിക കയ്യടികൾക്കപ്പുറം ദീർഘകാല വിശ്വാസ്യതയും നൈപുണ്യവും വളർത്തുന്ന പ്രയത്നങ്ങൾക്കാണ് ഈ മഹാദശയിൽ ഇരട്ടി ഫലം ലഭിക്കുന്നത്.",
      p4: `ജന്മദശാ ശിഷ്ടമായ ${ctx.janmaDashaBalance || ctx.currentMahadasha}-ൽ നിന്ന് വളർന്ന് ഇന്നത്തെ പക്വതയിലെത്തിയ നിങ്ങൾക്ക് ${ctx.currentMahadasha} ദശ ശക്തമായ പാഠങ്ങളും നേട്ടങ്ങളും സമ്മാനിക്കും.`,
      guidance: `${ctx.currentMahadasha} മഹാദശയുടെ സന്ദേശം ഉൾക്കൊണ്ട് തിരക്കില്ലാതെ ഉറച്ച കാൽവെപ്പുകൾ നടത്തുക.`,
      anchors: [ctx.currentMahadasha, ctx.lagnaRashiName, `${savAt(10)} ബിന്ദു`],
      nearLabel: "പ്രധാന കാലാവസ്ഥ",
      nearValue: `${ctx.currentMahadasha} മഹാദശ`,
      farLabel: "കഴിഞ്ഞു പോകുന്നത്",
      farValue: "പഴയ ആശയക്കുഴപ്പം",
      verdict: ctx.currentMahadasha,
      focusHouse: 10,
    },
    {
      num: 8,
      sec: 2,
      icon: "⏳",
      title: `അപഹാര വഴിത്തിരിവ്: ${ctx.currentBhuktiLord} ഭുക്തിയും ${ctx.bhuktiEndDate} മാറ്റവും`,
      badge: "ദശാ-ഭുക്തി താക്കോൽ",
      question: `${ctx.currentBhuktiLord} അപഹാരം അവസാനിക്കുന്ന ${ctx.bhuktiEndDate} വരെ എന്ത് പ്രതീക്ഷിക്കാം, എങ്ങനെ തയ്യാറെടുക്കാം?`,
      hooks: [
        `മഹാദശ പ്രധാന പാതയാണെങ്കിൽ, ${ctx.bhuktiEndDate} വരെയുള്ള ${ctx.currentBhuktiLord} അപഹാരം ഇന്നത്തെ പ്രധാന വളവാണ്.`,
        "വണ്ടിയുടെ ഗിയർ മാറ്റുന്നതിന് തൊട്ടുമുമ്പുള്ള ആ ചില നിമിഷങ്ങൾ പോലെയാണ് ഓരോ അപഹാരത്തിന്റെയും അവസാന ഘട്ടം.",
        `${ctx.bhuktiEndDate}-ന് ശേഷം വരാൻ പോകുന്ന പുതിയ അവസരങ്ങൾക്കായി ഇപ്പോൾത്തന്നെ ആയുധങ്ങൾ ഒരുക്കിവെക്കേണ്ട സമയമാണിത്.`,
        "പഴയ മന്ദഗതി മാറി പുതിയ തീരുമാനങ്ങളിലേക്ക് കടക്കുന്നതിനുള്ള കൃത്യമായ സമയസൂചികയാണിത്.",
      ],
      p1: `വരാനിരിക്കുന്ന ${ctx.bhuktiEndDate} വരെ നീളുന്ന ${ctx.currentMahadasha} മഹാദശയ്ക്കുള്ളിലെ ${ctx.currentBhuktiLord} അപഹാരം പ്രധാന വിഷയങ്ങളിൽ തീരുമാനമെടുക്കാനുള്ള വേഗതയും വ്യക്തതയും നൽകുന്നു. ഇത് ${bhuktiTone} എന്നതിലേക്കാണ് വിരൽ ചൂണ്ടുന്നത്.`,
      p2: `${pickP2Lead(8)} ഈ ഉപദശക്കാലം പഴയ അനിശ്ചിതത്വങ്ങൾ അവസാനിപ്പിച്ച് അടുത്ത ഘട്ടത്തിലേക്ക് പ്രവേശിക്കാനുള്ള തയ്യാറെടുപ്പ് സമയമാണ്. ലഭിക്കുന്ന ചെറിയ സൂചനകൾ പോലും ശ്രദ്ധയോടെ വായിക്കുക.`,
      p3: isGenZ
        ? `${ctx.bhuktiEndDate}-ന് മുമ്പ് സ്വന്തം കരിയർ രേഖകളും കഴിവുകളും ക്രമീകരിച്ച് തയ്യാറായി നിന്നാൽ വരാനിരിക്കുന്ന അവസരം വേഗത്തിൽ പിടിച്ചെടുക്കാം.`
        : isMinor
        ? `${ctx.bhuktiEndDate} വരെയുള്ള മാസങ്ങളിൽ പഠനക്കുറിപ്പുകളും ദൈനംദിന ചിട്ടകളും ശരിയാക്കുന്നത് വലിയ ആത്മവിശ്വാസം നൽകും.`
        : `${ctx.bhuktiEndDate}-ന് മുമ്പ് മുടങ്ങിക്കിടന്ന രേഖകളും സാമ്പത്തിക ക്രമങ്ങളും തീർത്തുവെയ്ക്കുന്നത് അടുത്ത വളർച്ചാഘട്ടം എളുപ്പമാക്കും.`,
      p4: `11-ാം ലാഭഭാവത്തിലെ ${savAt(11)} ബിന്ദുക്കളും 5-ാം ബുദ്ധിഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കളും ഈ കാലമാറ്റത്തിന് പിന്നാലെ അനുകൂല ഫലങ്ങൾ ഉറപ്പാക്കുന്നു.`,
      guidance: `${ctx.bhuktiEndDate} വരെയുള്ള ദിവസങ്ങളെ അടിത്തറ ശക്തമാക്കാനുള്ള സുവർണ്ണ തയ്യാറെടുപ്പ് കാലമായി പ്രയോജനപ്പെടുത്തുക.`,
      anchors: [ctx.currentBhuktiLord, ctx.bhuktiEndDate, `${savAt(11)} ബിന്ദു`],
      nearLabel: "വഴിത്തിരിവ്",
      nearValue: ctx.bhuktiEndDate,
      farLabel: "പിന്നിലാകുന്നത്",
      farValue: "പഴയ മന്ദഗതി",
      verdict: ctx.currentBhuktiLord,
      focusHouse: 11,
      focusYearOffset: 1,
    },
    {
      num: 9,
      sec: 2,
      icon: "🪐",
      title: `ശനി ഗോചര പരിശോധന (${ctx.shaniTransitRashi} • ${ctx.shaniHouseFromMoon}-ാം ഭാവം)`,
      badge: "ശനിയുടെ അച്ചടക്കം",
      question: `ചന്ദ്രനിൽ നിന്ന് ${ctx.shaniHouseFromMoon}-ാം ഭാവത്തിലുള്ള ശനി ഗോചരം എനിക്ക് എന്ത് യഥാർത്ഥ പാഠമാണ് നൽകുന്നത്?`,
      hooks: [
        "ശനിയെക്കുറിച്ച് കേട്ട് പേടിക്കേണ്ടതില്ല — ശനി കഠിനമായ അദ്ധ്യാപകനാണെങ്കിലും, പഠിപ്പിച്ച ശേഷം അർഹിക്കുന്ന സമ്മാനം ഉറപ്പായും നൽകും.",
        "വ്യാജമായ തിളക്കങ്ങൾ അഴിച്ച് നിങ്ങളുടെ യഥാർത്ഥ കഴിവുകളെ ഉരുക്കുപോലെ ഉറപ്പിക്കുന്നതാണ് ശനി ഗോചരത്തിന്റെ ലക്ഷ്യം.",
        "ഇന്ന് ചെയ്യാൻ മടി തോന്നുന്ന ചെറിയ കൃത്യനിഷ്ഠകളാണ് നാളത്തെ വലിയ സുരക്ഷിതത്വമായി മാറുന്നത്.",
        `${ctx.shaniTransitRashi}-ലെ ശനി സഞ്ചാരം നിങ്ങളുടെ ദിനചര്യയിൽ പക്വതയും സ്ഥിരതയും വിതയ്ക്കുകയാണ്.`,
      ],
      p1: `${sadeLine} (നിലവിൽ ${ctx.shaniTransitRashi}-ൽ), കുറുക്കുവഴികൾ ഒഴിവാക്കി ക്ഷമയോടെ കൃത്യനിഷ്ഠ പാലിക്കാനും ദീർഘകാല ഭദ്രത പടുത്തുയർത്താനും ശനി ഭഗവാൻ നിങ്ങളെ ശക്തരാക്കുന്നു.`,
      p2: `${pickP2Lead(9)} ശനി ഒരുനാളും കഠിനാധ്വാനിയെയും സത്യസന്ധനെയും കൈവിടാറില്ല. പതുക്കെയാണെങ്കിലും നിലനിൽക്കുന്ന ഉയർച്ചയും ആദരവുമാണ് അച്ചടക്കമുള്ളവർക്ക് ശനി നൽകുന്നത്.`,
      p3: isMinor
        ? "മറ്റുള്ളവരുടെ മുന്നിൽ കാണിക്കാനല്ലാതെ, സ്വന്തം ഉത്തരവാദിത്തങ്ങൾ ദിവസവും തീർക്കുമ്പോൾ വലിയ മനഃശക്തി വളരും."
        : "നാളത്തേക്ക് മാറ്റിവെയ്ക്കുന്ന ചെറിയ കടമകൾ അന്നന്നു തീർക്കുക; ശനിയാഴ്ചകളിൽ പ്രായമായവരെയും കഠിനാധ്വാനികളെയും ബഹുമാനിക്കുകയും സഹായിക്കുകയും ചെയ്യുക.",
      p4: `നിങ്ങളുടെ ${saturnHouse}-ാം ഭാവത്തിലെ ${savAt(saturnHouse)} ബിന്ദുക്കളും ${ch9AltHouse}-ാം ഭാവത്തിലെ ${savAt(ch9AltHouse)} ബിന്ദുക്കളും വെല്ലുവിളികളെ സ്ഥിരവിജയമാക്കി മാറ്റാനുള്ള കരുത്ത് നൽകുന്നു.`,
      guidance: `ശനിയുടെ പരീക്ഷണം സ്ഥിരത വളർത്താനാണ് — ദിവസേനയുള്ള ചെറിയ ചിട്ടകൾ വലിയ വിജയമായി മാറും.`,
      anchors: [`ശനി ${ctx.shaniHouseFromMoon}-ാം ഭാവം`, ctx.shaniTransitRashi, `${savAt(saturnHouse)} ബിന്ദു`],
      nearLabel: "ശനി നൽകുന്നത്",
      nearValue: `സ്ഥിരതയും അച്ചടക്കവും (${ctx.shaniTransitSav} ബിന്ദു)`,
      farLabel: "അകലുന്നത്",
      farValue: "ക്ഷമയില്ലായ്മ",
      verdict: `${ctx.shaniHouseFromMoon}-ാം ഭാവം`,
      focusHouse: saturnHouse,
    },
    {
      num: 10,
      sec: 2,
      icon: "✨",
      title: `വ്യാഴ ഗോചര അനുഗ്രഹം (${ctx.guruTransitRashi} • ${ctx.guruHouseFromMoon}-ാം ഭാവം)`,
      badge: "വ്യാഴ സംരക്ഷണം",
      question: `എന്റെ രാശിയിൽ നിന്ന് ${ctx.guruHouseFromMoon}-ാം ഭാവത്തിലെ വ്യാഴ സഞ്ചാരം എവിടെയാണ് രക്ഷാകവചം തീർക്കുന്നത്?`,
      hooks: [
        "എല്ലാം അടഞ്ഞുപോയെന്ന് തോന്നുന്ന നിമിഷത്തിൽ ശരിയായ ഒരാളുടെ ഉപദേശമോ സഹായമോ അപ്രതീക്ഷിതമായി എത്തുന്നത് വ്യാഴത്തിന്റെ കയ്യൊപ്പാണ്.",
        "ശനി നിങ്ങളെ കഠിനാധ്വാനത്തിന് ഒരുക്കുമ്പോൾ, വ്യാഴം നിങ്ങളുടെ വളർച്ചയ്ക്കുള്ള അറിവും സൗഭാഗ്യവും എത്തിക്കുന്നു.",
        `${ctx.guruTransitRashi}-ലെ വ്യാഴ സഞ്ചാരം നിങ്ങളുടെ തീരുമാനങ്ങളിൽ ബുദ്ധിപരമായ വെളിച്ചം നിറയ്ക്കുകയാണ്.`,
        "വിശ്വസ്തരായ വഴികാട്ടികളെയും നല്ല വായനയെയും ജീവിതത്തിലേക്ക് ആകർഷിക്കുന്ന ശുഭസഞ്ചാരമാണിത്.",
      ],
      p1: `നിലവിൽ ${ctx.guruTransitRashi}-ൽ (ചന്ദ്രനിൽ നിന്ന് ${ctx.guruHouseFromMoon}-ാം ഭാവം) സഞ്ചരിക്കുന്ന വ്യാഴം നിങ്ങളുടെ ജീവിതത്തിൽ ബുദ്ധിപരമായ ഉപദേശങ്ങളും ശരിയായ വഴികാട്ടികളെയും എത്തിക്കുന്നു. സങ്കീർണ്ണമായ ചോദ്യങ്ങൾക്ക് പോലും ശാന്തമായ ഉത്തരം ലഭിക്കുന്നു.`,
      p2: `${pickP2Lead(10)} നക്ഷത്ര-രാശി വേധ കണക്കുകൾ പ്രകാരം (${vedhaStr}) ചില കാര്യങ്ങളിൽ പ്രയത്നം ആവശ്യമാണെങ്കിലും, ഗുരുജനങ്ങളുടെയും മുതിർന്നവരുടെയും അനുഗ്രഹം നിർണ്ണായക നിമിഷങ്ങളിൽ നിങ്ങളെ കൈപിടിച്ചുയർത്തും.`,
      p3: isGenZ
        ? "വ്യാഴാഴ്ചകളിൽ നല്ല പുസ്തകങ്ങളോ പോഡ്‌കാസ്റ്റുകളോ പഠനവിഷയങ്ങളോ തിരഞ്ഞെടുക്കുന്നതും മുതിർന്ന ഉപദേശകരോട് സംസാരിക്കുന്നതും വ്യാഴബലം ഇരട്ടിപ്പിക്കും."
        : "നല്ല പുസ്തകങ്ങൾ വായിക്കാനും ധ്യാനത്തിനായി സമയം നീക്കിവെയ്ക്കാനും വ്യാഴാഴ്ച ദിവസം പ്രയോജനപ്പെടുത്തുക; അറിവ് പങ്കുവെക്കുന്നത് ഭാഗ്യം വളർത്തുന്നു.",
      p4: `നിങ്ങളുടെ ജാതകത്തിലെ ഗുരു സ്ഥാനമായ ${jupiterHouse}-ാം ഭാവത്തിലെ ${savAt(jupiterHouse)} ബിന്ദുക്കളും ${ch10AltHouse}-ാം ഭാവത്തിലെ ${savAt(ch10AltHouse)} ബിന്ദുക്കളും ധർമ്മബോധവും ശുഭചിന്തയും നിലനിർത്തുന്നു.`,
      guidance: `വ്യാഴത്തിന്റെ അനുഗ്രഹത്താൽ വിവേകത്തോടെ തീരുമാനമെടുക്കൂ — ശരിയായ സഹായം തക്കസമയത്ത് എത്തും.`,
      anchors: [`വ്യാഴം ${ctx.guruHouseFromMoon}-ാം ഭാവം`, ctx.guruTransitRashi, `${savAt(jupiterHouse)} ബിന്ദു`],
      nearLabel: "വ്യാഴ കൃപ",
      nearValue: `${ctx.guruHouseFromMoon}-ാം ഭാവ സംരക്ഷണം`,
      farLabel: "അകലുന്നത്",
      farValue: "ഒറ്റപ്പെടൽ ഭയം",
      verdict: ctx.guruTransitRashi,
      focusHouse: jupiterHouse,
    },
    {
      num: 11,
      sec: 2,
      icon: "👑",
      title: `ജാതകത്തിലെ രാജയോഗങ്ങൾ: ${yogasStr}`,
      badge: "ശുഭ രാജയോഗ ബലം",
      question: `എന്റെ ജാതകത്തിൽ ഒളിഞ്ഞിരിക്കുന്ന ${yogasStr} എങ്ങനെയാണ് പ്രതിസന്ധികളിൽ തുണയാകുന്നത്?`,
      hooks: [
        "നിങ്ങൾ പോലും തിരിച്ചറിയാതെ നിങ്ങളുടെ ജാതകത്തിനുള്ളിൽ ഉറങ്ങിക്കിടക്കുന്ന അദൃശ്യ കവചങ്ങളാണ് ശുഭയോഗങ്ങൾ.",
        "പ്രതിസന്ധികളുടെ നടുവിലും ആന്തരികമായി തളരാതെ വീണ്ടും എഴുന്നേൽക്കാൻ നിങ്ങൾക്ക് കരുത്തു നൽകുന്നത് ഈ ഗ്രഹസമന്വയമാണ്.",
        "ഭാഗ്യം താനേ താലത്തിൽ വരില്ലെങ്കിലും, നിങ്ങൾ ചുവടുവെയ്ക്കുമ്പോൾ വഴി തെളിയിക്കുന്ന പ്രകാശമാണ് രാജയോഗങ്ങൾ.",
        `${yogasStr} നിങ്ങളുടെ പ്രയത്നങ്ങൾക്ക് പ്രതീക്ഷിച്ചതിലും വലിയ പ്രതിഫലം നൽകാൻ കാത്തിരിക്കുന്നു.`,
      ],
      p1: `പലപ്പോഴും നമ്മൾ തടസ്സങ്ങളെക്കുറിച്ചു മാത്രം ചിന്തിക്കുമ്പോൾ ജാതകത്തിലെ തിളക്കമുള്ള രത്നങ്ങൾ കാണാതെ പോകുന്നു. നിങ്ങളുടെ ഗ്രഹനിലയിൽ ${yogasStr} ശക്തമായ സംരക്ഷണ വലയമായി തെളിഞ്ഞുനിൽക്കുന്നു.`,
      p2: `${pickP2Lead(11)} പ്രാരംഭ തടസ്സങ്ങളെ അവസാന ഘട്ടത്തിൽ മാന്യമായ വിജയമാക്കി മാറ്റുന്ന ഉൾക്കരുത്ത് ഈ യോഗങ്ങൾ നൽകുന്നു. കഠിനമായ പരീക്ഷണങ്ങളിൽ പോലും നിങ്ങൾക്ക് അപ്രതീക്ഷിത സഹായം ലഭിക്കുന്നത് അതുകൊണ്ടാണ്.`,
      p3: isMinor
        ? "മറ്റുള്ളവരുമായി താരതമ്യം ചെയ്ത് മനസ്സ് മടുപ്പിക്കാതെ സ്വന്തം കഴിവുകളിൽ വിശ്വസിച്ചാൽ ഈ യോഗബലം പഠനത്തിലും കലകളിലും അത്ഭുതം സൃഷ്ടിക്കും."
        : "ഈ യോഗങ്ങളുടെ പൂർണ്ണഫലം പുറത്തുകൊണ്ടുവരാൻ സത്യസന്ധമായ പാതയിൽ ഉറച്ചുനിൽക്കുക; സംശയം തോന്നുമ്പോൾ ഇതുവരെ താണ്ടിയ ദൂരം ഓർക്കുക.",
      p4: `5-ാം ബുദ്ധിഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കളും 9-ാം ഭാഗ്യഭാവത്തിലെ ${savAt(9)} ബിന്ദുക്കളും ഈ ശുഭയോഗങ്ങളെ സ്ഥിരമായി പോഷിപ്പിക്കുന്നു.`,
      guidance: `${yogasStr} നിങ്ങളുടെ ജാതകത്തിലുള്ളതിനാൽ അദ്ധ്വാനം ഒരിക്കലും പാഴാകില്ല — ആത്മവിശ്വാസത്തോടെ മുന്നേറുക.`,
      anchors: [yogasStr, ctx.lagnaRashiName, `${savAt(9)} ബിന്ദു`],
      nearLabel: "രാജയോഗ ശക്തി",
      nearValue: yogasStr,
      farLabel: "അകലുന്നത്",
      farValue: "ആത്മവിശ്വാസക്കുറവ്",
      verdict: `${savAt(9)} ബിന്ദു`,
      focusHouse: 5,
    },
    {
      num: 12,
      sec: 3,
      icon: "💼",
      title: isMinor
        ? "ജീവിത തൂണ് 1: പഠന കൗതുകവും ബുദ്ധി വികാസവും"
        : isGenZ
        ? "ജീവിത തൂണ് 1: കരിയർ തുടക്കം, നൈപുണ്യം & സ്വന്തം ഇടം"
        : isSenior
        ? "ജീവിത തൂണ് 1: കർമ്മസംതൃപ്തിയും അറിവ് പകരലും"
        : "ജീവിത തൂണ് 1: കർമ്മരംഗം, വൈദഗ്ധ്യം & തൊഴിൽ വളർച്ച",
      badge: isMinor ? "പഠന-കലാപാടവം" : isGenZ ? "നൈപുണ്യ-കരിയർ തൂണ്" : "കർമ്മ-വളർച്ചാ തൂണ്",
      question: isMinor
        ? `5-ാം വിദ്യാഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കൾ പഠനത്തിലും കലകളിലും എങ്ങനെ തിളങ്ങാൻ സഹായിക്കും?`
        : isGenZ
        ? `10-ാം ഭാവത്തിലെ ${savAt(10)} ബിന്ദുക്കൾ കരിയറിലും കഴിവുകളിലും എങ്ങനെ വേഗത്തിൽ സ്ഥാനം നേടാൻ സഹായിക്കും?`
        : `10-ാം കർമ്മഭാവത്തിലെ (${savAt(10)} ബിന്ദു) തൊഴിൽ വിജയവും അംഗീകാരവും എങ്ങനെ ഉറപ്പിക്കാം?`,
      hooks: [
        isMinor
          ? "മനഃപാഠമാക്കുന്നതിനേക്കാൾ കാര്യങ്ങൾ ചോദിച്ചറിഞ്ഞ് പഠിക്കുന്ന കൗതുകമാണ് നിങ്ങളുടെ ഏറ്റവും വലിയ ശക്തി."
          : isGenZ
          ? "അടുത്ത അഞ്ചു വർഷത്തെ കരിയർ തിളക്കത്തിലേക്കുള്ള ഏറ്റവും വലിയ നിക്ഷേപം ഇന്നു പഠിക്കുന്ന യഥാർത്ഥ നൈപുണ്യങ്ങളാണ്."
          : isSenior
          ? "വർഷങ്ങളുടെ അനുഭവസമ്പത്ത് ഇപ്പോൾ മറ്റുള്ളവർക്ക് വഴികാട്ടിയായും ആദരണീയ നേതൃത്വമായും തിളങ്ങുകയാണ്."
          : "മൗനമായി ജോലികൾ ചെയ്തുതീർക്കുന്നതിനൊപ്പം നിങ്ങളുടെ മൂല്യം കൃത്യമായി അവതരിപ്പിക്കുമ്പോൾ മാത്രമേ അർഹമായ ഉയർച്ച ലഭിക്കൂ.",
        isMinor
          ? "കളികളിലൂടെയും കഥകളിലൂടെയും പഠിക്കുമ്പോൾ 4-ാം ഭാവവും 5-ാം ഭാവവും നിങ്ങളെ വേഗം ഉയർത്തുന്നു."
          : "എല്ലാവരും ഓടുന്ന തിരക്കിൽ നിന്ന് മാറി നിങ്ങളുടെ സ്വന്തം മേഖലയിൽ ആഴത്തിൽ മികവ് തെളിയിക്കുന്നതാണ് ശരിയായ പാത.",
        "കഠിനാധ്വാനത്തിനൊപ്പം ശരിയായ ദിശാബോധം കൂടി ചേരുമ്പോൾ ജോലിഭാരം ആവേശകരമായ വളർച്ചയായി മാറും.",
        `നിങ്ങളുടെ 10-ാം ഭാവാധിപൻ ${ctx.house10Info.lordName} വ്യക്തമായ ലക്ഷ്യബോധത്തോടെ പ്രവർത്തിക്കാൻ പ്രചോദനം നൽകുന്നു.`,
      ],
      p1: isMinor
        ? `സ്കൂൾ പഠനത്തിലും കലാപരമായ കഴിവുകളിലും പുതിയ കാര്യങ്ങൾ വേഗത്തിൽ മനസ്സിലാക്കാൻ 5-ാം ഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കളും അധിപൻ ${ctx.house5Info.lordName}-നും ${ctx.devoteeName}-ന് മികച്ച ഓർമ്മശക്തി നൽകുന്നു.`
        : isGenZ
        ? `തുടക്കക്കാലത്തെ താരതമ്യചിന്തയും ആശയക്കുഴപ്പവും മാറ്റി സ്വന്തമായി മികച്ചൊരു കരിയർ അടിത്തറ പണിയാൻ, 10-ാം ഭാവാധിപൻ ${ctx.house10Info.lordName} (${ctx.house10Info.placedHouse}-ാം ഭാവം) പ്രായോഗിക നൈപുണ്യങ്ങളിൽ ശ്രദ്ധിക്കണമെന്ന് നിർദ്ദേശിക്കുന്നു.`
        : `മറ്റുള്ളവരുടെ ജോലികൾ കൂടി ഏറ്റെടുത്ത് സ്വന്തം വളർച്ച വൈകിപ്പിക്കാതെ, 10-ാം ഭാവാധിപൻ ${ctx.house10Info.lordName} (${ctx.house10Info.placedHouse}-ാം ഭാവം) നിങ്ങളുടെ അർഹമായ നേതൃത്വവും മൂല്യവും വ്യക്തമായി സ്ഥാപിക്കാൻ നിർദ്ദേശിക്കുന്നു.`,
      p2: isMinor
        ? `${pickP2Lead(12)} കാണാതെ പഠിക്കുന്നതിന് പകരം അർത്ഥം മനസ്സിലാക്കി പഠിക്കുമ്പോൾ 4-ാം ഭാവാധിപൻ ${house4Info.lordName} പരീക്ഷകളിൽ അസാധാരണ തെളിമ നൽകുന്നു.`
        : `${pickP2Lead(12)} കർമ്മഭാവത്തിൽ ${savAt(10)} ബിന്ദുക്കൾ ഉള്ളതിനാൽ നിലവിലെ അച്ചടക്കത്തോടെയുള്ള പ്രയത്നം ക്രമേണ ഉയർന്ന പദവിയിലേക്കും സ്വാധീനത്തിലേക്കും വഴിതെളിക്കും.`,
      p3: isMinor
        ? "ദിവസവും അല്പനേരം കഥാപുസ്തകങ്ങൾ വായിക്കുന്നതും സംശയങ്ങൾ ധൈര്യമായി ചോദിക്കുന്നതും ബുദ്ധിയെ പ്രകാശിപ്പിക്കും."
        : isGenZ
        ? "ചെറിയ പ്രോജക്റ്റുകൾ തുടങ്ങി പൂർത്തിയാക്കി നിങ്ങളുടെ കഴിവുകൾ തെളിയിക്കുന്ന ശീലം വലിയ വാതിലുകൾ തുറക്കും."
        : isSenior
        ? "ഇളയ തലമുറയ്ക്ക് മാർഗ്ഗനിർദ്ദേശം നൽകുന്നതും സ്വന്തം അനുഭവങ്ങൾ പങ്കുവെക്കുന്നതും വലിയ ആത്മസംതൃപ്തി നൽകും."
        : "ജോലിസ്ഥലത്തെ ചെറിയ രാഷ്ട്രീയങ്ങളിൽ തലയിടാതെ, നിങ്ങളുടെ വൈദഗ്ധ്യം സംസാരിക്കുന്ന ഫലങ്ങളിൽ ശ്രദ്ധ കേന്ദ്രീകരിക്കുക.",
      p4: `${heroAllyLabel} സംയുക്തമായി ബുദ്ധിപരമായ തെളിമയും പ്രായോഗിക വിജയവും സമ്മാനിക്കുന്നു.`,
      guidance: isMinor
        ? "കളികളോടൊപ്പം ചിട്ടയായ വായനയും കലാഭ്യാസവും വളർച്ചയ്ക്ക് തിളക്കമേകും."
        : "കേവല തിരക്കിനേക്കാൾ അളക്കാവുന്ന വൈദഗ്ധ്യവും കൃത്യനിഷ്ഠയും നിങ്ങളെ ഉന്നത സ്ഥാനത്തെത്തിക്കും.",
      anchors: isMinor ? [ctx.house5Info.lordName, `${savAt(5)} ബിന്ദു`] : [ctx.house10Info.lordName, `${savAt(10)} ബിന്ദു`],
      nearLabel: isMinor ? "പഠന ബലം" : "കർമ്മ ബലം",
      nearValue: isMinor ? `${savAt(5)} ബിന്ദു` : `${savAt(10)} ബിന്ദു`,
      farLabel: "കുറയുന്നത്",
      farValue: isMinor ? "ശ്രദ്ധക്കുറവ്" : "കരിയർ ആശങ്ക",
      verdict: isMinor ? ctx.house5Info.lordName : ctx.house10Info.lordName,
      focusHouse: isMinor ? 5 : 10,
    },
    {
      num: 13,
      sec: 3,
      icon: "🪙",
      title: isMinor
        ? "ജീവിത തൂണ് 2: വസ്തുക്കളുടെ മൂല്യവും ഭാവി സുരക്ഷാ അടിത്തറയും"
        : isGenZ
        ? "ജീവിത തൂണ് 2: വരുമാനം, ആവേശച്ചെലവ് നിയന്ത്രണം & സ്മാർട്ട് സമ്പാദ്യം"
        : isSenior
        ? "ജീവിത തൂണ് 2: സമ്പത്ത് സംരക്ഷണവും സമാധാനപരമായ നിക്ഷേപവും"
        : "ജീവിത തൂണ് 2: ധനപ്രവാഹം, സമ്പാദ്യം & സാമ്പത്തിക വിവേകം",
      badge: "ധന-സമ്പാദ്യ തൂണ്",
      question: `2-ാം ധനഭാവവും (${savAt(2)} ബിന്ദു) 11-ാം ലാഭഭാവവും (${savAt(11)} ബിന്ദു) സാമ്പത്തിക ഭദ്രതയ്ക്കായി എന്തു നിർദ്ദേശിക്കുന്നു?`,
      hooks: [
        isGenZ
          ? "ഓൺലൈൻ ഷോപ്പിംഗും ചെറിയ സബ്‌സ്‌ക്രിപ്ഷനുകളും അറിയാതെ ചോർത്തുന്ന പണം ആദ്യ ദിവസം തന്നെ സമ്പാദ്യത്തിലേക്ക് തിരിച്ചുവിടാം."
          : isMinor
          ? "ചെറിയ പ്രായത്തിൽ പഠിക്കുന്ന പങ്കുവയ്ക്കലും മിതവ്യയവുമാണ് ഭാവിയിലെ വലിയ സമ്പത്തിന്റെ വിത്ത്."
          : "വരുമാനം കിട്ടുന്നതിനൊപ്പം ആദ്യ ദിവസം തന്നെ നിശ്ചിത സമ്പാദ്യം മാറ്റിവെക്കുന്നതാണ് യഥാർത്ഥ സാമ്പത്തിക സ്വാതന്ത്ര്യം.",
        "കൂടുതൽ സമ്പാദിക്കുന്നതിനേക്കാൾ പ്രധാനമാണ് സമ്പാദിച്ചത് അനാവശ്യ വഴികളിലൂടെ ചോരാതെ സൂക്ഷിക്കുന്നത്.",
        `2-ാം ഭാവവും 11-ാം ഭാവവും നിങ്ങളുടെ ധനപ്രവാഹത്തിന് വ്യക്തമായ അച്ചടക്കം നിർദ്ദേശിക്കുന്നു.`,
        "പെട്ടെന്നുള്ള മോഹങ്ങൾക്കു പകരം ഉറച്ച നിക്ഷേപ ചിട്ടകൾ സ്വീകരിക്കുമ്പോൾ മനസ്സിന് വലിയ സമാധാനം ലഭിക്കും.",
      ],
      p1: isMinor
        ? `ചെറുപ്പം മുതലേ വസ്തുക്കളുടെ മൂല്യം തിരിച്ചറിയുന്നതിനൊപ്പം, മാതാപിതാക്കൾ കുട്ടിയുടെ പേരിൽ ഒരുക്കുന്ന സുരക്ഷിത കരുതൽ ധനം 2-ാം ഭാവത്തിലെ ${savAt(2)} ബിന്ദുക്കളാൽ ഭദ്രമായി വളരുന്നു.`
        : isGenZ
        ? `ആദ്യകാല വരുമാനം ഓൺലൈൻ ചെലവുകളിലും ആവേശത്തിലും തീർന്നുപോകാതിരിക്കാൻ, 2-ാം ഭാവത്തിലെ ${savAt(2)} ബിന്ദുക്കളും 11-ാം ഭാവത്തിലെ ${savAt(11)} ബിന്ദുക്കളും ആദ്യം സമ്പാദ്യം മാറ്റിവെയ്ക്കുന്ന സ്മാർട്ട് ക്രമം നിർദ്ദേശിക്കുന്നു.`
        : `മാസാവസാനം അപ്രതീക്ഷിത ചെലവുകളിൽ വരുമാനം തീരാതിരിക്കാൻ, 2-ാം ധനഭാവത്തിലെ ${savAt(2)} ബിന്ദുക്കളും 11-ാം ലാഭഭാവത്തിലെ ${savAt(11)} ബിന്ദുക്കളും കൃത്യമായ ബജറ്റും സുരക്ഷാ ഫണ്ടും നിർദ്ദേശിക്കുന്നു.`,
      p2: isMinor
        ? `${pickP2Lead(13)} 2-ാം ഭാവാധിപൻ ${ctx.house2Info.lordName} വാക്കിലും പെരുമാറ്റത്തിലും മാധുര്യവും ഭാവിയിൽ ഉത്തരവാദിത്തബോധവും വളർത്തുന്നു.`
        : `${pickP2Lead(13)} ധനാധിപൻ ${ctx.house2Info.lordName} (${ctx.house2Info.placedHouse}-ാം ഭാവം) കടം വാങ്ങി ചെലവാക്കുന്ന രീതി മാറ്റി സ്ഥിരവളർച്ചയുള്ള നിക്ഷേപങ്ങളിലേക്ക് തിരിയാൻ പ്രേരിപ്പിക്കുന്നു.`,
      p3: isMinor
        ? "കയ്യിൽ കിട്ടുന്ന ചെറിയ തുകയിൽ നിന്ന് ഒരു ഭാഗം സ്വരൂപിച്ചുവെക്കുന്ന ശീലം ചെറുപ്പത്തിലേ സന്തോഷത്തോടെ പരിശീലിപ്പിക്കുക."
        : isSenior
        ? "അപരിചിതരുടെ വലിയ ലാഭവാഗ്ദാനങ്ങളിൽ പെടാതെ, നിലവിലുള്ള സമ്പാദ്യവും ആരോഗ്യ സുരക്ഷയും ഭദ്രമായി ക്രമീകരിച്ചു സൂക്ഷിക്കുക."
        : `അവയോഗി ${ctx.avayogiPlanetName}-ന്റെ സ്വാധീനം വഴി തെറ്റായ ലാഭവാഗ്ദാനങ്ങളിൽ കുടുങ്ങാതെ, എഴുതിവെച്ച വ്യക്തമായ സമ്പാദ്യശീലം തുടരുക.`,
      p4: `യോഗി ${ctx.yogiPlanetName}-ന്റെ ശുഭദൃഷ്ടി അദ്ധ്വാനത്തിലൂടെയുള്ള ധനവർദ്ധനവിന് സ്ഥിരമായ സംരക്ഷണം നൽകുന്നു.`,
      guidance: isMinor
        ? "വസ്തുക്കൾ സൂക്ഷിച്ചു വെക്കുന്നതും പങ്കുവെക്കുന്നതും കുട്ടിയുടെ സൗഭാഗ്യബലം വർദ്ധിപ്പിക്കും."
        : "വരവിന്റെ നിശ്ചിത ഭാഗം ആദ്യം മാറ്റിവെക്കുന്ന ലളിതമായ ശീലം വലിയ സാമ്പത്തിക സ്വാതന്ത്ര്യം നൽകും.",
      anchors: [ctx.house2Info.lordName, `${savAt(2)} ബിന്ദു`, `${savAt(11)} ബിന്ദു`],
      nearLabel: "ലാഭ വളർച്ച",
      nearValue: `${savAt(2)} + ${savAt(11)} ബിന്ദു`,
      farLabel: "ഒഴിവാക്കുന്നത്",
      farValue: "അമിത ചെലവ്",
      verdict: ctx.house2Info.lordName,
      focusHouse: 2,
    },
    {
      num: 14,
      sec: 3,
      icon: "💞",
      title: isMinor
        ? "ജീവിത തൂണ് 3: മാതാപിതാക്കളുടെ വാത്സല്യവും കുടുംബ സൗഹൃദവും"
        : isGenZ
        ? "ജീവിത തൂണ് 3: യഥാർത്ഥ സൗഹൃദം, മനസ്സറിയുന്ന ബന്ധങ്ങൾ & അതിരുകൾ"
        : "ജീവിത തൂണ് 3: സ്നേഹബന്ധങ്ങൾ, കുടുംബ ഐക്യം & പരസ്പര വിശ്വാസം",
      badge: isMinor ? "കുടുംബ-സ്നേഹ തൂണ്" : "ബന്ധ-വിശ്വാസ തൂണ്",
      question: isMinor
        ? "കുടുംബാംഗങ്ങളുമായുള്ള സ്നേഹബന്ധവും കുട്ടിയുടെ മനസ്സന്തോഷവും എങ്ങനെ കൂടുതൽ ദൃഢമാക്കാം?"
        : isGenZ
        ? `7-ാം ഭാവവും (${savAt(7)} ബിന്ദു) 4-ാം ഭാവവും ആത്മാർത്ഥ സൗഹൃദങ്ങളെയും മനസ്സിനിണങ്ങിയ ബന്ധങ്ങളെയും എങ്ങനെ വളർത്തും?`
        : `7-ാം ഭാവത്തിലെയും (${savAt(7)} ബിന്ദു) 4-ാം ഭാവത്തിലെയും കുടുംബ-പങ്കാളിത്ത ബന്ധങ്ങൾ എങ്ങനെ ഹൃദ്യമാക്കാം?`,
      hooks: [
        isMinor
          ? "വീട്ടിൽ എല്ലാവരും ഒരുമിച്ച് ഇരുന്ന് കഥ പറയുന്ന ചെറിയ സായാഹ്നങ്ങളാണ് കുട്ടിയുടെ മനസ്സിലെ ഏറ്റവും വലിയ കവചം."
          : isGenZ
          ? "കപടമായ ആഡംബര ബന്ധങ്ങളേക്കാൾ, വിഷമസമയത്ത് കൂടെ നിൽക്കുന്ന രണ്ട് യഥാർത്ഥ സുഹൃത്തുക്കളാണ് മനസ്സിന് ഏറ്റവും വലിയ ബലം."
          : "ഫോണിൽ നിന്ന് തലയുയർത്തി പ്രിയപ്പെട്ടവരുടെ മുഖത്ത് നോക്കി അല്പനേരം കേട്ടിരിക്കുമ്പോൾ പകുതി തെറ്റിദ്ധാരണകളും അലിഞ്ഞുപോകും.",
        "ബന്ധങ്ങളിലെ വലിയ വിള്ളലുകൾ ചെറിയ മൗനത്തിൽ നിന്നാണ് തുടങ്ങുന്നത് — തുറന്നതും സൗമ്യവുമായ സംസാരം അതിന് മരുന്നാണ്.",
        `${ctx.moonRashiName} ചന്ദ്രന്റെ താളം സൗഹൃദത്തിലും കുടുംബത്തിലും ആർദ്രതയും വിശ്വാസവും ആവശ്യപ്പെടുന്നു.`,
        "സ്നേഹത്തോടെയുള്ള വിട്ടുവീഴ്ചയും ആരോഗ്യകരമായ അതിരുകളും ചേരുമ്പോഴാണ് ബന്ധങ്ങൾ ദീർഘകാലം നിലനിൽക്കുന്നത്.",
      ],
      p1: isMinor
        ? `മാതാപിതാക്കളുടെ സ്നേഹവും സുരക്ഷിതമായ വീടന്തരീക്ഷവും നിറഞ്ഞ 4-ാം മാതൃഭാവത്തിലെ ${savAt(4)} ബിന്ദുക്കളും അധിപൻ ${house4Info.lordName}-നും ${ctx.devoteeName}-ന് മനസ്സന്തോഷവും നല്ല ആത്മവിശ്വാസവും നൽകുന്നു.`
        : isGenZ
        ? marital === "married"
          ? `തിരക്കിട്ട ദിനങ്ങൾക്കിടയിലും ജീവിതപങ്കാളിയോടും വീട്ടുകാരോടും തുറന്നു സംസാരിക്കുമ്പോൾ, 4-ാം ഭാവാധിപൻ ${house4Info.lordName}-നും 7-ാം ഭാവാധിപൻ ${ctx.house7Info.lordName}-നും പരസ്പര വിശ്വാസം ഉറപ്പിക്കുന്നു.`
          : `പെട്ടെന്നുള്ള ആകർഷണങ്ങളിലല്ലാതെ പക്വതയും പരസ്പര ബഹുമാനവുമുള്ള സൗഹൃദങ്ങളും ആത്മബന്ധങ്ങളും തിരഞ്ഞെടുക്കാൻ, 4-ാം ഭാവാധിപൻ ${house4Info.lordName}-നും 7-ാം ഭാവാധിപൻ ${ctx.house7Info.lordName}-നും കൃത്യമായ വിവേകം നൽകുന്നു.`
        : marital === "unmarried"
        ? `സ്വന്തം വ്യക്തിത്വവും ലക്ഷ്യങ്ങളും ബഹുമാനിക്കുന്ന ആത്മബന്ധങ്ങൾക്കും കുടുംബ സൗഹൃദത്തിനും, 4-ാം ഭാവാധിപൻ ${house4Info.lordName}-നും 7-ാം ഭാവാധിപൻ ${ctx.house7Info.lordName}-നും ഉറച്ച പിന്തുണ നൽകുന്നു.`
        : `ജോലിത്തിരക്കുകൾക്കിടയിൽ പ്രിയപ്പെട്ടവരോടും ജീവിതപങ്കാളിയോടും തുറന്നു സംസാരിക്കാൻ സമയം കണ്ടെത്തുമ്പോൾ, 4-ാം ഭാവാധിപൻ ${house4Info.lordName}-നും 7-ാം ഭാവാധിപൻ ${ctx.house7Info.lordName}-നും കുടുംബത്തിൽ ആഴമേറിയ വിശ്വാസം വളർത്തുന്നു.`,
      p2: isMinor
        ? `${pickP2Lead(14)} മുത്തച്ഛൻ-മുത്തശ്ശിമാരുമായും സഹോദരങ്ങളുമായും നല്ല കൂട്ടുകാരുമായും സമയം പങ്കിടുന്നത് കുട്ടിയുടെ മനസ്സിൽ നല്ല മൂല്യങ്ങൾ വളർത്തുന്നു.`
        : isGenZ
        ? `${pickP2Lead(14)} തെറ്റിദ്ധാരണകൾ മനസ്സിൽ വെച്ച് ഉരുകാതെ സൗമ്യമായി ചോദിച്ചു വ്യക്തമാക്കുമ്പോൾ ${savAt(7)} ബിന്ദുക്കൾ ഉള്ള 7-ാം ഭാവം മികച്ച ബന്ധങ്ങൾ ആകർഷിക്കുന്നു.`
        : `${pickP2Lead(14)} അഹംഭാവമോ മൗനമോ വരാതെ തുറന്നു സംസാരിക്കുമ്പോൾ ${savAt(7)} ബിന്ദുക്കൾ ഉള്ള 7-ാം ഭാവം കുടുംബത്തിൽ ഐക്യവും പിന്തുണയും വർദ്ധിപ്പിക്കുന്നു.`,
      p3: isMinor
        ? "വൈകുന്നേരങ്ങളിൽ കുടുംബം ഒരുമിച്ച് ഇരുന്ന് നല്ല കഥകളും വിശേഷങ്ങളും പങ്കുവെയ്ക്കുന്നത് വീട്ടിൽ സന്തോഷം നിറയ്ക്കും."
        : isSenior
        ? "മക്കളോടും പേരക്കുട്ടികളോടും സ്നേഹപൂർണ്ണമായ അനുഭവങ്ങൾ പങ്കുവെക്കുന്നത് വീട്ടിൽ ഐശ്വര്യവും പ്രശാന്തിയും നിറയ്ക്കും."
        : "പ്രിയപ്പെട്ടവരുടെ ചെറിയ വാക്കുകൾക്ക് ചെവികൊടുക്കുകയും തിരക്കുകൾക്കിടയിൽ മൊബൈൽ മാറ്റിവെച്ച് സംസാരിക്കാൻ സമയം കണ്ടെത്തുകയും ചെയ്യുക.",
      p4: `ചന്ദ്രരാശി ${ctx.moonRashiName}-യുടെ കാരുണ്യം നിങ്ങളുടെ ബന്ധങ്ങളിൽ സമാധാനവും വിശ്വാസവും ശാശ്വതമായി നിലനിർത്തുന്നു.`,
      guidance: "സൗമ്യമായ വാക്കുകളും കേൾക്കാനുള്ള സന്നദ്ധതയും ഏതു ബന്ധത്തിലും ശാന്തി വിരിയിക്കും.",
      anchors: [house4Info.lordName, `${savAt(4)} ബിന്ദു`, `${savAt(7)} ബിന്ദു`],
      nearLabel: isMinor ? "കുടുംബ സൗഹൃദം" : "ബന്ധബലം",
      nearValue: `4 & 7 ഭാവങ്ങൾ (${savAt(4)}/${savAt(7)})`,
      farLabel: "അകലുന്നത്",
      farValue: "തെറ്റിദ്ധാരണകൾ",
      verdict: house4Info.lordName,
      focusHouse: isMinor ? 4 : 7,
    },
    {
      num: 15,
      sec: 3,
      icon: "🎨",
      title: isMinor
        ? "ജീവിത തൂണ് 4: സർഗ്ഗാത്മകത, കലാപാടവം & ആത്മവിശ്വാസം"
        : isGenZ
        ? "ജീവിത തൂണ് 4: ക്രിയേറ്റിവിറ്റി, ധൈര്യം & സ്വന്തം മുദ്ര"
        : isSenior
        ? "ജീവിത തൂണ് 4: പുതുതലമുറയും അനുഭവ പാരമ്പര്യവും"
        : "ജീവിത തൂണ് 4: സർഗ്ഗാത്മകത, സന്തതി-കുടുംബ സന്തോഷം & ധൈര്യം",
      badge: "സർഗ്ഗ-ബുദ്ധി തൂണ്",
      question: `5-ാം ബുദ്ധിഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കളും 3-ാം പരാക്രമഭാവവും (${savAt(3)} ബിന്ദു) എങ്ങനെ ക്രിയാത്മകമാക്കാം?`,
      hooks: [
        isGenZ
          ? "നിങ്ങളുടെ ഉള്ളിലുള്ള വ്യത്യസ്തമായ ആശയങ്ങൾ 'പൂർണ്ണമാകട്ടെ' എന്ന് കാത്തിരിക്കാതെ ചെറിയ രീതിയിൽ ലോകത്തിന് മുന്നിൽ അവതരിപ്പിച്ചു തുടങ്ങൂ."
          : isMinor
          ? "വരയും സംഗീതവും ചോദ്യങ്ങളുമെല്ലാം കുട്ടിയുടെ ഉള്ളിലെ വലിയ പ്രതിഭയുടെ ആദ്യ പ്രകാശമാണ്."
          : "മനസ്സിലെ നല്ല ആശയങ്ങൾ പ്രാവർത്തികമാക്കുമ്പോൾ ജീവിതത്തിന് പുതിയ നിറവും ഉത്സാഹവും കൈവരുന്നു.",
        "മറ്റുള്ളവരുടെ വിമർശനത്തെ ഭയന്ന് നിങ്ങളുടെ മൗലികത ഒളിപ്പിച്ചുവെയ്ക്കരുത്.",
        `5-ാം ഭാവത്തിലെ ബുദ്ധിബലവും 3-ാം ഭാവത്തിലെ ധൈര്യവും ചേരുമ്പോൾ സർഗ്ഗശേഷി തിളങ്ങുന്നു.`,
        "ചെറിയ സന്തോഷങ്ങളും കലാസ്വാദനവും നിത്യജീവിതത്തിലെ വിരസത മാറ്റുന്ന മരുന്നാണ്.",
      ],
      p1: isMinor
        ? `ചിത്രരചന, കായികം, സംഗീതം അല്ലെങ്കിൽ പുതിയ പരീക്ഷണങ്ങൾ എന്നിവയിൽ 5-ാം ഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കളും ${creativePartner} ഗ്രഹവും കുട്ടിക്ക് അസാധാരണ ഭാവനാശക്തി നൽകുന്നു.`
        : isGenZ
        ? `നിങ്ങളുടെ വ്യത്യസ്തമായ ആശയങ്ങൾ, എഴുത്ത്, ഡിജിറ്റൽ പ്രോജക്റ്റുകൾ എന്നിവ പുറത്തുകൊണ്ടുവരാൻ 5-ാം ഭാവത്തിലെ ${savAt(5)} ബിന്ദുക്കളും 3-ാം ഭാവത്തിലെ ${savAt(3)} ബിന്ദുക്കളും മികച്ച വേദി തുറക്കുന്നു.`
        : `മക്കളുടെ വളർച്ചയിലും സ്വന്തം ക്രിയാത്മക പദ്ധതികളിലും വലിയ അഭിമാനം നൽകുന്ന 5-ാം ഭാവത്തിൽ (${savAt(5)} ബിന്ദു) ബുദ്ധിയും ഹൃദയവും ഒരുമിച്ചു പ്രവർത്തിക്കുന്നു.`,
      p2: `${pickP2Lead(15)} വിമർശനങ്ങളെ ഭയന്ന് നല്ല ആശയങ്ങൾ മനസ്സിൽ പൂട്ടിവെയ്ക്കാതെ ചെറിയ ചുവടുകളായി പ്രാവർത്തികമാക്കുമ്പോൾ അംഗീകാരം സ്വയം വന്നുചേരും.`,
      p3: isMinor
        ? "മൊബൈൽ സ്ക്രീനിന് പകരം കൈകൊണ്ട് ചെയ്യുന്ന കലകളിലും പുറത്തെ കളികളിലും കൂടുതൽ സമയം നൽകുന്നത് ഭാവന വളർത്തും."
        : isSenior
        ? "പേരക്കുട്ടികളോടും യുവസുഹൃത്തുക്കളോടും പഴയ കഥകളും അറിവുകളും പങ്കുവെയ്ക്കുന്നത് മനസ്സിന് നിത്യയൗവ്വനം നൽകും."
        : "ആഴ്ചയിൽ ഒരിക്കലെങ്കിലും മനസ്സിന് സന്തോഷം തരുന്ന കലയിലോ എഴുത്തിലോ പുതിയ പഠനത്തിലോ മുഴുകുക.",
      p4: `5-ാം ഭാവാധിപൻ ${ctx.house5Info.lordName} (${ctx.house5Info.placedHouse}-ാം ഭാവം) നിങ്ങളുടെ ബുദ്ധിക്കും ഭാവനയ്ക്കും ദീർഘകാല തിളക്കം ഉറപ്പാക്കുന്നു.`,
      guidance: "നിങ്ങളുടെ തനതായ സർഗ്ഗശക്തിയെ ചെറിയ ദൈനംദിന പ്രവൃത്തികളിലൂടെ പുറത്തുകൊണ്ടുവരുക.",
      anchors: [ctx.house5Info.lordName, `${savAt(5)} ബിന്ദു`, `${savAt(3)} ബിന്ദു`],
      nearLabel: "സർഗ്ഗശക്തി",
      nearValue: `5-ാം ഭാവം ${savAt(5)} ബിന്ദു`,
      farLabel: "അകലുന്നത്",
      farValue: "സ്വയം സംശയം",
      verdict: ctx.house5Info.lordName,
      focusHouse: 5,
    },
    {
      num: 16,
      sec: 3,
      icon: "🛡️",
      title: isMinor
        ? "ജീവിത തൂണ് 5: ശാരീരിക ഉന്മേഷവും നല്ല ഉറക്കവും"
        : isGenZ
        ? "ജീവിത തൂണ് 5: ഉറക്ക ക്രമം, സ്ക്രീൻ ക്ഷീണം മാറ്റൽ & മനഃശാന്തി"
        : "ജീവിത തൂണ് 5: ആരോഗ്യം, ഊർജ്ജം & രോഗപ്രതിരോധ താളം",
      badge: "ആരോഗ്യ-പ്രാണ തൂണ്",
      question: `ലഗ്നാധിപൻ ${house1Info.lordName}-നും (${savAt(1)} ബിന്ദു) 6-ാം ഭാവവും (${savAt(6)} ബിന്ദു) എന്റെ ശാരീരിക-മാനസിക ഊർജ്ജം എങ്ങനെ സംരക്ഷിക്കും?`,
      hooks: [
        isGenZ
          ? "രാത്രി വൈകുവോളം ഫോണിൽ നോക്കിയിരിക്കുന്നത് നിങ്ങളുടെ അടുത്ത ദിവസത്തെ മുഴുവൻ പ്രാണശക്തിയെയും ചോർത്തുന്നു — കൃത്യമായ ഉറക്കം തന്നെയാണ് രഹസ്യ ആയുധം."
          : isMinor
          ? "നല്ല ഭക്ഷണവും ശുദ്ധജലവും കൃത്യസമയത്തെ ഉറക്കവുമാണ് കുട്ടിയുടെ ഉന്മേഷത്തിന്റെ രഹസ്യം."
          : "ശരീരം ഒരു വിശുദ്ധ ക്ഷേത്രമാണെങ്കിൽ, കൃത്യമായ ഉറക്കവും ദിനചര്യയുമാണ് അതിലെ കെടാവിളക്ക്.",
        "ചെറിയ ക്ഷീണം വരുമ്പോൾ തന്നെ ശ്രദ്ധിച്ചാൽ വലിയ ആരോഗ്യപ്രശ്നങ്ങൾ ഒരിക്കലും അടുക്കില്ല.",
        `6-ാം ഭാവത്തിലെ ${savAt(6)} ബിന്ദുക്കൾ രോഗപ്രതിരോധ ശേഷിയും തിരിച്ചുവരവ് ബലവും കാണിക്കുന്നു.`,
        "മനസ്സിലെ അനാവശ്യ ആലോചനകൾ ശമിക്കുമ്പോൾ ശരീരത്തിന് ഇരട്ടി ഊർജ്ജം തിരികെ ലഭിക്കുന്നു.",
      ],
      p1: isMinor
        ? `ചിട്ടയായ ഭക്ഷണവും നല്ല ഉറക്കവും ശുദ്ധവായുവും നൽകുമ്പോൾ ${ctx.devoteeName}-ന്റെ ആരോഗ്യവും പ്രതിരോധശേഷിയും ലഗ്നത്തിലെ ${savAt(1)} ബിന്ദുക്കളാൽ സംരക്ഷിക്കപ്പെടുന്നു.`
        : isGenZ
        ? `രാത്രി വൈകിയുള്ള സ്ക്രീൻ ഉപയോഗവും അമിത ചിന്തയും കാരണം ശരീരം തളരാതിരിക്കാൻ, ${ctx.lagnaRashiName} ലഗ്നത്തിലെ ${savAt(1)} ബിന്ദുക്കളും ലഗ്നാധിപൻ ${house1Info.lordName}-നും ഉറക്കക്രമം തിരിച്ചുപിടിക്കാൻ ഓർമ്മിപ്പിക്കുന്നു.`
        : `തുടർച്ചയായ ജോലിത്തിരക്കുകൾക്കിടയിൽ ആരോഗ്യം കാത്തുസൂക്ഷിക്കാൻ, ${ctx.lagnaRashiName} ലഗ്നത്തിലെ ${savAt(1)} ബിന്ദുക്കളും ലഗ്നാധിപൻ ${house1Info.lordName}-നും നിങ്ങൾക്ക് ഉറച്ച ശാരീരിക പ്രതിരോധശേഷി നൽകുന്നു.`,
      p2: isMinor
        ? `${pickP2Lead(16)} കാലാവസ്ഥാ മാറ്റങ്ങളിൽ തണുപ്പ് കലർന്ന ഭക്ഷണം കുറച്ച് സമീകൃതാഹാരവും നല്ല ഉറക്കവും ഉറപ്പാക്കുന്നത് കുട്ടിയുടെ വളർച്ചയ്ക്ക് ഉത്തമമാണ്.`
        : `${pickP2Lead(16)} 6-ാം രോഗ-ശത്രുഭാവത്തിൽ ${savAt(6)} ബിന്ദുക്കൾ ഉള്ളതിനാൽ, മാനസിക സമ്മർദ്ദം കുറയ്ക്കുകയും ഉറക്കം ക്രമീകരിക്കുകയും ചെയ്താൽ ശരീരം വേഗത്തിൽ ഉന്മേഷം വീണ്ടെടുക്കും.`,
      p3: isMinor
        ? "പ്രഭാതത്തിൽ ചെറിയ കായിക വിനോദങ്ങളും ശുദ്ധജലവും പോഷകാഹാരവും ശീലമാക്കുന്നത് വലിയ ഉന്മേഷം നൽകും."
        : isGenZ
        ? "ഉറങ്ങുന്നതിന് 30 മിനിറ്റ് മുമ്പ് ഫോൺ മാറ്റിവെച്ച് ദീർഘമായി ശ്വസിക്കുന്ന ശീലം പ്രഭാതത്തിലെ ഉന്മേഷം പതിന്മടങ്ങ് കൂട്ടും."
        : isSenior
        ? "രാത്രിയിലെ ലഘുഭക്ഷണവും രാവിലെ സൂര്യപ്രകാശമേറ്റുള്ള സൗമ്യമായ നടത്തവും സന്ധികളുടെയും മനസ്സിന്റെയും ബലം കാക്കും."
        : "രാത്രി വൈകിയുള്ള ഭക്ഷണവും അമിത ചിന്തകളും ഒഴിവാക്കി രാവിലെ 20 മിനിറ്റ് വ്യായാമം ശീലമാക്കുന്നത് പ്രാണശക്തി ഉയർത്തും.",
      p4: `12-ാം ഭാവത്തിലെ ${savAt(12)} ബിന്ദുക്കളും ${house1Info.lordName}-ന്റെയും പിന്തുണ ശാന്തമായ നിദ്രയും ആന്തരിക സ്വസ്ഥതയും ഉറപ്പാക്കുന്നു.`,
      guidance: "കൃത്യസമയത്തുള്ള ഉറക്കവും ലഘുഭക്ഷണവും ശാരീരിക തേജസ്സിനെ സ്ഥിരമായി നിലനിർത്തും.",
      anchors: [house1Info.lordName, `${savAt(1)} ബിന്ദു`, `${savAt(6)} ബിന്ദു`],
      nearLabel: "ശരീര ബലം",
      nearValue: `ലഗ്നം ${savAt(1)} ബിന്ദു`,
      farLabel: "കുറയുന്നത്",
      farValue: "ശാരീരിക ക്ഷീണം",
      verdict: house1Info.lordName,
      focusHouse: 1,
    },
    {
      num: 17,
      sec: 4,
      icon: "🎯",
      title: "മാസം 1–3 (അടുത്ത 90 ദിവസം): സൂക്ഷ്മ കർമ്മരേഖയും ഉടനടി വിജയവും",
      badge: "90-ദിന കർമ്മപദ്ധതി",
      question: "വരുന്ന 3 മാസത്തിനുള്ളിൽ ഏറ്റവും മികച്ച ഫലം ലഭിക്കാൻ ഞാൻ എന്തിലാണ് ശ്രദ്ധിക്കേണ്ടത്?",
      hooks: [
        "വലിയ ഭാവി മാറ്റങ്ങൾ എല്ലാം തുടങ്ങുന്നത് വരുന്ന 90 ദിവസത്തിൽ നിങ്ങൾ തീർക്കുന്ന ചെറിയ പൂർത്തീകരണങ്ങളിലൂടെയാണ്.",
        "പകുതിയാക്കി നിർത്തിയ മൂന്നു കാര്യങ്ങൾ ഈ മൂന്നു മാസത്തിനുള്ളിൽ തീർത്താൽ അടുത്ത ഘട്ടം സ്വയം തുറക്കും.",
        `${ctx.currentBhuktiLord} ഭുക്തി അടുത്ത 90 ദിവസങ്ങളിൽ ആശയവിനിമയത്തിനും ചെറുയാത്രകൾക്കും വേഗത നൽകുകയാണ്.`,
        "വലിയ റിസ്കുകൾ എടുക്കുന്നതിനേക്കാൾ മുടങ്ങിക്കിടന്ന വാഗ്ദാനങ്ങൾ തീർക്കുന്നതാണ് ഇപ്പോഴത്തെ ബുദ്ധി.",
      ],
      p1: `വരുന്ന 90 ദിവസം നിങ്ങളുടെ ${ctx.currentBhuktiLord} ഭുക്തിയും 3-ാം പരാക്രമഭാവവും (${savAt(3)} ബിന്ദു) ചേർന്ന് മുടങ്ങിക്കിടന്ന ഫോൺ കോളുകൾ, അപേക്ഷകൾ, പ്രധാന സംഭാഷണങ്ങൾ എന്നിവയ്ക്ക് അസാധാരണ വേഗത നൽകുന്നു.`,
      p2: `${pickP2Lead(17)} വലിയ റിസ്കുകളേക്കാൾ പൂർത്തിയാക്കാനുള്ള ചെറിയ ലക്ഷ്യങ്ങൾ കൃത്യമായി തീർക്കുന്നത് നിങ്ങളിൽ ആത്മവിശ്വാസം നിറയ്ക്കും. 10-ാം ഭാവത്തിലെ ${savAt(10)} ബിന്ദുക്കൾ കർമ്മരംഗത്ത് വ്യക്തത നൽകും.`,
      p3: isGenZ
        ? `ആഴ്ചതോറും ${ctx.localizedYogiDay} ദിവസത്തിൽ പ്രധാന അപേക്ഷകളും പോർട്ട്ഫോളിയോ അപ്ഡേറ്റുകളും പൂർത്തിയാക്കി അനാവശ്യ ചർച്ചകളിൽ നിന്ന് ഒഴിഞ്ഞുനിൽക്കുക.`
        : isMinor
        ? `വരുന്ന 90 ദിവസങ്ങളിൽ ഇഷ്ടമുള്ള ഒരു നല്ല ശീലവും പഠനക്കുറിപ്പുകളും മുടങ്ങാതെ തുടരുന്നത് വലിയ അഭിനന്ദനം നേടിത്തരും.`
        : `ആഴ്ചതോറും ${ctx.localizedYogiDay} ദിവസത്തിൽ പ്രധാന ആശയവിനിമയങ്ങളും പുതിയ പദ്ധതികളുടെ തുടക്കവും ക്രമീകരിക്കുക.`,
      p4: `${precisionProfileSummary.liveTarabalaHeadline} നൽകുന്ന കാലാവസ്ഥാ സൂചന പ്രകാരം, ക്ഷമയോടെയുള്ള നിരന്തര പരിശ്രമം ഉടനടി ഫലം തരും.`,
      guidance: "അടുത്ത 90 ദിവസത്തിൽ ഏറ്റവും പ്രധാനപ്പെട്ട 2 ലക്ഷ്യങ്ങളിൽ മാത്രം ശ്രദ്ധ കേന്ദ്രീകരിച്ച് പൂർത്തിയാക്കുക.",
      anchors: [`3-ാം ഭാവം ${savAt(3)}`, ctx.localizedYogiDay, ctx.currentBhuktiLord],
      nearLabel: "ഉടനടി ലക്ഷ്യം",
      nearValue: `3-ാം ഭാവം ${savAt(3)} ബിന്ദു`,
      farLabel: "അകലുന്നത്",
      farValue: "തീരുമാന മടി",
      verdict: "90-ദിന വേഗത",
      focusHouse: 3,
      focusYearOffset: 0,
    },
    {
      num: 18,
      sec: 4,
      icon: "🌟",
      title: `മാസം 4–6: ഭൃഗു ബിന്ദു (${ctx.bhriguBinduRashiName} • ${bhriguHouse}-ാം ഭാവം) വിധിത്തിരിവ്`,
      badge: "ഭൃഗു ബിന്ദു വഴിത്തിരിവ്",
      question: `${ctx.bhriguBinduRashiName} രാശിയിലുള്ള ഭൃഗു ബിന്ദു മാസം 4 മുതൽ 6 വരെ എന്ത് നിർണ്ണായക വഴിത്തിരിവ് കൊണ്ടുവരും?`,
      hooks: [
        "നിങ്ങൾ പോലും പ്രതീക്ഷിക്കാതെ, കാത്തിരുന്നൊരു നല്ല മറുപടിയോ അപ്രതീക്ഷിത അവസരമോ എത്തുന്ന 4–6 മാസത്തിലെ വിധിത്തിരിവാണിത്.",
        "രാഹുവിനും ചന്ദ്രനും നടുവിലുള്ള ഭൃഗു ബിന്ദു തൊടുന്ന സമയം പഴയ കാത്തിരിപ്പിന് ഉത്തരം ലഭിക്കുന്നു.",
        `${ctx.bhriguBinduRashiName} രാശിയിലെ ഭൃഗു ബിന്ദു ഉണരുമ്പോൾ അടഞ്ഞിരുന്ന വാതിലുകൾ തനിയെ തുറന്നു തുടങ്ങും.`,
        "ഒരു സാധാരണ കൂടിക്കാഴ്ച പോലും ഭാവിയെ മാറ്റിമറിക്കുന്ന വലിയ തുടക്കമായി മാറാവുന്ന ഘട്ടമാണിത്.",
      ],
      p1: `വരാനിരിക്കുന്ന 4 മുതൽ 6 മാസത്തിനുള്ളിൽ നിങ്ങളുടെ ജാതകത്തിലെ ${ctx.bhriguBinduRashiName} ഭൃഗു ബിന്ദു (${bhriguHouse}-ാം ഭാവം) പൂർണ്ണമായി സജീവമാകുന്നു. ഇത്രയും കാലം നിശബ്ദമായി ചെയ്ത അദ്ധ്വാനത്തിനും അപേക്ഷകൾക്കും വ്യക്തമായ മറുപടി ലഭിക്കുന്ന ഘട്ടമാണിത്.`,
      p2: `${pickP2Lead(18)} ${bhriguHouse}-ാം ഭാവത്തിലെ ${savAt(bhriguHouse)} ബിന്ദുക്കളും ശുഭഗ്രഹ സഞ്ചാരവും ചേർന്ന് പുതിയ വാതിലുകൾ തുറക്കുന്നു. മനസ്സിൽ ആഗ്രഹിച്ച നല്ല മാറ്റങ്ങൾ സ്വാഭാവികമായി വന്നുചേരും.`,
      p3: isGenZ
        ? "ഈ മാസങ്ങളിൽ ലഭിക്കുന്ന അപ്രതീക്ഷിത അവസരങ്ങളെയും പുതിയ പരിചയങ്ങളെയും 'പറ്റില്ല' എന്ന് തള്ളാതെ തുറന്ന മനസ്സോടെ വിലയിരുത്തുക."
        : isMinor
        ? "മത്സരങ്ങളിലോ കലാപ്രകടനങ്ങളിലോ മികച്ച അവസരവും നല്ല വഴികാട്ടികളുടെ അഭിനന്ദനവും ലഭിക്കുന്ന കാലമാണിത്."
        : "ഈ ഘട്ടത്തിൽ വരുന്ന പുതിയ അവസരങ്ങളെ സംശയത്തോടെ തള്ളിക്കളയാതെ വിവേകപൂർവ്വം വിലയിരുത്തി സ്വീകരിക്കുക.",
      p4: `യോഗി ${ctx.yogiPlanetName}-ന്റെ പിന്തുണയും ഭൃഗു ബിന്ദു ബലവും ഈ അർദ്ധവർഷത്തെ ജീവിതത്തിലെ മറക്കാനാവാത്ത തിരിവായി മാറ്റുന്നു.`,
      guidance: `${ctx.bhriguBinduRashiName} ഭൃഗു ബിന്ദു ഉണരുന്ന മാസം 4–6 ഘട്ടത്തിൽ നല്ല മാറ്റങ്ങളെ ധൈര്യമായി സ്വാഗതം ചെയ്യുക.`,
      anchors: [ctx.bhriguBinduRashiName, `${bhriguHouse}-ാം ഭാവം`, ctx.yogiPlanetName],
      nearLabel: "ഭാഗ്യ വഴിത്തിരിവ്",
      nearValue: ctx.bhriguBinduRashiName,
      farLabel: "കഴിഞ്ഞത്",
      farValue: "നീണ്ട കാത്തിരിപ്പ്",
      verdict: `${bhriguHouse}-ാം ഭാവം`,
      focusHouse: bhriguHouse,
      focusYearOffset: 0,
    },
    {
      num: 19,
      sec: 4,
      icon: "🧱",
      title: `വർഷം 1 (${ctx.nowYear}): ക്രമീകരണവും ശക്തമായ അടിത്തറ പണിയലും`,
      badge: `വർഷം 1 (${ctx.nowYear})`,
      question: `${ctx.nowYear} വർഷത്തിൽ ജീവിതത്തിൽ എന്തു പ്രധാന ക്രമീകരണങ്ങളാണ് പ്രതീക്ഷിക്കേണ്ടത്?`,
      hooks: [
        "ഒരു വലിയ കെട്ടിടം പണിയുന്നതിന് മുമ്പ് മണ്ണ് ഉറപ്പിക്കുന്നതുപോലെ, പഴയ കുഴപ്പങ്ങൾ വൃത്തിയാക്കി പുതിയ ശീലങ്ങൾ ഉറപ്പിക്കുന്ന വർഷമാണിത്.",
        `${ctx.nowYear}-ൽ മിന്നൽ വേഗത്തേക്കാൾ തകരാത്ത അടിത്തറ നിർമ്മിക്കുന്നതിലാണ് യഥാർത്ഥ ബുദ്ധി.`,
        "പഴയ ബാധ്യതകളും അനാവശ്യ തിരക്കുകളും ഒഴിവാക്കുമ്പോൾ നിങ്ങളുടെ യഥാർത്ഥ ശേഷി ഇരട്ടിയാകും.",
        "കുടുംബത്തിലും പഠനത്തിലും ജോലിയിലും സ്ഥിരതയുടെ വിത്ത് വിതയ്ക്കുന്ന പ്രഥമ വർഷമാണിത്.",
      ],
      p1: `${ctx.nowYear} വർഷം പുതിയ ഭാരങ്ങൾ തലയിലേറ്റുന്നതിനേക്കാൾ മുടങ്ങിയ കാര്യങ്ങൾ, കടങ്ങൾ, ദൈനംദിന ക്രമങ്ങൾ എന്നിവ വൃത്തിയായി തീർത്ത് മനസ്സമാധാനം ഉറപ്പിക്കുന്ന ഉറച്ച വർഷമാണ്.`,
      p2: `${pickP2Lead(19)} ${ctx.lagnaRashiName} ലഗ്നത്തിന് ശനി-വ്യാഴ ഗോചരങ്ങൾ നൽകുന്ന പാഠമനുസരിച്ച്, സാവധാനമാണെങ്കിലും പൂർണ്ണ സുരക്ഷിതത്വമുള്ള മുന്നേറ്റമാണ് ഈ വർഷം കാണുന്നത്. 4-ാം ഭാവത്തിലെ ${savAt(4)} ബിന്ദുക്കൾ ആന്തരിക സ്ഥിരത നൽകും.`,
      p3: isMinor
        ? `പഠനത്തിൽ നല്ല അടിത്തറ പാകാനും ആരോഗ്യകരമായ ദിനചര്യ ഉറപ്പിക്കാനും ${ctx.nowYear} വർഷം ഏറെ അനുകൂലമാണ്.`
        : isGenZ
        ? `${ctx.nowYear}-ൽ ചെറിയ ശീലങ്ങൾ, സാമ്പത്തിക രേഖകൾ, അടിസ്ഥാന നൈപുണ്യങ്ങൾ എന്നിവ ഉറപ്പിക്കുന്നത് അടുത്ത നാല് വർഷത്തെ കുതിപ്പിന് കരുത്താകും.`
        : "വരവുചെലവുകളും കരാറുകളും രേഖാമൂലം വ്യക്തമാക്കി വെക്കുന്നത് ഭാവിയിലെ അപ്രതീക്ഷിത കുരുക്കുകൾ ഒഴിവാക്കും.",
      p4: `മഹാദശാനാഥൻ ${ctx.currentMahadasha}-ന്റെ അധ്യായം ${ctx.nowYear}-ൽ പക്വമായ ഫലങ്ങൾ നൽകിത്തുടങ്ങുന്നു.`,
      guidance: `വേഗതയേക്കാൾ ഉറപ്പിന് മുൻഗണന നൽകിയാൽ ${ctx.nowYear} വർഷം അതുല്യമായ അടിത്തറയാകും.`,
      anchors: [ctx.currentMahadasha, `${savAt(4)} ബിന്ദു`, `${ctx.nowYear}`],
      nearLabel: `${ctx.nowYear} ലക്ഷ്യം`,
      nearValue: `അടിത്തറ ബലം (${savAt(4)})`,
      farLabel: "മാറുന്നത്",
      farValue: "തിരക്കുള്ള പിഴവ്",
      verdict: `${ctx.nowYear}`,
      focusHouse: 4,
      focusYearOffset: 0,
    },
    {
      num: 20,
      sec: 4,
      icon: "🚀",
      title: `വർഷം 2 (${ctx.nowYear + 1}): കുതിപ്പും പ്രശസ്തിയും പുതിയ വാതിലുകളും`,
      badge: `വർഷം 2 (${ctx.nowYear + 1})`,
      question: `${ctx.nowYear + 1} വർഷത്തിൽ ഏതു മേഖലയിലായിരിക്കും വ്യക്തമായ കുതിപ്പും വേഗതയും അനുഭവപ്പെടുക?`,
      hooks: [
        "ആദ്യ വർഷം നനച്ചുവളർത്തിയ വിത്തുകൾ രണ്ടാം വർഷത്തിൽ കൺമുന്നിൽ തളിർത്തു വളരുന്ന കാഴ്ചയാണിത്.",
        `${ctx.nowYear + 1}-ൽ നിങ്ങളുടെ കഴിവുകൾ പഴയ പരിധികൾ മറികടന്ന് പുതിയ വേദികളിൽ എത്തുന്നു.`,
        "ഒരു ഘട്ടത്തിൽ നിന്ന് അടുത്ത വലിയ നിലവാരത്തിലേക്ക് കയറാനുള്ള ശരിയായ ആക്കം ഈ വർഷം ലഭിക്കും.",
        "കഠിനാധ്വാനം വെറും പരിശ്രമമായി നിൽക്കാതെ വ്യക്തമായ അംഗീകാരമായി തിരികെ എത്തുന്ന ഘട്ടമാണിത്.",
      ],
      p1: `${ctx.nowYear + 1} വർഷത്തിൽ നിങ്ങളുടെ 10-ാം കർമ്മഭാവത്തിലെ ${savAt(10)} ബിന്ദുക്കളും ഭാഗ്യാധിപൻ ${house9Info.lordName}-നും പൂർണ്ണ ആക്കത്തോടെ പ്രവർത്തിക്കുന്നു. ഇത്രയും കാലം കാത്തിരുന്ന പ്രൊഫഷണൽ വളർച്ചയും പുതിയ അവസരങ്ങളും വ്യക്തമായി തുറക്കും.`,
      p2: `${pickP2Lead(20)} കരിയർ, പഠനം, അല്ലെങ്കിൽ പ്രധാന പദ്ധതികൾ എന്നിവയിൽ കൂടുതൽ പ്രശസ്തിയും വിശ്വാസ്യതയും കൈവരുന്ന വർഷമാണിത്. സഹപ്രവർത്തകരുടെയും മുതിർന്നവരുടെയും പിന്തുണ ശക്തമാകും.`,
      p3: isMinor
        ? `${ctx.nowYear + 1}-ൽ പഠനത്തിലും ഇഷ്ടമേഖലകളിലും മത്സരവിജയങ്ങളും മാതാപിതാക്കൾക്ക് സന്തോഷവും പ്രതീക്ഷിക്കാം.`
        : isGenZ
        ? `${ctx.nowYear + 1}-ൽ വലിയ ഉത്തരവാദിത്തങ്ങളും ഉയർന്ന വേദികളും മുന്നിലെത്തുമ്പോൾ മടി കൂടാതെ അവ ഏറ്റെടുത്ത് തിളങ്ങുക.`
        : "കഴിഞ്ഞ വർഷത്തെ ചിട്ടയായ പ്രയത്നം ഈ ഘട്ടത്തിൽ മാന്യമായ സ്ഥാനമാനങ്ങളും സാമ്പത്തിക മുന്നേറ്റവുമായി തിരികെ ലഭിക്കും.",
      p4: `നിലവിലെ ${ctx.currentMahadasha} മഹാദശയും 11-ാം ഭാവത്തിലെ ${savAt(11)} ബിന്ദുക്കളും ഈ കുതിപ്പിന് ഇരട്ടി ബലം നൽകുന്നു.`,
      guidance: `${ctx.nowYear + 1}-ൽ ലഭിക്കുന്ന പുതിയ അവസരങ്ങളെ ആത്മവിശ്വാസത്തോടെയും വിനയത്തോടെയും സ്വീകരിക്കുക.`,
      anchors: [`10-ാം ഭാവം ${savAt(10)}`, `${ctx.nowYear + 1}`, house9Info.lordName],
      nearLabel: "വളർച്ചാ വേഗം",
      nearValue: `കർമ്മസ്ഥാനം ${savAt(10)} ബിന്ദു`,
      farLabel: "അകലുന്നത്",
      farValue: "പഴയ മന്ദഗതി",
      verdict: `${ctx.nowYear + 1}`,
      focusHouse: 10,
      focusYearOffset: 1,
    },
    {
      num: 21,
      sec: 4,
      icon: "🌅",
      title: `വർഷം 3–4 (${ctx.nowYear + 2}–${ctx.nowYear + 3}): സുവർണ്ണ വിളവെടുപ്പും ഉയർച്ചയും`,
      badge: `സുവർണ്ണ ഘട്ടം (${ctx.nowYear + 2}–${ctx.nowYear + 3})`,
      question: `${ctx.nowYear + 2} മുതൽ ${ctx.nowYear + 3} വരെയുള്ള സുവർണ്ണ വർഷങ്ങളിൽ എന്തു നേട്ടങ്ങളും ജാഗ്രതയും പ്രതീക്ഷിക്കണം?`,
      hooks: [
        "ദീർഘനാളത്തെ കാത്തിരിപ്പിനും അദ്ധ്വാനത്തിനും ഒരുമിച്ച് വിളവെടുപ്പ് ലഭിക്കുന്ന സുവർണ്ണ കാലമാണിത്.",
        `${ctx.nowYear + 2}–${ctx.nowYear + 3} വർഷങ്ങളിൽ വലിയ ഉയർച്ച ആഘോഷിക്കുമ്പോൾ തന്നെ, സമ്പാദ്യം സൂക്ഷിക്കാനുള്ള വിവേകവും കൂടെയുണ്ടാകണം.`,
        "വലിയ നേട്ടങ്ങൾ വരുമ്പോൾ ധാർഷ്ട്യമോ അശ്രദ്ധയോ വരാതെ കാക്കുന്നതാണ് യഥാർത്ഥ വിജയം.",
        "കുടുംബത്തിലെ സന്തോഷാഘോഷങ്ങളും സാമ്പത്തിക ആശ്വാസവും ഒരേസമയം എത്തുന്ന മനോഹര ഘട്ടമാണിത്.",
      ],
      p1: `${ctx.nowYear + 2}–${ctx.nowYear + 3} വർഷങ്ങളിൽ നിങ്ങളുടെ 11-ാം ലാഭഭാവത്തിലെ ${savAt(11)} ബിന്ദുക്കളും 9-ാം ഭാഗ്യഭാവത്തിലെ ${savAt(9)} ബിന്ദുക്കളും ഏറ്റവും ശക്തമായി ഫലം നൽകുന്നു. പ്രതീക്ഷിച്ച സാമ്പത്തിക ഉയർച്ചയും കുടുംബസന്തോഷവും ഈ ഘട്ടത്തിൽ ഉറപ്പാണ്.`,
      p2: `${pickP2Lead(21)} വിജയം ഉയരുമ്പോൾ ബാധകഭാവമായ ${badhakaHouse}-ാം ഭാവത്തിന്റെ (${badhakaInfo.lordName}) സൂക്ഷ്മ സൂചനയനുസരിച്ച്, അമിത ആത്മവിശ്വാസത്തോടെ വലിയ അപകടസാധ്യതയുള്ള നിക്ഷേപങ്ങൾ ഒഴിവാക്കണം.`,
      p3: isMinor
        ? "മികച്ച അക്കാദമിക് നേട്ടങ്ങൾക്കൊപ്പം വിനയവും നല്ല സൗഹൃദങ്ങളും മുറുകെ പിടിക്കുന്നത് വലിയ കരുത്താകും."
        : isGenZ
        ? "വരുമാനവും അവസരങ്ങളും ഉയരുന്ന ഈ ഘട്ടത്തിൽ ജീവിതച്ചെലവ് അനിയന്ത്രിതമായി കൂട്ടാതെ ദീർഘകാല സമ്പാദ്യം ഉറപ്പിക്കുക."
        : "ദീർഘകാല നിക്ഷേപങ്ങളും ആരോഗ്യ ഇൻഷുറൻസും കൃത്യമായി പുതുക്കി കുടുംബ സുരക്ഷിതത്വം ഭദ്രമാക്കുക.",
      p4: `ഇത് നിങ്ങളുടെ ജാതകത്തിലെ ശക്തമായ ${yogasStr} യോഗങ്ങൾ ഏറ്റവും തിളങ്ങുന്ന കാലഘട്ടങ്ങളിൽ ഒന്നാണ്.`,
      guidance: `${ctx.nowYear + 2}–${ctx.nowYear + 3}-ലെ ഉയർച്ചയെ വിനയത്തോടും ബുദ്ധിപരമായ സംരക്ഷണത്തോടും കൂടി നിലനിർത്തുക.`,
      anchors: [`11-ാം ഭാവം ${savAt(11)}`, badhakaInfo.lordName, `${ctx.nowYear + 2}–${ctx.nowYear + 3}`],
      nearLabel: "സുവർണ്ണ നേട്ടം",
      nearValue: `11-ാം ഭാവം ${savAt(11)} ബിന്ദു`,
      farLabel: "ഒഴിവാക്കേണ്ടത്",
      farValue: "അമിത സാഹസികത",
      verdict: `${ctx.nowYear + 2}–${ctx.nowYear + 3}`,
      focusHouse: ch21FocusHouse,
      focusYearOffset: 2,
    },
    {
      num: 22,
      sec: 4,
      icon: "🏛️",
      title: `വർഷം 5 (${ctx.nowYear + 4}): പക്വമായ വിജയവും ശാശ്വത കീർത്തിയും`,
      badge: `വർഷം 5 (${ctx.nowYear + 4})`,
      question: `${ctx.nowYear + 4} വർഷത്തിലേക്ക് കടക്കുമ്പോൾ എന്റെ അഞ്ച് വർഷത്തെ യാത്രയ്ക്ക് എന്തു സ്ഥിരതയാണ് കൈവരുന്നത്?`,
      hooks: [
        `അഞ്ച് വർഷങ്ങൾക്കപ്പുറം ${ctx.nowYear + 4}-ൽ തിരിഞ്ഞുനോക്കുമ്പോൾ, ഇന്ന് നിങ്ങൾ പേടിച്ച കാര്യങ്ങളെല്ലാം എത്ര ചെറുതായിരുന്നുവെന്ന് ചിരിക്കും.`,
        "വലിയ കൊടുങ്കാറ്റുകൾ കടന്ന് ശാന്തമായ തുറമുഖത്ത് നങ്കൂരമിട്ട കപ്പൽ പോലെയുള്ള സ്ഥിരതയാണ് അഞ്ചാം വർഷം.",
        `${ctx.nowYear + 4} ഒരു അവസാനമല്ല — കൂടുതൽ വലിയ ഒരു ദശാബ്ദത്തിന്റെ ആത്മവിശ്വാസമുള്ള തുടക്കമാണ്.`,
        "സാമ്പത്തിക ആശ്വാസവും മനസ്സമാധാനവും സമൂഹത്തിലെ ആദരവും ഒരുമിച്ചു ചേരുന്ന പൂർണ്ണതയാണിത്.",
      ],
      p1: `${ctx.nowYear + 4} വർഷത്തിൽ നിങ്ങളുടെ 9-ാം ഭാഗ്യഭാവത്തിലെ ${savAt(9)} ബിന്ദുക്കളും ഭാഗ്യാധിപൻ ${house9Info.lordName}-നും പൂർണ്ണ പ്രഭാവത്തോടെ പ്രവർത്തിച്ച് സ്ഥിരമായ നേട്ടവും മാന്യമായ ജീവിതനിലവാരവും നൽകുന്നു.`,
      p2: `${pickP2Lead(22)} ഈ അഞ്ച് വർഷ ചക്രത്തിന്റെ പൂർണ്ണതയിൽ പഴയ ഭയങ്ങൾ അകന്നു, എന്തിനെയും നേരിടാനുള്ള ശാന്തമായ ആത്മവിശ്വാസം ഉദിക്കുന്നു. 2-ാം ധനഭാവത്തിലെ ${savAt(2)} ബിന്ദുക്കളും 10-ാം ഭാവത്തിലെ ${savAt(10)} ബിന്ദുക്കളും സമൂഹത്തിൽ ഉറച്ച ഇടം നൽകും.`,
      p3: isMinor
        ? `${ctx.nowYear + 4} ആകുമ്പോഴേക്കും പഠനത്തിലും വ്യക്തിത്വത്തിലും പക്വതയും തിളക്കമുള്ള ഭാവിയിലേക്കുള്ള ഉറച്ച ചുവടും കൈവരും.`
        : isGenZ
        ? `${ctx.nowYear + 4} ആകുമ്പോഴേക്കും സമ്മർദ്ദത്താൽ ഓടുന്ന അവസ്ഥ മാറി സ്വന്തം കരിയറിലും സമ്പാദ്യത്തിലും വ്യക്തമായ നിയന്ത്രണം നിങ്ങൾക്ക് കൈവരും.`
        : "നിങ്ങളുടെ അറിവും അനുഭവസമ്പത്തും കുടുംബത്തിനും ഇളയവർക്കും വഴികാട്ടിയായി മാറും; ആത്മീയ പ്രശാന്തിയും ഉറപ്പാണ്.",
      p4: `പവിത്രമായ ${ctx.nakshatraName} നക്ഷത്രത്തിന്റെ ശുഭഫലങ്ങൾ ${ctx.nowYear + 4}-ന് ശേഷമുള്ള ദശാബ്ദത്തിലേക്കും പ്രകാശം ചൊരിയുന്നു.`,
      guidance: `കഴിഞ്ഞ അഞ്ച് വർഷത്തെ അനുഭവങ്ങൾ സമ്പത്താക്കി മാറ്റി ${ctx.nowYear + 4}-ൽ ശാന്തമായ പുരോഗതി തുടരുക.`,
      anchors: [house9Info.lordName, `${savAt(9)} ബിന്ദു`, `${ctx.nowYear + 4}`],
      nearLabel: "ദീർഘകാല കീർത്തി",
      nearValue: `ഭാഗ്യസ്ഥാനം ${savAt(9)} ബിന്ദു`,
      farLabel: "അകലുന്നത്",
      farValue: "അനിശ്ചിതത്വം",
      verdict: `${ctx.nowYear + 4}`,
      focusHouse: 9,
      focusYearOffset: 4,
    },
    {
      num: 23,
      sec: 5,
      icon: "🔱",
      title: "ശാസ്ത്രീയ ദോഷ പരിശോധന: കുജ, സർപ്പ, ശനി & മാന്ദി സമഗ്ര വിശകലനം",
      badge: "സമ്പൂർണ്ണ ദോഷ പരിശോധന",
      question: "എന്റെ ജാതകത്തിൽ കുജദോഷം, കാളസർപ്പ ദോഷം, ശനി, മാന്ദി ദോഷങ്ങൾ യഥാർത്ഥത്തിൽ എത്രത്തോളമുണ്ട്?",
      hooks: [
        "ഇരുട്ടിലെ നിഴലിനെ കണ്ട് പേടിക്കുന്നതിനേക്കാൾ, വെളിച്ചം തെളിയിച്ചു നോക്കുമ്പോൾ സത്യം എത്ര ലളിതമാണെന്ന് മനസ്സിലാകും.",
        "ഭയപ്പെടുത്തി പണം വാങ്ങുന്ന അന്ധവിശ്വാസമല്ല ജ്യോതിഷം — ശരിയായ രോഗനിർണ്ണയം പോലെ വ്യക്തമായ പരിഹാരമാണ് യഥാർത്ഥ ശാസ്ത്രം.",
        "നിങ്ങളുടെ ജാതകത്തിലെ എല്ലാ സൂക്ഷ്മ വ്യതിയാനങ്ങളും പേടിക്കാനല്ല, മനസ്സിലാക്കി ശരിയാക്കാനാണ്.",
        "വലിയ ചെലവുകളില്ലാതെ, ശുദ്ധമായ മനസ്സും കൃത്യമായ സാധനയും കൊണ്ട് ഏതു ദോഷവും ശാന്തമാക്കാം.",
      ],
      p1: `ഒരു വിദഗ്ദ്ധ ഡോക്ടർ ലക്ഷണങ്ങൾ കൃത്യമായി പരിശോധിച്ച ശേഷം മാത്രമേ ലളിതമായ മരുന്നു കുറിക്കൂ; അതുപോലെ നിങ്ങളുടെ ജാതകത്തിൽ കുജദോഷം, കാളസർപ്പ ദോഷം, ശനിദോഷം (${ctx.shaniHouseFromMoon}-ാം ഭാവം), മാന്ദി (${ctx.maandiHouse}-ാം ഭാവം) എന്നിവ ശാസ്ത്രീയമായി പരിശോധിച്ചിരിക്കുന്നു.`,
      p2: `${pickP2Lead(23)} ${ctx.lagnaRashiName} ലഗ്നത്തിന്റെ ബാധകാധിപൻ ${badhakaInfo.lordName} (${badhakaHouse}-ാം ഭാവം), ${ctx.detectedDoshasSummary || "ലഘു ഗ്രഹനില വ്യതിയാനങ്ങൾ"} എന്നിവയുടെ യഥാർത്ഥ അളവ് കണ്ടെത്തിയതിനാൽ ഭയപ്പെടുത്തിക്കൊണ്ടുള്ള അമിത പരിഹാരങ്ങളുടെ ആവശ്യമില്ല.`,
      p3: `ചെലവേറിയ ആഡംബര ചടങ്ങുകളേക്കാൾ, ശുദ്ധമായ മനസ്സോടെ ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വര സന്നിധിയിലെ പ്രാർത്ഥനയും യോഗി ${ctx.yogiPlanetName}-ന്റെ ദിനത്തിലുള്ള ലളിതമായ വഴിപാടുകളുമാണ് യഥാർത്ഥ ശാന്തി നൽകുന്നത്.`,
      p4: `താഴെ നൽകിയിട്ടുള്ള ദോഷ അവലോകന കാർഡുകളിൽ ഓരോ ദോഷത്തിന്റെയും കൃത്യമായ കാരണവും നിത്യജീവിതത്തിലെ ലളിതമായ പരിഹാരവും വ്യക്തമായി രേഖപ്പെടുത്തിയിട്ടുണ്ട്.`,
      guidance: "ഭയപ്പെടാതെ ശാസ്ത്രീയ സത്യമറിഞ്ഞ് ശ്രീ ഗോകർണ്ണ ക്ഷേത്ര പരിഹാരവും സദ്വൃത്തിയും അനുഷ്ഠിക്കുക.",
      anchors: [`മാന്ദി ${ctx.maandiHouse}-ാം ഭാവം`, badhakaInfo.lordName, ctx.yogiPlanetName],
      nearLabel: "ദോഷ ശാന്തി",
      nearValue: "ശ്രീ ഗോകർണ്ണ പരിഹാരം",
      farLabel: "അകലുന്നത്",
      farValue: "ഭയവും അനിശ്ചിതത്വവും",
      verdict: "ശാസ്ത്രീയ ശുദ്ധി",
      focusHouse: ctx.maandiHouse,
    },
    {
      num: 24,
      sec: 5,
      icon: "🪔",
      title: "നിത്യേന 10 മിനിറ്റ്: നക്ഷത്ര-യോഗി ദിനചര്യയും പ്രാർത്ഥനാ ക്രമവും",
      badge: "നിത്യ സാധന",
      question: "ദിവസേന വെറും 10 മിനിറ്റ് കൊണ്ട് മനഃശാന്തിയും ഗ്രഹബലവും അനുകൂലമാക്കാൻ ഏറ്റവും ലളിതമായ മാർഗ്ഗം ഏതാണ്?",
      hooks: [
        "ദിവസവും മുടങ്ങാതെ തെളിയിക്കുന്ന ഒരു ചെറിയ നെയ്‌വിളക്കിനും 10 മിനിറ്റ് ശാന്തതയ്ക്കും വലിയ ആഡംബര പൂജകളേക്കാൾ ശക്തിയുണ്ട്.",
        "തിരക്കിട്ട ജീവിതത്തിലും വെറും 10 മിനിറ്റ് ഫോൺ മാറ്റിവെച്ച് ഉള്ളിലേക്ക് തിരിയുമ്പോൾ ദിവസം മുഴുവൻ പ്രകാശിക്കും.",
        `${ctx.localizedYogiDay} ദിവസങ്ങളിലെ ചെറിയ നന്മയും ${ctx.yogiPlanetName} സ്മരണയും ജീവിതത്തിലെ തടസ്സങ്ങൾ മൃദുവാക്കും.`,
        "വലിയ മന്ത്രങ്ങൾ അറിയില്ലെങ്കിലും ശുദ്ധമായ നന്ദിയും സത്യസന്ധമായ ഹൃദയവുമാണ് ഏറ്റവും വലിയ സാധന.",
      ],
      p1: `നിത്യജീവിതത്തിൽ കൃത്യസമയത്തെ ഉറക്കവും ചെറിയ പ്രഭാത സാധനയും നൽകുന്ന സ്ഥിരത വലിയ മാറ്റങ്ങൾ സൃഷ്ടിക്കും; അതുപോലെ നിങ്ങളുടെ ${ctx.nakshatraName} നക്ഷത്രത്തെയും യോഗി ${ctx.yogiPlanetName}-നെയും രാവിലെ സ്മരിക്കുന്നത് അതുല്യ ഫലം നൽകുന്നു.`,
      p2: `${pickP2Lead(24)} പ്രഭാതത്തിൽ കുളി കഴിഞ്ഞ് വീട്ടിലെ വിളക്കിന് മുന്നിൽ 10 മിനിറ്റ് ശാന്തമായിരുന്ന് ദീർഘമായി ശ്വസിക്കുക. ${ctx.localizedYogiDay} ദിവസങ്ങളിൽ കഴിയുന്നത്ര സൗമ്യമായും ക്ഷമയോടെയും സംസാരിക്കുക.`,
      p3: `പ്രിയപ്പെട്ടവരോടും മാതാപിതാക്കളോടും ആദരവ് പുലർത്തുകയും പക്ഷികൾക്കോ അശരണർക്കോ ചെറിയ അന്നദാനം നടത്തുകയും ചെയ്യുന്നത് എല്ലാ ഗ്രഹദോഷങ്ങളെയും ലഘൂകരിക്കും.`,
      p4: `${ctx.localizedYogiDirection} ദിശയോട് ചേർന്ന പ്രാർത്ഥനയും ${ctx.localizedYogiColor} നിറത്തിന്റെ ഉപയോഗവും ദിവസം മുഴുവൻ പ്രസരിപ്പും ഏകാഗ്രതയും നിലനിർത്തും.`,
      guidance: `ദിവസവും രാവിലെ 10 മിനിറ്റ് ശാന്തമായ ദീപസ്മരണയും ${ctx.localizedYogiDay} ദിനത്തിലെ നന്മയും തുടരുക.`,
      anchors: [ctx.nakshatraName, ctx.yogiPlanetName, ctx.localizedYogiDay],
      nearLabel: "നിത്യ ശക്തി",
      nearValue: `10 മിനിറ്റ് ${ctx.yogiPlanetName} സാധന`,
      farLabel: "മാറുന്നത്",
      farValue: "ദൈനംദിന സമ്മർദ്ദം",
      verdict: ctx.localizedYogiDay,
      focusHouse: 9,
    },
    {
      num: 25,
      sec: 5,
      icon: "🙏",
      title: "അന്തിമ വിധിനിർണ്ണയവും ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വര ആശിസ്സും",
      badge: "ഗോകർണ്ണ മഹാ ആശിസ്സ്",
      question: "ഈ 25 അധ്യായങ്ങൾ നൽകുന്ന അന്തിമ സന്ദേശവും എന്റെ ഭാവിയെക്കുറിച്ചുള്ള ഉറപ്പും എന്താണ്?",
      hooks: [
        "ഈ 25 അധ്യായങ്ങളിലെ ഓരോ സംഖ്യയും പറയുന്നത് ഒരേയൊരു സത്യമാണ് — നിങ്ങൾ തനിച്ചല്ല, നിങ്ങൾക്ക് ഉറച്ച പിന്തുണയുണ്ട്.",
        "പരാജയങ്ങളെയോ ചോദ്യങ്ങളെയോ കണ്ട് പതറേണ്ടതില്ല; നിങ്ങളുടെ ജാതകത്തിൽ അതിജീവനത്തിന്റെയും ഉയർച്ചയുടെയും കൃത്യമായ മുദ്രയുണ്ട്.",
        "ശാന്തമായൊരു പുഞ്ചിരിയോടെ മുന്നോട്ടു നടക്കൂ — ശരിയായ വാതിലുകൾ കൃത്യസമയത്ത് തുറക്കും.",
        "വ്യക്തിത്വവും പ്രയത്നവും ദൈവാനുഗ്രഹവും ഒന്നിക്കുന്ന സമ്പൂർണ്ണ ആശീർവാദമാണിത്.",
      ],
      p1: `${ctx.devoteeName}, നിങ്ങളുടെ ${ctx.lagnaRashiName} ലഗ്നവും ${ctx.moonRashiName} ചന്ദ്രരാശിയും ${ctx.nakshatraName} നക്ഷത്രവും ലഗ്നത്തിലെ ${savAt(1)} ബിന്ദുക്കളും ചേർന്ന് കരുത്തുറ്റതും അർത്ഥപൂർണ്ണവുമായ ജീവിതയാത്രയാണ് അടയാളപ്പെടുത്തുന്നത്.`,
      p2: `${pickP2Lead(25)} നിലവിലെ ${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ദശാഘട്ടത്തിലെ ഏതു ചെറിയ കയറ്റിറക്കങ്ങളെയും അതിജീവിക്കാൻ യോഗി ഗ്രഹമായ ${ctx.yogiPlanetName} നിങ്ങൾക്ക് കരുത്തേകുന്നു. ഓരോ പരീക്ഷണവും നിങ്ങളെ കൂടുതൽ പക്വതയിലേക്കും ഉയർച്ചയിലേക്കും നയിക്കുന്നു.`,
      p3: isMinor
        ? "കുട്ടിയുടെ പുഞ്ചിരിയും കൗതുകവും നല്ല മൂല്യങ്ങളും എന്നും സൂക്ഷിക്കൂ — ഭാവിയിൽ വലിയ വിജയങ്ങൾ കുടുംബത്തിന് അഭിമാനമാകും."
        : isGenZ
        ? "മനസ്സിന് സംശയമോ സമ്മർദ്ദമോ തോന്നുന്ന രാത്രികളിൽ ഈ ഗ്രന്ഥം തുറന്നു വായിക്കൂ — നിങ്ങളുടെ വഴി വ്യക്തവും ഭദ്രവുമാണെന്ന് ഓരോ വരിയും ഓർമ്മിപ്പിക്കും."
        : "ഈ 25-അധ്യായ ഗ്രന്ഥം സുരക്ഷിതമായി സൂക്ഷിച്ച് മാസത്തിൽ ഒരിക്കലെങ്കിലും ശാന്തമായി വായിക്കുക; ഓരോ വായനയും പുതിയ പ്രത്യാശ നൽകും.",
      p4: `ശ്രീ ക്ഷേത്ര ഗോകർണ്ണ മഹാബലേശ്വരന്റെയും മുഖ്യപ്രാണദേവന്റെയും അഭയഹസ്തം നിങ്ങളെയും കുടുംബത്തെയും സകലവിധ തടസ്സങ്ങളിൽ നിന്നും സംരക്ഷിച്ച് ദീർഘായുസ്സും ഐശ്വര്യവും സമാധാനവും പ്രദാനം ചെയ്യട്ടെ.`,
      guidance: "ധൈര്യത്തോടും സത്യസന്ധതയോടും കൂടി മുന്നേറുക — ശ്രീ ഗോകർണ്ണ മഹാബലേശ്വരൻ എന്നും നിങ്ങളുടെ കൂടെയുണ്ട്.",
      anchors: [ctx.lagnaRashiName, ctx.moonRashiName, ctx.yogiPlanetName],
      nearLabel: "ദൈവിക കവചം",
      nearValue: "ശ്രീ ഗോകർണ്ണ അനുഗ്രഹം",
      farLabel: "അവസാനിക്കുന്നത്",
      farValue: "എല്ലാ ഭയങ്ങളും",
      verdict: "പൂർണ്ണ വിജയം",
      focusHouse: 1,
      focusYearOffset: 4,
    },
  ];

  const p1EdLeads: readonly [string, string, string, string] = [
    `${ctx.lagnaRashiName} ലഗ്നത്തിന്റെയും ${ctx.nakshatraName} നക്ഷത്രത്തിന്റെയും ഈ പതിപ്പ് 1:`,
    `${ctx.moonRashiName} ചന്ദ്രരാശിയുടെ പ്രായോഗിക ദർശനം പതിപ്പ് 2:`,
    `യോഗി ${ctx.yogiPlanetName} നൽകുന്ന തെളിമയോടെ പതിപ്പ് 3:`,
    `${ctx.currentMahadasha}–${ctx.currentBhuktiLord} ദശാചക്ര വായന പതിപ്പ് 4:`,
  ];

  const p4DepthByCh: Record<number, string> = {
    1: "ഓരോ പ്രഭാതത്തിലും മനസ്സ് പതറാതെ നിൽക്കുമ്പോൾ, പുറത്തെ തിരക്കുകൾ തനിയെ ക്രമത്തിലാകുന്നത് നിങ്ങൾക്ക് അനുഭവപ്പെടും.",
    2: `${heroAllyLabel} എന്നീ ഗ്രഹങ്ങളുടെ കൂട്ടായ്മ തെളിയിക്കുന്നത് ബുദ്ധിയും പരിശ്രമവും ഒരുമിച്ചാൽ ഏതു കവാടവും തുറക്കുമെന്നാണ്.`,
    3: `ശരിയായ ദിനചര്യയും ${ctx.localizedYogiDay} ദിവസത്തെ നല്ല തുടക്കങ്ങളും ജീവിതത്തിൽ അപ്രതീക്ഷിതമായ സ്വസ്ഥത കൊണ്ടുവരും.`,
    4: "ഒരല്പം കരുതൽ വെച്ച് രേഖകളും തീരുമാനങ്ങളും ഉറപ്പിക്കുന്നത് ഭാവിയിലെ വലിയ തലവേദനകൾ പൂർണ്ണമായി ഒഴിവാക്കും.",
    5: "ഉള്ളിലെ ഊർജ്ജതത്വം സമനിലയിൽ നിൽക്കുമ്പോൾ സംസാരത്തിലും പ്രവർത്തിയിലും അസാധാരണമായ പ്രസാദവും ആകർഷണവും നിറയും.",
    6: "ജന്മപഞ്ചാംഗത്തിലെ ശുഭതാളം നിങ്ങളുടെ സാധാരണ ആഴ്ചകളെപ്പോലും അർത്ഥപൂർണ്ണമായ നേട്ടങ്ങളിലേക്ക് നയിക്കുന്നു.",
    7: "ദശയുടെ തത്വം മനസ്സിലാക്കി മുന്നോട്ടുപോകുന്നവർക്ക് പ്രയാസങ്ങൾ പോലും വളർച്ചയുടെ പടികളായി മാറും.",
    8: "അപഹാര മാറ്റത്തിന് മുമ്പുള്ള ഒരുക്കങ്ങൾ വരും മാസങ്ങളിലെ പുതിയ അവസരങ്ങൾക്ക് ശക്തമായ വേഗത പകരും.",
    9: "അച്ചടക്കവും സത്യസന്ധതയും മുറുകെ പിടിക്കുമ്പോൾ ശനി ഭഗവാൻ ജീവിതത്തിൽ സ്ഥിരമായ ഉയർച്ച സമ്മാനിക്കും.",
    10: "ഗുരുജനങ്ങളുടെയും സദ്‌വചനങ്ങളുടെയും പിൻബലം പ്രതിസന്ധി ഘട്ടങ്ങളിൽ നിങ്ങൾക്ക് വഴിവിളക്കായി മാറും.",
    11: "നിങ്ങളുടെ ജാതകത്തിലെ ശുഭയോഗങ്ങൾ സമയമാകുമ്പോൾ നിശബ്ദമായി കഠിനാധ്വാനത്തിന് വലിയ പ്രതിഫലം നൽകും.",
    12: isMinor
      ? "സ്വന്തം താല്പര്യത്തോടെ പുതിയ അറിവുകൾ നേടുന്നത് ചെറുപ്പത്തിലേ വലിയ ആത്മവിശ്വാസം വളർത്തും."
      : "പ്രവൃത്തിയിലെ ഗുണമേന്മയും സമയനിഷ്ഠയും നിങ്ങളെ കൂട്ടത്തിൽ നിന്ന് വേറിട്ട് തിളങ്ങാൻ സഹായിക്കും.",
    13: isMinor
      ? "കുട്ടിക്കാലത്തെ ചെറിയ മിതവ്യയ ശീലങ്ങൾ വളരുമ്പോൾ വലിയ സാമ്പത്തിക സുരക്ഷയുടെ അടിത്തറയാകും."
      : "കണക്കുകളിലെ കൃത്യതയും അനാവശ്യ ചെലവുകൾ ഒഴിവാക്കലും കുടുംബത്തിന് വലിയ സാമ്പത്തിക കരുത്ത് നൽകും.",
    14: "തുറന്ന മനസ്സോടെയുള്ള സംഭാഷണവും ചെറിയ വിട്ടുവീഴ്ചകളും എല്ലാ ബന്ധങ്ങളെയും കൂടുതൽ മധുരമുള്ളതാക്കും.",
    15: "ഉള്ളിലെ സർഗ്ഗശേഷിയെ പ്രോത്സാഹിപ്പിക്കുന്നത് ദിനചര്യകളിലെ വിരസത അകറ്റി ജീവിതത്തിന് പുതുജീവൻ നൽകും.",
    16: "ഉറക്കവും ആഹാരവും ക്രമപ്പെടുമ്പോൾ മനസ്സിലെ പഴയ ക്ഷീണം മാറി ശരീരം വീണ്ടും ഉന്മേഷം കൈവരിക്കും.",
    17: "അടുത്ത മൂന്നു മാസങ്ങളിലെ ചെറിയ പൂർത്തീകരണങ്ങൾ വരും വർഷങ്ങളിലെ വലിയ കുതിപ്പിന് വഴിയൊരുക്കും.",
    18: "ഭൃഗു ബിന്ദു ഉണരുന്ന മാസങ്ങളിൽ നല്ല മാറ്റങ്ങളെ വിശ്വാസത്തോടെ സ്വീകരിക്കുന്നത് നിർണ്ണായക നേട്ടമാകും.",
    19: "ആദ്യ വർഷം നന്നായി ക്രമപ്പെടുത്തിയ അടിത്തറ ഭാവിയിലെ എല്ലാ വലിയ പദ്ധതികൾക്കും ഉറച്ച താങ്ങാകും.",
    20: "രണ്ടാം വർഷത്തിൽ തുറക്കുന്ന പുതിയ വാതിലുകൾ കഠിനാധ്വാനത്തിന് അർഹമായ അംഗീകാരം കൊണ്ടുവരും.",
    21: "മൂന്നും നാലും വർഷങ്ങളിലെ ഉയർച്ചയെ വിനയത്തോടും വിവേകത്തോടും ചേർത്തുപിടിച്ചാൽ ഐശ്വര്യം നിലനിൽക്കും.",
    22: "അഞ്ചാം വർഷത്തിലേക്ക് കടക്കുമ്പോൾ കഴിഞ്ഞ കാലത്തെ പ്രയത്നങ്ങളെല്ലാം സ്ഥിരതയുള്ള വിജയമായി മാറിയിട്ടുണ്ടാകും.",
    23: "ശാസ്ത്രീയ സത്യമറിഞ്ഞ് ശാന്തമായ മനസ്സോടെ ചെയ്യുന്ന ലളിതമായ സാധനകൾ ഏതു തടസ്സത്തെയും മൃദുവാക്കും.",
    24: "നിത്യേന കുറച്ചു മിനിറ്റ് ശാന്തമായി പ്രാർത്ഥിക്കുന്നതും നന്ദി പറയുന്നതും മനസ്സിന് അതുല്യമായ ബലം തരും.",
    25: "അനുഗ്രഹവും സത്യസന്ധമായ പ്രയത്നവും ഒന്നിക്കുമ്പോൾ നിങ്ങളുടെ ജീവിതയാത്ര സമാധാനത്തിലും വിജയത്തിലും തിളങ്ങും.",
  };

  return chapterSpecs.map((spec, idx) => {
    const promptEyebrow = eyebrowCycle[(idx + ed) % eyebrowCycle.length]!;
    const promptLabel = promptLabels[(idx + ed) % promptLabels.length]!;
    const storyHook = pickHook(spec.hooks, idx);
    const p1Composed = `${p1EdLeads[ed]} ${spec.p1}`;
    const p4Composed = `${spec.p4} ${p4DepthByCh[spec.num] || ""}`.trim();
    const rot = (idx + ed) % 2;
    const paragraphs =
      rot === 0
        ? [p1Composed, spec.p2, spec.p3, p4Composed]
        : [p1Composed, spec.p3, spec.p2, p4Composed];

    return {
      chapterNumber: spec.num,
      sectionNumber: spec.sec,
      sectionTitle: ML_SECTION_TITLES[spec.sec - 1]!,
      title: spec.title,
      icon: spec.icon,
      question: spec.question,
      promptEyebrow,
      promptLabel,
      storyHook,
      paragraphs,
      precisionAnchors: spec.anchors,
      guidanceBadge: spec.badge,
      practicalGuidance: spec.guidance,
      visualType: VISUAL_TYPES_BY_CHAPTER[spec.num - 1] || "energy-gauge",
      visualSummary: {
        themeKey: themeCycle[idx % themeCycle.length]!,
        themeBadge: spec.badge,
        nearLabel: spec.nearLabel,
        nearValue: spec.nearValue,
        farLabel: spec.farLabel,
        farValue: spec.farValue,
        focusHouse: spec.focusHouse,
        focusYearOffset: spec.focusYearOffset,
        glanceVerdict: spec.verdict,
      },
    };
  });
}
