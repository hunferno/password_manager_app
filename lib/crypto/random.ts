import { getRandomBytes } from "expo-crypto";

const UINT32_RANGE = 2 ** 32;

/**
 * Renvoie un entier uniforme dans [0, max) à partir d'une source
 * cryptographique (expo-crypto, synchrone).
 * Les tirages au-delà du plus grand multiple de `max` sont rejetés pour
 * éviter le biais modulo.
 */
export function secureRandomInt(max: number): number {
  if (!Number.isInteger(max) || max <= 0 || max > UINT32_RANGE) {
    throw new RangeError(`secureRandomInt : max doit être un entier dans ]0, 2^32] (reçu ${max})`);
  }
  // Plus grand multiple de max représentable sur 32 bits.
  const limit = UINT32_RANGE - (UINT32_RANGE % max);
  for (;;) {
    const bytes = getRandomBytes(4);
    const value = ((bytes[0] << 24) | (bytes[1] << 16) | (bytes[2] << 8) | bytes[3]) >>> 0;
    if (value < limit) return value % max;
  }
}
