export type CircuitState = "CLOSED" | "OPEN";

export interface ProviderBreakerEntry {
  providerId: string;
  state: CircuitState;
  openedAtMs: number;
  resetAtMs: number;
  utcDateOpened: string;
  reason: string;
  failureCount: number;
  autoResetDailyUtc: boolean;
  minimumLockUntilMs: number;
}

const CIRCUIT_REGISTRY = new Map<string, ProviderBreakerEntry>();

const ONE_MINUTE = 60 * 1000;
export const CIRCUIT_LOCK_21H_MS = 21 * 60 * ONE_MINUTE;
export const CIRCUIT_LOCK_24H_MS = 24 * 60 * ONE_MINUTE;
export const CIRCUIT_LOCK_60M_MS = 60 * ONE_MINUTE;
export const CIRCUIT_LOCK_15M_MS = 15 * ONE_MINUTE;

function currentUtcDateKey(nowMs: number): string {
  return new Date(nowMs).toISOString().slice(0, 10);
}

export function isProviderCircuitOpen(providerId: string, nowMs = Date.now()): boolean {
  const entry = CIRCUIT_REGISTRY.get(providerId);
  if (!entry || entry.state === "CLOSED") return false;

  // Enforce hard minimum lock (e.g., >= 21h on limit: 0 daily-quota 429s)
  if (nowMs < entry.minimumLockUntilMs) {
    return true;
  }

  // Auto-reset at 00:00 UTC for daily-quota trips when minimum lock is satisfied
  if (entry.autoResetDailyUtc && currentUtcDateKey(nowMs) !== entry.utcDateOpened) {
    CIRCUIT_REGISTRY.delete(providerId);
    return false;
  }

  if (nowMs >= entry.resetAtMs) {
    CIRCUIT_REGISTRY.delete(providerId);
    return false;
  }

  return true;
}

export function tripProviderCircuit(params: {
  providerId: string;
  durationMs: number;
  reason: string;
  autoResetDailyUtc?: boolean;
  minimumLockMs?: number;
  nowMs?: number;
}): ProviderBreakerEntry {
  const nowMs = params.nowMs ?? Date.now();
  const prev = CIRCUIT_REGISTRY.get(params.providerId);
  const minimumLockUntilMs = nowMs + (params.minimumLockMs ?? 0);
  const entry: ProviderBreakerEntry = {
    providerId: params.providerId,
    state: "OPEN",
    openedAtMs: nowMs,
    resetAtMs: Math.max(nowMs + params.durationMs, minimumLockUntilMs),
    utcDateOpened: currentUtcDateKey(nowMs),
    reason: params.reason.slice(0, 180),
    failureCount: (prev?.failureCount || 0) + 1,
    autoResetDailyUtc: Boolean(params.autoResetDailyUtc),
    minimumLockUntilMs,
  };
  CIRCUIT_REGISTRY.set(params.providerId, entry);
  return entry;
}

export function recordProviderSuccess(providerId: string): void {
  CIRCUIT_REGISTRY.delete(providerId);
}

export function getCircuitBreakerSnapshot(nowMs = Date.now()): Array<ProviderBreakerEntry & { remainingMs: number }> {
  const list: Array<ProviderBreakerEntry & { remainingMs: number }> = [];
  for (const [id, entry] of CIRCUIT_REGISTRY.entries()) {
    if (!isProviderCircuitOpen(id, nowMs)) continue;
    list.push({
      ...entry,
      remainingMs: Math.max(0, entry.resetAtMs - nowMs),
    });
  }
  return list;
}

export function resetAllCircuitBreakers(): void {
  CIRCUIT_REGISTRY.clear();
}

/**
 * Classifies HTTP / SDK failures into deterministic failover cooldown durations:
 * - 429 + limit: 0 / quota exhausted -> OPEN for 21h–24h (never retried for >= 21h)
 * - 401 / 402 / 403 / 404 / rate 429 -> OPEN for 60 min
 * - 5xx / timeout / network error -> OPEN for 15 min
 */
export function classifyProviderFailure(
  statusCode: number | undefined,
  messageOrBody: string
): {
  tripDurationMs: number;
  minimumLockMs: number;
  autoResetDailyUtc: boolean;
  classification: "limit_zero_21h" | "auth_billing_60m" | "transient_15m";
} {
  const lower = String(messageOrBody || "").toLowerCase();
  const isLimitZero =
    lower.includes("limit: 0") ||
    lower.includes("limit:0") ||
    lower.includes("exceeded your current quota") ||
    lower.includes("daily quota") ||
    lower.includes("daily free allocation") ||
    lower.includes("10,000 neurons") ||
    (statusCode === 429 && lower.includes("resource_exhausted"));

  if (isLimitZero) {
    return {
      tripDurationMs: CIRCUIT_LOCK_24H_MS,
      minimumLockMs: CIRCUIT_LOCK_21H_MS,
      autoResetDailyUtc: true,
      classification: "limit_zero_21h",
    };
  }

  if (statusCode === 401 || statusCode === 402 || statusCode === 403 || statusCode === 404 || statusCode === 429) {
    return {
      tripDurationMs: CIRCUIT_LOCK_60M_MS,
      minimumLockMs: 0,
      autoResetDailyUtc: statusCode === 429,
      classification: "auth_billing_60m",
    };
  }

  return {
    tripDurationMs: CIRCUIT_LOCK_15M_MS,
    minimumLockMs: 0,
    autoResetDailyUtc: false,
    classification: "transient_15m",
  };
}
