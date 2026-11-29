import "i18next";
import type { resources } from "./resources";

// Clés de traduction typées : t("cle.inexistante") est une erreur TypeScript.
declare module "i18next" {
  interface CustomTypeOptions {
    defaultNS: "common";
    resources: (typeof resources)["fr"];
  }
}
