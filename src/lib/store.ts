import "server-only";
import { Redis } from "@upstash/redis";
import { isWatchItemId } from "@/data/watchlist";
import { isEditableStatus, type EditableStatus, type StatusMap } from "./types";

const STATUS_KEY = "watchlist:status";

interface Store {
  getStatuses(): Promise<StatusMap>;
  setStatus(id: number, status: EditableStatus): Promise<void>;
  /** Increments a counter that expires after `ttlSeconds`; returns the new count. */
  hit(key: string, ttlSeconds: number): Promise<number>;
  reset(key: string): Promise<void>;
}

/** Drop anything in storage that isn't a known item with a valid status. */
function sanitize(raw: Record<string, unknown> | null): StatusMap {
  const result: StatusMap = {};
  for (const [key, value] of Object.entries(raw ?? {})) {
    const id = Number(key);
    if (isWatchItemId(id) && isEditableStatus(value)) result[id] = value;
  }
  return result;
}

function redisStore(redis: Redis): Store {
  return {
    async getStatuses() {
      return sanitize(await redis.hgetall<Record<string, unknown>>(STATUS_KEY));
    },
    async setStatus(id, status) {
      await redis.hset(STATUS_KEY, { [id]: status });
    },
    async hit(key, ttlSeconds) {
      const count = await redis.incr(key);
      if (count === 1) await redis.expire(key, ttlSeconds);
      return count;
    },
    async reset(key) {
      await redis.del(key);
    },
  };
}

/** Local-dev fallback. Kept on globalThis so it survives hot reloads. */
function memoryStore(): Store {
  const g = globalThis as typeof globalThis & {
    __watchlistMemory?: {
      statuses: Map<number, EditableStatus>;
      counters: Map<string, { count: number; expires: number }>;
    };
  };
  g.__watchlistMemory ??= { statuses: new Map(), counters: new Map() };
  const mem = g.__watchlistMemory;

  return {
    async getStatuses() {
      return Object.fromEntries(mem.statuses);
    },
    async setStatus(id, status) {
      mem.statuses.set(id, status);
    },
    async hit(key, ttlSeconds) {
      const now = Date.now();
      const current = mem.counters.get(key);
      const next =
        current && current.expires > now
          ? { ...current, count: current.count + 1 }
          : { count: 1, expires: now + ttlSeconds * 1000 };
      mem.counters.set(key, next);
      return next.count;
    },
    async reset(key) {
      mem.counters.delete(key);
    },
  };
}

function createStore(): Store {
  // Vercel's Upstash integration injects KV_* names; a direct Upstash setup uses UPSTASH_*.
  const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
  const token =
    process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) return redisStore(new Redis({ url, token }));

  console.warn(
    "[store] No Upstash Redis env vars found — using in-memory storage. " +
      "Statuses will not persist or sync between devices.",
  );
  return memoryStore();
}

let store: Store | undefined;
export function getStore(): Store {
  store ??= createStore();
  return store;
}
