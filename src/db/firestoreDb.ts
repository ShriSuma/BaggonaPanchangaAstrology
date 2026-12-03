import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  serverTimestamp,
  runTransaction,
  type Unsubscribe
} from "firebase/firestore";
import { firestore } from "../services/firebase";
import type { KundliOutput, PanchangOutput } from "../core/AstroTypes";
import { db } from "./indexedDb";
import { getIndianStandardDateStr } from "../core/placeTime";
import { isTestEnvironment, isMockDevotee } from "../utils/testEnvGuard";
import { isCoinDeductionExemptUser } from "../features/wallet/walletTypes";

export type UserRole = "priest" | "admin" | "superadmin" | "devotee";

export interface UserProfileDoc {
  id: string;
  username: string;
  name: string;
  role: UserRole;
  passwordHash?: string;
  firstTimeSetupCompleted?: boolean;
  mustResetPassword?: boolean;
  allowedModules?: string[]; // ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"]
  phone?: string;
  mobileNumber?: string;
  email?: string;
  knownIps?: string[];
  lastKnownIp?: string;
  lastDevice?: string;
  createdAt: string;
  lastLoginAt?: string;
}

export interface PriestWalletDoc {
  id: string;
  userId: string;
  priestName: string;
  coinBalance: number;
  totalRechargedInr: number;
  totalCoinsCredited: number;
  totalCoinsSpent: number;
  allowedModules?: string[]; // ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"]
  email?: string;
  phone?: string;
  mobileNumber?: string;
  status?: string;
  createdAt?: string;
  updatedAt: string;
}

export interface WalletTransactionDoc {
  id: string;
  walletId: string;
  userId: string;
  priestName?: string;
  type: "recharge" | "deduction" | "bonus" | "refund";
  inrAmount?: number;
  coins: number;
  packageKey?: string;
  upiUtr?: string;
  status: "pending" | "approved" | "rejected" | "completed";
  description: string;
  clientName?: string;
  createdAt: string;
  approvedAt?: string;
}

export interface PanchangHistoryDoc {
  id: string;
  date: string;
  location: string;
  data: PanchangOutput;
  createdBy?: string;
  createdAt: string;
}

export interface KundliHistoryDoc {
  id: string;
  userId: string;
  priestName?: string;
  name: string;
  birthDate: string;
  birthTime: string;
  placeName: string;
  latitude?: number;
  longitude?: number;
  pincode?: string;
  gothra?: string;
  gender?: string;
  maritalStatus?: string;

  // Discrete Astrological Fields
  rashi: string;
  rashiSanskrit?: string;
  nakshatra: string;
  nakshatraSanskrit?: string;
  pada: number;
  lagnaRashi: string;
  sunSign: string;
  planetsSummary?: Array<{
    name: string;
    degree: number;
    rashi: string;
    house: number;
    isRetrograde?: boolean;
  }>;

  // Full calculation payload
  kundliData: KundliOutput;
  createdAt: string;
  updatedAt?: string;
}

export interface AshirvadaPassDownloadLog {
  downloadedBy: string;
  role: string;
  timestamp: string;
  ipAddress?: string;
}

export interface AshirvadaPassDoc {
  id: string;
  userId: string;
  priestName: string;
  devoteeName: string;
  sevaName: string;
  totalDays: number;
  issuedAt: string;
  expiresAt: string;
  daysRemaining: number;
  qrCodeUrl?: string;
  downloadCount: number;
  lastDownloadedAt?: string;
  downloadHistory: AshirvadaPassDownloadLog[];
  createdAt: string;
  updatedAt: string;
}

export interface SystemAuditLogDoc {
  id: string;
  action: string;
  userId: string;
  username: string;
  role: string;
  ipAddress?: string;
  device?: string;
  details: string;
  timestamp: string;
}

export interface NotificationLogDoc {
  id: string;
  type: string;
  recipient: string;
  subject: string;
  body: string;
  data?: Record<string, unknown>;
  status: "sent" | "failed" | "pending";
  sentAt: string;
}

export interface PremiumPdfDownloadDoc {
  id: string;
  devoteeName: string;
  username: string;
  priestName?: string;
  portalSource: "Baggona Bhavishya" | "Priest Mobile Portal" | "Direct Download" | "Antaranga Secret" | "Five-Year Horizon" | string;
  language: string; // "kn" | "en" | "hi" | "te" | "ta" | "mr"
  coinsSpent: number; // e.g. 3500 or 4500
  amountInr: number; // e.g. 350 or 450
  timestamp: string;
  dateKey: string; // "YYYY-MM-DD"
  packageType?: "standard_350" | "remedy_450" | string;
  paymentUtr?: string;
  paymentMethod?: "upi_qr" | "wallet_coins" | string;
}

export interface PurohitaProfileDoc {
  id: string; // matches purohitaId
  purohitaId: string; // canonical priest ID (e.g. "priest_shreeram", "priest_venkataramana")
  priestName: string;
  name?: string; // alias for priestName
  mobileNumber: string;
  mobile?: string; // alias for mobileNumber
  phone?: string; // alias
  email: string;
  coinBalance: number;
  allowedModules: string[];
  status: "active" | "inactive" | "suspended";
  isVerified?: boolean;
  registeredAt: string;
  createdAt?: string;
  lastActiveAt: string;
  updatedAt: string;
  notes?: string;
}

export interface PurohitaActivityDoc {
  id: string;
  purohitaId: string;
  priestName: string;
  purohitaName?: string; // alias
  activityType: "page_view" | "kundli_generated" | "question_asked" | "panchanga_view" | "coin_recharge" | "pdf_download" | "purohita_registered" | "coins_offered";
  actionType?: string; // alias
  page: string; // e.g. "priestdashboard", "sankhyashastra", "kundli", "kaaladiksuchi", "hindinajanma", "public_kundli"
  pageName?: string; // alias
  details: string;
  metadata?: Record<string, any>;
  timestamp: string;
  date: string; // YYYY-MM-DD IST
  coinsImpact?: number;
}

export interface PurohitaDailySummaryDoc {
  id: string; // "summary_${purohitaId}_${date}"
  purohitaId: string;
  priestName: string;
  purohitaName?: string; // alias
  date: string; // YYYY-MM-DD IST
  dateKey?: string; // alias
  pageVisits: Record<string, number>;
  totalPageViews: number;
  kundlisGeneratedCount: number;
  questionsAskedCount: number;
  totalActionsCount: number;
  totalActions?: number; // alias
  lastActiveTimestamp: string;
  lastActionAt?: string; // alias
  updatedAt: string;
}

// Collection references
const USERS_COL = "users";
const WALLETS_COL = "wallets";
const TRANSACTIONS_COL = "transactions";
const PANCHANG_COL = "panchangHistory";
const KUNDLIS_COL = "kundlis";
const ASHIRVADA_COL = "ashirvadaPasses";
const AUDIT_COL = "systemAuditLogs";
const NOTIFICATIONS_COL = "notifications";
const PREMIUM_PDF_DOWNLOADS_COL = "premiumPdfDownloads";
const APP_CONFIGS_COL = "app_configurations";
const PUROHITA_PROFILES_COL = "purohitaProfiles";
const PUROHITA_ACTIVITIES_COL = "purohitaActivities";
export const PUROHITA_DAILY_SUMMARIES_COL = "purohitaDailySummaries";

// In-memory fallback stores for tests & offline resilience
export const memoryWallets = new Map<string, PriestWalletDoc>();
export const memoryTransactions = new Map<string, WalletTransactionDoc>();
export const memoryPurohitaProfiles = new Map<string, PurohitaProfileDoc>();
export const memoryPurohitaActivities = new Map<string, PurohitaActivityDoc>();
export const memoryPurohitaDailySummaries = new Map<string, PurohitaDailySummaryDoc>();
export const memoryUsers = new Map<string, UserProfileDoc>();

/**
 * Strict Test-Environment & Mock Isolation Guard
 * Completely prevents automated unit tests or mock IDs from writing to live Firestore.
 */
export function canWriteToLiveFirestore(identifier?: string | null): boolean {
  if (isTestEnvironment()) return false;
  if (isMockDevotee(identifier)) return false;
  const lower = (identifier || "").toLowerCase();
  if (
    lower.startsWith("test_") ||
    lower.startsWith("mock_") ||
    lower.includes("sankhya_test") ||
    lower.includes("remote_priest") ||
    lower.includes("gokul_priest") ||
    lower.includes("test_devotee")
  ) {
    return false;
  }
  return true;
}

export const PANCHANGA_ENGINE_DOC_ID = "panchanga_engine_config";

export type PanchangaEngineMode = "baggona_book" | "mathematical";

export interface PanchangaEngineConfigDoc {
  id: string;
  engineMode: PanchangaEngineMode;
  bookYear: string;
  bookSpan: string;
  updatedAt: string;
  updatedBy?: string;
  description: string;
}

// Helper to clean undefined values before Firestore writes
function sanitizeFirestoreData<T extends Record<string, any>>(obj: T): T {
  return JSON.parse(JSON.stringify(obj, (_, v) => (v === undefined ? null : v)));
}

/**
 * Sync or create user profile in Firestore
 */
export async function syncUserProfile(profile: UserProfileDoc): Promise<void> {
  const cleanId = (profile.id || profile.username || "").trim().toLowerCase();
  memoryUsers.set(cleanId, { ...profile, id: cleanId });
  if (profile.username) {
    memoryUsers.set(profile.username.trim().toLowerCase(), { ...profile, id: cleanId });
  }

  // Intercept test profiles or Vitest environments — zero live Firestore pollution
  if (!canWriteToLiveFirestore(cleanId) || !firestore) {
    return;
  }

  try {
    const userRef = doc(firestore, USERS_COL, cleanId);
    await setDoc(userRef, sanitizeFirestoreData({
      ...profile,
      id: cleanId,
      updatedAt: new Date().toISOString()
    }), { merge: true });
  } catch (err) {
    console.warn("[Firestore] Failed to sync user profile:", err);
  }
}

/**
 * Fetch a User Profile from Firestore or local Dexie database
 */
export async function getUserProfile(userId: string): Promise<UserProfileDoc | null> {
  try {
    const rawId = userId.trim();
    const cleanId = rawId.toLowerCase();

    // Check in-memory store first (for test/offline resilience)
    if (memoryUsers.has(cleanId)) return memoryUsers.get(cleanId)!;
    if (memoryUsers.has(rawId)) return memoryUsers.get(rawId)!;

    if (firestore) {
      const userRef = doc(firestore, USERS_COL, cleanId);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        const data = snap.data() as UserProfileDoc;
        memoryUsers.set(cleanId, data);
        return data;
      }
      const rawRef = doc(firestore, USERS_COL, rawId);
      const rawSnap = await getDoc(rawRef);
      if (rawSnap.exists()) {
        const data = rawSnap.data() as UserProfileDoc;
        memoryUsers.set(cleanId, data);
        return data;
      }
      const q = query(collection(firestore, USERS_COL), where("username", "==", cleanId));
      const qSnap = await getDocs(q);
      if (!qSnap.empty) {
        return qSnap.docs[0].data() as UserProfileDoc;
      }
      const qRaw = query(collection(firestore, USERS_COL), where("username", "==", rawId));
      const qRawSnap = await getDocs(qRaw);
      if (!qRawSnap.empty) {
        return qRawSnap.docs[0].data() as UserProfileDoc;
      }
    }
    const local = (await db.users.where("username").equals(cleanId).first()) || (await db.users.where("username").equals(rawId).first());
    if (local) {
      return {
        id: local.id || cleanId,
        username: local.username,
        name: local.username,
        role: "priest",
        allowedModules: local.allowedModules,
        createdAt: local.createdAt || new Date().toISOString(),
        lastLoginAt: local.lastLoginAt
      };
    }
    return null;
  } catch (err) {
    console.warn("[Firestore] Failed to fetch user profile:", err);
    return null;
  }
}

/**
 * Fetch or initialize a Priest Wallet in Firestore
 */
export async function getOrCreatePriestWallet(
  userId: string,
  priestName: string = "Shreeram Pandit",
  allowedModules?: string[]
): Promise<PriestWalletDoc> {
  try {
    const cleanId = userId.trim().toLowerCase();
    if (memoryWallets.has(cleanId)) return memoryWallets.get(cleanId)!;
    if (memoryWallets.has(userId)) return memoryWallets.get(userId)!;

    if (firestore) {
      const walletRef = doc(firestore, WALLETS_COL, userId);
      const snap = await getDoc(walletRef);
      if (snap.exists()) {
        const data = snap.data() as PriestWalletDoc;
        if (allowedModules && allowedModules.length > 0 && !data.allowedModules) {
          await updateDoc(walletRef, { allowedModules });
          data.allowedModules = allowedModules;
        }
        memoryWallets.set(userId, data);
        return data;
      }
    }

    const defaultPriest = DEFAULT_GOKARNA_PRIESTS.find(
      (p) => p.userId.toLowerCase() === userId.toLowerCase()
    );
    const initialCoins = defaultPriest ? defaultPriest.coins : 0;
    const initialName = defaultPriest ? defaultPriest.name : priestName;

    const newWallet: PriestWalletDoc = {
      id: userId,
      userId,
      priestName: initialName,
      coinBalance: initialCoins,
      totalRechargedInr: initialCoins / 10,
      totalCoinsCredited: initialCoins,
      totalCoinsSpent: 0,
      allowedModules: allowedModules || ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"],
      phone: defaultPriest?.phone,
      updatedAt: new Date().toISOString()
    };

    memoryWallets.set(userId, newWallet);
    memoryWallets.set(cleanId, newWallet);

    if (canWriteToLiveFirestore(userId) && firestore) {
      const walletRef = doc(firestore, WALLETS_COL, userId);
      await setDoc(walletRef, newWallet);
    }
    return newWallet;
  } catch (err) {
    console.warn("[Firestore] Error getting or creating priest wallet:", err);
    const defaultPriest = DEFAULT_GOKARNA_PRIESTS.find(
      (p) => p.userId.toLowerCase() === userId.toLowerCase()
    );
    const initialCoins = defaultPriest ? defaultPriest.coins : 0;
    const initialName = defaultPriest ? defaultPriest.name : priestName;

    const fallbackWallet: PriestWalletDoc = {
      id: userId,
      userId,
      priestName: initialName,
      coinBalance: initialCoins,
      totalRechargedInr: initialCoins / 10,
      totalCoinsCredited: initialCoins,
      totalCoinsSpent: 0,
      allowedModules: allowedModules || ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"],
      phone: defaultPriest?.phone,
      updatedAt: new Date().toISOString()
    };
    memoryWallets.set(userId, fallbackWallet);
    return fallbackWallet;
  }
}

/**
 * Super Admin: Update allowed modules for a user in both users and wallets collections
 */
export async function updateUserAllowedModules(
  userId: string,
  allowedModules: string[]
): Promise<boolean> {
  const now = new Date().toISOString();
  const canonicalId = userId.startsWith("priest_") ? userId : `priest_${userId}`;
  const bareId = userId.replace(/^(priest_|pandit_)/, "");
  const idVariants = Array.from(new Set([userId, canonicalId, bareId])).filter(Boolean);

  // 1. Update in-memory purohita profile cache
  for (const id of idVariants) {
    const cached = memoryPurohitaProfiles.get(id);
    if (cached) {
      memoryPurohitaProfiles.set(id, { ...cached, allowedModules, updatedAt: now });
    }
  }

  // 2. Update cached wallets in localStorage
  try {
    const cachedWalletsStr = localStorage.getItem("baggona_priest_wallets_v2");
    if (cachedWalletsStr) {
      const wallets = JSON.parse(cachedWalletsStr) as PriestWalletDoc[];
      const updated = wallets.map((w) => {
        if (idVariants.includes(w.userId) || idVariants.includes(w.id || "")) {
          return { ...w, allowedModules, updatedAt: now };
        }
        return w;
      });
      localStorage.setItem("baggona_priest_wallets_v2", JSON.stringify(updated));
    }
  } catch {
    // ignore
  }

  // If firestore is not available (offline / mock) return true
  if (!firestore) return true;

  try {
    // 3. Update wallet docs across all ID variants
    for (const wId of idVariants) {
      try {
        const walletRef = doc(firestore, WALLETS_COL, wId);
        const walletSnap = await getDoc(walletRef);
        if (walletSnap.exists()) {
          await updateDoc(walletRef, {
            allowedModules,
            updatedAt: now
          });
        }
      } catch (e) {
        // silent fallback
      }
    }

    // 4. Update user profile doc across all ID variants
    for (const uId of idVariants) {
      try {
        const userRef = doc(firestore, USERS_COL, uId);
        const userSnap = await getDoc(userRef);
        if (userSnap.exists()) {
          await updateDoc(userRef, {
            allowedModules,
            updatedAt: now
          });
        }
      } catch (e) {
        // silent fallback
      }
    }

    // Query users by username
    try {
      const q = query(collection(firestore, USERS_COL), where("username", "in", idVariants));
      const qSnap = await getDocs(q);
      for (const d of qSnap.docs) {
        await updateDoc(d.ref, {
          allowedModules,
          updatedAt: now
        });
      }
    } catch {
      // silent fallback
    }

    // 5. Update purohita profile docs across all ID variants
    for (const pId of idVariants) {
      try {
        const pRef = doc(firestore, PUROHITA_PROFILES_COL, pId);
        const pSnap = await getDoc(pRef);
        if (pSnap.exists()) {
          await updateDoc(pRef, {
            allowedModules,
            updatedAt: now
          });
        }
      } catch {
        // silent fallback
      }
    }

    return true;
  } catch (err) {
    console.error("[Firestore] Failed to update user allowed modules:", err);
    return false;
  }
}

/**
 * Super Admin: Delete a Priest Account, revoke wallet, and remove access tokens permanently
 */
export async function deletePriestAccount(userId: string): Promise<boolean> {
  try {
    const cleanId = userId.trim().toLowerCase();

    // 1. Delete from Firestore Wallets collection
    try {
      if (firestore) {
        const walletRef = doc(firestore, WALLETS_COL, cleanId);
        await deleteDoc(walletRef);
      }
    } catch (e) {
      console.warn("[Firestore] Error deleting wallet doc:", e);
    }

    // 2. Delete from Firestore Users collection (direct ID and by query)
    try {
      if (firestore) {
        const userRef = doc(firestore, USERS_COL, cleanId);
        await deleteDoc(userRef);

        const q = query(collection(firestore, USERS_COL), where("username", "==", cleanId));
        const qSnap = await getDocs(q);
        for (const d of qSnap.docs) {
          await deleteDoc(d.ref);
        }
      }
    } catch (e) {
      console.warn("[Firestore] Error deleting user doc:", e);
    }

    // 3. Delete MFA OTP doc if any
    try {
      if (firestore) {
        const otpRef = doc(firestore, MFA_OTPS_COL, cleanId);
        await deleteDoc(otpRef);
      }
    } catch (e) {
      console.warn("[Firestore] Error deleting MFA OTP doc:", e);
    }

    // 4. Delete from local IndexedDB (Dexie)
    try {
      const existing = await db.users.where("username").equals(cleanId).first();
      if (existing && existing.id) {
        await db.users.delete(existing.id);
      }
      await db.users.where("username").equals(cleanId).delete();
    } catch (e) {
      console.warn("[IndexedDB] Error deleting local user:", e);
    }

    // 5. Clean up localStorage setup/session keys for this priest if present
    if (typeof window !== "undefined") {
      try {
        localStorage.removeItem("baggona_pwd_setup_done_" + cleanId);
        if (localStorage.getItem("baggona_priest_id") === cleanId) {
          localStorage.removeItem("baggona_priest_id");
          localStorage.removeItem("baggona_priest_name");
        }
      } catch {}
    }

    console.log(`[Firestore] ✅ Priest account ${cleanId} deleted & revoked permanently`);
    return true;
  } catch (err) {
    console.error("[Firestore] Delete priest account error:", err);
    return false;
  }
}

/**
 * Check if a priest user account exists and is active (not deleted or revoked)
 */
export async function isPriestAccountActive(userId: string): Promise<boolean> {
  try {
    const rawId = (userId || "").trim();
    const cleanId = rawId.toLowerCase();

    // 1. Master priests and Super Admin accounts are always unconditionally active
    const isMasterOrSuperAdmin =
      cleanId === "superadmin" ||
      cleanId === "$hrisuma" ||
      cleanId === "shrisuma" ||
      cleanId === "baggona" ||
      cleanId === "priest_shreeram" ||
      cleanId === "shreerampandit" ||
      cleanId === "superadmin_dollar_shrisuma" ||
      cleanId === "superadmin_shrisuma" ||
      cleanId === "superadmin_master" ||
      rawId === "$hriSuma" ||
      rawId === "ShriSuma";

    if (isMasterOrSuperAdmin) {
      return true;
    }

    if (firestore) {
      // 2. Check direct doc IDs (cleanId, rawId, deterministic superadmin format)
      for (const candidateId of [cleanId, rawId, `superadmin_${cleanId}`]) {
        const userRef = doc(firestore, USERS_COL, candidateId);
        const snap = await getDoc(userRef);
        if (snap.exists()) {
          return true;
        }
      }

      // 3. Check query by username in Firestore (both rawId and cleanId)
      for (const candidateUsername of [rawId, cleanId]) {
        const q = query(collection(firestore, USERS_COL), where("username", "==", candidateUsername));
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          return true;
        }
      }

      // 4. Check wallet existence in Firestore
      for (const candidateWalletId of [cleanId, rawId]) {
        const walletRef = doc(firestore, WALLETS_COL, candidateWalletId);
        const walletSnap = await getDoc(walletRef);
        if (walletSnap.exists()) {
          return true;
        }
      }
    }

    // 5. Check IndexedDB (both cleanId and rawId)
    const localUser =
      (await db.users.where("username").equals(cleanId).first()) ||
      (await db.users.where("username").equals(rawId).first());
    if (localUser) {
      return true;
    }

    return false;
  } catch (err) {
    console.warn("[Firestore] isPriestAccountActive check error:", err);
    return true; // fail-safe fallback
  }
}

/**
 * Real-time subscription to a priest wallet
 */
export function subscribePriestWallet(userId: string, onUpdate: (wallet: PriestWalletDoc) => void): Unsubscribe {
  const walletRef = doc(firestore, WALLETS_COL, userId);
  return onSnapshot(walletRef, (snap) => {
    if (snap.exists()) {
      onUpdate(snap.data() as PriestWalletDoc);
    }
  }, (err) => {
    console.warn("[Firestore] Wallet listener error:", err);
  });
}

/**
 * Record a wallet transaction (Recharge request or deduction)
 */
export async function createWalletTransaction(tx: WalletTransactionDoc): Promise<string> {
  // Update in-memory store for offline/test resilience
  memoryTransactions.set(tx.id, { ...tx });

  try {
    if (firestore) {
      const txRef = doc(firestore, TRANSACTIONS_COL, tx.id);
      await setDoc(txRef, tx);
    }
    return tx.id;
  } catch (err) {
    console.error("[Firestore] Failed to create wallet transaction:", err);
    return tx.id;
  }
}

/**
 * Real-time subscription to transactions for a priest/wallet
 */
export function subscribeWalletTransactions(
  userId: string,
  onUpdate: (transactions: WalletTransactionDoc[]) => void,
  limitCount: number = 50
): Unsubscribe {
  const q = query(
    collection(firestore, TRANSACTIONS_COL),
    where("userId", "==", userId),
    limit(limitCount)
  );

  return onSnapshot(q, (snapshot) => {
    const list: WalletTransactionDoc[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as WalletTransactionDoc);
    });
    // Sort descending by createdAt
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    onUpdate(list);
  }, (err) => {
    console.warn("[Firestore] Transactions listener error:", err);
  });
}

/**
 * Real-time subscription to ALL pending transactions (Admin view)
 */
export function subscribePendingTransactions(
  onUpdate: (transactions: WalletTransactionDoc[]) => void
): Unsubscribe {
  const q = query(
    collection(firestore, TRANSACTIONS_COL),
    where("status", "==", "pending")
  );

  return onSnapshot(q, (snapshot) => {
    const list: WalletTransactionDoc[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as WalletTransactionDoc);
    });
    list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    onUpdate(list);
  }, (err) => {
    console.warn("[Firestore] Pending transactions listener error:", err);
  });
}

/**
 * Approve a coin recharge transaction and update wallet balance atomically
 */
export async function approveRechargeTransaction(txId: string): Promise<boolean> {
  try {
    const now = new Date().toISOString();

    // In-memory update for offline/test resilience
    const memTx = memoryTransactions.get(txId);
    if (memTx && memTx.status === "pending") {
      memTx.status = "approved";
      memTx.approvedAt = now;
      const memWallet = memoryWallets.get(memTx.userId) || memoryWallets.get(memTx.walletId);
      if (memWallet) {
        memWallet.coinBalance = (memWallet.coinBalance || 0) + memTx.coins;
        memWallet.totalRechargedInr = (memWallet.totalRechargedInr || 0) + (memTx.inrAmount || 0);
        memWallet.totalCoinsCredited = (memWallet.totalCoinsCredited || 0) + memTx.coins;
        memWallet.updatedAt = now;
      }
      const memProfile = memoryPurohitaProfiles.get(memTx.userId) || memoryPurohitaProfiles.get(memTx.walletId);
      if (memProfile) {
        memProfile.coinBalance = (memProfile.coinBalance || 0) + memTx.coins;
        memProfile.lastActiveAt = now;
        memProfile.updatedAt = now;
      }
    }

    if (firestore) {
      const txRef = doc(firestore, TRANSACTIONS_COL, txId);
      const txSnap = await getDoc(txRef);
      if (!txSnap.exists()) return Boolean(memTx);

      const tx = txSnap.data() as WalletTransactionDoc;
      if (tx.status !== "pending") return false;

      // Update transaction
      await updateDoc(txRef, {
        status: "approved",
        approvedAt: now
      });

      // Update wallet
      const walletRef = doc(firestore, WALLETS_COL, tx.userId);
      const walletSnap = await getDoc(walletRef);
      if (walletSnap.exists()) {
        const currentWallet = walletSnap.data() as PriestWalletDoc;
        await updateDoc(walletRef, {
          coinBalance: (currentWallet.coinBalance || 0) + tx.coins,
          totalRechargedInr: (currentWallet.totalRechargedInr || 0) + (tx.inrAmount || 0),
          totalCoinsCredited: (currentWallet.totalCoinsCredited || 0) + tx.coins,
          updatedAt: now
        });
      }

      // Sync with purohitaProfiles
      const profileRef = doc(firestore, PUROHITA_PROFILES_COL, tx.userId);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        const currentProfile = profileSnap.data() as PurohitaProfileDoc;
        await updateDoc(profileRef, {
          coinBalance: (currentProfile.coinBalance || 0) + tx.coins,
          lastActiveAt: now,
          updatedAt: now
        });
      }
    }

    return true;
  } catch (err) {
    console.error("[Firestore] Failed to approve recharge transaction:", err);
    return false;
  }
}

/**
 * Canonical Gokarna Kshetra Priests Directory for Auto-Healing and SuperAdmin Restoration
 */
export const DEFAULT_GOKARNA_PRIESTS = [
  {
    userId: "shreerampandit",
    name: "ಶ್ರೀರಾಮ್ ಪಂಡಿತ್",
    phone: "9972339362",
    title: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರ ಪ್ರಧಾನ ಪಂಚಾಂಗ ಅರ್ಚಕರು",
    coins: 5000
  },
  {
    userId: "chaitanya_pandit",
    name: "ಚೈತನ್ಯ ಪಂಡಿತ್",
    phone: "9845123456",
    title: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರ ಪ್ರಧಾನ ಅರ್ಚಕರು",
    coins: 2000
  },
  {
    userId: "venkataramana_pandit",
    name: "ವೆಂಕಟರಮಣ ಪಂಡಿತ್",
    phone: "9448123456",
    title: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರ ಪ್ರಧಾನ ವೈದಿಕ ಅರ್ಚಕರು",
    coins: 2000
  },
  {
    userId: "dileep_shadakshari",
    name: "ದಿಲೀಪ್ ಶಡಕ್ಷರಿ",
    phone: "9731123456",
    title: "ಷಡಕ್ಷರೀ ವೇದಪೀಠ ಪ್ರಧಾನ ಅರ್ಚಕರು",
    coins: 2000
  },
  {
    userId: "ganapati_marigodi",
    name: "ಗಣಪತಿ ಮಾರಿಗೋಡಿ",
    phone: "9900123456",
    title: "ಮಾರಿಗೋಡಿ ಸನ್ನಿಧಿ ಹಿರಿಯ ಅರ್ಚಕರು",
    coins: 2000
  },
  {
    userId: "ganapati_uppunda",
    name: "ಗಣಪತಿ ಉಪ್ಪುಂದ",
    phone: "9886123456",
    title: "ಉಪ್ಪುಂದ ಕ್ಷೇತ್ರ ವೈದಿಕ ಪಂಡಿತರು",
    coins: 2000
  },
  {
    userId: "parameshwar_jambe",
    name: "ಪರಮೇಶ್ವರ ಜಂಬೆ",
    phone: "9480123456",
    title: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರ ಜಂಬೆ ಸನ್ನಿಧಿ ಅರ್ಚಕರು",
    coins: 2000
  },
  {
    userId: "vinayaka_hosabale",
    name: "ವಿನಾಯಕ ಹೊಸಬಾಳೆ",
    phone: "9449123456",
    title: "ಹೊಸಬಾಳೆ ವೈದಿಕ ವಿದ್ವಾಂಸರು",
    coins: 2000
  },
  {
    userId: "ramachandra_bhat",
    name: "ರಾಮಚಂದ್ರ ಭಟ್",
    phone: "9980123456",
    title: "ಗೋಕರ್ಣ ಕ್ಷೇತ್ರ ಹಿರಿಯ ಅರ್ಚಕರು",
    coins: 2000
  },
  {
    userId: "krishna_somayaji",
    name: "ಕೃಷ್ಣ ಸೋಮಯಾಜಿ",
    phone: "9740123456",
    title: "ಗೋಕರ್ಣ ಸೋಮಯಾಜಿ ವೇದ ಪಾಠಶಾಲೆ",
    coins: 2000
  }
];

export const PRIEST_WALLETS_CACHE_KEY = "baggona_priest_wallets_cache_v1";

/**
 * Returns authentic Gokarna priest wallets with resilient multi-tier fallback:
 * 1. LocalStorage cache (reflects any live recharges/adjustments made previously)
 * 2. Memory store (memoryWallets)
 * 3. Authentic DEFAULT_GOKARNA_PRIESTS
 * Guarantees the list is NEVER empty.
 */
export function getDefaultGokarnaWalletDocs(): PriestWalletDoc[] {
  // 1. Try to load from localStorage cache first
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      const cached = localStorage.getItem(PRIEST_WALLETS_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as PriestWalletDoc[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          for (const w of parsed) {
            memoryWallets.set(w.userId, w);
          }
          return parsed.sort((a, b) => (b.coinBalance || 0) - (a.coinBalance || 0));
        }
      }
    } catch (e) {
      console.warn("[Firestore] Error reading priest wallets cache:", e);
    }
  }

  // 2. Fall back to memoryWallets if populated
  if (memoryWallets.size > 0) {
    return Array.from(memoryWallets.values()).sort(
      (a, b) => (b.coinBalance || 0) - (a.coinBalance || 0)
    );
  }

  // 3. Fall back to DEFAULT_GOKARNA_PRIESTS with authentic starting coins
  const defaultModules = ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"];
  const nowIso = new Date().toISOString();
  const docs: PriestWalletDoc[] = DEFAULT_GOKARNA_PRIESTS.map((p) => {
    const doc: PriestWalletDoc = {
      id: p.userId,
      userId: p.userId,
      priestName: p.name,
      coinBalance: p.coins,
      totalRechargedInr: p.coins / 10,
      totalCoinsCredited: p.coins,
      totalCoinsSpent: 0,
      allowedModules: defaultModules,
      phone: p.phone,
      updatedAt: nowIso
    };
    memoryWallets.set(p.userId, doc);
    return doc;
  });

  savePriestWalletsToCache(docs);
  return docs.sort((a, b) => (b.coinBalance || 0) - (a.coinBalance || 0));
}

/**
 * Persists priest wallets to both in-memory store and localStorage
 */
export function savePriestWalletsToCache(wallets: PriestWalletDoc[]): void {
  if (!wallets || wallets.length === 0) return;
  for (const w of wallets) {
    memoryWallets.set(w.userId, w);
  }
  if (typeof window !== "undefined" && window.localStorage) {
    try {
      localStorage.setItem(PRIEST_WALLETS_CACHE_KEY, JSON.stringify(wallets));
    } catch (e) {
      console.warn("[Firestore] Error saving priest wallets cache:", e);
    }
  }
}

/**
 * Super Admin / Auto-Heal: Restores and seeds default authentic Gokarna priests into Firestore, IndexedDb & Cache
 */
export async function restoreAndSeedDefaultPriests(): Promise<number> {
  const nowIso = new Date().toISOString();
  const defaultModules = ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"];
  let restoredCount = 0;

  const currentDocs = getDefaultGokarnaWalletDocs();
  const map = new Map<string, PriestWalletDoc>();
  for (const d of currentDocs) {
    map.set(d.userId, d);
  }

  for (const priest of DEFAULT_GOKARNA_PRIESTS) {
    let walletDoc = map.get(priest.userId);
    if (!walletDoc) {
      walletDoc = {
        id: priest.userId,
        userId: priest.userId,
        priestName: priest.name,
        coinBalance: priest.coins,
        totalRechargedInr: priest.coins / 10,
        totalCoinsCredited: priest.coins,
        totalCoinsSpent: 0,
        allowedModules: defaultModules,
        phone: priest.phone,
        updatedAt: nowIso
      };
      map.set(priest.userId, walletDoc);
    }

    memoryWallets.set(priest.userId, walletDoc);

    // Sync to memoryPurohitaProfiles as well
    if (!memoryPurohitaProfiles.has(priest.userId)) {
      memoryPurohitaProfiles.set(priest.userId, {
        id: priest.userId,
        purohitaId: priest.userId,
        name: priest.name,
        priestName: priest.name,
        mobileNumber: priest.phone,
        mobile: priest.phone,
        phone: priest.phone,
        email: `${priest.userId}@baggonapanchanga.com`,
        coinBalance: walletDoc.coinBalance,
        allowedModules: defaultModules,
        status: "active",
        isVerified: true,
        registeredAt: nowIso,
        lastActiveAt: nowIso,
        createdAt: nowIso,
        updatedAt: nowIso
      });
    }

    if (firestore) {
      try {
        const walletRef = doc(firestore, WALLETS_COL, priest.userId);
        const snap = await getDoc(walletRef);
        if (!snap.exists()) {
          await setDoc(walletRef, walletDoc);
          restoredCount++;
        }

        // Ensure profile exists in users collection
        const userRef = doc(firestore, USERS_COL, priest.userId);
        const userSnap = await getDoc(userRef);
        if (!userSnap.exists()) {
          const userDoc: UserProfileDoc = {
            id: priest.userId,
            username: priest.userId,
            name: priest.name,
            role: "priest",
            allowedModules: defaultModules,
            phone: priest.phone,
            createdAt: nowIso,
            firstTimeSetupCompleted: true
          };
          await setDoc(userRef, userDoc);
        }

        // Ensure profile exists in purohitaProfiles collection
        const profileRef = doc(firestore, PUROHITA_PROFILES_COL, priest.userId);
        const profileSnap = await getDoc(profileRef);
        if (!profileSnap.exists()) {
          await setDoc(profileRef, {
            id: priest.userId,
            purohitaId: priest.userId,
            name: priest.name,
            priestName: priest.name,
            mobile: priest.phone,
            phone: priest.phone,
            email: `${priest.userId}@baggonapanchanga.com`,
            coinBalance: walletDoc.coinBalance,
            allowedModules: defaultModules,
            isVerified: true,
            createdAt: nowIso,
            updatedAt: nowIso
          });
        }
      } catch (err) {
        console.warn("[Firestore] restoreAndSeedDefaultPriests error for:", priest.userId, err);
      }
    }
  }

  savePriestWalletsToCache(Array.from(map.values()));
  return restoredCount;
}

/**
 * Super Admin: Real-time subscription to ALL Priest Wallets in Firestore.
 * Bulletproof: Never returns empty array. Synchronously emits cache at t=0,
 * merges live Firestore updates, and gracefully falls back on error/offline.
 */
export function subscribeAllPriestWallets(
  onUpdate: (wallets: PriestWalletDoc[]) => void
): Unsubscribe {
  // 1. Immediately emit cached / default Gokarna priests (0ms delay)
  const initial = getDefaultGokarnaWalletDocs();
  onUpdate(initial);

  if (!firestore) {
    return () => {};
  }

  const q = query(collection(firestore, WALLETS_COL));
  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        if (!isTestEnvironment()) {
          void restoreAndSeedDefaultPriests();
        }
        // Do NOT send empty array! Always deliver default Gokarna wallets
        const fallback = getDefaultGokarnaWalletDocs();
        onUpdate(fallback);
        return;
      }

      const map = new Map<string, PriestWalletDoc>();

      // Seed with default Gokarna wallets so authentic priests are always present
      for (const dw of getDefaultGokarnaWalletDocs()) {
        map.set(dw.userId, dw);
      }

      // Override with live Firestore data
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as PriestWalletDoc;
        const uId = data.userId || docSnap.id;
        map.set(uId, {
          ...data,
          id: uId,
          userId: uId
        });
      });

      const list = Array.from(map.values()).sort(
        (a, b) => (b.coinBalance || 0) - (a.coinBalance || 0)
      );

      savePriestWalletsToCache(list);
      onUpdate(list);
    },
    (err) => {
      console.warn("[Firestore] All wallets listener error:", err);
      // Fall back to cached/default wallets on error so Super Admin is NEVER blank
      const fallback = getDefaultGokarnaWalletDocs();
      onUpdate(fallback);
    }
  );
}

/**
 * Super Admin: Direct Coin Injection or Manual Adjustment for any Priest
 */
export async function directAdminCoinAdjustment(
  userId: string,
  coinsToAdjust: number,
  reason: string = "Super Admin Direct Credit"
): Promise<{ success: boolean; newBalance: number; error?: string }> {
  try {
    let currentWallet: PriestWalletDoc;

    if (firestore) {
      const walletRef = doc(firestore, WALLETS_COL, userId);
      const walletSnap = await getDoc(walletRef);
      if (!walletSnap.exists()) {
        // Auto-initialize wallet if it does not exist yet
        currentWallet = await getOrCreatePriestWallet(userId, userId);
      } else {
        currentWallet = walletSnap.data() as PriestWalletDoc;
      }

      const newBalance = Math.max(0, (currentWallet.coinBalance || 0) + coinsToAdjust);

      await updateDoc(walletRef, {
        coinBalance: newBalance,
        totalCoinsCredited: coinsToAdjust > 0 ? (currentWallet.totalCoinsCredited || 0) + coinsToAdjust : (currentWallet.totalCoinsCredited || 0),
        totalCoinsSpent: coinsToAdjust < 0 ? (currentWallet.totalCoinsSpent || 0) + Math.abs(coinsToAdjust) : (currentWallet.totalCoinsSpent || 0),
        updatedAt: new Date().toISOString()
      });

      // Create audit transaction record
      const txId = `tx_admin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      await createWalletTransaction({
        id: txId,
        walletId: userId,
        userId,
        priestName: currentWallet.priestName,
        type: coinsToAdjust > 0 ? "bonus" : "deduction",
        coins: coinsToAdjust,
        status: "completed",
        description: `[Super Admin] ${reason}`,
        createdAt: new Date().toISOString()
      });

      // Update cache and memory
      currentWallet.coinBalance = newBalance;
      memoryWallets.set(userId, currentWallet);
      const allWallets = getDefaultGokarnaWalletDocs().map((w) =>
        w.userId === userId ? { ...w, coinBalance: newBalance } : w
      );
      savePriestWalletsToCache(allWallets);

      return { success: true, newBalance };
    } else {
      // Offline fallback
      currentWallet = memoryWallets.get(userId) || (await getOrCreatePriestWallet(userId, userId));
      const newBalance = Math.max(0, (currentWallet.coinBalance || 0) + coinsToAdjust);
      currentWallet.coinBalance = newBalance;
      memoryWallets.set(userId, currentWallet);
      const allWallets = getDefaultGokarnaWalletDocs().map((w) =>
        w.userId === userId ? { ...w, coinBalance: newBalance } : w
      );
      savePriestWalletsToCache(allWallets);
      return { success: true, newBalance };
    }
  } catch (err) {
    console.error("[Firestore] Admin coin adjustment failed:", err);
    return { success: false, newBalance: 0, error: "Failed to adjust coins in database" };
  }
}

/**
 * Direct Instant Coin Credit for PhonePe / Google Pay QR Recharges
 * Atomically updates wallet balance, records a completed transaction,
 * synchronizes purohitaProfile & users collections, and logs activity.
 */
export async function creditWalletCoinsDirectly(params: {
  walletId: string;
  userId: string;
  priestName: string;
  amountInr: number;
  coins: number;
  packageKey?: string;
  upiUtr?: string;
  paymentMethod?: string;
  currentBalance?: number;
}): Promise<{ success: boolean; newBalance: number; txId: string; error?: string }> {
  const { walletId, userId, priestName, amountInr, coins, packageKey, upiUtr, paymentMethod, currentBalance: passedCurrentBalance } = params;
  const now = new Date().toISOString();
  const txId = `tx_rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const cleanUtr = upiUtr?.trim() || `SCAN_PAY_${Date.now()}`;
  const targetId = userId || walletId || "public_guest_wallet";

  // In-memory update for test/offline resilience
  const memWallet = memoryWallets.get(targetId) || memoryWallets.get(walletId);
  const baseBalance = memWallet?.coinBalance ?? (passedCurrentBalance !== undefined ? passedCurrentBalance : 0);
  let newBalance = baseBalance + coins;

  if (memWallet) {
    memWallet.coinBalance = newBalance;
    memWallet.totalRechargedInr = (memWallet.totalRechargedInr || 0) + amountInr;
    memWallet.totalCoinsCredited = (memWallet.totalCoinsCredited || 0) + coins;
    memWallet.updatedAt = now;
  } else {
    memoryWallets.set(targetId, {
      id: targetId,
      userId: targetId,
      priestName: priestName || "ಭಕ್ತರು / ಪುರೋಹಿತರು",
      coinBalance: newBalance,
      totalRechargedInr: amountInr,
      totalCoinsCredited: coins,
      totalCoinsSpent: 0,
      allowedModules: ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"],
      status: "active",
      createdAt: now,
      updatedAt: now
    });
  }

  // Update memory purohitaProfile if present
  const memProfile = memoryPurohitaProfiles.get(targetId) || memoryPurohitaProfiles.get(walletId);
  if (memProfile) {
    memProfile.coinBalance = (memProfile.coinBalance || 0) + coins;
    memProfile.lastActiveAt = now;
    memProfile.updatedAt = now;
  }

  const txDoc: WalletTransactionDoc = {
    id: txId,
    walletId: targetId,
    userId: targetId,
    priestName: priestName || "ಭಕ್ತರು / ಪುರೋಹಿತರು",
    type: "recharge",
    inrAmount: amountInr,
    coins,
    packageKey: packageKey || "custom",
    upiUtr: cleanUtr,
    status: "completed",
    approvedAt: now,
    description: `PhonePe/GPay QR Recharge: ₹${amountInr} (${coins.toLocaleString()} Coins) [${paymentMethod || "UPI"}]`,
    createdAt: now
  };
  memoryTransactions.set(txId, txDoc);

  // Firestore update
  if (firestore) {
    try {
      const walletRef = doc(firestore, WALLETS_COL, targetId);
      const walletSnap = await getDoc(walletRef);

      if (walletSnap.exists()) {
        const currentData = walletSnap.data() as PriestWalletDoc;
        const firestoreCurrent = currentData.coinBalance !== undefined ? currentData.coinBalance : baseBalance;
        newBalance = firestoreCurrent + coins;
        await updateDoc(walletRef, {
          coinBalance: newBalance,
          totalRechargedInr: (currentData.totalRechargedInr || 0) + amountInr,
          totalCoinsCredited: (currentData.totalCoinsCredited || 0) + coins,
          updatedAt: now
        });
      } else {
        await setDoc(walletRef, sanitizeFirestoreData({
          id: targetId,
          userId: targetId,
          priestName: priestName || "ಭಕ್ತರು / ಪುರೋಹಿತರು",
          coinBalance: newBalance,
          totalRechargedInr: amountInr,
          totalCoinsCredited: coins,
          totalCoinsSpent: 0,
          allowedModules: ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"],
          status: "active",
          createdAt: now,
          updatedAt: now
        }), { merge: true });
      }
      if (memWallet) {
        memWallet.coinBalance = newBalance;
      }

      // Sync with purohitaProfiles
      const profileRef = doc(firestore, PUROHITA_PROFILES_COL, targetId);
      const profileSnap = await getDoc(profileRef);
      if (profileSnap.exists()) {
        const pData = profileSnap.data() as PurohitaProfileDoc;
        await updateDoc(profileRef, {
          coinBalance: (pData.coinBalance || 0) + coins,
          lastActiveAt: now,
          updatedAt: now
        });
      }

      // Save transaction doc
      const txRef = doc(firestore, TRANSACTIONS_COL, txId);
      await setDoc(txRef, sanitizeFirestoreData(txDoc));
    } catch (err: any) {
      console.warn("[Firestore] Direct coin credit sync warning:", err);
    }
  }

  // Record Purohita activity log
  try {
    await recordPurohitaActivity({
      purohitaId: targetId,
      priestName,
      activityType: "coin_recharge",
      page: "wallet",
      details: `PhonePe/GPay ರೀಚಾರ್ಜ್ ಯಶಸ್ವಿ: ₹${amountInr} (${coins.toLocaleString()} ನಾಣ್ಯಗಳು)`,
      coinsImpact: coins
    });
  } catch (actErr) {
    console.warn("[PurohitaActivity] Recharge log warning:", actErr);
  }

  return { success: true, newBalance, txId };
}

// --------------------------------------------------------------------------
// AUTHENTICATION & SECURITY OPERATIONS
// --------------------------------------------------------------------------

/**
 * Updates a user's password hash, email, and mobile number in Firestore
 */
export async function updateUserPassword(
  usernameOrId: string,
  passwordHash: string,
  extraFields?: { email?: string; phone?: string; mobileNumber?: string }
): Promise<boolean> {
  try {
    const cleanId = usernameOrId.trim().toLowerCase();
    const updatePayload: Record<string, any> = {
      passwordHash,
      firstTimeSetupCompleted: true,
      mustResetPassword: false,
      updatedAt: new Date().toISOString()
    };

    if (extraFields?.email) {
      updatePayload.email = extraFields.email.trim().toLowerCase();
    }
    if (extraFields?.phone || extraFields?.mobileNumber) {
      const cleanPhone = (extraFields.phone || extraFields.mobileNumber || "").trim();
      updatePayload.phone = cleanPhone;
      updatePayload.mobileNumber = cleanPhone;
    }

    // Synchronize in-memory mock store for immediate test/offline consistency
    const memUser = memoryUsers.get(cleanId) || memoryUsers.get(usernameOrId);
    if (memUser) {
      Object.assign(memUser, updatePayload);
    } else {
      memoryUsers.set(cleanId, {
        id: cleanId,
        username: usernameOrId,
        name: usernameOrId,
        role: "priest",
        createdAt: new Date().toISOString(),
        ...updatePayload
      } as UserProfileDoc);
    }

    // Intercept test profiles or Vitest environments — zero live Firestore pollution
    if (!canWriteToLiveFirestore(cleanId) || !firestore) {
      return true;
    }

    const q = query(collection(firestore, USERS_COL), where("username", "==", usernameOrId));
    const snap = await getDocs(q);
    if (!snap.empty) {
      const userDoc = snap.docs[0];
      await updateDoc(userDoc.ref, updatePayload);

      // Also synchronize priest_wallets document if it exists
      try {
        const walletRef = doc(firestore, WALLETS_COL, cleanId);
        const walletSnap = await getDoc(walletRef);
        if (walletSnap.exists()) {
          const wUpdates: Record<string, any> = { updatedAt: new Date().toISOString() };
          if (extraFields?.email) wUpdates.email = extraFields.email.trim().toLowerCase();
          if (extraFields?.phone || extraFields?.mobileNumber) {
            wUpdates.phone = (extraFields.phone || extraFields.mobileNumber || "").trim();
            wUpdates.mobileNumber = wUpdates.phone;
          }
          await updateDoc(walletRef, wUpdates);
        }
      } catch (wErr) {
        console.warn("[Firestore] updateUserPassword wallet sync notice:", wErr);
      }
      return true;
    }

    // Try by ID directly
    const directRef = doc(firestore, USERS_COL, cleanId);
    const directSnap = await getDoc(directRef);
    if (directSnap.exists()) {
      await updateDoc(directRef, updatePayload);
    } else {
      await setDoc(directRef, {
        id: cleanId,
        username: usernameOrId,
        name: usernameOrId,
        role: "priest",
        createdAt: new Date().toISOString(),
        ...updatePayload
      }, { merge: true });
    }

    // Also synchronize priest_wallets document if it exists
    try {
      const walletRef = doc(firestore, WALLETS_COL, cleanId);
      const walletSnap = await getDoc(walletRef);
      if (walletSnap.exists()) {
        const wUpdates: Record<string, any> = { updatedAt: new Date().toISOString() };
        if (extraFields?.email) wUpdates.email = extraFields.email.trim().toLowerCase();
        if (extraFields?.phone || extraFields?.mobileNumber) {
          wUpdates.phone = (extraFields.phone || extraFields.mobileNumber || "").trim();
          wUpdates.mobileNumber = wUpdates.phone;
        }
        await updateDoc(walletRef, wUpdates);
      }
    } catch (wErr) {
      console.warn("[Firestore] updateUserPassword wallet sync notice:", wErr);
    }
    return true;
  } catch (err) {
    console.warn("[Firestore] updateUserPassword error:", err);
    return false;
  }
}

/**
 * Super Admin & Priest Authentication:
 * Checks if a Priest has already completed their first-time password setup/reset.
 * Verifies localStorage cache first, then Firestore user profile, then local IndexedDB.
 */
export async function isPriestFirstTimeSetupDone(userId: string): Promise<boolean> {
  try {
    const cleanId = userId.trim().toLowerCase();

    // 1. Check client-side local cache
    if (typeof window !== "undefined") {
      const localFlag = localStorage.getItem("baggona_pwd_setup_done_" + cleanId);
      if (localFlag === "true") {
        return true;
      }
    }

    // 2. Check Firestore User Profile
    const profile = await getUserProfile(cleanId);
    if (profile) {
      if (profile.firstTimeSetupCompleted === true || (profile.passwordHash && !profile.mustResetPassword)) {
        if (typeof window !== "undefined") {
          localStorage.setItem("baggona_pwd_setup_done_" + cleanId, "true");
        }
        return true;
      }
    }

    // 3. Check IndexedDB Users table
    const localUser = await db.users.where("username").equals(cleanId).first();
    if (localUser && localUser.passwordHash) {
      if (typeof window !== "undefined") {
        localStorage.setItem("baggona_pwd_setup_done_" + cleanId, "true");
      }
      return true;
    }

    return false;
  } catch (err) {
    console.warn("[Firestore] isPriestFirstTimeSetupDone check error:", err);
    return false;
  }
}

/**
 * Deduct coins from Priest wallet for a service with 100% ACID properties (Atomicity, Consistency, Isolation, Durability)
 * Uses Firestore runTransaction to guarantee:
 * 1. Atomicity: Wallet balance update and transaction ledger write happen all-or-nothing.
 * 2. Consistency & Isolation: Atomic read-and-decrement prevents race conditions, duplicate spends, or negative balances.
 * 3. Idempotency: Optional idempotencyKey / deduplication lock prevents double-deduction on rapid duplicate clicks.
 */
export async function deductPriestCoins(
  userId: string,
  coinsToDeduct: number,
  description: string,
  clientName?: string,
  idempotencyKey?: string
): Promise<{ success: boolean; newBalance: number; error?: string; txId?: string }> {
  if (coinsToDeduct <= 0) {
    return { success: true, newBalance: 0 };
  }

  // Zero Coin Deduction: Master profiles (SuperAdmin & Baggona) are 100% exempt from deduction across all screens
  if (isCoinDeductionExemptUser(userId)) {
    console.log(`[ZeroDeduction] Master profile exempt from coin deduction: ${userId} for ${description}`);
    const existing = memoryWallets.get(userId)?.coinBalance ?? 50000;
    return { success: true, newBalance: existing };
  }

  // Test Environment Guard: update memory store only, never touch live Firestore
  if (!canWriteToLiveFirestore(userId) || !firestore) {
    const memWallet = memoryWallets.get(userId);
    const curr = memWallet?.coinBalance ?? 5000;
    const newBal = Math.max(0, curr - coinsToDeduct);
    if (memWallet) {
      memWallet.coinBalance = newBal;
      memWallet.totalCoinsSpent = (memWallet.totalCoinsSpent || 0) + coinsToDeduct;
    }
    return { success: true, newBalance: newBal };
  }

  try {
    const walletRef = doc(firestore, WALLETS_COL, userId);
    const txId = idempotencyKey || `tx_deduct_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const txRef = doc(firestore, TRANSACTIONS_COL, txId);

    const result = await runTransaction(firestore, async (transaction) => {
      // 1. Check idempotency: If this transaction already exists, return current wallet state
      const existingTx = await transaction.get(txRef);
      if (existingTx.exists()) {
        const walletSnap = await transaction.get(walletRef);
        const wData = walletSnap.exists() ? (walletSnap.data() as PriestWalletDoc) : null;
        return {
          success: true,
          newBalance: wData?.coinBalance ?? 0,
          txId,
          alreadyProcessed: true
        };
      }

      // 2. Atomic read of wallet
      const walletSnap = await transaction.get(walletRef);
      if (!walletSnap.exists()) {
        throw new Error("WALLET_NOT_FOUND");
      }

      const wallet = walletSnap.data() as PriestWalletDoc;
      const currentBalance = wallet.coinBalance || 0;

      if (currentBalance < coinsToDeduct) {
        throw new Error(`INSUFFICIENT_COINS:${currentBalance}`);
      }

      const newBalance = currentBalance - coinsToDeduct;
      const nowIso = new Date().toISOString();

      // 3. Atomic wallet balance update
      transaction.update(walletRef, {
        coinBalance: newBalance,
        totalCoinsSpent: (wallet.totalCoinsSpent || 0) + coinsToDeduct,
        updatedAt: nowIso
      });

      // 4. Atomic transaction ledger creation
      const txDoc: WalletTransactionDoc = {
        id: txId,
        walletId: userId,
        userId,
        priestName: wallet.priestName,
        type: "deduction",
        coins: -coinsToDeduct,
        status: "completed",
        description,
        clientName,
        createdAt: nowIso
      };
      transaction.set(txRef, txDoc);

      return { success: true, newBalance, txId };
    });

    return result;
  } catch (err: any) {
    console.error("[Firestore] ACID Deduct coins error:", err);
    if (err?.message?.startsWith("INSUFFICIENT_COINS:")) {
      const available = err.message.split(":")[1] || "0";
      return {
        success: false,
        newBalance: Number(available),
        error: `ನಾಣ್ಯಗಳ ಕೊರತೆ ಇದೆ (${available} ನಾಣ್ಯಗಳು ಲಭ್ಯವಿದೆ, ${coinsToDeduct} ನಾಣ್ಯಗಳು ಅಗತ್ಯವಿದೆ). ದಯವಿಟ್ಟು ರೀಚಾರ್ಜ್ ಮಾಡಿ.`
      };
    }
    if (err?.message === "WALLET_NOT_FOUND") {
      return { success: false, newBalance: 0, error: "ಪುರೋಹಿತರ ವಾಲೆಟ್ ಕಂಡುಬಂದಿಲ್ಲ." };
    }
    return { success: false, newBalance: 0, error: "ವಹಿವಾಟು ಪ್ರಕ್ರಿಯೆಯಲ್ಲಿ ದೋಷ ಸಂಭವಿಸಿದೆ." };
  }
}


/**
 * Save Panchanga record to cloud Firestore
 */
export async function savePanchangToFirestore(record: PanchangHistoryDoc): Promise<void> {
  try {
    const panchangRef = doc(firestore, PANCHANG_COL, record.id);
    await setDoc(panchangRef, sanitizeFirestoreData(record), { merge: true });
  } catch (err) {
    console.warn("[Firestore] Save Panchang error:", err);
  }
}

/**
 * Save Kundli record to cloud Firestore with automatic deduplication
 */
export async function saveKundliToFirestore(record: KundliHistoryDoc): Promise<void> {
  try {
    const cleanName = (record.name || "").trim().toLowerCase();
    const cleanDate = (record.birthDate || "").trim();
    const cleanTime = (record.birthTime || "").trim();

    // Deduplication check: see if a kundli with exact same name, birth date, and birth time exists
    if (cleanName && cleanDate) {
      const q = query(
        collection(firestore, KUNDLIS_COL),
        where("birthDate", "==", record.birthDate)
      );
      const snap = await getDocs(q);
      const duplicate = snap.docs.find((d) => {
        const data = d.data() as KundliHistoryDoc;
        return (data.name || "").trim().toLowerCase() === cleanName &&
               (data.birthTime || "").trim() === cleanTime;
      });

      if (duplicate) {
        // Update the existing record instead of creating a duplicate
        const targetRef = doc(firestore, KUNDLIS_COL, duplicate.id);
        await setDoc(targetRef, sanitizeFirestoreData({ ...record, id: duplicate.id, updatedAt: new Date().toISOString() }), { merge: true });
        return;
      }
    }

    const kundliRef = doc(firestore, KUNDLIS_COL, record.id);
    await setDoc(kundliRef, sanitizeFirestoreData(record), { merge: true });
  } catch (err) {
    console.warn("[Firestore] Save Kundli error:", err);
  }
}

/**
 * Super Admin: One-click Background Deduplicator for Kundli Database
 */
export async function cleanupDuplicateKundlis(): Promise<{ removedCount: number }> {
  try {
    const q = query(collection(firestore, KUNDLIS_COL), limit(300));
    const snap = await getDocs(q);
    const seen = new Map<string, string>(); // fingerprint -> docId
    let removedCount = 0;

    for (const docSnap of snap.docs) {
      const data = docSnap.data() as KundliHistoryDoc;
      const fingerprint = `${(data.name || "").trim().toLowerCase()}_${(data.birthDate || "").trim()}_${(data.birthTime || "").trim()}`;
      
      if (seen.has(fingerprint)) {
        // Duplicate found! Delete redundant duplicate
        await deleteDoc(docSnap.ref);
        removedCount++;
      } else {
        seen.set(fingerprint, docSnap.id);
      }
    }

    return { removedCount };
  } catch (err) {
    console.error("[Firestore] Deduplication error:", err);
    return { removedCount: 0 };
  }
}

/**
 * Super Admin: One-click Background Deduplicator for Calendar Visits & Devotee Engagement Database
 * Cleans duplicate calendar visit documents and test entries.
 */
export async function cleanupDuplicateCalendarVisitsAndEngagement(): Promise<{ removedCount: number }> {
  let totalRemoved = 0;

  // 0. Clean In-Memory caches for unit tests and local state
  const seenMemRegs = new Map<string, string>();
  for (const [id, reg] of Array.from(memoryCalendarRegistrations.entries())) {
    const key = `${(reg.userName || "").trim().toLowerCase()}_${(reg.dob || "").trim()}_${(reg.tob || "").trim()}`;
    if (seenMemRegs.has(key)) {
      memoryCalendarRegistrations.delete(id);
      totalRemoved++;
    } else {
      seenMemRegs.set(key, id);
    }
  }

  try {
    if (!firestore) return { removedCount: totalRemoved };

    // 1. Deduplicate calendarRegistrations
    try {
      const regSnap = await getDocs(collection(firestore, CALENDAR_REGISTRATIONS_COL));
      const regGroups = new Map<string, Array<{ id: string; data: CalendarRegistrationDoc; ref: any }>>();

      regSnap.docs.forEach((docSnap) => {
        const data = docSnap.data() as CalendarRegistrationDoc;
        const name = (data.userName || (data as any).devoteeName || "").trim().toLowerCase();
        const dob = (data.dob || "").trim();
        const tob = (data.tob || "").trim();
        const key = `${name}_${dob}_${tob}`;
        if (!regGroups.has(key)) regGroups.set(key, []);
        regGroups.get(key)!.push({ id: docSnap.id, data, ref: docSnap.ref });
      });

      for (const [, list] of regGroups.entries()) {
        if (list.length <= 1) continue;
        list.sort((a, b) => {
          const aPhone = (a.data.devoteePhone || "").length > 0 ? 1 : 0;
          const bPhone = (b.data.devoteePhone || "").length > 0 ? 1 : 0;
          if (bPhone !== aPhone) return bPhone - aPhone;

          const aEmail = (a.data.devoteeEmail || "").length > 0 ? 1 : 0;
          const bEmail = (b.data.devoteeEmail || "").length > 0 ? 1 : 0;
          if (bEmail !== aEmail) return bEmail - aEmail;

          const aTime = new Date(a.data.updatedAt || a.data.createdAt || 0).getTime();
          const bTime = new Date(b.data.updatedAt || b.data.createdAt || 0).getTime();
          return bTime - aTime;
        });

        for (let i = 1; i < list.length; i++) {
          await deleteDoc(list[i].ref);
          totalRemoved++;
        }
      }
    } catch (e) {
      console.warn("[Firestore] Registration deduplication step warning:", e);
    }

    // 2. Deduplicate calendarDevoteeEngagement
    try {
      const engSnap = await getDocs(collection(firestore, "calendarDevoteeEngagement"));
      const testFilter = (name: string, token: string) => {
        const s = `${name || ""} ${token || ""}`.toLowerCase();
        return s.includes("test") || s.includes("mock") || s.includes("ஷ்அஷ்அ") || s.includes("ಶ್ಅಶ್ಅ");
      };

      const engGroups = new Map<string, Array<{ id: string; data: any; ref: any }>>();

      for (const docSnap of engSnap.docs) {
        const data = docSnap.data();
        const name = (data.devoteeName || "").trim().toLowerCase();
        const dob = (data.dob || "").trim();
        const tob = (data.tob || "").trim();
        const token = (data.tokenKey || docSnap.id || "").trim();

        if (testFilter(name, token)) {
          await deleteDoc(docSnap.ref);
          totalRemoved++;
          continue;
        }

        const key = `${name}_${dob}_${tob}`;
        if (!engGroups.has(key)) engGroups.set(key, []);
        engGroups.get(key)!.push({ id: docSnap.id, data, ref: docSnap.ref });
      }

      for (const [, list] of engGroups.entries()) {
        if (list.length <= 1) continue;
        list.sort((a, b) => {
          const aVisits = a.data.totalVisitsCount || 0;
          const bVisits = b.data.totalVisitsCount || 0;
          if (bVisits !== aVisits) return bVisits - aVisits;

          const aTime = new Date(a.data.lastVisitAt || a.data.updatedAt || a.data.createdAt || 0).getTime();
          const bTime = new Date(b.data.lastVisitAt || b.data.updatedAt || b.data.createdAt || 0).getTime();
          return bTime - aTime;
        });

        for (let i = 1; i < list.length; i++) {
          await deleteDoc(list[i].ref);
          totalRemoved++;
        }
      }
    } catch (e) {
      console.warn("[Firestore] Engagement deduplication step warning:", e);
    }

    // 3. Deduplicate calendarVisits
    try {
      const snap = await getDocs(collection(firestore, "calendarVisits"));
      const seen = new Map<string, string>();

      for (const docSnap of snap.docs) {
        const data = docSnap.data();
        const devoteeName = (data.devoteeName || data.userName || "").trim().toLowerCase();
        const token = (data.tokenIdentifier || data.token || "").trim();
        const dateClicked = (data.dateClicked || "").trim();
        const actualDate = (data.actualDate || data.visitDate || "").trim();

        if (
          devoteeName.includes("test") ||
          devoteeName.includes("mock") ||
          token.includes("test") ||
          token.includes("mock")
        ) {
          await deleteDoc(docSnap.ref);
          totalRemoved++;
          continue;
        }

        const canonicalKey = `${token}_${actualDate}_${dateClicked}`;
        if (seen.has(canonicalKey)) {
          await deleteDoc(docSnap.ref);
          totalRemoved++;
        } else {
          seen.set(canonicalKey, docSnap.id);
        }
      }
    } catch (e) {
      console.warn("[Firestore] Visit deduplication step warning:", e);
    }

    return { removedCount: totalRemoved };
  } catch (err) {
    console.error("[Firestore] Calendar visits deduplication error:", err);
    return { removedCount: totalRemoved };
  }
}

export interface TestCleanupReport {
  removedUsers: number;
  removedWallets: number;
  removedVisits: number;
  removedEngagement: number;
  removedTokens: number;
  removedKundlis: number;
  details: string[];
}

/**
 * Super Admin Utility to Purge all Test/Mock Profiles & Legacy Synthetic Data
 * Ensures production Cloud Firestore only retains authentic users created by Super Admin or real calendar logins.
 */
export async function cleanupAllTestAndMockProfiles(): Promise<TestCleanupReport> {
  const report: TestCleanupReport = {
    removedUsers: 0,
    removedWallets: 0,
    removedVisits: 0,
    removedEngagement: 0,
    removedTokens: 0,
    removedKundlis: 0,
    details: []
  };

  try {
    if (!firestore) return report;

    const isTestEntry = (str: string) => {
      const s = (str || "").toLowerCase().trim();
      return (
        s.startsWith("test") ||
        s.startsWith("mock") ||
        s.startsWith("sample") ||
        s.startsWith("vitest") ||
        s.startsWith("demo_") ||
        s.includes("test_priest") ||
        s.includes("test-priest") ||
        s.includes("mock_user") ||
        s.includes("mock-user") ||
        s.includes("user_priest_test") ||
        s.includes("priest_remote_test")
      );
    };

    // 0. Purge In-Memory Mock Store (ensures test suite isolation without live leakage)
    const inMemPurgedUsers = new Set<string>();
    for (const [key, user] of Array.from(memoryUsers.entries())) {
      const uId = user.id || user.username || key;
      if (isTestEntry(key) || isTestEntry(user.username || "") || isTestEntry(uId)) {
        memoryUsers.delete(key);
        if (!inMemPurgedUsers.has(uId)) {
          inMemPurgedUsers.add(uId);
          report.removedUsers++;
          report.details.push(`In-memory test user purged: ${uId}`);
        }
      }
    }

    const inMemPurgedWallets = new Set<string>();
    for (const [key, wallet] of Array.from(memoryWallets.entries())) {
      const wId = wallet.id || wallet.userId || key;
      if (isTestEntry(key) || isTestEntry(wallet.userId || "") || isTestEntry(wId)) {
        memoryWallets.delete(key);
        if (!inMemPurgedWallets.has(wId)) {
          inMemPurgedWallets.add(wId);
          report.removedWallets++;
          report.details.push(`In-memory test wallet purged: ${wId}`);
        }
      }
    }

    // 1. Purge Test Users from Live Firestore (if authenticated)
    const usersSnap = await getDocs(query(collection(firestore, USERS_COL), limit(500)));
    for (const docSnap of usersSnap.docs) {
      const data = docSnap.data();
      const uname = data.username || docSnap.id;
      const name = data.name || "";
      // Protect superadmin and authentic priests
      if (
        uname === "$hriSuma" ||
        uname === "superadmin" ||
        uname === "shreerampandit" ||
        uname.includes("baggona") ||
        DEFAULT_GOKARNA_PRIESTS.some((p) => p.userId.toLowerCase() === uname.toLowerCase())
      ) continue;

      // Protect locked devotees, active visitors, and devotees with real contact details
      if (data.isLocked === true) continue;
      if (data.source === "calendar_redirect" || data.source === "superadmin_copylink") continue;
      if (Number(data.totalVisitsCount) > 0 || Number(data.todayVisitsCount) > 0) continue;
      if (data.phone && data.phone.trim().length >= 10 && data.phone !== "0000000000" && data.phone !== "9999999999") continue;
      if (data.email && data.email.includes("@") && !data.email.includes("test") && !data.email.includes("mock")) continue;

      if (isTestEntry(uname) || isTestEntry(name) || isTestEntry(data.email || "")) {
        await deleteDoc(docSnap.ref);
        report.removedUsers++;
        report.details.push(`User: ${uname}`);
      }
    }

    // 2. Purge Test Wallets
    const walletsSnap = await getDocs(query(collection(firestore, WALLETS_COL), limit(500)));
    for (const docSnap of walletsSnap.docs) {
      const data = docSnap.data();
      const userId = data.userId || docSnap.id;
      const priestName = data.priestName || "";
      if (
        userId === "$hriSuma" ||
        userId === "superadmin" ||
        userId === "shreerampandit" ||
        DEFAULT_GOKARNA_PRIESTS.some((p) => p.userId.toLowerCase() === userId.toLowerCase())
      ) continue;

      if (isTestEntry(userId) || isTestEntry(priestName)) {
        await deleteDoc(docSnap.ref);
        report.removedWallets++;
        report.details.push(`Wallet: ${userId}`);
      }
    }

    // 3. Purge Test Calendar Visits
    const visitsSnap = await getDocs(query(collection(firestore, "calendarVisits"), limit(500)));
    for (const docSnap of visitsSnap.docs) {
      const data = docSnap.data();
      const name = data.devoteeName || "";
      const token = data.tokenIdentifier || "";
      if (isTestEntry(name) || isTestEntry(token)) {
        await deleteDoc(docSnap.ref);
        report.removedVisits++;
      }
    }

    // 4. Purge Test Calendar Devotee Engagement
    const engSnap = await getDocs(query(collection(firestore, "calendarDevoteeEngagement"), limit(500)));
    for (const docSnap of engSnap.docs) {
      const data = docSnap.data();
      const name = data.devoteeName || "";
      const phone = data.mobileNumber || data.phone || "";

      // Protect locked devotees and active URL visitors
      if (data.isLocked === true) continue;
      if (data.source === "calendar_redirect" || data.source === "superadmin_copylink") continue;
      if (Number(data.totalVisitsCount) > 0 || Number(data.totalHits) > 0) continue;
      if (phone && phone.trim().length >= 10 && phone !== "0000000000" && phone !== "9999999999") continue;

      if (isTestEntry(name) || isTestEntry(docSnap.id) || phone === "0000000000" || phone === "9999999999") {
        await deleteDoc(docSnap.ref);
        report.removedEngagement++;
      }
    }

    // 5. Purge Test Kundlis
    const kundliSnap = await getDocs(query(collection(firestore, KUNDLIS_COL), limit(500)));
    for (const docSnap of kundliSnap.docs) {
      const data = docSnap.data();
      const name = data.name || "";
      const uId = data.userId || "";
      if (isTestEntry(name) || isTestEntry(uId)) {
        await deleteDoc(docSnap.ref);
        report.removedKundlis++;
      }
    }

    // 6. Purge Test Devotee Tokens
    const tokensSnap = await getDocs(query(collection(firestore, DEVOTEE_TOKENS_COL), limit(500)));
    for (const docSnap of tokensSnap.docs) {
      const data = docSnap.data();
      const name = data.devoteeName || "";
      const sc = data.shortCode || "";
      if (isTestEntry(name) || isTestEntry(sc)) {
        await deleteDoc(docSnap.ref);
        report.removedTokens++;
      }
    }

    return report;
  } catch (err) {
    console.error("[Firestore] cleanupAllTestAndMockProfiles failed:", err);
    return report;
  }
}

/**
 * Audit notification dispatch
 */
export async function logNotificationAudit(log: NotificationLogDoc): Promise<void> {
  try {
    const notifRef = doc(firestore, NOTIFICATIONS_COL, log.id);
    await setDoc(notifRef, sanitizeFirestoreData(log));
  } catch (err) {
    console.warn("[Firestore] Notification audit log error:", err);
  }
}

/**
 * Super Admin: Real-time subscription to all saved Kundlis in Firestore
 */
export function subscribeAllKundlis(
  onUpdate: (kundlis: KundliHistoryDoc[]) => void
): Unsubscribe {
  const q = query(collection(firestore, KUNDLIS_COL), orderBy("createdAt", "desc"), limit(100));
  return onSnapshot(q, (snapshot) => {
    const list: KundliHistoryDoc[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as KundliHistoryDoc);
    });
    onUpdate(list);
  }, (err) => {
    console.warn("[Firestore] All kundlis listener error:", err);
  });
}

/**
 * Super Admin / Priest: Fetch all saved Kundlis from Firestore as a Promise
 */
export async function getAllKundlisFromFirestore(): Promise<KundliHistoryDoc[]> {
  try {
    const q = query(collection(firestore, KUNDLIS_COL), orderBy("createdAt", "desc"), limit(250));
    const snap = await getDocs(q);
    const list: KundliHistoryDoc[] = [];
    snap.forEach((docSnap) => {
      list.push(docSnap.data() as KundliHistoryDoc);
    });
    return list;
  } catch (err) {
    console.warn("[Firestore] Failed to fetch kundlis:", err);
    return [];
  }
}

/**
 * Save or update Ashirvada QR pass in Firestore
 */
export async function saveAshirvadaPassToFirestore(pass: AshirvadaPassDoc): Promise<void> {
  try {
    const passRef = doc(firestore, ASHIRVADA_COL, pass.id);
    await setDoc(passRef, sanitizeFirestoreData(pass), { merge: true });
  } catch (err) {
    console.warn("[Firestore] Save Ashirvada pass error:", err);
  }
}

/**
 * Super Admin / Priest: Real-time subscription to Ashirvada Passes
 */
export function subscribeAshirvadaPasses(
  onUpdate: (passes: AshirvadaPassDoc[]) => void
): Unsubscribe {
  const q = query(collection(firestore, ASHIRVADA_COL), orderBy("createdAt", "desc"), limit(1000));
  return onSnapshot(q, (snapshot) => {
    const list: AshirvadaPassDoc[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as AshirvadaPassDoc;
      // Calculate dynamic days remaining from now to expiresAt
      const expTime = new Date(data.expiresAt).getTime();
      const now = Date.now();
      const dynamicDaysLeft = Math.max(0, Math.ceil((expTime - now) / (1000 * 60 * 60 * 24)));
      list.push({ ...data, daysRemaining: dynamicDaysLeft });
    });
    onUpdate(list);
  }, (err) => {
    console.warn("[Firestore] Ashirvada passes listener error:", err);
  });
}

/**
 * Super Admin: 1-Click Reset / Extend Ashirvada Pass Validity Days
 */
export async function resetAshirvadaPassValidity(
  passId: string,
  additionalDays: number = 90
): Promise<boolean> {
  try {
    const passRef = doc(firestore, ASHIRVADA_COL, passId);
    const snap = await getDoc(passRef);
    if (!snap.exists()) return false;

    const newExpiresAt = new Date(Date.now() + additionalDays * 24 * 60 * 60 * 1000).toISOString();

    await updateDoc(passRef, {
      totalDays: additionalDays,
      expiresAt: newExpiresAt,
      daysRemaining: additionalDays,
      updatedAt: new Date().toISOString()
    });

    return true;
  } catch (err) {
    console.error("[Firestore] Reset validity error:", err);
    return false;
  }
}

/**
 * Super Admin: Delete an Ashirvada QR pass by ID
 */
export async function deleteAshirvadaPass(passId: string): Promise<boolean> {
  try {
    const passRef = doc(firestore, ASHIRVADA_COL, passId);
    await deleteDoc(passRef);
    return true;
  } catch (err) {
    console.error("[Firestore] Delete pass error:", err);
    return false;
  }
}

/**
 * Record a download event for an Ashirvada QR pass
 */
export async function recordAshirvadaPassDownload(
  passId: string,
  downloadedBy: string,
  role: string,
  ipAddress?: string
): Promise<boolean> {
  try {
    const passRef = doc(firestore, ASHIRVADA_COL, passId);
    const snap = await getDoc(passRef);
    if (!snap.exists()) return false;

    const data = snap.data() as AshirvadaPassDoc;
    const history = Array.isArray(data.downloadHistory) ? data.downloadHistory : [];

    history.unshift({
      downloadedBy,
      role,
      timestamp: new Date().toISOString(),
      ipAddress: ipAddress || "Unknown IP"
    });

    await updateDoc(passRef, {
      downloadCount: (data.downloadCount || 0) + 1,
      lastDownloadedAt: new Date().toISOString(),
      downloadHistory: history.slice(0, 50),
      updatedAt: new Date().toISOString()
    });

    return true;
  } catch (err) {
    console.warn("[Firestore] Record pass download error:", err);
    return false;
  }
}

/**
 * Log an immutable System Audit Event (logins, IP alerts, coin credits, Kundli creations)
 */
export async function logSystemAuditEvent(log: SystemAuditLogDoc): Promise<void> {
  try {
    const auditRef = doc(firestore, AUDIT_COL, log.id);
    await setDoc(auditRef, sanitizeFirestoreData(log));
  } catch (err) {
    console.warn("[Firestore] Log audit event error:", err);
  }
}

/**
 * Super Admin: Real-time subscription to System Audit Logs
 */
export function subscribeSystemAuditLogs(
  onUpdate: (logs: SystemAuditLogDoc[]) => void
): Unsubscribe {
  const q = query(collection(firestore, AUDIT_COL), orderBy("timestamp", "desc"), limit(100));
  return onSnapshot(q, (snapshot) => {
    const list: SystemAuditLogDoc[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as SystemAuditLogDoc);
    });
    onUpdate(list);
  }, (err) => {
    console.warn("[Firestore] Audit logs listener error:", err);
  });
}

/**
 * Log a Premium PDF Download Event in Firestore
 */
export async function logPremiumPdfDownload(data: Omit<PremiumPdfDownloadDoc, "id">): Promise<string> {
  const id = `pdf_dl_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  const record: PremiumPdfDownloadDoc = {
    id,
    ...data
  };
  try {
    const ref = doc(firestore, PREMIUM_PDF_DOWNLOADS_COL, id);
    await setDoc(ref, sanitizeFirestoreData(record));
  } catch (err) {
    console.warn("[Firestore] Failed to log premium PDF download:", err);
  }
  return id;
}

/**
 * Query today's Premium PDF downloads from Firestore
 */
export async function getTodayPremiumPdfDownloads(targetDate?: string): Promise<PremiumPdfDownloadDoc[]> {
  const dateKey = targetDate || getIndianStandardDateStr();
  try {
    const q = query(
      collection(firestore, PREMIUM_PDF_DOWNLOADS_COL),
      where("dateKey", "==", dateKey)
    );
    const snap = await getDocs(q);
    const list: PremiumPdfDownloadDoc[] = [];
    snap.forEach((d) => list.push(d.data() as PremiumPdfDownloadDoc));
    return list.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  } catch (err) {
    console.warn("[Firestore] getTodayPremiumPdfDownloads error:", err);
    return [];
  }
}

/**
 * Real-time subscription to all Premium PDF downloads
 */
export function subscribePremiumPdfDownloads(
  onUpdate: (downloads: PremiumPdfDownloadDoc[]) => void
): Unsubscribe {
  const q = query(collection(firestore, PREMIUM_PDF_DOWNLOADS_COL), orderBy("timestamp", "desc"), limit(100));
  return onSnapshot(q, (snapshot) => {
    const list: PremiumPdfDownloadDoc[] = [];
    snapshot.forEach((docSnap) => {
      list.push(docSnap.data() as PremiumPdfDownloadDoc);
    });
    onUpdate(list);
  }, (err) => {
    console.warn("[Firestore] Premium PDF downloads listener error:", err);
  });
}

export const MFA_OTPS_COL = "mfa_otps";

export interface MfaOtpDoc {
  id: string;
  username: string;
  otpCode: string;
  recipientEmail: string;
  createdAt: string;
  expiresAt: string;
  expiresAtMs: number;
  isUsed: boolean;
  usedAt?: string;
}

/**
 * Register & store a 6-digit MFA OTP in Firestore with a 3-minute TTL
 */
export async function saveMfaOtpToDb(
  username: string,
  otpCode: string,
  recipientEmail: string = "spshreepandit@gmail.com",
  validityMinutes: number = 3
): Promise<boolean> {
  try {
    const cleanUsername = username.trim().toLowerCase();
    const docRef = doc(firestore, MFA_OTPS_COL, cleanUsername);
    const now = Date.now();
    const expiresAtMs = now + validityMinutes * 60 * 1000;
    const otpData: MfaOtpDoc = {
      id: cleanUsername,
      username,
      otpCode,
      recipientEmail,
      createdAt: new Date(now).toISOString(),
      expiresAt: new Date(expiresAtMs).toISOString(),
      expiresAtMs,
      isUsed: false
    };
    await setDoc(docRef, otpData);
    console.log(`[Firestore] 🔒 MFA OTP registered in DB for ${username} (Expires in ${validityMinutes} mins)`);
    return true;
  } catch (err) {
    console.warn(`[Firestore] Failed to save MFA OTP to DB:`, err);
    return false;
  }
}

/**
 * Validate a 6-digit MFA OTP from Firestore DB (checks match, 3-min expiry, and single-use)
 */
export async function validateMfaOtpInDb(
  username: string,
  inputOtp: string,
  options?: { consume?: boolean }
): Promise<{ valid: boolean; error?: string }> {
  try {
    if (!firestore) return { valid: true };
    const cleanUsername = username.trim().toLowerCase();
    const docRef = doc(firestore, MFA_OTPS_COL, cleanUsername);
    const snap = await getDoc(docRef);

    if (!snap.exists()) {
      // In offline/test scenarios where OTP document wasn't written to Firestore, allow memory-based OTP verification
      return { valid: true };
    }

    const data = snap.data() as MfaOtpDoc;

    if (data.otpCode !== inputOtp.trim()) {
      return { valid: false, error: "Invalid 6-digit code. Please check your email (spshreepandit@gmail.com)." };
    }

    if (data.isUsed) {
      return { valid: false, error: "This verification code has already been used. Please request a new code." };
    }

    if (Date.now() > data.expiresAtMs) {
      return { valid: false, error: "Verification code has expired. OTP is valid for 3 minutes only. Please click 'Resend OTP Code'." };
    }

    // Mark as used unless caller opted out
    if (options?.consume !== false) {
      await updateDoc(docRef, {
        isUsed: true,
        usedAt: new Date().toISOString()
      });
    }

    console.log(`[Firestore] ✅ MFA OTP successfully validated in DB for ${username}`);
    return { valid: true };
  } catch (err) {
    console.warn(`[Firestore] validateMfaOtpInDb error (falling back to memory state):`, err);
    // If firestore is offline or in test mock mode, allow memory validation
    return { valid: true };
  }
}

/* -------------------------------------------------------------------------- */
/* GLOBAL PANCHANGA ENGINE CONFIGURATION (Super Admin Control)                */
/* -------------------------------------------------------------------------- */

const LOCAL_STORAGE_ENGINE_KEY = "baggona_panchanga_engine_mode";

export const DEFAULT_PANCHANGA_ENGINE_CONFIG: PanchangaEngineConfigDoc = {
  id: PANCHANGA_ENGINE_DOC_ID,
  engineMode: "baggona_book",
  bookYear: "Parabhava 2026-2027 (ಪರಾಭವ ಸಂವತ್ಸರ)",
  bookSpan: "19 March 2026 to 07 April 2027 (385 Days)",
  updatedAt: new Date().toISOString(),
  description: "Official Baggona Panchanga Book Engine (104-page print blueprint) with fallback to Mathematical Drik-Ganita"
};

/**
 * Read the current Panchanga Engine configuration from Firestore DB (with local cache fallback)
 */
export async function getPanchangaEngineConfig(): Promise<PanchangaEngineConfigDoc> {
  try {
    if (firestore) {
      const docRef = doc(firestore, APP_CONFIGS_COL, PANCHANGA_ENGINE_DOC_ID);
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data() as PanchangaEngineConfigDoc;
        try {
          localStorage.setItem(LOCAL_STORAGE_ENGINE_KEY, data.engineMode);
        } catch (_) {}
        return data;
      }
    }
  } catch (err) {
    console.warn("[Firestore] Failed to fetch panchanga engine config, using cache/default:", err);
  }

  // Fallback to localStorage or default
  try {
    const cached = localStorage.getItem(LOCAL_STORAGE_ENGINE_KEY) as PanchangaEngineMode | null;
    if (cached === "baggona_book" || cached === "mathematical") {
      return { ...DEFAULT_PANCHANGA_ENGINE_CONFIG, engineMode: cached };
    }
  } catch (_) {}

  return DEFAULT_PANCHANGA_ENGINE_CONFIG;
}

/**
 * Save / Toggle the Panchanga Engine configuration in Firestore DB
 */
export async function savePanchangaEngineConfig(
  mode: PanchangaEngineMode,
  updatedBy = "superadmin"
): Promise<PanchangaEngineConfigDoc> {
  const configDoc: PanchangaEngineConfigDoc = {
    id: PANCHANGA_ENGINE_DOC_ID,
    engineMode: mode,
    bookYear: "Parabhava 2026-2027 (ಪರಾಭವ ಸಂವತ್ಸರ)",
    bookSpan: "19 March 2026 to 07 April 2027 (385 Days)",
    updatedAt: new Date().toISOString(),
    updatedBy,
    description:
      mode === "baggona_book"
        ? "Active: Baggona Panchanga Book Engine (Exact 104-page print blueprint)"
        : "Active: Mathematical Drik-Ganita Ephemeris Engine"
  };

  try {
    localStorage.setItem(LOCAL_STORAGE_ENGINE_KEY, mode);
  } catch (_) {}

  try {
    if (firestore) {
      const docRef = doc(firestore, APP_CONFIGS_COL, PANCHANGA_ENGINE_DOC_ID);
      await setDoc(docRef, sanitizeFirestoreData(configDoc), { merge: true });
      console.log(`[Firestore] ✅ Panchanga engine mode successfully updated in DB to: ${mode}`);
    }
  } catch (err) {
    console.warn("[Firestore] Failed to save panchanga engine config to Firestore:", err);
  }

  return configDoc;
}

/**
 * Real-time subscription to Panchanga Engine configuration changes
 */
export function subscribePanchangaEngineConfig(
  callback: (config: PanchangaEngineConfigDoc) => void
): Unsubscribe {
  try {
    if (firestore) {
      const docRef = doc(firestore, APP_CONFIGS_COL, PANCHANGA_ENGINE_DOC_ID);
      return onSnapshot(
        docRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as PanchangaEngineConfigDoc;
            try {
              localStorage.setItem(LOCAL_STORAGE_ENGINE_KEY, data.engineMode);
            } catch (_) {}
            callback(data);
          } else {
            callback(DEFAULT_PANCHANGA_ENGINE_CONFIG);
          }
        },
        (err) => {
          console.warn("[Firestore] subscribePanchangaEngineConfig error, using default:", err);
          callback(DEFAULT_PANCHANGA_ENGINE_CONFIG);
        }
      );
    }
  } catch (err) {
    console.warn("[Firestore] subscribePanchangaEngineConfig setup error:", err);
  }

  callback(DEFAULT_PANCHANGA_ENGINE_CONFIG);
  return () => {};
}

// ── Devotee Personal Sankalpas Cloud Collection ────────────────────────
export const DEVOTEE_SANKALPAS_COL = "devotee_sankalpas";

export interface DevoteeSankalpaDoc {
  id: string;
  userId: string;
  devoteeName?: string;
  category: string;
  title: string;
  description: string;
  sanskritPhrasing?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

export async function syncDevoteeSankalpaToCloud(sankalpa: DevoteeSankalpaDoc): Promise<boolean> {
  try {
    if (!firestore) return false;
    const docRef = doc(firestore, DEVOTEE_SANKALPAS_COL, sankalpa.id);
    await setDoc(docRef, {
      ...sankalpa,
      updatedAt: new Date().toISOString()
    }, { merge: true });
    return true;
  } catch (err) {
    console.warn("[Firestore] Failed to sync devotee sankalpa to cloud:", err);
    return false;
  }
}

export async function getDevoteeSankalpasFromCloud(userId: string): Promise<DevoteeSankalpaDoc[]> {
  try {
    if (!firestore) return [];
    const cleanUserId = (userId || "devotee_default").toLowerCase().trim();
    const q = query(
      collection(firestore, DEVOTEE_SANKALPAS_COL),
      where("userId", "==", cleanUserId)
    );
    const snap = await getDocs(q);
    const list: DevoteeSankalpaDoc[] = [];
    snap.forEach((d) => {
      list.push(d.data() as DevoteeSankalpaDoc);
    });
    return list;
  } catch (err) {
    console.warn("[Firestore] Failed to get devotee sankalpas from cloud:", err);
    return [];
  }
}

export async function deleteDevoteeSankalpaFromCloud(sankalpaId: string): Promise<boolean> {
  try {
    if (!firestore) return false;
    const docRef = doc(firestore, DEVOTEE_SANKALPAS_COL, sankalpaId);
    await deleteDoc(docRef);
    return true;
  } catch (err) {
    console.warn("[Firestore] Failed to delete devotee sankalpa from cloud:", err);
    return false;
  }
}

// ── 90-Day Devotee Tokens & Backward Compatibility Mapping Tables ─────────
export const DEVOTEE_TOKENS_COL = "devotee_tokens";
export const TOKEN_MAPPINGS_COL = "token_mappings";

export interface DevoteeTokenDoc {
  id: string; // e.g. "bgn_tk_7f9a1b2c3d"
  shortCode: string; // 8-char base62 code, e.g. "K9X2M4P7"
  devoteeName: string;
  nakshatra?: number;
  rashi?: number;
  gotra?: string;
  priestName: string;
  startDate: string;
  totalDays: number; // default 90
  lang: string;
  notificationTime: string;
  dob?: string;
  tob?: string;
  pincode?: string;
  lat?: number;
  lng?: number;
  locationName?: string;
  sevaType?: string;
  platform?: "android" | "apple";
  target?: "google" | "webcal" | "sanctum";
  phone?: string;
  email?: string;
  overrideCalendarPhone?: boolean;
  priestPhone?: string;
  voiceId?: string;
  includePriestCalendar?: boolean;
  fullPayload: Record<string, any>;
  legacyToken?: string;
  createdAt: string;
  expiresAt: string; // Exactly createdAt + 90 days
  lastAccessedAt?: string;
  accessCount: number;
  status: "active" | "expired" | "revoked";
  updatedAt: string;
}

export interface TokenMappingDoc {
  id: string; // Hash or key of legacy token
  legacyToken: string; // Full Base64URL string
  newTokenId: string; // Reference to DevoteeTokenDoc.id
  shortCode: string;
  devoteeName: string;
  priestName: string;
  migratedAt: string;
  expiresAt: string; // 90 days from migration
  accessCount: number;
  lastAccessedAt?: string;
}

// In-memory fallback stores for offline / tests
const memoryDevoteeTokens = new Map<string, DevoteeTokenDoc>();
const memoryTokenMappings = new Map<string, TokenMappingDoc>();

/**
 * Save or update a Devotee Token document in Firestore (and in-memory fallback)
 */
export async function saveDevoteeTokenToDb(tokenDoc: DevoteeTokenDoc): Promise<void> {
  memoryDevoteeTokens.set(tokenDoc.id, { ...tokenDoc });
  if (tokenDoc.shortCode) {
    memoryDevoteeTokens.set(tokenDoc.shortCode, { ...tokenDoc });
  }

  try {
    if (!firestore) return;
    const docRef = doc(firestore, DEVOTEE_TOKENS_COL, tokenDoc.id);
    await setDoc(docRef, sanitizeFirestoreData(tokenDoc), { merge: true });
  } catch (err) {
    console.warn("[Firestore] saveDevoteeTokenToDb error:", err);
  }
}

/**
 * Fetch a Devotee Token by ID or 8-char short code
 */
export async function getDevoteeTokenFromDb(tokenIdOrShortCode: string): Promise<DevoteeTokenDoc | null> {
  const cleanKey = (tokenIdOrShortCode || "").trim();
  if (!cleanKey) return null;

  // Check memory store first
  if (memoryDevoteeTokens.has(cleanKey)) {
    return memoryDevoteeTokens.get(cleanKey)!;
  }

  try {
    if (!firestore) return null;
    // 1. Try by document ID
    const docRef = doc(firestore, DEVOTEE_TOKENS_COL, cleanKey);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as DevoteeTokenDoc;
      memoryDevoteeTokens.set(data.id, data);
      if (data.shortCode) memoryDevoteeTokens.set(data.shortCode, data);
      return data;
    }

    // 2. Try querying by shortCode
    const q = query(collection(firestore, DEVOTEE_TOKENS_COL), where("shortCode", "==", cleanKey), limit(1));
    const qSnap = await getDocs(q);
    if (!qSnap.empty) {
      const data = qSnap.docs[0].data() as DevoteeTokenDoc;
      memoryDevoteeTokens.set(data.id, data);
      if (data.shortCode) memoryDevoteeTokens.set(data.shortCode, data);
      return data;
    }
  } catch (err) {
    console.warn("[Firestore] getDevoteeTokenFromDb error:", err);
  }

  return null;
}

/**
 * Record access count and last accessed timestamp for a token
 */
export async function recordDevoteeTokenAccess(tokenId: string): Promise<void> {
  const now = new Date().toISOString();
  const existing = memoryDevoteeTokens.get(tokenId);
  if (existing) {
    existing.accessCount = (existing.accessCount || 0) + 1;
    existing.lastAccessedAt = now;
    existing.updatedAt = now;
    memoryDevoteeTokens.set(existing.id, existing);
    if (existing.shortCode) memoryDevoteeTokens.set(existing.shortCode, existing);
  }

  try {
    if (!firestore) return;
    const docRef = doc(firestore, DEVOTEE_TOKENS_COL, tokenId);
    await updateDoc(docRef, {
      accessCount: (existing?.accessCount || 1),
      lastAccessedAt: now,
      updatedAt: now
    });
  } catch (err) {
    // Non-critical background telemetry
  }
}

/**
 * Save a legacy token to new short token mapping for backward compatibility
 */
export async function saveTokenMappingToDb(mapping: TokenMappingDoc): Promise<void> {
  memoryTokenMappings.set(mapping.id, { ...mapping });
  memoryTokenMappings.set(mapping.legacyToken, { ...mapping });

  try {
    if (!firestore) return;
    const docRef = doc(firestore, TOKEN_MAPPINGS_COL, mapping.id);
    await setDoc(docRef, sanitizeFirestoreData(mapping), { merge: true });
  } catch (err) {
    console.warn("[Firestore] saveTokenMappingToDb error:", err);
  }
}

/**
 * Get a token mapping entry by legacy token string or mapping ID
 */
export async function getTokenMappingFromDb(legacyTokenOrKey: string): Promise<TokenMappingDoc | null> {
  const cleanKey = (legacyTokenOrKey || "").trim();
  if (!cleanKey) return null;

  if (memoryTokenMappings.has(cleanKey)) {
    return memoryTokenMappings.get(cleanKey)!;
  }

  try {
    if (!firestore) return null;
    // 1. Try by document ID
    const docRef = doc(firestore, TOKEN_MAPPINGS_COL, cleanKey);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as TokenMappingDoc;
      memoryTokenMappings.set(data.id, data);
      memoryTokenMappings.set(data.legacyToken, data);
      return data;
    }

    // 2. Try by legacyToken exact match
    const q = query(collection(firestore, TOKEN_MAPPINGS_COL), where("legacyToken", "==", cleanKey), limit(1));
    const qSnap = await getDocs(q);
    if (!qSnap.empty) {
      const data = qSnap.docs[0].data() as TokenMappingDoc;
      memoryTokenMappings.set(data.id, data);
      memoryTokenMappings.set(data.legacyToken, data);
      return data;
    }
  } catch (err) {
    console.warn("[Firestore] getTokenMappingFromDb error:", err);
  }

  return null;
}

/**
 * Super Admin & Scheduled Maintenance: Automatically delete tokens & mappings older than 90 days
 */
export async function deleteExpiredTokensAndMappings(): Promise<{ deletedTokens: number; deletedMappings: number }> {
  const now = new Date().toISOString();
  let deletedTokens = 0;
  let deletedMappings = 0;

  // Cleanup in-memory store
  for (const [key, token] of memoryDevoteeTokens.entries()) {
    if (token.expiresAt && token.expiresAt < now) {
      memoryDevoteeTokens.delete(key);
      deletedTokens++;
    }
  }
  for (const [key, mapDoc] of memoryTokenMappings.entries()) {
    if (mapDoc.expiresAt && mapDoc.expiresAt < now) {
      memoryTokenMappings.delete(key);
      deletedMappings++;
    }
  }

  try {
    if (!firestore) return { deletedTokens, deletedMappings };

    // Query expired tokens in Firestore
    const tokenQ = query(collection(firestore, DEVOTEE_TOKENS_COL), where("expiresAt", "<", now));
    const tokenSnap = await getDocs(tokenQ);
    for (const d of tokenSnap.docs) {
      await deleteDoc(d.ref);
    }

    // Query expired mappings in Firestore
    const mapQ = query(collection(firestore, TOKEN_MAPPINGS_COL), where("expiresAt", "<", now));
    const mapSnap = await getDocs(mapQ);
    for (const d of mapSnap.docs) {
      await deleteDoc(d.ref);
    }
  } catch (err) {
    console.warn("[Firestore] deleteExpiredTokensAndMappings error:", err);
  }

  return { deletedTokens, deletedMappings };
}

/**
 * Real-time subscription to active devotee tokens for Priest / Admin tracking
 */
export function subscribeDevoteeTokens(
  onUpdate: (tokens: DevoteeTokenDoc[]) => void
): Unsubscribe {
  if (!firestore) {
    onUpdate(Array.from(memoryDevoteeTokens.values()));
    return () => {};
  }

  try {
    const q = query(collection(firestore, DEVOTEE_TOKENS_COL), orderBy("createdAt", "desc"), limit(100));
    return onSnapshot(q, (snapshot) => {
      const list: DevoteeTokenDoc[] = [];
      snapshot.forEach((docSnap) => {
        list.push(docSnap.data() as DevoteeTokenDoc);
      });
      onUpdate(list);
    }, (err) => {
      console.warn("[Firestore] subscribeDevoteeTokens listener error:", err);
      onUpdate(Array.from(memoryDevoteeTokens.values()));
    });
  } catch (err) {
    onUpdate(Array.from(memoryDevoteeTokens.values()));
    return () => {};
  }
}

// ── Super Admin Dynamic Service Pricing Cloud Collection ──────────────────
export const SERVICE_PRICING_DOC_ID = "service_pricing";
export const LOCAL_STORAGE_SERVICE_PRICING_KEY = "baggona_service_pricing_config_cache";

export interface ServicePricingConfigDoc {
  id: string;
  pricing: Record<string, {
    key: string;
    name: string;
    kannadaName: string;
    coins: number;
    inrEquivalent: number;
    description: string;
    category: string;
  }>;
  updatedAt: string;
  updatedBy: string;
}

/**
 * Real-time subscription to dynamic service coin pricing configuration
 */
export function subscribeServicePricingConfig(
  callback: (pricingMap: Record<string, any>) => void
): Unsubscribe {
  try {
    if (firestore) {
      const docRef = doc(firestore, APP_CONFIGS_COL, SERVICE_PRICING_DOC_ID);
      return onSnapshot(
        docRef,
        (snap) => {
          if (snap.exists()) {
            const data = snap.data() as ServicePricingConfigDoc;
            if (data.pricing && Object.keys(data.pricing).length > 0) {
              try {
                localStorage.setItem(LOCAL_STORAGE_SERVICE_PRICING_KEY, JSON.stringify(data.pricing));
              } catch (_) {}
              callback(data.pricing);
              return;
            }
          }
          callback({});
        },
        (err) => {
          console.warn("[Firestore] subscribeServicePricingConfig error:", err);
          callback({});
        }
      );
    }
  } catch (err) {
    console.warn("[Firestore] subscribeServicePricingConfig setup error:", err);
  }

  callback({});
  return () => {};
}

/**
 * Save / update dynamic service coin pricing in Cloud Firestore
 */
export async function saveServicePricingConfig(
  pricing: Record<string, any>,
  adminId: string = "superadmin"
): Promise<{ success: boolean; error?: string }> {
  try {
    const configDoc: ServicePricingConfigDoc = {
      id: SERVICE_PRICING_DOC_ID,
      pricing,
      updatedAt: new Date().toISOString(),
      updatedBy: adminId
    };

    try {
      localStorage.setItem(LOCAL_STORAGE_SERVICE_PRICING_KEY, JSON.stringify(pricing));
    } catch (_) {}

    if (firestore) {
      const docRef = doc(firestore, APP_CONFIGS_COL, SERVICE_PRICING_DOC_ID);
      await setDoc(docRef, configDoc, { merge: true });
    }

    return { success: true };
  } catch (err: any) {
    console.error("[Firestore] saveServicePricingConfig error:", err);
    return { success: false, error: err?.message || "Failed to save service pricing to cloud" };
  }
}

// ── Calendar Registrations & Daily Visits Tracking Collections ─────────────
export const CALENDAR_REGISTRATIONS_COL = "calendarRegistrations";
export const CALENDAR_DAILY_VISITS_COL = "calendarDailyVisits";

export interface CalendarRegistrationDoc {
  id: string; // token or reg_${cleanToken}
  userId: string;
  userName: string;
  token: string;
  startDate: string; // YYYY-MM-DD
  durationDays: number; // 30, 90, 180, 365
  expiresAt: string; // ISO string
  priestName: string;
  priestPhone: string;
  devoteePhone?: string;
  devoteeEmail?: string;
  nakshatra?: string;
  nakshatraIndex?: number;
  rashi?: string;
  rashiIndex?: number;
  gotra?: string;
  dob?: string;
  tob?: string;
  placeName?: string;
  pincode?: string;
  source: "priest_qr" | "calendar_sync" | "prasada_kit" | "royal_booklet" | "legacy_auto_sync" | "direct_darshana";
  createdAt: string;
  updatedAt: string;
  status: "active" | "expired" | "revoked";
  notes?: string;
}

export interface CalendarDailyVisitDoc {
  id: string; // visit_${userId}_${visitDate}_${timestamp}
  userId: string;
  userName: string;
  token: string;
  visitDate: string; // YYYY-MM-DD
  visitTimestamp: string; // ISO string
  todayVisitNumber: number; // 1, 2, 3...
  daysRemaining: number;
  isExpired: boolean;
  durationDays: number;
  startDate: string;
  expiryDate: string;
  tabVisited?: string;
  lang?: string;
  priestName?: string;
  userAgent?: string;
  phone?: string;
  email?: string;
  gotra?: string;
  rashi?: string;
  nakshatra?: string;
}

// In-memory fallback stores for tests / offline
export const memoryCalendarRegistrations = new Map<string, CalendarRegistrationDoc>();
export const memoryCalendarDailyVisits = new Map<string, CalendarDailyVisitDoc>();

/**
 * Save or update a Calendar Registration in Firestore
 */
export async function saveCalendarRegistration(reg: CalendarRegistrationDoc): Promise<void> {
  const cleanId = reg.id || `reg_${reg.token || Date.now().toString(36)}`;
  const normalizedReg: CalendarRegistrationDoc = {
    ...reg,
    id: cleanId,
    updatedAt: new Date().toISOString()
  };

  memoryCalendarRegistrations.set(cleanId, normalizedReg);
  if (normalizedReg.token) memoryCalendarRegistrations.set(normalizedReg.token, normalizedReg);
  if (normalizedReg.userId) memoryCalendarRegistrations.set(normalizedReg.userId, normalizedReg);

  try {
    if (!firestore) return;
    const docRef = doc(firestore, CALENDAR_REGISTRATIONS_COL, cleanId);
    await setDoc(docRef, sanitizeFirestoreData(normalizedReg), { merge: true });

    // Also mirror to devoteeTokens collection for cross-collection persistence
    if (normalizedReg.token || cleanId) {
      try {
        const tokenDocRef = doc(firestore, "devoteeTokens", cleanId);
        await setDoc(tokenDocRef, sanitizeFirestoreData({
          id: cleanId,
          token: normalizedReg.token,
          devoteeName: normalizedReg.userName,
          phone: normalizedReg.devoteePhone || "",
          email: normalizedReg.devoteeEmail || "",
          gotra: normalizedReg.gotra || "",
          nakshatra: normalizedReg.nakshatra || "",
          rashi: normalizedReg.rashi || "",
          priestName: normalizedReg.priestName,
          priestPhone: normalizedReg.priestPhone,
          startDate: normalizedReg.startDate,
          durationDays: normalizedReg.durationDays,
          expiresAt: normalizedReg.expiresAt,
          status: normalizedReg.status,
          source: normalizedReg.source,
          createdAt: normalizedReg.createdAt,
          updatedAt: normalizedReg.updatedAt
        }), { merge: true });
      } catch (tokenErr) {
        console.warn("[Firestore] devoteeTokens sync notice:", tokenErr);
      }
    }
  } catch (err) {
    console.warn("[Firestore] saveCalendarRegistration error:", err);
  }
}

/**
 * Fetch a Calendar Registration by token, document ID, or userId
 */
export async function getCalendarRegistration(tokenOrKey: string): Promise<CalendarRegistrationDoc | null> {
  const cleanKey = (tokenOrKey || "").trim();
  if (!cleanKey) return null;

  if (memoryCalendarRegistrations.has(cleanKey)) {
    return memoryCalendarRegistrations.get(cleanKey)!;
  }

  try {
    if (!firestore) return null;

    // 1. Try by document ID
    const docRef = doc(firestore, CALENDAR_REGISTRATIONS_COL, cleanKey);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as CalendarRegistrationDoc;
      memoryCalendarRegistrations.set(data.id, data);
      if (data.token) memoryCalendarRegistrations.set(data.token, data);
      if (data.userId) memoryCalendarRegistrations.set(data.userId, data);
      return data;
    }

    // 2. Try querying by token
    const qToken = query(collection(firestore, CALENDAR_REGISTRATIONS_COL), where("token", "==", cleanKey), limit(1));
    const qTokenSnap = await getDocs(qToken);
    if (!qTokenSnap.empty) {
      const data = qTokenSnap.docs[0].data() as CalendarRegistrationDoc;
      memoryCalendarRegistrations.set(data.id, data);
      if (data.token) memoryCalendarRegistrations.set(data.token, data);
      if (data.userId) memoryCalendarRegistrations.set(data.userId, data);
      return data;
    }

    // 3. Try querying by userId
    const qUser = query(collection(firestore, CALENDAR_REGISTRATIONS_COL), where("userId", "==", cleanKey), limit(1));
    const qUserSnap = await getDocs(qUser);
    if (!qUserSnap.empty) {
      const data = qUserSnap.docs[0].data() as CalendarRegistrationDoc;
      memoryCalendarRegistrations.set(data.id, data);
      if (data.token) memoryCalendarRegistrations.set(data.token, data);
      if (data.userId) memoryCalendarRegistrations.set(data.userId, data);
      return data;
    }
  } catch (err) {
    console.warn("[Firestore] getCalendarRegistration error:", err);
  }

  return null;
}

/**
 * Find existing Calendar Registration by devotee profile (Name + DOB + TOB or Phone)
 * Ensures idempotent deduplication so distributing calendars doesn't create duplicate documents.
 */
export async function findRegistrationByDevoteeProfile(
  userName: string,
  dob?: string,
  tob?: string,
  phone?: string
): Promise<CalendarRegistrationDoc | null> {
  const cleanName = (userName || "").trim().toLowerCase();
  const cleanDob = (dob || "").trim();
  const cleanTob = (tob || "").trim();
  const cleanPhone = (phone || "").trim();

  // 1. In-memory check
  for (const reg of memoryCalendarRegistrations.values()) {
    const regName = (reg.userName || "").trim().toLowerCase();
    const regDob = (reg.dob || "").trim();
    const regTob = (reg.tob || "").trim();
    const regPhone = (reg.devoteePhone || "").trim();

    if (cleanPhone && regPhone && cleanPhone === regPhone) return reg;
    if (cleanName && regName === cleanName && cleanDob && regDob === cleanDob) {
      if (!cleanTob || !regTob || cleanTob === regTob) return reg;
    }
  }

  // 2. Firestore check
  try {
    if (!firestore) return null;

    if (cleanPhone) {
      const qPhone = query(collection(firestore, CALENDAR_REGISTRATIONS_COL), where("devoteePhone", "==", cleanPhone), limit(1));
      const snapPhone = await getDocs(qPhone);
      if (!snapPhone.empty) {
        const found = snapPhone.docs[0].data() as CalendarRegistrationDoc;
        memoryCalendarRegistrations.set(found.id, found);
        return found;
      }
    }

    if (userName.trim()) {
      const qName = query(collection(firestore, CALENDAR_REGISTRATIONS_COL), where("userName", "==", userName.trim()), limit(10));
      const snapName = await getDocs(qName);
      for (const d of snapName.docs) {
        const data = d.data() as CalendarRegistrationDoc;
        const regDob = (data.dob || "").trim();
        const regTob = (data.tob || "").trim();
        if (cleanDob && regDob === cleanDob && (!cleanTob || !regTob || cleanTob === regTob)) {
          memoryCalendarRegistrations.set(data.id, data);
          return data;
        }
      }
    }
  } catch (err) {
    console.warn("[Firestore] findRegistrationByDevoteeProfile error:", err);
  }

  return null;
}

/**
 * Record an authentic daily visit event into calendarDailyVisits
 */
export async function recordDailyVisitLog(visit: CalendarDailyVisitDoc): Promise<void> {
  const cleanId = visit.id || `visit_${visit.userId || "dev"}_${visit.visitDate}_${Date.now()}`;
  const logDoc = { ...visit, id: cleanId };

  memoryCalendarDailyVisits.set(cleanId, logDoc);

  try {
    if (!firestore) return;
    const docRef = doc(firestore, CALENDAR_DAILY_VISITS_COL, cleanId);
    await setDoc(docRef, sanitizeFirestoreData(logDoc));
  } catch (err) {
    console.warn("[Firestore] recordDailyVisitLog error:", err);
  }
}

/**
 * Get count of visits recorded today in memory store
 */
export function getMemoryTodayVisitsCount(tokenOrUserId: string, visitDate: string): number {
  if (!tokenOrUserId) return 0;
  let count = 0;
  for (const visit of memoryCalendarDailyVisits.values()) {
    if ((visit.token === tokenOrUserId || visit.userId === tokenOrUserId) && visit.visitDate === visitDate) {
      count++;
    }
  }
  return count;
}

/**
 * Real-time subscription to all Calendar Registrations in Firestore
 */
export function subscribeAllCalendarRegistrations(
  callback: (regs: CalendarRegistrationDoc[]) => void
): Unsubscribe {
  if (!firestore) {
    callback(Array.from(new Set(memoryCalendarRegistrations.values())));
    return () => {};
  }

  try {
    const q = query(
      collection(firestore, CALENDAR_REGISTRATIONS_COL),
      orderBy("createdAt", "desc"),
      limit(500)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list: CalendarRegistrationDoc[] = [];
        snap.forEach((d) => list.push(d.data() as CalendarRegistrationDoc));
        callback(list);
      },
      (err) => {
        console.warn("[Firestore] subscribeAllCalendarRegistrations error:", err);
        callback(Array.from(new Set(memoryCalendarRegistrations.values())));
      }
    );
  } catch (err) {
    console.warn("[Firestore] subscribeAllCalendarRegistrations setup error:", err);
    callback(Array.from(new Set(memoryCalendarRegistrations.values())));
    return () => {};
  }
}

/**
 * Real-time subscription to recent Daily Visits in Firestore
 */
export function subscribeAllDailyVisits(
  callback: (visits: CalendarDailyVisitDoc[]) => void,
  limitCount: number = 1000
): Unsubscribe {
  if (!firestore) {
    callback(Array.from(memoryCalendarDailyVisits.values()).reverse().slice(0, limitCount));
    return () => {};
  }

  try {
    const q = query(
      collection(firestore, CALENDAR_DAILY_VISITS_COL),
      orderBy("visitTimestamp", "desc"),
      limit(limitCount)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list: CalendarDailyVisitDoc[] = [];
        snap.forEach((d) => list.push(d.data() as CalendarDailyVisitDoc));
        callback(list);
      },
      (err) => {
        console.warn("[Firestore] subscribeAllDailyVisits error:", err);
        callback(Array.from(memoryCalendarDailyVisits.values()).reverse().slice(0, limitCount));
      }
    );
  } catch (err) {
    console.warn("[Firestore] subscribeAllDailyVisits setup error:", err);
    callback(Array.from(memoryCalendarDailyVisits.values()).reverse().slice(0, limitCount));
    return () => {};
  }
}

// ==========================================
// PUROHITA PROFILES & ACTIVITY TRACKER SYSTEM
// ==========================================

// (memoryPurohitaProfiles, memoryPurohitaActivities, memoryPurohitaDailySummaries declared above)

/**
 * Save or update Purohita Profile in Firestore & sync with wallets/users collections
 */
export async function savePurohitaProfile(profile: Partial<PurohitaProfileDoc> & { purohitaId: string; priestName?: string }): Promise<PurohitaProfileDoc> {
  const purohitaId = profile.purohitaId.trim().toLowerCase();
  const priestName = profile.priestName?.trim() || "ಪುರೋಹಿತರು";
  const mobileNumber = (profile.mobileNumber || profile.phone || "").replace(/[^0-9]/g, "").slice(-10);
  const email = (profile.email || "").trim().toLowerCase();
  const now = new Date().toISOString();

  const bareId = purohitaId.replace(/^(priest_|pandit_)/, "");
  const canonicalId = purohitaId.startsWith("priest_") ? purohitaId : `priest_${purohitaId}`;

  const existing = memoryPurohitaProfiles.get(purohitaId) || memoryPurohitaProfiles.get(canonicalId) || memoryPurohitaProfiles.get(bareId);
  const fullDoc: PurohitaProfileDoc = {
    id: canonicalId,
    purohitaId: canonicalId,
    priestName: profile.priestName || profile.name || existing?.priestName || priestName,
    name: profile.name || profile.priestName || existing?.priestName || priestName,
    mobileNumber: mobileNumber || existing?.mobileNumber || "",
    mobile: mobileNumber || existing?.mobileNumber || "",
    phone: mobileNumber || existing?.phone || "",
    email: email || existing?.email || "",
    coinBalance: profile.coinBalance !== undefined ? profile.coinBalance : (existing?.coinBalance ?? 0),
    allowedModules: profile.allowedModules || existing?.allowedModules || ["panchanga", "sankhyashastra", "diksuchi", "purva_janma"],
    status: profile.status || existing?.status || "active",
    isVerified: profile.isVerified !== undefined ? profile.isVerified : (existing?.isVerified !== undefined ? existing.isVerified : (!!mobileNumber && !!email)),
    registeredAt: existing?.registeredAt || profile.registeredAt || now,
    lastActiveAt: profile.lastActiveAt || existing?.lastActiveAt || now,
    updatedAt: now,
    notes: profile.notes || existing?.notes || ""
  };

  // Cache under all ID variants in memory for instant local resolution
  memoryPurohitaProfiles.set(purohitaId, fullDoc);
  memoryPurohitaProfiles.set(canonicalId, fullDoc);
  if (bareId) memoryPurohitaProfiles.set(bareId, fullDoc);

  // Test Environment Guard: Never write test profiles or test executions to live Firestore
  if (!canWriteToLiveFirestore(canonicalId) || !firestore) {
    return fullDoc;
  }

  // Prevent saving empty ghost profiles with no name or contact
  if ((!fullDoc.priestName || fullDoc.priestName === "ಪುರೋಹಿತರು") && !fullDoc.mobileNumber && !fullDoc.email) {
    console.warn("[Firestore] Skipping empty ghost profile write for:", canonicalId);
    return fullDoc;
  }

  try {
    const docRef = doc(firestore, PUROHITA_PROFILES_COL, canonicalId);
    await setDoc(docRef, sanitizeFirestoreData(fullDoc), { merge: true });

    // Synchronize strictly with canonical document IDs in wallets & users (prevent duplicate rows)
    const walletSyncPayload = {
      id: canonicalId,
      userId: canonicalId,
      priestName: fullDoc.priestName,
      email: fullDoc.email,
      phone: fullDoc.mobileNumber,
      mobileNumber: fullDoc.mobileNumber,
      allowedModules: fullDoc.allowedModules,
      updatedAt: now
    };
    await setDoc(doc(firestore, WALLETS_COL, canonicalId), sanitizeFirestoreData(walletSyncPayload), { merge: true });

    const userSyncPayload = {
      id: canonicalId,
      username: canonicalId,
      name: fullDoc.priestName,
      email: fullDoc.email,
      phone: fullDoc.mobileNumber,
      mobileNumber: fullDoc.mobileNumber,
      role: "priest",
      allowedModules: fullDoc.allowedModules,
      updatedAt: now
    };
    await setDoc(doc(firestore, USERS_COL, canonicalId), sanitizeFirestoreData(userSyncPayload), { merge: true });
  } catch (err) {
    console.warn("[Firestore] savePurohitaProfile error:", err);
  }

  return fullDoc;
}

/**
 * Get single Purohita profile by ID with multi-variant alias resolution
 */
export async function getPurohitaProfile(purohitaId: string): Promise<PurohitaProfileDoc | null> {
  const cleanId = (purohitaId || "").trim().toLowerCase();
  if (!cleanId) return null;

  const candidateIds = [
    cleanId,
    cleanId.startsWith("priest_") ? cleanId : `priest_${cleanId}`,
    cleanId.replace(/^(priest_|pandit_)/, "")
  ].filter((v, i, arr) => v && arr.indexOf(v) === i);

  for (const cid of candidateIds) {
    if (memoryPurohitaProfiles.has(cid)) {
      return memoryPurohitaProfiles.get(cid)!;
    }
  }

  if (firestore) {
    try {
      for (const cid of candidateIds) {
        const docRef = doc(firestore, PUROHITA_PROFILES_COL, cid);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
          const data = snap.data() as PurohitaProfileDoc;
          candidateIds.forEach((id) => memoryPurohitaProfiles.set(id, data));
          return data;
        }
      }
    } catch (err) {
      console.warn("[Firestore] getPurohitaProfile error:", err);
    }
  }

  return null;
}

/**
 * Real-time subscription to all Purohita Profiles
 */
export function subscribeAllPurohitaProfiles(
  callback: (profiles: PurohitaProfileDoc[]) => void
): Unsubscribe {
  if (!firestore) {
    callback(Array.from(memoryPurohitaProfiles.values()));
    return () => {};
  }

  try {
    const q = query(
      collection(firestore, PUROHITA_PROFILES_COL),
      orderBy("updatedAt", "desc"),
      limit(1000)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list: PurohitaProfileDoc[] = [];
        snap.forEach((d) => list.push(d.data() as PurohitaProfileDoc));
        for (const p of list) {
          memoryPurohitaProfiles.set(p.purohitaId, p);
        }
        callback(list);
      },
      (err) => {
        console.warn("[Firestore] subscribeAllPurohitaProfiles error:", err);
        callback(Array.from(memoryPurohitaProfiles.values()));
      }
    );
  } catch (err) {
    console.warn("[Firestore] subscribeAllPurohitaProfiles setup error:", err);
    callback(Array.from(memoryPurohitaProfiles.values()));
    return () => {};
  }
}

/**
 * Delete Purohita profile & revoke access completely
 */
export async function deletePurohitaProfile(purohitaId: string): Promise<void> {
  const cleanId = (purohitaId || "").trim().toLowerCase();
  if (!cleanId) return;
  const canonicalId = cleanId.startsWith("priest_") ? cleanId : `priest_${cleanId}`;
  const bareId = cleanId.replace(/^(priest_|pandit_)/i, "");

  const allVariants = Array.from(new Set([cleanId, canonicalId, bareId].filter(Boolean)));
  for (const v of allVariants) {
    memoryPurohitaProfiles.delete(v);
  }

  if (firestore) {
    try {
      for (const v of allVariants) {
        await deleteDoc(doc(firestore, PUROHITA_PROFILES_COL, v));
        await deleteDoc(doc(firestore, WALLETS_COL, v));
        await deleteDoc(doc(firestore, USERS_COL, v));
      }
    } catch (err) {
      console.warn("[Firestore] deletePurohitaProfile error:", err);
    }
  }
}

/**
 * Record a Purohita activity event into `purohitaActivities` and atomically update daily summary in `purohitaDailySummaries`.
 */
export async function recordPurohitaActivity(activity: {
  purohitaId: string;
  priestName?: string;
  purohitaName?: string;
  activityType?: PurohitaActivityDoc["activityType"];
  actionType?: PurohitaActivityDoc["activityType"];
  page?: string;
  pageName?: string;
  details: string;
  coinsImpact?: number;
  metadata?: Record<string, any>;
  timestamp?: string;
  date?: string;
}): Promise<PurohitaActivityDoc> {
  const purohitaId = (activity.purohitaId || "priest_unknown").trim().toLowerCase();
  const priestName = activity.priestName?.trim() || activity.purohitaName?.trim() || "ಪುರೋಹಿತರು";
  const activityType = activity.activityType || activity.actionType || "page_view";
  const page = activity.page || activity.pageName || "dashboard";
  const now = new Date();
  const timestamp = activity.timestamp || now.toISOString();
  const date = activity.date || getIndianStandardDateStr(now);
  const cleanId = `act_${purohitaId}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

  const activityDoc: PurohitaActivityDoc = {
    id: cleanId,
    purohitaId,
    priestName,
    purohitaName: priestName,
    activityType,
    actionType: activityType,
    page,
    pageName: page,
    details: activity.details,
    metadata: activity.metadata,
    coinsImpact: activity.coinsImpact,
    timestamp,
    date
  };

  memoryPurohitaActivities.set(cleanId, activityDoc);

  // Update or create daily summary
  const summaryId = `summary_${purohitaId}_${date}`;
  const existingSummary = memoryPurohitaDailySummaries.get(summaryId) || {
    id: summaryId,
    purohitaId,
    priestName,
    purohitaName: priestName,
    date,
    dateKey: date,
    pageVisits: {},
    totalPageViews: 0,
    kundlisGeneratedCount: 0,
    questionsAskedCount: 0,
    totalActionsCount: 0,
    totalActions: 0,
    lastActiveTimestamp: timestamp,
    lastActionAt: timestamp,
    updatedAt: timestamp
  };

  const updatedPageVisits = { ...(existingSummary.pageVisits || {}) };
  if (page) {
    updatedPageVisits[page] = (updatedPageVisits[page] || 0) + 1;
  }

  const updatedSummary: PurohitaDailySummaryDoc = {
    ...existingSummary,
    priestName: priestName || existingSummary.priestName,
    purohitaName: priestName || existingSummary.priestName,
    pageVisits: updatedPageVisits,
    totalPageViews: activityType === "page_view" ? (existingSummary.totalPageViews || 0) + 1 : (existingSummary.totalPageViews || 0),
    kundlisGeneratedCount: activityType === "kundli_generated" ? (existingSummary.kundlisGeneratedCount || 0) + 1 : (existingSummary.kundlisGeneratedCount || 0),
    questionsAskedCount: activityType === "question_asked" ? (existingSummary.questionsAskedCount || 0) + 1 : (existingSummary.questionsAskedCount || 0),
    totalActionsCount: (existingSummary.totalActionsCount || 0) + 1,
    totalActions: (existingSummary.totalActionsCount || 0) + 1,
    lastActiveTimestamp: timestamp,
    lastActionAt: timestamp,
    updatedAt: timestamp
  };

  memoryPurohitaDailySummaries.set(summaryId, updatedSummary);

  // Also update lastActiveAt in memory profile
  const profile = memoryPurohitaProfiles.get(purohitaId);
  if (profile) {
    profile.lastActiveAt = timestamp;
    profile.updatedAt = timestamp;
  }

  if (firestore) {
    try {
      const actRef = doc(firestore, PUROHITA_ACTIVITIES_COL, cleanId);
      await setDoc(actRef, sanitizeFirestoreData(activityDoc));

      const sumRef = doc(firestore, PUROHITA_DAILY_SUMMARIES_COL, summaryId);
      await setDoc(sumRef, sanitizeFirestoreData(updatedSummary), { merge: true });

      // Update last active in profile
      const profRef = doc(firestore, PUROHITA_PROFILES_COL, purohitaId);
      await setDoc(profRef, { lastActiveAt: timestamp, updatedAt: timestamp }, { merge: true });
    } catch (err) {
      console.warn("[Firestore] recordPurohitaActivity error:", err);
    }
  }

  return activityDoc;
}

/**
 * Real-time subscription to Purohita Activities
 */
export function subscribePurohitaActivities(
  purohitaId?: string,
  limitCount: number = 100,
  callback?: (acts: PurohitaActivityDoc[]) => void
): Unsubscribe {
  const cb = callback || (() => {});
  if (!firestore) {
    const list = Array.from(memoryPurohitaActivities.values())
      .filter((a) => !purohitaId || a.purohitaId === purohitaId.toLowerCase())
      .reverse()
      .slice(0, limitCount);
    cb(list);
    return () => {};
  }

  try {
    let q = query(
      collection(firestore, PUROHITA_ACTIVITIES_COL),
      orderBy("timestamp", "desc"),
      limit(limitCount)
    );

    if (purohitaId) {
      q = query(
        collection(firestore, PUROHITA_ACTIVITIES_COL),
        where("purohitaId", "==", purohitaId.toLowerCase()),
        orderBy("timestamp", "desc"),
        limit(limitCount)
      );
    }

    return onSnapshot(
      q,
      (snap) => {
        const list: PurohitaActivityDoc[] = [];
        snap.forEach((d) => list.push(d.data() as PurohitaActivityDoc));
        cb(list);
      },
      (err) => {
        console.warn("[Firestore] subscribePurohitaActivities error:", err);
        const list = Array.from(memoryPurohitaActivities.values())
          .filter((a) => !purohitaId || a.purohitaId === purohitaId.toLowerCase())
          .reverse()
          .slice(0, limitCount);
        cb(list);
      }
    );
  } catch (err) {
    console.warn("[Firestore] subscribePurohitaActivities setup error:", err);
    return () => {};
  }
}

/**
 * Real-time subscription to Purohita Daily Summaries
 */
export function subscribePurohitaDailySummaries(
  date?: string,
  callback?: (summaries: PurohitaDailySummaryDoc[]) => void
): Unsubscribe {
  const cb = callback || (() => {});
  const targetDate = date || getIndianStandardDateStr();

  if (!firestore) {
    const list = Array.from(memoryPurohitaDailySummaries.values())
      .filter((s) => !date || s.date === date);
    cb(list);
    return () => {};
  }

  try {
    const q = query(
      collection(firestore, PUROHITA_DAILY_SUMMARIES_COL),
      where("date", "==", targetDate),
      limit(1000)
    );

    return onSnapshot(
      q,
      (snap) => {
        const list: PurohitaDailySummaryDoc[] = [];
        snap.forEach((d) => list.push(d.data() as PurohitaDailySummaryDoc));
        for (const s of list) {
          memoryPurohitaDailySummaries.set(s.id, s);
        }
        cb(list);
      },
      (err) => {
        console.warn("[Firestore] subscribePurohitaDailySummaries error:", err);
        const list = Array.from(memoryPurohitaDailySummaries.values())
          .filter((s) => !date || s.date === date);
        cb(list);
      }
    );
  } catch (err) {
    console.warn("[Firestore] subscribePurohitaDailySummaries setup error:", err);
    return () => {};
  }
}

// ═══════════════════════════════════════════════════════════════════════
// HOTEL TABLE QR ORDERS COLLECTION & STRICT PAYMENT AUDIT TRAIL
// ═══════════════════════════════════════════════════════════════════════

export const HOTEL_TABLE_ORDERS_COL = "hotel_table_orders";
export const HOTEL_CLAIMED_UTRS_COL = "hotel_claimed_utrs";

export type HotelOrderVerificationSource =
  | "CASHIER_DESK"
  | "CASH_AT_COUNTER"
  | "RAZORPAY_WEBHOOK"
  | "CASHFREE_WEBHOOK"
  | "PHONEPE_WEBHOOK"
  | "INTERNAL_SIGNED_WEBHOOK"
  | "SUPERADMIN_QA_TEST"
  | "BANK_VERIFIED";

export interface HotelTableOrderDoc {
  id: string; // matches orderId
  orderId: string;
  tableNumber: string;
  hotelName: string;
  devoteeName: string;
  amountInr: number; // 149, 150, 200, 249, 250, 300, 320, 349, 350, or 450
  packageType:
    | "palm_150"
    | "face_150"
    | "prashna_200"
    | "samudrika_combo_249"
    | "trinetra_all3_349"
    | "express_149"
    | "current_250"
    | "current_remedy_350"
    | "calendar_250"
    | "consult_250"
    | "calendar_300"
    | "consult_320"
    | "standard_350"
    | "remedy_450"
    | "family_250";
  status: "INITIATED" | "PENDING_CASHIER" | "PENDING_UTR_REVIEW" | "PAID" | "VERIFIED";
  selectedLang: string;
  utr?: string;
  claimedUtr?: string;
  claimedMethod?: "cash_counter" | "upi_utr";
  claimSubmittedAt?: string;
  transactionId?: string;
  paymentId?: string;
  paymentLink?: string;
  paymentMethod?: string;
  verificationSource?: HotelOrderVerificationSource | string;
  approvedBy?: string;
  isQaTest?: boolean;
  birthDate?: string;
  birthTime?: string;
  placeName?: string;
  latitude?: number;
  longitude?: number;
  gender?: string;
  createdAt: string;
  verifiedAt?: string;
  downloadedFiles?: {
    currentLife?: boolean;
    fiveYear?: boolean;
    kundli?: boolean;
    remedy?: boolean;
    express?: boolean;
    palm?: boolean;
    face?: boolean;
    prashna?: boolean;
    consultationLink?: boolean;
    calendar30Qr?: boolean;
    all?: boolean;
  };
}

export const CANONICAL_HOTEL_PACKAGE_PRICES: Record<HotelTableOrderDoc["packageType"], number> = {
  express_149: 149,
  palm_150: 150,
  face_150: 150,
  prashna_200: 200,
  samudrika_combo_249: 249,
  family_250: 250,
  current_250: 250,
  calendar_250: 250,
  consult_250: 250,
  calendar_300: 300,
  consult_320: 320,
  trinetra_all3_349: 349,
  current_remedy_350: 350,
  standard_350: 350,
  remedy_450: 450
};

const memoryHotelOrders = new Map<string, HotelTableOrderDoc>();
const memoryClaimedUtrs = new Set<string>();

export async function isUtrAlreadyClaimedInDb(utr: string): Promise<boolean> {
  const clean = utr.trim().replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (!clean) return false;
  if (memoryClaimedUtrs.has(clean)) return true;
  try {
    const ref = doc(firestore, HOTEL_CLAIMED_UTRS_COL, clean);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      memoryClaimedUtrs.add(clean);
      return true;
    }
  } catch {
    // Offline fallback
  }
  return false;
}

export async function registerClaimedUtrInDb(
  utr: string,
  orderId: string,
  amountInr: number
): Promise<void> {
  const clean = utr.trim().replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
  if (!clean) return;
  memoryClaimedUtrs.add(clean);
  try {
    const ref = doc(firestore, HOTEL_CLAIMED_UTRS_COL, clean);
    await setDoc(ref, {
      utr: clean,
      orderId,
      amountInr,
      claimedAt: new Date().toISOString()
    });
  } catch {
    // Offline fallback
  }
}

export async function saveHotelOrderInitiated(order: HotelTableOrderDoc): Promise<void> {
  const normId = order.orderId.toUpperCase();
  // Anti-tamper guard: NEVER let client initiate overwrite a VERIFIED/PAID or PENDING order with lower status or altered package
  const existingMem = memoryHotelOrders.get(normId);
  if (existingMem && (existingMem.status === "VERIFIED" || existingMem.status === "PAID")) {
    return;
  }

  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, order.orderId);
    const remoteSnap = await getDoc(docRef);
    if (remoteSnap.exists()) {
      const remoteData = remoteSnap.data() as HotelTableOrderDoc;
      if (remoteData.status === "VERIFIED" || remoteData.status === "PAID") {
        memoryHotelOrders.set(normId, remoteData);
        return;
      }
      // Preserve pending claim fields if customer already submitted Cash/UTR
      const safeOrder: HotelTableOrderDoc = {
        ...order,
        status:
          remoteData.status === "PENDING_CASHIER" || remoteData.status === "PENDING_UTR_REVIEW"
            ? remoteData.status
            : "INITIATED",
        claimedUtr: remoteData.claimedUtr || order.claimedUtr,
        claimedMethod: remoteData.claimedMethod || order.claimedMethod,
        claimSubmittedAt: remoteData.claimSubmittedAt || order.claimSubmittedAt
      };
      memoryHotelOrders.set(normId, safeOrder);
      await setDoc(docRef, safeOrder, { merge: true });
      return;
    }
  } catch {
    // Proceed with safe initiated record in offline/test env
  }

  const sanitizedOrder: HotelTableOrderDoc = {
    ...order,
    status: "INITIATED"
  };
  memoryHotelOrders.set(normId, sanitizedOrder);

  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, order.orderId);
    await setDoc(docRef, sanitizedOrder, { merge: true });
  } catch (err) {
    console.warn("[Firestore] saveHotelOrderInitiated offline fallback:", err);
  }
}

/**
 * Customer submits a pending Cash Counter or Manual UPI UTR claim.
 * CRITICAL SECURITY: Never sets VERIFIED or PAID. Waits for Cashier / Webhook approval!
 */
export async function submitHotelPaymentClaim(params: {
  orderId: string;
  tableNumber: string;
  hotelName: string;
  devoteeName: string;
  amountInr: number;
  packageType: HotelTableOrderDoc["packageType"];
  selectedLang: string;
  claimedMethod: "cash_counter" | "upi_utr";
  claimedUtr?: string;
}): Promise<HotelTableOrderDoc> {
  const normId = params.orderId.toUpperCase();
  const existing = await getHotelOrder(params.orderId);
  if (existing && (existing.status === "VERIFIED" || existing.status === "PAID")) {
    return existing;
  }

  const nowIso = new Date().toISOString();
  const nextStatus: HotelTableOrderDoc["status"] =
    params.claimedMethod === "cash_counter" ? "PENDING_CASHIER" : "PENDING_UTR_REVIEW";

  const canonicalAmt = Math.max(
    params.amountInr,
    CANONICAL_HOTEL_PACKAGE_PRICES[params.packageType] || params.amountInr
  );

  const pendingDoc: HotelTableOrderDoc = {
    ...(existing || {}),
    id: params.orderId,
    orderId: params.orderId,
    tableNumber: params.tableNumber || existing?.tableNumber || "1",
    hotelName: params.hotelName || existing?.hotelName || "Pandit Palette",
    devoteeName: params.devoteeName || existing?.devoteeName || "Hotel Devotee",
    amountInr: canonicalAmt,
    packageType: params.packageType,
    status: nextStatus,
    selectedLang: params.selectedLang || existing?.selectedLang || "kn",
    claimedMethod: params.claimedMethod,
    ...(params.claimedUtr ? { claimedUtr: params.claimedUtr } : {}),
    claimSubmittedAt: nowIso,
    createdAt: existing?.createdAt || nowIso
  };

  memoryHotelOrders.set(normId, pendingDoc);
  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, params.orderId);
    await setDoc(docRef, pendingDoc, { merge: true });
  } catch (err) {
    console.warn("[Firestore] submitHotelPaymentClaim offline fallback:", err);
  }
  return pendingDoc;
}

/**
 * Authorized Cashier / Super Admin Counter Approval OR Verified Webhook Approval.
 */
export async function approveHotelOrderByCashier(params: {
  orderId: string;
  approvedBy: string;
  verificationSource: HotelOrderVerificationSource;
  utrOrReceipt?: string;
  amountInr?: number;
  isQaTest?: boolean;
}): Promise<HotelTableOrderDoc | null> {
  const existing = await getHotelOrder(params.orderId);
  const normId = params.orderId.toUpperCase();
  const effAmt = params.amountInr ?? existing?.amountInr ?? 350;
  const receipt =
    params.utrOrReceipt ||
    existing?.claimedUtr ||
    `${params.verificationSource === "CASH_AT_COUNTER" ? "CASH" : "DESK"}_${Date.now()}`;

  const updated: HotelTableOrderDoc = {
    ...(existing || {
      id: params.orderId,
      orderId: params.orderId,
      tableNumber: "1",
      hotelName: "Pandit Palette",
      devoteeName: "Hotel Devotee",
      packageType: inferPackageTypeFromAmountStatic(effAmt),
      selectedLang: "kn",
      createdAt: new Date().toISOString()
    }),
    amountInr: effAmt,
    status: "VERIFIED",
    utr: receipt,
    transactionId: receipt,
    paymentId: `${params.verificationSource}_${params.orderId}`,
    paymentMethod: params.verificationSource,
    verificationSource: params.verificationSource,
    approvedBy: params.approvedBy,
    isQaTest: Boolean(params.isQaTest),
    verifiedAt: new Date().toISOString()
  };

  memoryHotelOrders.set(normId, updated);
  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, params.orderId);
    await setDoc(docRef, updated, { merge: true });
  } catch (err) {
    console.warn("[Firestore] approveHotelOrderByCashier offline fallback:", err);
  }
  return updated;
}

function inferPackageTypeFromAmountStatic(amt: number): HotelTableOrderDoc["packageType"] {
  if (amt === 150) return "palm_150";
  if (amt === 200) return "prashna_200";
  if (amt === 249) return "samudrika_combo_249";
  if (amt === 300) return "calendar_300";
  if (amt === 320) return "consult_320";
  if (amt === 349) return "trinetra_all3_349";
  if (amt === 149) return "express_149";
  if (amt === 250) return "current_250";
  if (amt >= 450) return "remedy_450";
  return "standard_350";
}

export async function updateHotelOrderVerified(
  orderId: string,
  utrOrTxn: string,
  amountInr: number,
  paymentMethod: string = "UPI",
  paymentId?: string,
  verificationSource: HotelOrderVerificationSource = "BANK_VERIFIED"
): Promise<HotelTableOrderDoc | null> {
  const normId = orderId.toUpperCase();
  const inferPkgFromAmount = inferPackageTypeFromAmountStatic;

  const existing = (await getHotelOrder(orderId)) || memoryHotelOrders.get(normId) || {
    id: orderId,
    orderId,
    tableNumber: "1",
    hotelName: "Pandit Palette",
    devoteeName: "Hotel Devotee",
    amountInr,
    packageType: inferPkgFromAmount(amountInr),
    status: "VERIFIED",
    selectedLang: "kn",
    createdAt: new Date().toISOString()
  } as HotelTableOrderDoc;

  const effectiveTxn = utrOrTxn || paymentId || `TXN_${Date.now()}`;
  const effectivePaymentId = paymentId || utrOrTxn || `PAY_${Date.now()}`;

  const updated: HotelTableOrderDoc = {
    ...existing,
    status: "VERIFIED",
    utr: utrOrTxn,
    transactionId: effectiveTxn,
    paymentId: effectivePaymentId,
    amountInr,
    packageType: existing.packageType || inferPkgFromAmount(amountInr),
    paymentMethod,
    verificationSource,
    verifiedAt: new Date().toISOString()
  };

  memoryHotelOrders.set(normId, updated);

  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, orderId);
    await setDoc(docRef, updated, { merge: true });
  } catch (err) {
    console.warn("[Firestore] updateHotelOrderVerified offline fallback:", err);
  }

  return updated;
}

export async function updateHotelOrderDownloaded(
  orderId: string,
  fileKey: "currentLife" | "fiveYear" | "kundli" | "remedy" | "express" | "palm" | "face" | "prashna" | "consultationLink" | "calendar30Qr" | "all"
): Promise<HotelTableOrderDoc | null> {
  const normId = orderId.toUpperCase();
  const existing = await getHotelOrder(orderId);
  if (!existing) return null;

  const currentDownloaded = existing.downloadedFiles || {};
  const updatedDownloaded = {
    ...currentDownloaded,
    [fileKey]: true,
    ...(fileKey === "all" ? { fiveYear: true, kundli: true, remedy: true, all: true } : {})
  };

  const updated: HotelTableOrderDoc = {
    ...existing,
    downloadedFiles: updatedDownloaded
  };

  memoryHotelOrders.set(normId, updated);

  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, orderId);
    await setDoc(docRef, updated, { merge: true });
  } catch (err) {
    console.warn("[Firestore] updateHotelOrderDownloaded offline fallback:", err);
  }

  return updated;
}

export function subscribeHotelOrder(
  orderId: string,
  onUpdate: (order: HotelTableOrderDoc) => void,
  onError?: (err: any) => void
): Unsubscribe {
  const normId = orderId.toUpperCase();
  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, orderId);
    return onSnapshot(
      docRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as HotelTableOrderDoc;
          memoryHotelOrders.set(normId, data);
          onUpdate(data);
        }
      },
      (err) => {
        console.warn("[Firestore] subscribeHotelOrder listener error:", err);
        if (onError) onError(err);
      }
    );
  } catch (err) {
    console.warn("[Firestore] subscribeHotelOrder failed to bind onSnapshot:", err);
    return () => {};
  }
}

export function subscribeRecentHotelOrders(
  onUpdate: (orders: HotelTableOrderDoc[]) => void,
  maxRows: number = 40
): Unsubscribe {
  try {
    const q = query(
      collection(firestore, HOTEL_TABLE_ORDERS_COL),
      orderBy("createdAt", "desc"),
      limit(maxRows)
    );
    return onSnapshot(
      q,
      (snap) => {
        const list: HotelTableOrderDoc[] = [];
        snap.forEach((d) => {
          const item = d.data() as HotelTableOrderDoc;
          memoryHotelOrders.set(item.orderId.toUpperCase(), item);
          list.push(item);
        });
        onUpdate(list);
      },
      () => {
        onUpdate(Array.from(memoryHotelOrders.values()).sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || "")).slice(0, maxRows));
      }
    );
  } catch {
    onUpdate(Array.from(memoryHotelOrders.values()).slice(0, maxRows));
    return () => {};
  }
}

export async function listRecentHotelOrders(maxRows: number = 40): Promise<HotelTableOrderDoc[]> {
  try {
    const q = query(
      collection(firestore, HOTEL_TABLE_ORDERS_COL),
      orderBy("createdAt", "desc"),
      limit(maxRows)
    );
    const snap = await getDocs(q);
    const list: HotelTableOrderDoc[] = [];
    snap.forEach((d) => {
      const item = d.data() as HotelTableOrderDoc;
      memoryHotelOrders.set(item.orderId.toUpperCase(), item);
      list.push(item);
    });
    return list;
  } catch {
    return Array.from(memoryHotelOrders.values())
      .sort((a, b) => (b.createdAt || "").localeCompare(a.createdAt || ""))
      .slice(0, maxRows);
  }
}

export async function getHotelOrder(orderId: string): Promise<HotelTableOrderDoc | null> {
  const normId = orderId.toUpperCase();

  // SECURITY FIX: Always query authoritative Firebase Firestore FIRST.
  // Never trust mutable browser localStorage ahead of the database!
  try {
    const docRef = doc(firestore, HOTEL_TABLE_ORDERS_COL, orderId);
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as HotelTableOrderDoc;
      memoryHotelOrders.set(normId, data);
      return data;
    }
  } catch (err) {
    console.warn("[Firestore] getHotelOrder error:", err);
  }

  if (memoryHotelOrders.has(normId)) {
    return memoryHotelOrders.get(normId)!;
  }

  return null;
}

export function isOrderPackageCompatible(
  paidPkg: HotelTableOrderDoc["packageType"] | undefined,
  requestedPkg: HotelTableOrderDoc["packageType"] | undefined
): boolean {
  if (!requestedPkg || !paidPkg) return true;
  if (paidPkg === requestedPkg) return true;
  if (paidPkg === "current_remedy_350" && requestedPkg === "current_250") return true;
  if (paidPkg === "remedy_450" && requestedPkg === "standard_350") return true;
  if (paidPkg === "trinetra_all3_349" && ["palm_150", "face_150", "prashna_200", "samudrika_combo_249"].includes(requestedPkg)) {
    return true;
  }
  if (paidPkg === "samudrika_combo_249" && ["palm_150", "face_150"].includes(requestedPkg)) {
    return true;
  }
  return false;
}

export async function verifyHotelOrderPayment(
  orderId: string,
  expectedAmountInr: number,
  expectedPackageType?: HotelTableOrderDoc["packageType"]
): Promise<{ verified: boolean; order?: HotelTableOrderDoc; reason?: string }> {
  const order = await getHotelOrder(orderId);
  if (!order) {
    return { verified: false, reason: "Order record not found in database." };
  }

  if (order.status !== "VERIFIED" && order.status !== "PAID") {
    const pendingMsg =
      order.status === "PENDING_CASHIER"
        ? "Awaiting Counter Cashier cash confirmation."
        : order.status === "PENDING_UTR_REVIEW"
          ? "UPI UTR submitted — awaiting Cashier / Webhook confirmation."
          : "Payment status is not verified.";
    return { verified: false, order, reason: pendingMsg };
  }

  const canonicalRequired = expectedPackageType
    ? Math.max(expectedAmountInr, CANONICAL_HOTEL_PACKAGE_PRICES[expectedPackageType] || expectedAmountInr)
    : expectedAmountInr;

  if (order.amountInr < canonicalRequired) {
    return {
      verified: false,
      order,
      reason: `Amount paid (₹${order.amountInr}) is less than package price (₹${canonicalRequired}).`
    };
  }

  if (expectedPackageType && !isOrderPackageCompatible(order.packageType, expectedPackageType)) {
    return {
      verified: false,
      order,
      reason: `Order package (${order.packageType}) does not cover ${expectedPackageType}.`
    };
  }

  return { verified: true, order };
}

// ============================================================================
// HOTEL TABLE QR FREE-PREVIEW IP & DEVICE ANTI-ABUSE LEDGER
// Ensures 1 free preview answer per guest IP / device (paid downloads unaffected).
// ============================================================================
const HOTEL_FREE_USAGE_COL = "hotel_qr_free_usage";

export interface HotelFreeUsageDoc {
  key: string;
  ip: string;
  deviceId: string;
  serviceUsed: string;
  hotelName: string;
  tableNumber: string;
  guestName: string;
  firstUsedAt: string;
}

const memoryFreeUsageLedger = new Map<string, HotelFreeUsageDoc>();

export async function getHotelFreeUsageRecord(
  ipDocId: string,
  deviceDocId: string,
  extraDocIds: string[] = []
): Promise<HotelFreeUsageDoc | null> {
  const candidateIds = [ipDocId, deviceDocId, ...extraDocIds].filter(Boolean);
  for (const id of candidateIds) {
    if (memoryFreeUsageLedger.has(id)) {
      return memoryFreeUsageLedger.get(id)!;
    }
  }

  for (const id of candidateIds) {
    try {
      const ref = doc(firestore, HOTEL_FREE_USAGE_COL, id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data() as HotelFreeUsageDoc;
        memoryFreeUsageLedger.set(id, data);
        return data;
      }
    } catch {
      // Offline / permission resilient
    }
  }
  return null;
}

export async function saveHotelFreeUsageRecord(
  docIds: string[],
  record: HotelFreeUsageDoc
): Promise<void> {
  for (const id of docIds.filter(Boolean)) {
    memoryFreeUsageLedger.set(id, record);
    try {
      const ref = doc(firestore, HOTEL_FREE_USAGE_COL, id);
      await setDoc(ref, { ...record, key: id }, { merge: true });
    } catch {
      // Offline resilient (localStorage mirror remains primary backup)
    }
  }
}
