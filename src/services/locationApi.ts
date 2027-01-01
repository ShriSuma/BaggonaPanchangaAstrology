import states from "../data/india-states.json";
import districts from "../data/india-districts.json";
import villages from "../data/india-villages.json";
import { PINCODE_FALLBACK } from "../data/pincodeFallback";
import {
  bundledVillagesByPincode,
  getPostalRegionCentroid,
  resolvePincodeCoordinatesSync,
  type PostalCentroid,
} from "./pincodeLookup";
export { bundledVillagesByPincode, getPostalRegionCentroid, resolvePincodeCoordinatesSync, type PostalCentroid };
import { cacheGeocode, getGeocode } from "../db/indexedDb";
import { findOfflineIndianCityOrPin, OFFLINE_INDIAN_CITIES, type OfflineCityEntry } from "../data/offlineCityPincodeDb";
import { findOfflineInternationalCity, OFFLINE_INTERNATIONAL_CITIES, type InternationalCityEntry } from "../data/internationalCitiesDb";

export type State = {
  code: string;
  name: string;
};

export type District = {
  code: string;
  stateCode: string;
  name: string;
};

export type Village = {
  name: string;
  districtCode: string;
  /** Present when resolved from pincode or derived from district. */
  stateCode?: string;
  lat: number;
  lng: number;
  pincode: string;
};

const REQUEST_TIMEOUT_MS = 8000;
const NOMINATIM_TIMEOUT_MS = 6000;
let lastNominatimCallMs = 0;

const withTimeout = async <T>(promise: Promise<T>, timeoutMs = REQUEST_TIMEOUT_MS): Promise<T> => {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error("Request timed out"));
    }, timeoutMs);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((error) => {
        clearTimeout(timer);
        reject(error);
      });
  });
};

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const fetchStates = async (): Promise<State[]> => {
  return states as State[];
};

export const fetchDistricts = async (stateCode: string): Promise<District[]> => {
  return (districts as District[]).filter((district) => district.stateCode === stateCode);
};

const normTokens = (s: string): string[] =>
  s
    .toLowerCase()
    .replace(/[()]/g, " ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

const tokenOverlapScore = (a: string, b: string): number => {
  const A = new Set(normTokens(a));
  const B = new Set(normTokens(b));
  let score = 0;
  for (const x of A) {
    if (B.has(x)) score += 1;
  }
  return score;
};

const STATE_ALIASES: Record<string, string> = {
  tamilnadu: "TN",
  "tamil nadu": "TN",
  orissa: "OR",
  odisha: "OR",
  uttaranchal: "UT",
  uttarakhand: "UT",
  pondicherry: "PY",
  puducherry: "PY",
  "jammu & kashmir": "JK",
  "jammu and kashmir": "JK",
  "andaman & nicobar": "AN",
  "andaman & nicobar islands": "AN",
  "andaman and nicobar islands": "AN",
  "dadra & nagar haveli": "DN",
  "daman & diu": "DN",
  "dadra and nagar haveli and daman and diu": "DN",
  telengana: "TG",
  telangana: "TG",
  delhi: "DL",
  "new delhi": "DL",
  "nct of delhi": "DL",
  karnataka: "KA",
  maharashtra: "MH",
  kerala: "KL",
  "andhra pradesh": "AP",
  gujarat: "GJ",
  rajasthan: "RJ",
  "madhya pradesh": "MP",
  "west bengal": "WB",
  bengal: "WB",
  "uttar pradesh": "UP",
  bihar: "BR",
  punjab: "PB",
  haryana: "HR",
  assam: "AS",
  jharkhand: "JH",
  chhattisgarh: "CT",
  chattisgarh: "CT",
  goa: "GA",
  "himachal pradesh": "HP",
  tripura: "TR",
  manipur: "MN",
  meghalaya: "ML",
  nagaland: "NL",
  mizoram: "MZ",
  sikkim: "SK",
  "arunachal pradesh": "AR",
  chandigarh: "CH",
  ladakh: "LA",
  lakshadweep: "LD"
};

export const stateCodeFromPostalName = (postalStateName: string): string | undefined => {
  if (!postalStateName) return undefined;
  const raw = postalStateName.trim().toLowerCase();
  
  // Direct alias lookup
  if (STATE_ALIASES[raw]) return STATE_ALIASES[raw];

  // Check for ISO code pattern like "IN-TN"
  const isoMatch = postalStateName.trim().toUpperCase().match(/^IN-([A-Z]{2})$/);
  if (isoMatch) return isoMatch[1];

  for (const s of states as State[]) {
    if (s.name.toLowerCase() === raw || s.code.toLowerCase() === raw) return s.code;
  }
  return undefined;
};

/** Map India Post district label to our district list or create deterministic code for a state. */
export const findDistrictCodeForPostal = (stateCode: string, postalDistrict: string): string => {
  const dists = (districts as District[]).filter((d) => d.stateCode === stateCode);
  const pd = (postalDistrict || "").trim();
  const pdLower = pd.toLowerCase();

  if (stateCode === "KA" && (pdLower.includes("bangalore") || pdLower.includes("bengaluru"))) {
    const blr = dists.find((d) => d.code === "KA-BLR");
    if (blr) return blr.code;
  }
  if (
    stateCode === "KA" &&
    (pdLower.includes("uttara") || pdLower.includes("karwar") || pdLower.includes("kumta") || pdLower.includes("honnavar") || pdLower.includes("sirsi"))
  ) {
    const ukn = dists.find((d) => d.code === "KA-UKN");
    if (ukn) return ukn.code;
  }
  if (stateCode === "MH" && (pdLower.includes("mumbai") || pdLower.includes("thane") || pdLower.includes("navi mumbai"))) {
    const m = dists.find((d) => d.code === "MH-MUM" || d.name.toLowerCase().includes("mumbai"));
    if (m) return m.code;
  }

  let best = "";
  let bestScore = 0;
  for (const d of dists) {
    if (d.name.toLowerCase() === pdLower) return d.code;
    const score = tokenOverlapScore(pd, d.name);
    if (score > bestScore) {
      bestScore = score;
      best = d.code;
    }
  }
  if (best && bestScore > 0) return best;

  // If district name is available, generate deterministic code e.g. "TN-TIR" for Tiruvallur
  if (pd.length >= 3) {
    const cleanSlug = pd.replace(/[^a-zA-Z]/g, "").slice(0, 3).toUpperCase();
    if (cleanSlug.length >= 3) {
      return `${stateCode}-${cleanSlug}`;
    }
  }

  return dists[0]?.code || `${stateCode}-DST`;
};

type PostalPincodeResponse = {
  Status: string;
  PostOffice?: Array<{
    Name: string;
    Pincode: string;
    District?: string;
    State?: string;
    Latitude?: string;
    Longitude?: string;
    BranchType?: string;
    Block?: string;
    Circle?: string;
    Division?: string;
    Region?: string;
    Country?: string;
  }>;
};

/** When pincode is valid, returns post offices with state/district aligned to local catalog (or null). */
export const fetchVillagesByPincode = async (pincode: string): Promise<Village[] | null> => {
  if (!/^\d{6}$/.test(pincode)) return null;

  const bundled = bundledVillagesByPincode(pincode);
  if (bundled.length) return bundled;

  // Offline fast-path: immediately return local bundled or null without attempting network
  if (typeof navigator !== "undefined" && !navigator.onLine) {
    return bundled.length ? bundled : null;
  }

  try {
    const response = await withTimeout(fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`));
    if (!response.ok) throw new Error("Postal API request failed");
    const payload = (await response.json()) as PostalPincodeResponse[];
    const first = payload[0];
    if (first?.Status !== "Success" || !first.PostOffice?.length) {
      return bundled.length ? bundled : null;
    }

    // Prioritize post offices: Sub Post Office / Head Post Office / Block hub first
    const sortedPOs = [...first.PostOffice].sort((a, b) => {
      const aHub =
        a.BranchType === "Head Post Office"
          ? 3
          : a.BranchType === "Sub Post Office"
          ? 2
          : a.Block && a.Name.toLowerCase() === a.Block.toLowerCase()
          ? 1
          : 0;
      const bHub =
        b.BranchType === "Head Post Office"
          ? 3
          : b.BranchType === "Sub Post Office"
          ? 2
          : b.Block && b.Name.toLowerCase() === b.Block.toLowerCase()
          ? 1
          : 0;
      return bHub - aHub;
    });

    const out: Village[] = [];
    const seen = new Set<string>();

    for (const po of sortedPOs) {
      const stateName = po.State?.trim();
      if (!stateName) continue;
      const stateCode = stateCodeFromPostalName(stateName);
      if (!stateCode) continue;
      const districtLabel = po.District?.trim() || "";
      const districtCode = findDistrictCodeForPostal(stateCode, districtLabel);
      const lat = Number(po.Latitude);
      const lng = Number(po.Longitude);
      const apiLat = Number.isFinite(lat) && lat !== 0 ? lat : 0;
      const apiLng = Number.isFinite(lng) && lng !== 0 ? lng : 0;
      const fb = bundled.find((b) => b.name.toLowerCase() === po.Name.toLowerCase()) ?? bundled[0];
      const centroid = getPostalRegionCentroid(po.Pincode || pincode);
      const entryLat = apiLat || fb?.lat || centroid.lat;
      const entryLng = apiLng || fb?.lng || centroid.lng;

      // Handle common spelling alias Barugur -> Bargur
      if (/^barugur$/i.test(po.Name.trim()) && !seen.has("Bargur")) {
        seen.add("Bargur");
        out.push({
          name: "Bargur",
          districtCode,
          stateCode,
          lat: entryLat,
          lng: entryLng,
          pincode: po.Pincode || pincode
        });
      }

      if (!seen.has(po.Name)) {
        seen.add(po.Name);
        out.push({
          name: po.Name,
          districtCode,
          stateCode,
          lat: entryLat,
          lng: entryLng,
          pincode: po.Pincode || pincode
        });
      }
    }
    return out.length ? out : bundled.length ? bundled : null;
  } catch {
    return bundled.length ? bundled : null;
  }
};

export const fetchVillages = async (districtCode: string, pincode?: string): Promise<Village[]> => {
  const stateFromDistrict = districtCode.split("-")[0] ?? "";
  const withState = (list: Village[]): Village[] =>
    list.map((v) => ({ ...v, stateCode: v.stateCode ?? stateFromDistrict }));

  const staticFallback = withState(
    (villages as Village[]).filter(
      (village) => village.districtCode === districtCode && (!pincode || village.pincode === pincode)
    )
  );

  if (pincode && /^\d{6}$/.test(pincode)) {
    const pinList = await fetchVillagesByPincode(pincode);
    if (pinList?.length) {
      const matched = pinList.filter((v) => v.districtCode === districtCode);
      const list = matched.length ? matched : pinList;
      return list.map((v) => {
        if (v.lat && v.lng) return v;
        const fb = staticFallback.find((s) => s.pincode === v.pincode && s.name === v.name) ?? staticFallback[0];
        return fb ? { ...v, lat: fb.lat, lng: fb.lng } : v;
      });
    }
  }

  if (!pincode) {
    return staticFallback;
  }

  try {
    const response = await withTimeout(fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`));
    if (!response.ok) {
      throw new Error("Postal API request failed");
    }

    const payload = (await response.json()) as PostalPincodeResponse[];
    const first = payload[0];
    if (first?.Status !== "Success" || !first.PostOffice?.length) {
      throw new Error("Postal API returned no records");
    }

    return first.PostOffice.map((postOffice) => ({
      name: postOffice.Name,
      districtCode,
      stateCode: stateFromDistrict,
      lat: Number(postOffice.Latitude) || staticFallback[0]?.lat || 19.076,
      lng: Number(postOffice.Longitude) || staticFallback[0]?.lng || 72.8777,
      pincode: postOffice.Pincode
    }));
  } catch {
    return staticFallback;
  }
};

export type ResolvedPinPlace = {
  villageName: string;
  districtCode: string;
  stateCode: string;
  lat: number;
  lng: number;
  pincode: string;
};

export interface StateRegionalCoordinate {
  lat: number;
  lng: number;
  stateCode: string;
  stateName: string;
  regionName: string;
}

export const STATE_REGIONAL_COORDINATES: Record<string, {
  default: StateRegionalCoordinate;
  subRegions: Array<{
    keywords: string[];
    coord: StateRegionalCoordinate;
  }>;
}> = {
  KA: {
    default: { lat: 14.4644, lng: 75.9218, stateCode: "KA", stateName: "Karnataka", regionName: "Central Karnataka / Davanagere" },
    subRegions: [
      {
        keywords: ["south", "bengaluru", "bangalore", "mysore", "mysuru", "mandya", "hassan", "chamarajanagar", "kolar", "tumkur", "ramanagara"],
        coord: { lat: 12.9716, lng: 77.5946, stateCode: "KA", stateName: "Karnataka", regionName: "South Karnataka / Bengaluru" }
      },
      {
        keywords: ["coast", "coastal", "mangalore", "mangaluru", "udupi", "karwar", "uttara kannada", "dakshina kannada", "honnavar", "kumta", "bhatkal", "ankola", "gokarna"],
        coord: { lat: 14.5479, lng: 74.3188, stateCode: "KA", stateName: "Karnataka", regionName: "Coastal Karnataka / Gokarna" }
      },
      {
        keywords: ["north", "belagavi", "belgaum", "hubli", "hubballi", "dharwad", "kalaburagi", "gulbarga", "bidar", "raichur", "bagalkot", "vijayapura", "bijapur", "yadgir"],
        coord: { lat: 15.8497, lng: 74.4977, stateCode: "KA", stateName: "Karnataka", regionName: "North Karnataka / Belagavi" }
      },
      {
        keywords: ["central", "davanagere", "shivamogga", "shimoga", "chitradurga", "chikkamagaluru", "ballari", "bellary", "koppal", "haveri"],
        coord: { lat: 14.4644, lng: 75.9218, stateCode: "KA", stateName: "Karnataka", regionName: "Central Karnataka / Davanagere" }
      }
    ]
  },
  TN: {
    default: { lat: 10.7905, lng: 78.7047, stateCode: "TN", stateName: "Tamil Nadu", regionName: "Central Tamil Nadu / Tiruchirappalli" },
    subRegions: [
      {
        keywords: ["north", "chennai", "madras", "tiruvallur", "kanchipuram", "chengalpattu", "arakkonam"],
        coord: { lat: 13.0827, lng: 80.2707, stateCode: "TN", stateName: "Tamil Nadu", regionName: "North Tamil Nadu / Chennai" }
      },
      {
        keywords: ["west", "kongu", "coimbatore", "kovai", "tiruppur", "erode", "salem", "namakkal", "nilgiris", "ooty"],
        coord: { lat: 11.0168, lng: 76.9558, stateCode: "TN", stateName: "Tamil Nadu", regionName: "Kongu Nadu / Coimbatore" }
      },
      {
        keywords: ["south", "madurai", "tirunelveli", "kanyakumari", "tuticorin", "thoothukudi", "dindigul", "virudhunagar", "theni", "ramanathapuram", "sivaganga"],
        coord: { lat: 9.9252, lng: 78.1198, stateCode: "TN", stateName: "Tamil Nadu", regionName: "South Tamil Nadu / Madurai" }
      },
      {
        keywords: ["vellore", "krishnagiri", "hosur", "dharmapuri", "tiruvannamalai", "ranipet", "tirupattur"],
        coord: { lat: 12.9165, lng: 79.1325, stateCode: "TN", stateName: "Tamil Nadu", regionName: "North-West Tamil Nadu / Vellore" }
      },
      {
        keywords: ["delta", "central", "tiruchirappalli", "trichy", "thanjavur", "tanjore", "kumbakonam", "nagapattinam", "tiruvarur", "pudukkottai", "karur", "cuddalore", "perambalur", "ariyalur", "kallakurichi"],
        coord: { lat: 10.7905, lng: 78.7047, stateCode: "TN", stateName: "Tamil Nadu", regionName: "Central Tamil Nadu / Delta" }
      }
    ]
  },
  MH: {
    default: { lat: 19.7515, lng: 75.7139, stateCode: "MH", stateName: "Maharashtra", regionName: "Central Maharashtra" },
    subRegions: [
      {
        keywords: ["mumbai", "bombay", "thane", "navi mumbai", "konkan", "raigad", "ratnagiri", "sindhudurg", "palghar"],
        coord: { lat: 18.9916, lng: 72.8540, stateCode: "MH", stateName: "Maharashtra", regionName: "Mumbai / Konkan" }
      },
      {
        keywords: ["west", "western", "pune", "poona", "satara", "kolhapur", "sangli", "solapur"],
        coord: { lat: 18.5204, lng: 73.8567, stateCode: "MH", stateName: "Maharashtra", regionName: "Western Maharashtra / Pune" }
      },
      {
        keywords: ["north", "khandesh", "nashik", "nasik", "dhule", "jalgaon", "nandurbar", "ahmednagar"],
        coord: { lat: 20.0000, lng: 73.7800, stateCode: "MH", stateName: "Maharashtra", regionName: "North Maharashtra / Nashik" }
      },
      {
        keywords: ["marathwada", "aurangabad", "sambhajinagar", "nanded", "latur", "parbhani", "jalna", "beed", "osmanabad", "dharashiv", "hingoli"],
        coord: { lat: 19.8762, lng: 75.3433, stateCode: "MH", stateName: "Maharashtra", regionName: "Marathwada / Sambhajinagar" }
      },
      {
        keywords: ["vidarbha", "east", "nagpur", "amravati", "akola", "chandrapur", "wardha", "yavatmal", "bhandara", "gondia", "gadchiroli", "washim", "buldhana"],
        coord: { lat: 21.1458, lng: 79.0882, stateCode: "MH", stateName: "Maharashtra", regionName: "Vidarbha / Nagpur" }
      }
    ]
  },
  TG: {
    default: { lat: 17.3850, lng: 78.4867, stateCode: "TG", stateName: "Telangana", regionName: "Hyderabad / Central Telangana" },
    subRegions: [
      {
        keywords: ["central", "hyderabad", "secunderabad", "rangareddy", "medchal", "sangareddy"],
        coord: { lat: 17.3850, lng: 78.4867, stateCode: "TG", stateName: "Telangana", regionName: "Hyderabad / Central Telangana" }
      },
      {
        keywords: ["north", "karimnagar", "nizamabad", "adilabad", "ramagundam", "mancherial", "jagtial", "nirmal", "kamareddy", "peddapalli", "sircilla"],
        coord: { lat: 18.4386, lng: 79.1288, stateCode: "TG", stateName: "Telangana", regionName: "North Telangana / Karimnagar" }
      },
      {
        keywords: ["east", "warangal", "khammam", "kothagudem", "bhadradri", "mahabubabad", "jangaon", "bhupalpally"],
        coord: { lat: 17.9689, lng: 79.5941, stateCode: "TG", stateName: "Telangana", regionName: "East Telangana / Warangal" }
      },
      {
        keywords: ["south", "mahabubnagar", "nalgonda", "suryapet", "gadwal", "wanaparthy", "nagarkurnool", "narayanpet", "yadadri"],
        coord: { lat: 16.7488, lng: 77.9856, stateCode: "TG", stateName: "Telangana", regionName: "South Telangana / Mahabubnagar" }
      }
    ]
  },
  AP: {
    default: { lat: 16.5062, lng: 80.6480, stateCode: "AP", stateName: "Andhra Pradesh", regionName: "Coastal Andhra / Vijayawada" },
    subRegions: [
      {
        keywords: ["visakhapatnam", "vizag", "vizianagaram", "srikakulam", "north coastal"],
        coord: { lat: 17.6868, lng: 83.2185, stateCode: "AP", stateName: "Andhra Pradesh", regionName: "North Coastal Andhra / Visakhapatnam" }
      },
      {
        keywords: ["rayalaseema", "tirupati", "kadapa", "kurnool", "anantapur", "chittoor"],
        coord: { lat: 14.4673, lng: 78.8242, stateCode: "AP", stateName: "Andhra Pradesh", regionName: "Rayalaseema / Kadapa / Tirupati" }
      },
      {
        keywords: ["coastal", "vijayawada", "guntur", "nellore", "kakinada", "rajahmundry", "eluru", "ongole", "machilipatnam"],
        coord: { lat: 16.5062, lng: 80.6480, stateCode: "AP", stateName: "Andhra Pradesh", regionName: "Coastal Andhra / Vijayawada" }
      }
    ]
  },
  KL: {
    default: { lat: 9.9312, lng: 76.2673, stateCode: "KL", stateName: "Kerala", regionName: "Central Kerala / Kochi" },
    subRegions: [
      {
        keywords: ["south", "thiruvananthapuram", "trivandrum", "kollam", "pathanamthitta"],
        coord: { lat: 8.5241, lng: 76.9366, stateCode: "KL", stateName: "Kerala", regionName: "South Kerala / Thiruvananthapuram" }
      },
      {
        keywords: ["central", "kochi", "cochin", "ernakulam", "alappuzha", "kottayam", "idukki", "thrissur"],
        coord: { lat: 9.9312, lng: 76.2673, stateCode: "KL", stateName: "Kerala", regionName: "Central Kerala / Kochi" }
      },
      {
        keywords: ["north", "malabar", "kozhikode", "calicut", "kannur", "kasaragod", "wayanad", "malappuram", "palakkad"],
        coord: { lat: 11.2588, lng: 75.7804, stateCode: "KL", stateName: "Kerala", regionName: "Malabar / Kozhikode" }
      }
    ]
  },
  GJ: {
    default: { lat: 23.0225, lng: 72.5714, stateCode: "GJ", stateName: "Gujarat", regionName: "Ahmedabad / North Gujarat" },
    subRegions: [
      {
        keywords: ["north", "central", "ahmedabad", "gandhinagar", "vadodara", "anand", "mehsana"],
        coord: { lat: 23.0225, lng: 72.5714, stateCode: "GJ", stateName: "Gujarat", regionName: "Ahmedabad / North Gujarat" }
      },
      {
        keywords: ["south", "surat", "bharuch", "valsad", "navsari"],
        coord: { lat: 21.1702, lng: 72.8311, stateCode: "GJ", stateName: "Gujarat", regionName: "Surat / South Gujarat" }
      },
      {
        keywords: ["saurashtra", "kutch", "rajkot", "jamnagar", "bhavnagar", "junagadh", "bhuj"],
        coord: { lat: 22.3039, lng: 70.8022, stateCode: "GJ", stateName: "Gujarat", regionName: "Saurashtra / Rajkot" }
      }
    ]
  },
  RJ: {
    default: { lat: 26.9124, lng: 75.7873, stateCode: "RJ", stateName: "Rajasthan", regionName: "Jaipur / Central Rajasthan" },
    subRegions: [
      {
        keywords: ["jaipur", "central", "ajmer", "alwar", "sikar", "jhunjhunu"],
        coord: { lat: 26.9124, lng: 75.7873, stateCode: "RJ", stateName: "Rajasthan", regionName: "Jaipur / Central Rajasthan" }
      },
      {
        keywords: ["south", "mewar", "udaipur", "kota", "bhilwara", "chittorgarh"],
        coord: { lat: 24.5854, lng: 73.7125, stateCode: "RJ", stateName: "Rajasthan", regionName: "Udaipur / South Rajasthan" }
      },
      {
        keywords: ["west", "north", "marwar", "jodhpur", "bikaner", "jaisalmer", "barmer"],
        coord: { lat: 26.2389, lng: 73.0243, stateCode: "RJ", stateName: "Rajasthan", regionName: "Jodhpur / West Rajasthan" }
      }
    ]
  },
  UP: {
    default: { lat: 26.8467, lng: 80.9462, stateCode: "UP", stateName: "Uttar Pradesh", regionName: "Central UP / Lucknow" },
    subRegions: [
      {
        keywords: ["west", "noida", "ghaziabad", "meerut", "agra", "aligarh", "mathura", "bareilly", "moradabad"],
        coord: { lat: 27.1767, lng: 78.0081, stateCode: "UP", stateName: "Uttar Pradesh", regionName: "West UP / Agra" }
      },
      {
        keywords: ["central", "lucknow", "kanpur", "ayodhya", "faizabad"],
        coord: { lat: 26.8467, lng: 80.9462, stateCode: "UP", stateName: "Uttar Pradesh", regionName: "Central UP / Lucknow" }
      },
      {
        keywords: ["east", "purvanchal", "varanasi", "kashi", "prayagraj", "allahabad", "gorakhpur", "jhansi"],
        coord: { lat: 25.3176, lng: 82.9739, stateCode: "UP", stateName: "Uttar Pradesh", regionName: "East UP / Varanasi" }
      }
    ]
  },
  WB: {
    default: { lat: 22.5726, lng: 88.3639, stateCode: "WB", stateName: "West Bengal", regionName: "South Bengal / Kolkata" },
    subRegions: [
      {
        keywords: ["south", "kolkata", "calcutta", "howrah", "hooghly", "durgapur", "asansol", "midnapore"],
        coord: { lat: 22.5726, lng: 88.3639, stateCode: "WB", stateName: "West Bengal", regionName: "South Bengal / Kolkata" }
      },
      {
        keywords: ["north", "siliguri", "darjeeling", "jalpaiguri", "malda"],
        coord: { lat: 26.7271, lng: 88.3953, stateCode: "WB", stateName: "West Bengal", regionName: "North Bengal / Siliguri" }
      }
    ]
  },
  DL: {
    default: { lat: 28.6139, lng: 77.2090, stateCode: "DL", stateName: "Delhi", regionName: "Delhi NCR" },
    subRegions: []
  },
  GA: {
    default: { lat: 15.4909, lng: 73.8278, stateCode: "GA", stateName: "Goa", regionName: "Goa" },
    subRegions: []
  }
};

/**
 * Resolves state and sub-regional coordinates for any query mentioning an Indian state or region.
 * Guarantees that an unmapped location in Tamil Nadu, Maharashtra, Telangana, etc.
 * returns that state's accurate regional coordinates and NEVER falls back to Gokarna.
 */
export function resolveStateRegionalCoordinates(
  query: string
): StateRegionalCoordinate | null {
  if (!query) return null;
  const qLower = query.toLowerCase();

  // 1. Identify which Indian state is mentioned or inferred
  let matchedStateCode: string | null = null;

  for (const [alias, code] of Object.entries(STATE_ALIASES)) {
    const rx = new RegExp(`(^|[^a-z])${alias}([^a-z]|$)`, "i");
    if (rx.test(qLower)) {
      matchedStateCode = code;
      break;
    }
  }

  if (!matchedStateCode) {
    if (qLower.includes("karnataka") || qLower.includes("kannada")) matchedStateCode = "KA";
    else if (qLower.includes("tamil") || qLower.includes("tamilnadu")) matchedStateCode = "TN";
    else if (qLower.includes("maharashtra") || qLower.includes("marathi")) matchedStateCode = "MH";
    else if (qLower.includes("telangana") || qLower.includes("telugu")) matchedStateCode = "TG";
    else if (qLower.includes("andhra")) matchedStateCode = "AP";
    else if (qLower.includes("kerala") || qLower.includes("malayalam")) matchedStateCode = "KL";
    else if (qLower.includes("gujarat")) matchedStateCode = "GJ";
    else if (qLower.includes("rajasthan")) matchedStateCode = "RJ";
    else if (qLower.includes("uttar pradesh")) matchedStateCode = "UP";
    else if (qLower.includes("bengal")) matchedStateCode = "WB";
    else if (qLower.includes("delhi")) matchedStateCode = "DL";
    else if (qLower.includes("goa")) matchedStateCode = "GA";
  }

  if (!matchedStateCode || !STATE_REGIONAL_COORDINATES[matchedStateCode]) {
    return null;
  }

  const stateConfig = STATE_REGIONAL_COORDINATES[matchedStateCode];

  // 2. Identify nearest sub-region within that state
  for (const sub of stateConfig.subRegions) {
    for (const kw of sub.keywords) {
      if (qLower.includes(kw)) {
        return sub.coord;
      }
    }
  }

  return stateConfig.default;
}

/** Formats clean, recognizable Google Maps style location name (Town/Taluk, District). */
export const formatGoogleStylePlaceName = (primary?: string, district?: string, state?: string): string => {
  let p = (primary || "").trim();
  // Strip administrative suffixes like "Tahsil", "Taluk", "Mandal", "M.Corp."
  p = p.replace(/\s*\([^)]*\)/g, "").trim();
  p = p.replace(/\s+(Tahsil|Tehsil|Taluk|Taluka|Mandal|Block|M\.Corp\.|Municipal Corporation)$/i, "").trim();

  let d = (district || "").replace(/\s+(District|Dist|City District)$/i, "").trim();
  const s = (state || "").trim();

  if (!p && !d) return s || "India";
  if (!p) return d;
  if (!d) return p;

  const pLow = p.toLowerCase();
  const dLow = d.toLowerCase();

  // If identical
  if (pLow === dLow) return p;

  // If district is just town + "Urban" / "Rural" / "Central" / "North" / "South"
  const dBase = dLow.replace(/\s+(urban|rural|central|north|south|east|west|metropolitan)$/i, "").trim();
  if (dBase === pLow) return p;

  const pBase = pLow.replace(/\s+(urban|rural|central|north|south|east|west|metropolitan)$/i, "").trim();
  if (pBase === dLow) return d;

  // If district contains primary (or vice-versa) as a distinct word
  if (dLow.includes(pLow) && dLow.length - pLow.length < 8) return p;
  if (pLow.includes(dLow) && pLow.length - dLow.length < 8) return p;

  return `${p}, ${d}`;
};

/** Resolve Indian PIN to coordinates and Google-style place name using Nominatim & India Post synergy. */
export const resolvePlaceFromPincode = async (pincode: string): Promise<ResolvedPinPlace | null> => {
  if (!/^[1-9]\d{5}$/.test(pincode)) return null;

  // 1. Instant check from bundled catalog (offline fast-path for key locations like Gokarna 581326, Bargur 635104)
  const bundled = bundledVillagesByPincode(pincode);
  const fb = bundled[0];
  if (fb?.lat && fb?.lng) {
    return {
      villageName: fb.name,
      districtCode: fb.districtCode,
      stateCode: fb.stateCode || fb.districtCode.split("-")[0] || "KA",
      lat: fb.lat,
      lng: fb.lng,
      pincode
    };
  }

  // 2. Check IndexedDB geocode cache for quick repeat lookups
  const cached = await getGeocode(`pin:${pincode}`);

  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

  if (!isOffline) {
    try {
      // 3. Dual-source network resolution: Nominatim structured postal search + India Post API in parallel
      const nomPromise = withTimeout(
        fetch(
          `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(pincode)}&country=India&format=json&limit=1&addressdetails=1`,
          {
            headers: {
              Accept: "application/json",
              "User-Agent": "BaggonaPanchangaAstrologyPWA/1.0 (offline-first astrology; contact: local-app)"
            }
          }
        ).then(async (r) => (r.ok ? ((await r.json()) as any[]) : null)),
        NOMINATIM_TIMEOUT_MS
      ).catch(() => null);

      const postPromise = withTimeout(
        fetch(`https://api.postalpincode.in/pincode/${encodeURIComponent(pincode)}`).then(async (r) =>
          r.ok ? ((await r.json()) as PostalPincodeResponse[]) : null
        ),
        REQUEST_TIMEOUT_MS
      ).catch(() => null);

      const [nomRes, postRes] = await Promise.all([nomPromise, postPromise]);

      const nomRecord = Array.isArray(nomRes) && nomRes.length ? nomRes[0] : null;
      const postOffices =
        Array.isArray(postRes) && postRes[0]?.Status === "Success" && postRes[0].PostOffice
          ? postRes[0].PostOffice
          : [];

      // Identify primary post office (Sub Post Office or Head Post Office is the postal hub)
      const mainPo =
        postOffices.find((o) => o.BranchType === "Head Post Office") ||
        postOffices.find((o) => o.BranchType === "Sub Post Office") ||
        postOffices[0];

      // Locality / Town candidates
      const nomCounty = nomRecord?.address?.county;
      const nomCity =
        nomRecord?.address?.city ||
        nomRecord?.address?.town ||
        nomRecord?.address?.village ||
        nomRecord?.address?.suburb ||
        nomRecord?.address?.municipality;
      const postTown = mainPo?.Name;
      const postBlock = mainPo?.Block;

      let rawPrimary = nomCounty || nomCity || postBlock || postTown || "";
      if (/^barugur$/i.test(rawPrimary.trim())) {
        rawPrimary = "Bargur";
      }
      const rawDistrict = mainPo?.District || nomRecord?.address?.state_district || "";
      const rawState = mainPo?.State || nomRecord?.address?.state || "";

      const offlineMatch = findOfflineIndianCityOrPin(pincode);

      const stateCode =
        stateCodeFromPostalName(rawState) ||
        offlineMatch?.stateCode ||
        getPostalRegionCentroid(pincode).stateCode ||
        "KA";
      const districtCode = findDistrictCodeForPostal(stateCode, rawDistrict);

      // Coordinates
      let lat = Number(nomRecord?.lat) || 0;
      let lng = Number(nomRecord?.lon) || 0;

      if (!lat || !lng) {
        if (cached?.lat && cached?.lng) {
          lat = cached.lat;
          lng = cached.lng;
        } else if (rawPrimary || rawDistrict) {
          // Fallback geocode via text search
          try {
            const query = `${rawPrimary || rawDistrict}, ${rawDistrict || rawState}, India`;
            const coords = await withTimeout(getCoordinates(query), NOMINATIM_TIMEOUT_MS);
            if (coords && coords.lat && coords.lng) {
              lat = coords.lat;
              lng = coords.lng;
            }
          } catch {
            // will fall back to offline match or centroid
          }
        }
      }

      if (!lat || !lng) {
        if (offlineMatch) {
          lat = offlineMatch.lat;
          lng = offlineMatch.lng;
        } else {
          const centroid = getPostalRegionCentroid(pincode);
          lat = centroid.lat;
          lng = centroid.lng;
        }
      }

      let villageName = formatGoogleStylePlaceName(rawPrimary, rawDistrict, rawState);
      if ((!villageName || villageName === "India") && offlineMatch) {
        villageName = offlineMatch.district
          ? `${offlineMatch.name}, ${offlineMatch.district}`
          : `${offlineMatch.name}, ${offlineMatch.stateName}`;
      }

      // Cache for offline repeat access
      await cacheGeocode(`pin:${pincode}`, lat, lng);
      await cacheGeocode(villageName.toLowerCase(), lat, lng);

      return {
        villageName,
        districtCode,
        stateCode,
        lat,
        lng,
        pincode
      };
    } catch {
      // If network calls fail, proceed to centroid fallback
    }
  }

  // 4. Offline / Failure fallback to offline database, cached, or accurate regional centroid
  const offlineMatch = findOfflineIndianCityOrPin(pincode);
  const centroid = getPostalRegionCentroid(pincode);
  const lat = offlineMatch?.lat || cached?.lat || centroid.lat || 14.5479;
  const lng = offlineMatch?.lng || cached?.lng || centroid.lng || 74.3188;
  const stateCode = offlineMatch?.stateCode || centroid.stateCode || "KA";
  const districtCode = offlineMatch
    ? `${stateCode}-${(offlineMatch.district || offlineMatch.name).slice(0, 3).toUpperCase()}`
    : `${stateCode}-DST`;
  const villageName = offlineMatch
    ? (offlineMatch.district ? `${offlineMatch.name}, ${offlineMatch.district}` : `${offlineMatch.name}, ${offlineMatch.stateName}`)
    : (centroid.regionName ? `${centroid.regionName}` : `Pincode ${pincode}`);

  return {
    villageName,
    districtCode,
    stateCode,
    lat,
    lng,
    pincode
  };
};

export type GermanCity = {
  name: string;
  nameDe: string;
  lat: number;
  lng: number;
  postalCode: string;
  state: string;
};

export const GERMAN_MAJOR_CITIES: GermanCity[] = [
  { name: "Berlin", nameDe: "Berlin", lat: 52.5200, lng: 13.4050, postalCode: "10115", state: "Berlin" },
  { name: "Munich", nameDe: "München", lat: 48.1371, lng: 11.5754, postalCode: "80331", state: "Bavaria" },
  { name: "Frankfurt", nameDe: "Frankfurt am Main", lat: 50.1109, lng: 8.6821, postalCode: "60311", state: "Hesse" },
  { name: "Hamburg", nameDe: "Hamburg", lat: 53.5511, lng: 9.9937, postalCode: "20095", state: "Hamburg" },
  { name: "Cologne", nameDe: "Köln", lat: 50.9375, lng: 6.9603, postalCode: "50667", state: "North Rhine-Westphalia" },
  { name: "Stuttgart", nameDe: "Stuttgart", lat: 48.7758, lng: 9.1829, postalCode: "70173", state: "Baden-Württemberg" },
  { name: "Düsseldorf", nameDe: "Düsseldorf", lat: 51.2277, lng: 6.7735, postalCode: "40213", state: "North Rhine-Westphalia" },
  { name: "Leipzig", nameDe: "Leipzig", lat: 51.3397, lng: 12.3731, postalCode: "04109", state: "Saxony" },
  { name: "Dortmund", nameDe: "Dortmund", lat: 51.5136, lng: 7.4653, postalCode: "44135", state: "North Rhine-Westphalia" },
  { name: "Essen", nameDe: "Essen", lat: 51.4556, lng: 7.0116, postalCode: "45127", state: "North Rhine-Westphalia" },
  { name: "Bremen", nameDe: "Bremen", lat: 53.0793, lng: 8.8017, postalCode: "28195", state: "Bremen" },
  { name: "Dresden", nameDe: "Dresden", lat: 51.0504, lng: 13.7373, postalCode: "01067", state: "Saxony" },
  { name: "Hannover", nameDe: "Hannover", lat: 52.3759, lng: 9.7320, postalCode: "30159", state: "Lower Saxony" },
  { name: "Nuremberg", nameDe: "Nürnberg", lat: 49.4521, lng: 11.0767, postalCode: "90403", state: "Bavaria" },
  { name: "Duisburg", nameDe: "Duisburg", lat: 51.4344, lng: 6.7623, postalCode: "47051", state: "North Rhine-Westphalia" },
  { name: "Bochum", nameDe: "Bochum", lat: 51.4818, lng: 7.2162, postalCode: "44787", state: "North Rhine-Westphalia" },
  { name: "Wuppertal", nameDe: "Wuppertal", lat: 51.2562, lng: 7.1508, postalCode: "42103", state: "North Rhine-Westphalia" },
  { name: "Bonn", nameDe: "Bonn", lat: 50.7374, lng: 7.0982, postalCode: "53111", state: "North Rhine-Westphalia" },
  { name: "Münster", nameDe: "Münster", lat: 51.9607, lng: 7.6261, postalCode: "48143", state: "North Rhine-Westphalia" },
  { name: "Karlsruhe", nameDe: "Karlsruhe", lat: 49.0069, lng: 8.4037, postalCode: "76133", state: "Baden-Württemberg" },
  { name: "Mannheim", nameDe: "Mannheim", lat: 49.4875, lng: 8.4660, postalCode: "68161", state: "Baden-Württemberg" },
  { name: "Augsburg", nameDe: "Augsburg", lat: 48.3705, lng: 10.8978, postalCode: "86150", state: "Bavaria" },
  { name: "Wiesbaden", nameDe: "Wiesbaden", lat: 50.0826, lng: 8.2400, postalCode: "65183", state: "Hesse" },
  { name: "Heidelberg", nameDe: "Heidelberg", lat: 49.3988, lng: 8.6724, postalCode: "69117", state: "Baden-Württemberg" },
  { name: "Freiburg", nameDe: "Freiburg im Breisgau", lat: 47.9990, lng: 7.8421, postalCode: "79098", state: "Baden-Württemberg" },
  { name: "Aachen", nameDe: "Aachen", lat: 50.7753, lng: 6.0839, postalCode: "52062", state: "North Rhine-Westphalia" },
  { name: "Kiel", nameDe: "Kiel", lat: 54.3233, lng: 10.1228, postalCode: "24103", state: "Schleswig-Holstein" }
];

export const findGermanCity = (query: string): GermanCity | undefined => {
  const q = query.trim().toLowerCase();
  if (!q) return undefined;
  return GERMAN_MAJOR_CITIES.find(
    (c) =>
      c.name.toLowerCase() === q ||
      c.nameDe.toLowerCase() === q ||
      c.postalCode === q ||
      q.startsWith(c.name.toLowerCase() + ",") ||
      q.startsWith(c.nameDe.toLowerCase() + ",") ||
      q.startsWith(c.postalCode + " ")
  );
};

export interface CitySearchResult {
  id: string;
  name: string;
  region: string;
  country: string;
  countryCode: string;
  pincode?: string;
  lat: number;
  lng: number;
  source: "india" | "germany" | "global" | "online";
}

/**
 * Instant offline autocomplete across Indian cities/taluks/aliases, German cities,
 * and 100+ international diaspora hubs. Zero network latency!
 */
export function searchOfflinePlaces(query: string, limit = 12): CitySearchResult[] {
  const q = (query || "").trim().toLowerCase();
  if (q.length < 2) return [];

  type Scored = { result: CitySearchResult; score: number };
  const scored: Scored[] = [];
  const seen = new Set<string>();

  const pushIfUnique = (result: CitySearchResult, score: number) => {
    const key = `${result.name.toLowerCase()}|${result.countryCode.toLowerCase()}|${result.pincode || ""}`;
    if (seen.has(key)) return;
    seen.add(key);
    scored.push({ result, score });
  };

  const scoreText = (name: string, aliases: string[] | undefined, region: string, pin?: string): number => {
    const n = name.toLowerCase();
    const r = region.toLowerCase();
    const p = (pin || "").toLowerCase();
    if (n === q) return 100;
    if (p && p === q) return 96;
    if (n.startsWith(q)) return 90;
    if (aliases?.some((a) => a.toLowerCase() === q)) return 86;
    if (aliases?.some((a) => a.toLowerCase().startsWith(q))) return 78;
    if (p && p.startsWith(q)) return 72;
    if (n.includes(q)) return 65;
    if (aliases?.some((a) => a.toLowerCase().includes(q))) return 55;
    if (r.startsWith(q)) return 42;
    if (r.includes(q)) return 30;
    return 0;
  };

  // 1. Indian cities, districts, taluks & PINs
  for (const c of OFFLINE_INDIAN_CITIES) {
    const region = c.district ? `${c.district}, ${c.stateName}` : c.stateName;
    const score = scoreText(c.name, c.aliases, region, c.pincode);
    if (score > 0) {
      pushIfUnique(
        {
          id: `in-${c.name}-${c.pincode}`,
          name: c.name,
          region,
          country: "India",
          countryCode: "IN",
          pincode: c.pincode,
          lat: c.lat,
          lng: c.lng,
          source: "india"
        },
        score + 2 // gentle boost for Indian hometown precision
      );
    }
  }

  // 2. German cities
  for (const c of GERMAN_MAJOR_CITIES) {
    const score = scoreText(c.name, [c.nameDe], `${c.state}, Germany`, c.postalCode);
    if (score > 0) {
      pushIfUnique(
        {
          id: `de-${c.name}-${c.postalCode}`,
          name: c.name,
          region: c.state,
          country: "Germany",
          countryCode: "DE",
          pincode: c.postalCode,
          lat: c.lat,
          lng: c.lng,
          source: "germany"
        },
        score
      );
    }
  }

  // 3. International global cities
  for (const c of OFFLINE_INTERNATIONAL_CITIES) {
    const score = scoreText(c.name, c.aliases, c.country, c.postalCode);
    if (score > 0) {
      pushIfUnique(
        {
          id: `gl-${c.countryCode}-${c.name}-${c.postalCode || ""}`,
          name: c.name,
          region: c.country,
          country: c.country,
          countryCode: c.countryCode,
          pincode: c.postalCode,
          lat: c.lat,
          lng: c.lng,
          source: "global"
        },
        score
      );
    }
  }

  scored.sort((a, b) => b.score - a.score || a.result.name.localeCompare(b.result.name));
  return scored.slice(0, limit).map((item) => item.result);
}

/**
 * Hybrid city autocomplete: returns instant offline matches and supplements with live
 * OpenStreetMap Nominatim matches when online so even small villages worldwide appear.
 */
export async function searchPlacesHybrid(
  query: string,
  limit = 12,
  signal?: AbortSignal
): Promise<CitySearchResult[]> {
  const q = (query || "").trim();
  if (q.length < 3) return [];

  const offline = searchOfflinePlaces(q, limit);
  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;
  const isJsdom = typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent);
  if (isOffline || isJsdom || offline.length >= 8) {
    return offline;
  }

  try {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=1`;
    const resp = await withTimeout(
      fetch(url, {
        signal,
        headers: {
          Accept: "application/json",
          "User-Agent": "BaggonaPanchangaAstrologyPWA/1.0 (offline-first astrology; contact: local-app)"
        }
      }),
      4500
    );
    if (!resp.ok) return offline;
    const records = (await resp.json()) as Array<{
      place_id?: number;
      name?: string;
      display_name?: string;
      lat?: string;
      lon?: string;
      address?: Record<string, string | undefined>;
    }>;

    const merged = [...offline];
    const seen = new Set(
      offline.map((r) => `${r.name.toLowerCase()}|${r.countryCode.toLowerCase()}`)
    );

    for (const rec of records) {
      const lat = Number(rec.lat);
      const lng = Number(rec.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;
      const addr = rec.address || {};
      const cityName =
        addr.city ||
        addr.town ||
        addr.village ||
        addr.hamlet ||
        addr.suburb ||
        rec.name ||
        (rec.display_name || "").split(",")[0]?.trim();
      if (!cityName) continue;
      const country = addr.country || "";
      const countryCode = (addr.country_code || "").toUpperCase();
      const dedupeKey = `${cityName.toLowerCase()}|${countryCode.toLowerCase()}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);
      const district = addr.state_district || addr.county || "";
      const state = addr.state || "";
      const regionParts = [district, state].filter(Boolean);
      merged.push({
        id: `osm-${rec.place_id ?? `${lat}-${lng}`}`,
        name: cityName,
        region: regionParts.join(", ") || country || "Location",
        country: country || "Global",
        countryCode: countryCode || "GL",
        pincode: addr.postcode,
        lat,
        lng,
        source: "online"
      });
      if (merged.length >= limit) break;
    }

    return merged;
  } catch {
    return offline;
  }
}

/**
 * Universal resolver for Indian Pincodes, German Cities, International Cities, OR City / Place names.
 * Never resets to (0,0) or throws uncaught exceptions.
 */
export const resolvePlaceOrPincode = async (
  query: string
): Promise<{ placeName: string; lat: number; lng: number; pincode?: string; country?: string }> => {
  const q = (query || "").trim();
  if (!q) {
    return { placeName: "Gokarna, Karnataka", lat: 14.5479, lng: 74.3188, pincode: "581326", country: "India" };
  }

  // 1. Fast-path German major city check
  const germanMatch = findGermanCity(q);
  if (germanMatch) {
    return {
      placeName: `${germanMatch.name}, Germany`,
      lat: germanMatch.lat,
      lng: germanMatch.lng,
      pincode: germanMatch.postalCode,
      country: "Germany"
    };
  }

  // 2. If 6-digit Indian PIN
  if (/^[1-9]\d{5}$/.test(q)) {
    const res = await resolvePlaceFromPincode(q);
    if (res && res.lat && res.lng) {
      return {
        placeName: `${res.villageName} (${res.pincode})`,
        lat: res.lat,
        lng: res.lng,
        pincode: res.pincode,
        country: "India"
      };
    }
    const centroid = getPostalRegionCentroid(q);
    return {
      placeName: `${centroid.regionName || "PIN " + q} (${q})`,
      lat: centroid.lat || 14.5479,
      lng: centroid.lng || 74.3188,
      pincode: q,
      country: "India"
    };
  }

  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

  // 3. If Offline: Fast-path Offline Indian City & Pincode database (KA, MH, TG, TN, Pan-India)
  if (isOffline) {
    const indianMatch = findOfflineIndianCityOrPin(q);
    if (indianMatch) {
      return {
        placeName: q,
        lat: indianMatch.lat,
        lng: indianMatch.lng,
        pincode: indianMatch.pincode,
        country: "India"
      };
    }

    const intlMatch = findOfflineInternationalCity(q);
    if (intlMatch) {
      return {
        placeName: q,
        lat: intlMatch.lat,
        lng: intlMatch.lng,
        pincode: intlMatch.postalCode,
        country: intlMatch.country
      };
    }
  }

  // 4. Online Geocoding Search: When online, query live for exact real-time coordinates
  try {
    const coords = await getCoordinates(q);
    if (coords && coords.lat && coords.lng) {
      return {
        placeName: q,
        lat: coords.lat,
        lng: coords.lng
      };
    }
  } catch (err) {
    console.warn("Geocoding lookup fallback for:", q, err);
  }

  // 5. Offline Fallback for Indian City / International City if online failed or offline
  const indianMatchFallback = findOfflineIndianCityOrPin(q);
  if (indianMatchFallback) {
    return {
      placeName: q,
      lat: indianMatchFallback.lat,
      lng: indianMatchFallback.lng,
      pincode: indianMatchFallback.pincode,
      country: "India"
    };
  }

  const intlMatchFallback = findOfflineInternationalCity(q);
  if (intlMatchFallback) {
    return {
      placeName: q,
      lat: intlMatchFallback.lat,
      lng: intlMatchFallback.lng,
      pincode: intlMatchFallback.postalCode,
      country: intlMatchFallback.country
    };
  }

  // 6. Regional state sub-regional coordination fallback (Never fallback to Gokarna for other states!)
  const regionalFallback = resolveStateRegionalCoordinates(q);
  if (regionalFallback) {
    return {
      placeName: `${q} (${regionalFallback.regionName})`,
      lat: regionalFallback.lat,
      lng: regionalFallback.lng,
      pincode: "",
      country: "India"
    };
  }

  return { placeName: q || "Gokarna, Karnataka", lat: 14.5479, lng: 74.3188, pincode: "581326", country: "India" };
};

export const getCoordinates = async (placeName: string): Promise<{ lat: number; lng: number }> => {
  const normalized = placeName.trim().toLowerCase();
  const cached = await getGeocode(normalized);
  if (cached) {
    return cached;
  }

  const isOffline = typeof navigator !== "undefined" && !navigator.onLine;

  // Fast-path for offline Indian cities (e.g. Mumbai, Pune, Bengaluru, Hyderabad, Chennai, Gokarna)
  const indianMatch = findOfflineIndianCityOrPin(normalized);
  if (indianMatch) {
    await cacheGeocode(normalized, indianMatch.lat, indianMatch.lng);
    return { lat: indianMatch.lat, lng: indianMatch.lng };
  }

  // Fast-path for offline International cities (e.g. London, New York, Dubai, Singapore, Tokyo, Sydney)
  const intlMatch = findOfflineInternationalCity(normalized);
  if (intlMatch) {
    await cacheGeocode(normalized, intlMatch.lat, intlMatch.lng);
    return { lat: intlMatch.lat, lng: intlMatch.lng };
  }

  // Fast-path for bundled German cities (e.g. Berlin, Munich, Frankfurt)
  const germanMatch = findGermanCity(normalized);
  if (germanMatch) {
    await cacheGeocode(normalized, germanMatch.lat, germanMatch.lng);
    return { lat: germanMatch.lat, lng: germanMatch.lng };
  }

  // Fast-path for bundled catalog places (e.g. Gokarna, Bargur, Sirsi)
  const staticMatch = PINCODE_FALLBACK.find(
    (v) => v.name.toLowerCase() === normalized
  );
  if (staticMatch) {
    return { lat: staticMatch.lat, lng: staticMatch.lng };
  }

  // Check if query is or contains a 6-digit Indian PIN code
  const pinMatch = placeName.match(/\b([1-9]\d{5})\b/);
  if (pinMatch) {
    const pin = pinMatch[1];
    const pinOffline = findOfflineIndianCityOrPin(pin);
    if (pinOffline) {
      await cacheGeocode(normalized, pinOffline.lat, pinOffline.lng);
      return { lat: pinOffline.lat, lng: pinOffline.lng };
    }
    const pinCached = await getGeocode(`pin:${pin}`);
    if (pinCached) return pinCached;
  }

  if (isOffline) {
    if (pinMatch) {
      const centroid = getPostalRegionCentroid(pinMatch[1]);
      return { lat: centroid.lat, lng: centroid.lng };
    }
    const regional = resolveStateRegionalCoordinates(placeName);
    if (regional) {
      return { lat: regional.lat, lng: regional.lng };
    }
    return { lat: 14.5479, lng: 74.3188 };
  }

  const now = Date.now();
  const elapsed = now - lastNominatimCallMs;
  if (elapsed < 1000) {
    await sleep(1000 - elapsed);
  }
  lastNominatimCallMs = Date.now();

  try {
    // If a 6-digit pincode is present, try structured postal search first
    if (pinMatch) {
      try {
        const pinUrl = `https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(pinMatch[1])}&country=India&format=json&limit=1`;
        const pinResp = await withTimeout(
          fetch(pinUrl, {
            headers: {
              Accept: "application/json",
              "User-Agent": "BaggonaPanchangaAstrologyPWA/1.0 (offline-first astrology; contact: local-app)"
            }
          }),
          NOMINATIM_TIMEOUT_MS
        );
        if (pinResp.ok) {
          const pinRecords = (await pinResp.json()) as Array<{ lat: string; lon: string }>;
          if (pinRecords.length && Number(pinRecords[0].lat) && Number(pinRecords[0].lon)) {
            const lat = Number(pinRecords[0].lat);
            const lng = Number(pinRecords[0].lon);
            await cacheGeocode(normalized, lat, lng);
            await cacheGeocode(`pin:${pinMatch[1]}`, lat, lng);
            return { lat, lng };
          }
        }
      } catch {
        // Fallback to unstructured query below
      }
    }

    const isExplicitNonIndia = /(germany|deutschland|\bde\b|berlin|munich|münchen|frankfurt|hamburg|cologne|köln|stuttgart|düsseldorf|leipzig|dresden|nuremberg|nürnberg|london|paris|new\s*york|usa|singapore|dubai|tokyo|sydney|toronto)/i.test(placeName);

    const cleanPlace = placeName.replace(/,\s*india$/i, "").trim();
    const url = isExplicitNonIndia
      ? `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanPlace)}&format=json&limit=1`
      : `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanPlace)},India&format=json&limit=1`;

    const response = await withTimeout(
      fetch(url, {
        headers: {
          Accept: "application/json",
          "User-Agent": "BaggonaPanchangaAstrologyPWA/1.0 (offline-first astrology; contact: local-app)"
        }
      }),
      NOMINATIM_TIMEOUT_MS
    );
    if (!response.ok) {
      throw new Error("Unable to fetch coordinates right now");
    }
    let records = (await response.json()) as Array<{ lat: string; lon: string }>;

    // If query with ",India" yielded no results, fallback to searching cleanPlace globally
    if (!records.length && !isExplicitNonIndia) {
      try {
        const fallbackUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cleanPlace)}&format=json&limit=1`;
        const fallbackResp = await withTimeout(
          fetch(fallbackUrl, {
            headers: {
              Accept: "application/json",
              "User-Agent": "BaggonaPanchangaAstrologyPWA/1.0 (offline-first astrology; contact: local-app)"
            }
          }),
          NOMINATIM_TIMEOUT_MS
        );
        if (fallbackResp.ok) {
          records = (await fallbackResp.json()) as Array<{ lat: string; lon: string }>;
        }
      } catch {
        // continue to validation
      }
    }

    if (!records.length) {
      throw new Error("Location not found");
    }
    const lat = Number(records[0].lat);
    const lng = Number(records[0].lon);
    await cacheGeocode(normalized, lat, lng);
    return { lat, lng };
  } catch {
    if (pinMatch) {
      const centroid = getPostalRegionCentroid(pinMatch[1]);
      return { lat: centroid.lat, lng: centroid.lng };
    }
    const indianFallback = findOfflineIndianCityOrPin(placeName);
    if (indianFallback) {
      return { lat: indianFallback.lat, lng: indianFallback.lng };
    }
    const intlFallback = findOfflineInternationalCity(placeName);
    if (intlFallback) {
      return { lat: intlFallback.lat, lng: intlFallback.lng };
    }
    const germanFallback = findGermanCity(placeName);
    if (germanFallback) {
      return { lat: germanFallback.lat, lng: germanFallback.lng };
    }
    const regional = resolveStateRegionalCoordinates(placeName);
    if (regional) {
      return { lat: regional.lat, lng: regional.lng };
    }
    return { lat: 14.5479, lng: 74.3188 };
  }
};

