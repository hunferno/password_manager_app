import { useCallback } from "react";
import { useTranslation } from "react-i18next";
import toaster from "../../components/toaster";
import { copyWithAutoClear } from "../../lib/clipboard";
import { haptics } from "../../lib/haptics";

/** Copie une valeur sensible : retour haptique, toast et effacement après 30 s. */
export function useCopy() {
  const { t } = useTranslation("common");
  return useCallback(
    async (value: string, label: string) => {
      if (!value) return;
      await copyWithAutoClear(value);
      haptics.success();
      toaster("success", t("copied.title", { label }), t("copied.message"), 2500);
    },
    [t]
  );
}
