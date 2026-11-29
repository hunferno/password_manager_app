import { useCallback } from "react";
import toaster from "../../components/toaster";
import { copyWithAutoClear } from "../../lib/clipboard";
import { haptics } from "../../lib/haptics";

/** Copie une valeur sensible : retour haptique, toast et effacement après 30 s. */
export function useCopy() {
  return useCallback(async (value: string, label: string) => {
    if (!value) return;
    await copyWithAutoClear(value);
    haptics.success();
    toaster("success", `${label} copié`, "Effacé du presse-papiers dans 30 s", 2500);
  }, []);
}
