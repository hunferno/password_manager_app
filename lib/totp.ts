import { hmacSha1 } from "./crypto/sha1";

export type TotpConfig = {
  secret: Uint8Array;
  digits: number;
  period: number;
  issuer?: string;
  account?: string;
};

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
const DEFAULT_DIGITS = 6;
const DEFAULT_PERIOD = 30;
const MIN_RAW_SECRET_LENGTH = 16;

/**
 * Décode une chaîne base32 (RFC 4648). Insensible à la casse ; les espaces et
 * les '=' sont ignorés. Renvoie null si un caractère est invalide.
 */
export function decodeBase32(input: string): Uint8Array | null {
  const clean = input.replace(/[\s=]/g, "").toUpperCase();
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const char of clean) {
    const value = BASE32_ALPHABET.indexOf(char);
    if (value < 0) return null;
    buffer = ((buffer << 5) | value) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >>> bits) & 0xff);
    }
  }
  return Uint8Array.from(bytes);
}

function parseIntInRange(value: string, min: number, max: number): number | null {
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return parsed >= min && parsed <= max ? parsed : null;
}

function decodeComponent(value: string): string {
  return decodeURIComponent(value.replace(/\+/g, " "));
}

function parseOtpauthUri(uri: string): TotpConfig | null {
  const match = /^otpauth:\/\/([^/?#]+)\/([^?#]*)(?:\?([^#]*))?/i.exec(uri);
  if (!match || match[1].toLowerCase() !== "totp") return null;

  const label = decodeComponent(match[2]);
  const params = new Map<string, string>();
  for (const pair of (match[3] ?? "").split("&")) {
    if (!pair) continue;
    const separator = pair.indexOf("=");
    const key = separator < 0 ? pair : pair.slice(0, separator);
    const value = separator < 0 ? "" : pair.slice(separator + 1);
    params.set(decodeComponent(key).toLowerCase(), decodeComponent(value));
  }

  const algorithm = params.get("algorithm");
  if (algorithm !== undefined && algorithm.toUpperCase() !== "SHA1") return null;

  const secret = decodeBase32(params.get("secret") ?? "");
  if (!secret || secret.length === 0) return null;

  const digitsParam = params.get("digits");
  const digits = digitsParam === undefined ? DEFAULT_DIGITS : parseIntInRange(digitsParam, 6, 8);
  const periodParam = params.get("period");
  const period =
    periodParam === undefined ? DEFAULT_PERIOD : parseIntInRange(periodParam, 1, 86_400);
  if (digits === null || period === null) return null;

  // Libellé « Émetteur:compte » ou « compte ».
  const colon = label.indexOf(":");
  const labelIssuer = colon >= 0 ? label.slice(0, colon).trim() : "";
  const account = (colon >= 0 ? label.slice(colon + 1) : label).trim();
  const issuer = params.get("issuer")?.trim() || labelIssuer;

  return {
    secret,
    digits,
    period,
    ...(issuer ? { issuer } : {}),
    ...(account ? { account } : {}),
  };
}

/**
 * Une clé brute ressemble à du base32 : une seule casse, et si elle est
 * découpée en groupes (« ABCD EFGH IJKL MNOP »), des groupes réguliers.
 * Cela écarte le texte libre composé uniquement de lettres.
 */
function looksLikeRawSecret(input: string): boolean {
  const compact = input.replace(/[\s=]/g, "");
  if (compact.length < MIN_RAW_SECRET_LENGTH) return false;
  if (compact !== compact.toUpperCase() && compact !== compact.toLowerCase()) return false;
  const groups = input.replace(/=/g, "").split(/\s+/).filter(Boolean);
  if (groups.length > 1) {
    const size = groups[0].length;
    const regular = groups.every((group, index) =>
      index === groups.length - 1 ? group.length <= size : group.length === size
    );
    if (!regular) return false;
  }
  return true;
}

/**
 * Interprète un secret TOTP saisi par l'utilisateur : URI `otpauth://totp/...`
 * (SHA1 uniquement) ou clé base32 brute d'au moins 16 caractères.
 * Renvoie null pour tout autre contenu.
 */
export function parseTotpSecret(input: string | undefined | null): TotpConfig | null {
  const value = input?.trim();
  if (!value) return null;

  if (/^otpauth:/i.test(value)) {
    try {
      return parseOtpauthUri(value);
    } catch {
      // Séquence d'échappement invalide dans l'URI.
      return null;
    }
  }

  if (!looksLikeRawSecret(value)) return null;
  const secret = decodeBase32(value);
  if (!secret) return null;
  return { secret, digits: DEFAULT_DIGITS, period: DEFAULT_PERIOD };
}

/** Génère le code TOTP (RFC 6238, HMAC-SHA1) pour l'instant donné. */
export function generateTotp(config: TotpConfig, timestampMs: number): string {
  const counter = Math.floor(Math.floor(timestampMs / 1000) / config.period);
  const message = new Uint8Array(8);
  const view = new DataView(message.buffer);
  view.setUint32(0, Math.floor(counter / 2 ** 32));
  view.setUint32(4, counter >>> 0);

  const hash = hmacSha1(config.secret, message);
  const offset = hash[hash.length - 1] & 0x0f;
  const binary =
    ((hash[offset] & 0x7f) << 24) |
    (hash[offset + 1] << 16) |
    (hash[offset + 2] << 8) |
    hash[offset + 3];
  const code = binary % 10 ** config.digits;
  return code.toString().padStart(config.digits, "0");
}

/** Secondes restantes avant le prochain code (entre 1 et period). */
export function totpSecondsRemaining(config: TotpConfig, timestampMs: number): number {
  const seconds = Math.floor(timestampMs / 1000);
  return config.period - (((seconds % config.period) + config.period) % config.period);
}
