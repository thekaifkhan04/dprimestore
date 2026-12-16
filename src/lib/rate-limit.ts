interface AttemptBucket {
  timestamps: number[];
}

const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_ATTEMPTS = 5;

const globalForRateLimit = globalThis as unknown as {
  loginRateLimitStore?: Map<string, AttemptBucket>;
};

function getStore(): Map<string, AttemptBucket> {
  if (!globalForRateLimit.loginRateLimitStore) {
    globalForRateLimit.loginRateLimitStore = new Map<string, AttemptBucket>();
  }
  return globalForRateLimit.loginRateLimitStore;
}

export function checkLoginRateLimit(key: string): {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
} {
  const store = getStore();
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const bucket = store.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => t > cutoff);
  store.set(key, { timestamps: recent });

  if (recent.length >= MAX_ATTEMPTS) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + WINDOW_MS - now) / 1000));
    return { allowed: false, retryAfterSeconds, remaining: 0 };
  }

  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: MAX_ATTEMPTS - recent.length,
  };
}

export function recordFailedLoginAttempt(key: string): void {
  const store = getStore();
  const now = Date.now();
  const cutoff = now - WINDOW_MS;
  const bucket = store.get(key) ?? { timestamps: [] };
  const recent = bucket.timestamps.filter((t) => t > cutoff);
  recent.push(now);
  store.set(key, { timestamps: recent });
}

export function resetLoginRateLimit(key: string): void {
  getStore().delete(key);
}
