import { hmacSha1, sha1, toHex } from "../../../lib/crypto/sha1";

const bytes = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0));

describe("sha1", () => {
  it.each([
    ["", "da39a3ee5e6b4b0d3255bfef95601890afd80709"],
    ["abc", "a9993e364706816aba3e25717850c26c9cd0d89d"],
    [
      "abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq",
      "84983e441c3bd26ebaae4aa1f95129e5e54670f1",
    ],
    [
      "The quick brown fox jumps over the lazy dog",
      "2fd4e1c67a2d28fced849ee1bb76e7391b93eb12",
    ],
  ])("sha1(%p)", (input, expected) => {
    expect(toHex(sha1(bytes(input)))).toBe(expected);
  });

  it("gère un message de plusieurs blocs (1 000 000 × « a »)", () => {
    expect(toHex(sha1(new Uint8Array(1_000_000).fill(0x61)))).toBe(
      "34aa973cd4c4daa4f61eeb2bdbad27316534016f"
    );
  });
});

describe("hmacSha1 (RFC 2202)", () => {
  it("cas 1 : clé courte", () => {
    const key = new Uint8Array(20).fill(0x0b);
    expect(toHex(hmacSha1(key, bytes("Hi There")))).toBe(
      "b617318655057264e28bc0b6fb378c8ef146be00"
    );
  });

  it("cas 2 : clé texte", () => {
    expect(toHex(hmacSha1(bytes("Jefe"), bytes("what do ya want for nothing?")))).toBe(
      "effcdf6ae5eb2fa2d27416d5f184df9c259a7c79"
    );
  });

  it("cas 6 : clé plus longue qu'un bloc (hachée au préalable)", () => {
    const key = new Uint8Array(80).fill(0xaa);
    expect(
      toHex(hmacSha1(key, bytes("Test Using Larger Than Block-Size Key - Hash Key First")))
    ).toBe("aa4ae5e15272d00e95705637ce8a3b55ed402112");
  });
});
