import { createHash, createHmac, timingSafeEqual } from "node:crypto";

export const AUTH_COOKIE = "doomsday_auth";
export const AUTH_MAX_AGE = 60 * 60 * 24 * 365; // one year, in seconds

interface AuthConfig {
  pin: string;
  secret: string;
}

export function getAuthConfig(): AuthConfig | null {
  const pin = process.env.EDIT_PIN?.trim();
  const secret = process.env.AUTH_SECRET?.trim();
  return pin && secret ? { pin, secret } : null;
}

function safeEqual(a: string, b: string): boolean {
  // Hash first so the comparison is constant-time regardless of input length.
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkPin(input: string, config: AuthConfig): boolean {
  return safeEqual(input.trim(), config.pin);
}

/**
 * The PIN is part of the signature, so changing EDIT_PIN signs out every device.
 */
function sign(issuedAt: number, config: AuthConfig): string {
  return createHmac("sha256", config.secret)
    .update(`v1.${issuedAt}.${config.pin}`)
    .digest("base64url");
}

export function createToken(config: AuthConfig, now = Date.now()): string {
  const issuedAt = Math.floor(now / 1000);
  return `v1.${issuedAt}.${sign(issuedAt, config)}`;
}

export function verifyToken(
  token: string | undefined,
  config: AuthConfig | null,
  now = Date.now(),
): boolean {
  if (!token || !config) return false;
  const [version, issuedAtRaw, signature] = token.split(".");
  const issuedAt = Number(issuedAtRaw);
  if (version !== "v1" || !Number.isInteger(issuedAt) || !signature) return false;

  const age = Math.floor(now / 1000) - issuedAt;
  if (age < 0 || age > AUTH_MAX_AGE) return false;

  return safeEqual(signature, sign(issuedAt, config));
}

export function isAuthorized(token: string | undefined): boolean {
  return verifyToken(token, getAuthConfig());
}
