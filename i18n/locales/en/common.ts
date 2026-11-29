import type { TranslationShape } from "../../types";
import type fr from "../fr/common";

const common: TranslationShape<typeof fr> = {
  actions: {
    add: "Add",
    back: "Back",
    cancel: "Cancel",
    close: "Close",
    continue: "Continue",
    copy: "Copy",
    delete: "Delete",
    edit: "Edit",
    retry: "Try again",
    save: "Save",
  },
  copied: {
    title: "{{label}} copied",
    message: "Cleared from the clipboard in 30 s",
  },
  strength: {
    label: "Strength: {{label}}",
    empty: "no password",
    levels: ["Very weak", "Weak", "Fair", "Strong", "Very strong"],
  },
  password: {
    show: "Show password",
    hide: "Hide password",
    hidden: "Hidden password",
  },
  date: {
    months: [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ],
    dateTime: "{{month}} {{day}}, {{year}} at {{hours}}:{{minutes}}",
  },
  language: {
    title: "Language",
    system: "Auto",
    names: { fr: "Français", en: "English", es: "Español" },
  },
  errors: {
    generic: "Something went wrong.",
    server: "Something went wrong while contacting the server.",
    network: "A network error occurred.",
  },
};

export default common;
