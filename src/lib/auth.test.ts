import { describe, expect, it } from "vitest";
import { AUTH_MAX_AGE, checkPin, createToken, verifyToken } from "./auth";

const config = { pin: "4242", secret: "test-secret" };

describe("checkPin", () => {
  it("accepts the right PIN and rejects others", () => {
    expect(checkPin("4242", config)).toBe(true);
    expect(checkPin(" 4242 ", config)).toBe(true);
    expect(checkPin("4243", config)).toBe(false);
    expect(checkPin("", config)).toBe(false);
  });
});

describe("tokens", () => {
  const now = Date.UTC(2026, 10, 29);

  it("verifies a fresh token", () => {
    expect(verifyToken(createToken(config, now), config, now)).toBe(true);
  });

  it("rejects tampered, foreign and malformed tokens", () => {
    const token = createToken(config, now);
    const [v, iat, sig] = token.split(".");
    expect(verifyToken(`${v}.${Number(iat) + 1}.${sig}`, config, now)).toBe(false);
    expect(verifyToken(token, { ...config, secret: "other" }, now)).toBe(false);
    expect(verifyToken("garbage", config, now)).toBe(false);
    expect(verifyToken(undefined, config, now)).toBe(false);
    expect(verifyToken(token, null, now)).toBe(false);
  });

  it("is invalidated when the PIN changes", () => {
    const token = createToken(config, now);
    expect(verifyToken(token, { ...config, pin: "0000" }, now)).toBe(false);
  });

  it("expires after the max age", () => {
    const token = createToken(config, now);
    const later = now + (AUTH_MAX_AGE + 60) * 1000;
    expect(verifyToken(token, config, later)).toBe(false);
  });
});
