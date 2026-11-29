import {
  decodeBase32,
  generateTotp,
  parseTotpSecret,
  totpSecondsRemaining,
  type TotpConfig,
} from "../../lib/totp";

const ascii = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0));
const RFC_SECRET_BASE32 = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"; // "12345678901234567890"

describe("decodeBase32", () => {
  it("décode selon la RFC 4648", () => {
    expect(decodeBase32(RFC_SECRET_BASE32)).toEqual(ascii("12345678901234567890"));
    expect(decodeBase32("MZXW6YQ=")).toEqual(ascii("foob"));
    expect(decodeBase32("MZXW6YTBOI======")).toEqual(ascii("foobar"));
    expect(decodeBase32("")).toEqual(new Uint8Array(0));
  });

  it("est insensible à la casse et ignore espaces et '='", () => {
    expect(decodeBase32("mzxw 6ytb oi==")).toEqual(ascii("foobar"));
  });

  it("renvoie null pour un caractère invalide", () => {
    expect(decodeBase32("MZXW1")).toBeNull();
    expect(decodeBase32("1234-5678")).toBeNull();
  });
});

describe("generateTotp (vecteurs RFC 6238, SHA1)", () => {
  const config: TotpConfig = { secret: ascii("12345678901234567890"), digits: 8, period: 30 };

  it.each([
    [59, "94287082"],
    [1111111109, "07081804"],
    [1111111111, "14050471"],
    [1234567890, "89005924"],
    [2000000000, "69279037"],
    [20000000000, "65353130"],
  ])("t = %p s -> %s", (seconds, expected) => {
    expect(generateTotp(config, seconds * 1000)).toBe(expected);
  });

  it("tronque à 6 chiffres avec zéro-padding", () => {
    const six = { ...config, digits: 6 };
    expect(generateTotp(six, 59_000)).toBe("287082");
    expect(generateTotp(six, 1111111109_000)).toBe("081804");
  });

  it("est stable sur toute la période", () => {
    expect(generateTotp(config, 30_000)).toBe(generateTotp(config, 59_999));
  });
});

describe("totpSecondsRemaining", () => {
  const config: TotpConfig = { secret: new Uint8Array(10), digits: 6, period: 30 };

  it("renvoie une valeur entre 1 et period", () => {
    expect(totpSecondsRemaining(config, 0)).toBe(30);
    expect(totpSecondsRemaining(config, 999)).toBe(30);
    expect(totpSecondsRemaining(config, 1_000)).toBe(29);
    expect(totpSecondsRemaining(config, 29_999)).toBe(1);
    expect(totpSecondsRemaining(config, 30_000)).toBe(30);
    expect(totpSecondsRemaining({ ...config, period: 60 }, 59_000)).toBe(1);
  });

  it("reste dans l'intervalle pour un horodatage négatif", () => {
    expect(totpSecondsRemaining(config, -1_000)).toBe(1);
  });
});

describe("parseTotpSecret", () => {
  it("accepte une URI otpauth complète", () => {
    const config = parseTotpSecret(
      `otpauth://totp/ACME%20Co:alice%40example.com?secret=${RFC_SECRET_BASE32}&digits=8&period=60&issuer=ACME+Co&algorithm=SHA1`
    );
    expect(config).toEqual({
      secret: ascii("12345678901234567890"),
      digits: 8,
      period: 60,
      issuer: "ACME Co",
      account: "alice@example.com",
    });
  });

  it("applique les valeurs par défaut et lit l'émetteur dans le libellé", () => {
    expect(parseTotpSecret("  otpauth://TOTP/Github:bob?secret=jbswy3dpehpk3pxp  ")).toEqual({
      secret: decodeBase32("JBSWY3DPEHPK3PXP"),
      digits: 6,
      period: 30,
      issuer: "Github",
      account: "bob",
    });
    expect(parseTotpSecret("otpauth://totp/?secret=JBSWY3DPEHPK3PXP&foo&algorithm=sha1")).toEqual(
      { secret: decodeBase32("JBSWY3DPEHPK3PXP"), digits: 6, period: 30 }
    );
  });

  it.each([
    ["hotp", "otpauth://hotp/X?secret=JBSWY3DPEHPK3PXP&counter=0"],
    ["SHA256", "otpauth://totp/X?secret=JBSWY3DPEHPK3PXP&algorithm=SHA256"],
    ["sans secret", "otpauth://totp/X?issuer=X"],
    ["secret invalide", "otpauth://totp/X?secret=ABC1"],
    ["digits 5", "otpauth://totp/X?secret=JBSWY3DPEHPK3PXP&digits=5"],
    ["digits 9", "otpauth://totp/X?secret=JBSWY3DPEHPK3PXP&digits=9"],
    ["digits non numérique", "otpauth://totp/X?secret=JBSWY3DPEHPK3PXP&digits=six"],
    ["period 0", "otpauth://totp/X?secret=JBSWY3DPEHPK3PXP&period=0"],
    ["échappement invalide", "otpauth://totp/%E0%A4%A?secret=JBSWY3DPEHPK3PXP"],
    ["URI mal formée", "otpauth://totp"],
  ])("refuse une URI (%s)", (_, uri) => {
    expect(parseTotpSecret(uri)).toBeNull();
  });

  it("accepte une clé base32 brute (espaces autorisés, casse unique)", () => {
    const expected = { secret: decodeBase32("JBSWY3DPEHPK3PXP"), digits: 6, period: 30 };
    expect(parseTotpSecret("JBSWY3DPEHPK3PXP")).toEqual(expected);
    expect(parseTotpSecret("jbsw y3dp ehpk 3pxp")).toEqual(expected);
    expect(parseTotpSecret(RFC_SECRET_BASE32)?.secret).toEqual(ascii("12345678901234567890"));
  });

  it.each([
    undefined,
    null,
    "",
    "   ",
    "1234-5678",
    "1234-5678 9012-3456 7890-1234",
    "JBSWY3DPEHPK3PX", // 15 caractères utiles
    "Mon code de secours wifi",
    "Penser a changer le mot de passe",
    "ceci est une note libre",
    "JBSWY3DPEHPK3PXP!",
  ])("refuse %p", (input) => {
    expect(parseTotpSecret(input)).toBeNull();
  });
});
