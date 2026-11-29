import i18n from "../../i18n";

const pad = (value: number) => String(value).padStart(2, "0");

/**
 * Formate une date dans la langue courante :
 * fr « 05 mars 2024 à 14h07 », en « March 05, 2024 at 14:07 », es « 05 de marzo de 2024 a las 14:07 ».
 * Renvoie une chaîne vide si la date est absente ou invalide.
 */
export function formatDateTime(input?: string | number | Date | null): string {
  if (input === undefined || input === null || input === "") return "";
  const date = input instanceof Date ? input : new Date(input);
  if (Number.isNaN(date.getTime())) return "";

  const months = i18n.t("date.months", { returnObjects: true }) as unknown as readonly string[];
  return i18n.t("date.dateTime", {
    day: pad(date.getDate()),
    month: months[date.getMonth()],
    year: date.getFullYear(),
    hours: pad(date.getHours()),
    minutes: pad(date.getMinutes()),
  });
}

/** @deprecated Utiliser formatDateTime (suit la langue choisie). */
export const formatDateTimeFr = formatDateTime;
