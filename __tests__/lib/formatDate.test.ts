import { formatDateTimeFr } from "../../lib/utils/formatDate";

describe("formatDateTimeFr", () => {
  it("formate une date au format français long", () => {
    expect(formatDateTimeFr(new Date(2024, 2, 5, 14, 7))).toBe(
      "05 mars 2024 à 14h07"
    );
  });

  it("accepte une chaîne ISO et un timestamp", () => {
    const date = new Date(2023, 11, 31, 9, 0);
    expect(formatDateTimeFr(date.toISOString())).toBe("31 décembre 2023 à 09h00");
    expect(formatDateTimeFr(date.getTime())).toBe("31 décembre 2023 à 09h00");
  });

  it.each([undefined, null, "", "pas une date"])(
    "renvoie une chaîne vide pour %p",
    (input) => {
      expect(formatDateTimeFr(input as string | null | undefined)).toBe("");
    }
  );
});
