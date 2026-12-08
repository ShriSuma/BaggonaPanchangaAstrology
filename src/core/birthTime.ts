import { isRoughIndiaRegion } from "./placeTime";

/**
 * Converts birth calendar wall clock at the birthplace to a UTC instant.
 * Indian births: wall clock is interpreted as Asia/Kolkata (IST), matching common desktop software.
 * Elsewhere: interpreted as UTC until a timezone picker is added.
 */
export const inferBirthTimezoneIana = (
  lat: number,
  lng: number,
  pincode = "",
  explicitTz?: string
): string => {
  if (explicitTz) return explicitTz;
  if (/^[1-9]\d{5}$/.test(pincode.trim())) return "Asia/Kolkata";
  if (isRoughIndiaRegion(lat, lng)) return "Asia/Kolkata";

  // High-accuracy geographic timezone inference:
  // Hawaii (USA)
  if (lat >= 18 && lat <= 23 && lng >= -161 && lng <= -154) return "Pacific/Honolulu";
  // Alaska (USA)
  if (lat >= 51 && lat <= 72 && lng >= -170 && lng <= -130) return "America/Anchorage";
  // US/Canada Pacific (CA, WA, OR, NV, BC)
  if (lat >= 30 && lat <= 55 && lng >= -126 && lng <= -114) return "America/Los_Angeles";
  // US Mountain (AZ, UT, CO, NM, MT, WY, ID)
  if (lat >= 30 && lat <= 55 && lng > -114 && lng <= -102) {
    return lat >= 31 && lat <= 37 && lng >= -115 && lng <= -109 ? "America/Phoenix" : "America/Denver";
  }
  // US/Canada Central (TX, IL, MO, MN, WI, MB)
  if (lat >= 25 && lat <= 55 && lng > -102 && lng <= -85) return "America/Chicago";
  // US/Canada Eastern (NY, MA, PA, FL, DC, GA, ON, QC)
  if (lat >= 24 && lat <= 55 && lng > -85 && lng <= -65) return "America/New_York";
  // UK & Ireland
  if (lat >= 49 && lat <= 60 && lng >= -11 && lng <= 2) return "Europe/London";
  // Portugal (mainland)
  if (lat >= 36.5 && lat <= 42.2 && lng >= -9.6 && lng <= -6.1) return "Europe/Lisbon";
  // Germany (explicit Europe/Berlin for exact municipal/national DST compliance)
  if (lat >= 47 && lat <= 55.1 && lng >= 5.8 && lng <= 15.2) return "Europe/Berlin";
  // Western/Central Europe (France, Spain, Germany, Italy, Netherlands, Belgium, Switzerland)
  if (lat >= 35 && lat <= 55 && lng > -10 && lng <= 16) return "Europe/Paris";
  // Denmark (Copenhagen, Aarhus)
  if (lat > 54.5 && lat <= 57.8 && lng >= 8 && lng <= 15.5) return "Europe/Copenhagen";
  // Norway (Oslo, Bergen)
  if (lat >= 57.9 && lat <= 71.2 && lng >= 4.5 && lng < 11.5) return "Europe/Oslo";
  // Finland (Helsinki, Turku)
  if (lat >= 59.5 && lat <= 70.1 && lng > 20.5 && lng <= 31.6) return "Europe/Helsinki";
  // Sweden (Stockholm, Solna, Danderyd, Gothenburg)
  if (lat > 55.1 && lat <= 69.2 && lng >= 10.5 && lng <= 24.5) return "Europe/Stockholm";
  // Portugal Madeira & Azores
  if (lat >= 32 && lat <= 33.5 && lng >= -18 && lng <= -15.5) return "Atlantic/Madeira";
  if (lat >= 36 && lat <= 40 && lng >= -32 && lng <= -24) return "Atlantic/Azores";
  // Argentina (Buenos Aires, Rosario, Cordoba)
  if (lat >= -55 && lat <= -21 && lng >= -74 && lng <= -53) return "America/Argentina/Buenos_Aires";
  // Eastern Mediterranean / Levant (Beirut, Amman, Jerusalem)
  if (lat >= 29 && lat <= 35 && lng >= 34 && lng <= 37) return "Asia/Beirut";
  // Russia — Siberian & Krasnoyarsk meridian
  if (lat >= 50 && lat <= 78 && lng > 82 && lng <= 98) return "Asia/Krasnoyarsk";
  // Southern & Eastern Europe (Serbia, Greece, Poland, Romania)
  if (lat >= 35 && lat <= 55 && lng > 16 && lng <= 26) return "Europe/Belgrade";
  // Russia (Moscow / Western)
  if (lat >= 50 && lat <= 68 && lng > 26 && lng <= 50) return "Europe/Moscow";
  // China / Hong Kong / Taiwan
  if (lat >= 18 && lat <= 54 && lng >= 100 && lng <= 125) return "Asia/Shanghai";
  // South Africa
  if (lat >= -35 && lat <= -22 && lng >= 16 && lng <= 33) return "Africa/Johannesburg";
  // UAE & Gulf
  if (lat >= 22 && lat <= 27 && lng >= 50 && lng <= 57) return "Asia/Dubai";
  // Singapore & Malaysia
  if (lat >= 1 && lat <= 7 && lng >= 100 && lng <= 105) return "Asia/Singapore";
  // Japan
  if (lat >= 30 && lat <= 46 && lng >= 128 && lng <= 146) return "Asia/Tokyo";
  // Australia (Sydney / Melbourne)
  if (lat >= -44 && lat <= -28 && lng >= 140 && lng <= 154) return "Australia/Sydney";
  // New Zealand
  if (lat >= -47 && lat <= -34 && lng >= 166 && lng <= 179) return "Pacific/Auckland";
  // Brazil (Sao Paulo / Rio)
  if (lat >= -34 && lat <= -5 && lng >= -55 && lng <= -34) return "America/Sao_Paulo";

  return "Etc/UTC";
};

/**
 * Computes historical UTC offset in hours (e.g., 5.5 for India, 2 for Spain summer CEST,
 * -4 for NY summer EDT) for a given birth date/time and coordinates.
 */
export const inferBirthTimezoneOffsetHours = (
  birthDate: string,
  birthTime: string,
  lat: number,
  lng: number,
  pincode = "",
  explicitTz?: string
): number => {
  const tz = inferBirthTimezoneIana(lat, lng, pincode, explicitTz);
  if (tz === "Asia/Kolkata") return 5.5;
  if (tz === "Etc/UTC" || !tz) {
    // Fallback to nearest standard longitudinal meridian offset rather than wrongly using IST
    const approx = Math.round(lng / 15);
    return Math.max(-12, Math.min(14, approx));
  }

  try {
    const [y, m, d] = (birthDate || "2000-01-01").split("-").map(Number);
    const [h, min] = (birthTime || "12:00").split(":").map(Number);
    const guessUtc = new Date(Date.UTC(y || 2000, (m || 1) - 1, d || 1, h || 12, min || 0));
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    const parts = dtf.formatToParts(guessUtc);
    const pMap: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") pMap[p.type] = Number(p.value);
    }
    const tzWallClockMs = Date.UTC(pMap.year, pMap.month - 1, pMap.day, pMap.hour % 24, pMap.minute);
    const offsetMinutes = Math.round((tzWallClockMs - guessUtc.getTime()) / 60000);
    return Math.round((offsetMinutes / 60) * 4) / 4;
  } catch {
    return isRoughIndiaRegion(lat, lng) ? 5.5 : Math.round(lng / 15);
  }
};

/**
 * Converts birth calendar wall clock at the birthplace to a UTC instant.
 * Accurately accounts for regional IANA timezones and historical Daylight Saving Time (DST).
 *
 * @param birthDate YYYY-MM-DD
 * @param birthTime HH:mm (24h)
 */
export const wallClockBirthToUtc = (
  birthDate: string,
  birthTime: string,
  lat: number,
  lng: number,
  pincode = "",
  explicitTz?: string,
  explicitOffsetMinutes?: number
): Date => {
  if (typeof explicitOffsetMinutes === "number") {
    const [y, m, d] = birthDate.split("-").map(Number);
    const [h, min] = birthTime.split(":").map(Number);
    const utcMs = Date.UTC(y, m - 1, d, h, min) - explicitOffsetMinutes * 60 * 1000;
    return new Date(utcMs);
  }

  const tz = inferBirthTimezoneIana(lat, lng, pincode, explicitTz);
  if (tz === "Asia/Kolkata") {
    return new Date(`${birthDate}T${birthTime}:00+05:30`);
  }
  if (tz === "Etc/UTC" || !tz) {
    return new Date(`${birthDate}T${birthTime}:00Z`);
  }

  try {
    const [y, m, d] = birthDate.split("-").map(Number);
    const [h, min] = birthTime.split(":").map(Number);
    const guessUtc = new Date(Date.UTC(y, m - 1, d, h, min));
    const dtf = new Intl.DateTimeFormat("en-US", {
      timeZone: tz,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false
    });
    const parts = dtf.formatToParts(guessUtc);
    const pMap: Record<string, number> = {};
    for (const p of parts) {
      if (p.type !== "literal") pMap[p.type] = Number(p.value);
    }
    const tzWallClockMs = Date.UTC(pMap.year, pMap.month - 1, pMap.day, pMap.hour % 24, pMap.minute);
    const offsetMs = tzWallClockMs - guessUtc.getTime();
    const targetWallClockMs = Date.UTC(y, m - 1, d, h, min);
    return new Date(targetWallClockMs - offsetMs);
  } catch {
    return new Date(`${birthDate}T${birthTime}:00Z`);
  }
};

/** Calendar YYYY-MM-DD from a DatePicker value (browser local calendar day). */
export const formatPickerDateLocalYmd = (d: Date): string => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

/** HH:mm from a time picker (browser local). */
export const formatPickerTimeLocalHm = (d: Date): string => {
  const h = String(d.getHours()).padStart(2, "0");
  const m = String(d.getMinutes()).padStart(2, "0");
  return `${h}:${m}`;
};

/** Build HH:mm from explicit hour/minute (avoids browser timezone shifting birth place clock). */
export const formatWallClockHm = (hour: number, minute: number): string =>
  `${String(Math.min(23, Math.max(0, hour))).padStart(2, "0")}:${String(Math.min(59, Math.max(0, minute))).padStart(2, "0")}`;

/** Parse HH:mm wall clock at birthplace (for dropdown time pickers). */
export const parseWallClockHm = (hm: string): { hour: number; minute: number } | null => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(hm.trim());
  if (!m) return null;
  const hour = Number(m[1]);
  const minute = Number(m[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
};

/** Age in decimal years at `atUtc` from birth wall clock at birthplace. */
export const ageDecimalYearsAt = (
  birthDate: string,
  birthTime: string,
  lat: number,
  lng: number,
  atUtc: Date,
  timezoneOffsetMinutes?: number,
  timezoneIana?: string,
  pincode = ""
): number => {
  const birth = wallClockBirthToUtc(
    birthDate,
    birthTime,
    lat,
    lng,
    pincode,
    timezoneIana,
    timezoneOffsetMinutes
  );
  const ms = Math.max(0, atUtc.getTime() - birth.getTime());
  return ms / (365.2425 * 24 * 60 * 60 * 1000);
};
