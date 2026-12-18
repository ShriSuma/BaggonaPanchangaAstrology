import villages from "../data/india-villages.json";
import { staticVillagesByPincode } from "../data/pincodeFallback";
import { findOfflineIndianCityOrPin } from "../data/offlineCityPincodeDb";

export type OfflineVillageEntry = {
  name: string;
  districtCode: string;
  stateCode?: string;
  lat: number;
  lng: number;
  pincode: string;
};

export type PostalCentroid = {
  lat: number;
  lng: number;
  stateCode: string;
  regionName: string;
};

const PIN_PREFIX_CENTROIDS: Record<string, PostalCentroid> = {
  "11": { lat: 28.6139, lng: 77.2090, stateCode: "DL", regionName: "Delhi" },
  "12": { lat: 28.4595, lng: 77.0266, stateCode: "HR", regionName: "Gurugram / South Haryana" },
  "13": { lat: 30.1290, lng: 77.2674, stateCode: "HR", regionName: "Ambala / North Haryana" },
  "14": { lat: 30.9010, lng: 75.8573, stateCode: "PB", regionName: "Ludhiana / Central Punjab" },
  "15": { lat: 30.2110, lng: 74.9455, stateCode: "PB", regionName: "Bathinda / South Punjab" },
  "16": { lat: 30.7333, lng: 76.7794, stateCode: "CH", regionName: "Chandigarh" },
  "17": { lat: 31.1048, lng: 77.1734, stateCode: "HP", regionName: "Shimla / Himachal Pradesh" },
  "18": { lat: 32.7266, lng: 74.8570, stateCode: "JK", regionName: "Jammu" },
  "19": { lat: 34.0837, lng: 74.7973, stateCode: "JK", regionName: "Srinagar / Kashmir" },
  "20": { lat: 27.8974, lng: 78.0880, stateCode: "UP", regionName: "Aligarh / Western UP" },
  "21": { lat: 25.4358, lng: 81.8463, stateCode: "UP", regionName: "Prayagraj / Central UP" },
  "22": { lat: 26.8467, lng: 80.9462, stateCode: "UP", regionName: "Lucknow / Awadh" },
  "23": { lat: 25.1337, lng: 82.5644, stateCode: "UP", regionName: "Mirzapur / Eastern UP" },
  "24": { lat: 28.8386, lng: 78.7733, stateCode: "UP", regionName: "Moradabad / Bareilly" },
  "25": { lat: 28.9845, lng: 77.7064, stateCode: "UP", regionName: "Meerut / NCR East" },
  "26": { lat: 27.9135, lng: 79.9288, stateCode: "UP", regionName: "Shahjahanpur / Terai" },
  "27": { lat: 26.7606, lng: 83.3732, stateCode: "UP", regionName: "Gorakhpur / Purvanchal" },
  "28": { lat: 27.1767, lng: 78.0081, stateCode: "UP", regionName: "Agra / Jhansi" },
  "30": { lat: 26.9124, lng: 75.7873, stateCode: "RJ", regionName: "Jaipur / Central Rajasthan" },
  "31": { lat: 24.5854, lng: 73.7125, stateCode: "RJ", regionName: "Udaipur / Mewar" },
  "32": { lat: 25.2138, lng: 75.8648, stateCode: "RJ", regionName: "Kota / Hadoti" },
  "33": { lat: 28.0229, lng: 73.3119, stateCode: "RJ", regionName: "Bikaner / North Rajasthan" },
  "34": { lat: 26.2389, lng: 73.0243, stateCode: "RJ", regionName: "Jodhpur / Marwar" },
  "35": { lat: 26.9124, lng: 70.9000, stateCode: "RJ", regionName: "Jaisalmer / West Rajasthan" },
  "36": { lat: 22.3039, lng: 70.8022, stateCode: "GJ", regionName: "Rajkot / Saurashtra" },
  "37": { lat: 23.2420, lng: 69.6669, stateCode: "GJ", regionName: "Bhuj / Kutch" },
  "38": { lat: 23.0225, lng: 72.5714, stateCode: "GJ", regionName: "Ahmedabad / North Gujarat" },
  "39": { lat: 21.1702, lng: 72.8311, stateCode: "GJ", regionName: "Surat / South Gujarat" },
  "40": { lat: 18.9916, lng: 72.8540, stateCode: "MH", regionName: "Mumbai / Konkan / Goa" },
  "41": { lat: 18.5204, lng: 73.8567, stateCode: "MH", regionName: "Pune / Western Maharashtra" },
  "42": { lat: 20.0000, lng: 73.7800, stateCode: "MH", regionName: "Nashik / Khandesh" },
  "43": { lat: 19.8762, lng: 75.3433, stateCode: "MH", regionName: "Chhatrapati Sambhajinagar" },
  "44": { lat: 21.1458, lng: 79.0882, stateCode: "MH", regionName: "Nagpur / Vidarbha" },
  "45": { lat: 22.7196, lng: 75.8577, stateCode: "MP", regionName: "Indore / Malwa" },
  "46": { lat: 23.2599, lng: 77.4126, stateCode: "MP", regionName: "Bhopal / Central MP" },
  "47": { lat: 26.2183, lng: 78.1828, stateCode: "MP", regionName: "Gwalior / Chambal" },
  "48": { lat: 23.1815, lng: 79.9864, stateCode: "MP", regionName: "Jabalpur / Mahakoshal" },
  "49": { lat: 21.2514, lng: 81.6296, stateCode: "CT", regionName: "Raipur / Chhattisgarh" },
  "50": { lat: 17.3850, lng: 78.4867, stateCode: "TG", regionName: "Hyderabad / Telangana" },
  "51": { lat: 14.4673, lng: 78.8242, stateCode: "AP", regionName: "Kadapa / Rayalaseema" },
  "52": { lat: 16.5062, lng: 80.6480, stateCode: "AP", regionName: "Vijayawada / Coastal Andhra" },
  "53": { lat: 17.6868, lng: 83.2185, stateCode: "AP", regionName: "Visakhapatnam / North Coastal AP" },
  "56": { lat: 12.9716, lng: 77.5946, stateCode: "KA", regionName: "Bengaluru / South Karnataka" },
  "57": { lat: 13.3409, lng: 74.7421, stateCode: "KA", regionName: "Coastal / Central Karnataka" },
  "58": { lat: 14.5479, lng: 74.3188, stateCode: "KA", regionName: "Gokarna / Uttara Kannada" },
  "59": { lat: 15.8497, lng: 74.4977, stateCode: "KA", regionName: "Belagavi / North Karnataka" },
  "60": { lat: 13.0827, lng: 80.2707, stateCode: "TN", regionName: "Chennai / Tiruvallur / Kanchipuram" },
  "61": { lat: 10.7905, lng: 78.7047, stateCode: "TN", regionName: "Tiruchirappalli / Thanjavur" },
  "62": { lat: 9.9252, lng: 78.1198, stateCode: "TN", regionName: "Madurai / South Tamil Nadu" },
  "63": { lat: 12.9165, lng: 79.1325, stateCode: "TN", regionName: "Vellore / North Tamil Nadu" },
  "64": { lat: 11.0168, lng: 76.9558, stateCode: "TN", regionName: "Coimbatore / Kongu Nadu" },
  "67": { lat: 11.2588, lng: 75.7804, stateCode: "KL", regionName: "Kozhikode / Malabar" },
  "68": { lat: 9.9312, lng: 76.2673, stateCode: "KL", regionName: "Kochi / Central Kerala" },
  "69": { lat: 8.5241, lng: 76.9366, stateCode: "KL", regionName: "Thiruvananthapuram / South Kerala" },
  "70": { lat: 22.5726, lng: 88.3639, stateCode: "WB", regionName: "Kolkata / South Bengal" },
  "71": { lat: 23.5204, lng: 87.3119, stateCode: "WB", regionName: "Durgapur / Bardhaman" },
  "72": { lat: 22.4257, lng: 87.3199, stateCode: "WB", regionName: "Midnapore / South West Bengal" },
  "73": { lat: 26.7271, lng: 88.3953, stateCode: "WB", regionName: "Siliguri / North Bengal" },
  "74": { lat: 24.0954, lng: 88.2562, stateCode: "WB", regionName: "Murshidabad / Nadia" },
  "75": { lat: 20.2961, lng: 85.8245, stateCode: "OR", regionName: "Bhubaneswar / Coastal Odisha" },
  "76": { lat: 19.3149, lng: 84.7941, stateCode: "OR", regionName: "Berhampur / South Odisha" },
  "77": { lat: 21.4669, lng: 83.9812, stateCode: "OR", regionName: "Sambalpur / West Odisha" },
  "78": { lat: 26.1445, lng: 91.7362, stateCode: "AS", regionName: "Guwahati / Assam" },
  "79": { lat: 25.5788, lng: 91.8933, stateCode: "ML", regionName: "Shillong / North East India" },
  "80": { lat: 25.5941, lng: 85.1376, stateCode: "BR", regionName: "Patna / Central Bihar" },
  "81": { lat: 25.2425, lng: 86.9842, stateCode: "BR", regionName: "Bhagalpur / East Bihar" },
  "82": { lat: 24.7914, lng: 85.0002, stateCode: "BR", regionName: "Gaya / South Bihar" },
  "83": { lat: 23.3441, lng: 85.3096, stateCode: "JH", regionName: "Ranchi / South Jharkhand" },
  "84": { lat: 26.1209, lng: 85.3647, stateCode: "BR", regionName: "Muzaffarpur / North Bihar" },
  "85": { lat: 25.7711, lng: 87.4704, stateCode: "BR", regionName: "Purnia / Seemanchal" }
};

export const bundledVillagesByPincode = (pincode: string): OfflineVillageEntry[] => {
  const fromJson = (villages as OfflineVillageEntry[]).filter((v) => v.pincode === pincode);
  const fromFallback = staticVillagesByPincode(pincode);
  const merged = new Map<string, OfflineVillageEntry>();
  for (const v of [...fromJson, ...fromFallback]) {
    merged.set(`${v.name}|${v.pincode}`, v);
  }
  return [...merged.values()];
};

export const getPostalRegionCentroid = (pincode: string): PostalCentroid => {
  const clean = (pincode || "").trim();
  const prefix = clean.slice(0, 2);
  if (PIN_PREFIX_CENTROIDS[prefix]) {
    return PIN_PREFIX_CENTROIDS[prefix];
  }
  const p1 = clean.slice(0, 1);
  if (p1 === "5") return { lat: 15.3173, lng: 75.7139, stateCode: "KA", regionName: "Karnataka" };
  if (p1 === "6") return { lat: 11.1271, lng: 78.6569, stateCode: "TN", regionName: "Tamil Nadu" };
  if (p1 === "4") return { lat: 19.7515, lng: 75.7139, stateCode: "MH", regionName: "Maharashtra" };
  if (p1 === "1" || p1 === "2") return { lat: 28.6139, lng: 77.2090, stateCode: "DL", regionName: "North India" };
  if (p1 === "7") return { lat: 22.5726, lng: 88.3639, stateCode: "WB", regionName: "East India" };
  if (p1 === "8") return { lat: 25.5941, lng: 85.1376, stateCode: "BR", regionName: "Bihar / Jharkhand" };
  if (p1 === "3") return { lat: 26.9124, lng: 75.7873, stateCode: "RJ", regionName: "West India" };
  return { lat: 21.1458, lng: 79.0882, stateCode: "MH", regionName: "India" };
};

export const resolvePincodeCoordinatesSync = (
  pincode?: string,
  fallbackLat = 14.5479,
  fallbackLng = 74.3187
): { lat: number; lng: number } => {
  if (!pincode) return { lat: fallbackLat, lng: fallbackLng };
  const clean = pincode.trim();
  if (!/^\d{6}$/.test(clean)) return { lat: fallbackLat, lng: fallbackLng };

  const offlinePin = findOfflineIndianCityOrPin(clean);
  if (offlinePin && typeof offlinePin.lat === "number" && typeof offlinePin.lng === "number") {
    return { lat: offlinePin.lat, lng: offlinePin.lng };
  }

  const found = bundledVillagesByPincode(clean);
  if (found && found.length > 0 && typeof found[0].lat === "number" && typeof found[0].lng === "number") {
    return { lat: found[0].lat, lng: found[0].lng };
  }

  const centroid = getPostalRegionCentroid(clean);
  if (centroid && typeof centroid.lat === "number" && typeof centroid.lng === "number") {
    return { lat: centroid.lat, lng: centroid.lng };
  }

  return { lat: fallbackLat, lng: fallbackLng };
};
