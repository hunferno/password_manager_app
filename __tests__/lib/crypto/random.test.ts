import { getRandomBytes } from "expo-crypto";

import { secureRandomInt } from "../../../lib/crypto/random";

const mockedGetRandomBytes = jest.mocked(getRandomBytes);

describe("secureRandomInt", () => {
  afterEach(() => {
    mockedGetRandomBytes.mockClear();
  });

  it("renvoie un entier dans [0, max)", () => {
    for (const max of [1, 2, 3, 10, 71, 1000, 2 ** 32]) {
      for (let i = 0; i < 50; i++) {
        const value = secureRandomInt(max);
        expect(Number.isInteger(value)).toBe(true);
        expect(value).toBeGreaterThanOrEqual(0);
        expect(value).toBeLessThan(max);
      }
    }
  });

  it("couvre toutes les valeurs d'un petit intervalle", () => {
    const seen = new Set<number>();
    for (let i = 0; i < 500; i++) seen.add(secureRandomInt(6));
    expect([...seen].sort()).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it("utilise 4 octets de expo-crypto en big-endian", () => {
    mockedGetRandomBytes.mockReturnValueOnce(Uint8Array.from([0, 0, 1, 2]));
    expect(secureRandomInt(1000)).toBe(258);
    expect(mockedGetRandomBytes).toHaveBeenCalledWith(4);
  });

  it("rejette les tirages biaisés au-delà du plus grand multiple de max", () => {
    // 2^32 % 3 = 1 : la valeur 0xFFFFFFFF doit être rejetée.
    mockedGetRandomBytes
      .mockReturnValueOnce(Uint8Array.from([255, 255, 255, 255]))
      .mockReturnValueOnce(Uint8Array.from([0, 0, 0, 5]));
    expect(secureRandomInt(3)).toBe(2);
    expect(mockedGetRandomBytes).toHaveBeenCalledTimes(2);
  });

  it.each([0, -1, 2 ** 32 + 1, 1.5, Number.NaN, Number.POSITIVE_INFINITY])(
    "lève une erreur pour max = %p",
    (max) => {
      expect(() => secureRandomInt(max)).toThrow(RangeError);
    }
  );
});
