import * as Clipboard from "expo-clipboard";

/** Délai par défaut avant l'effacement automatique du presse-papiers. */
export const CLIPBOARD_CLEAR_DELAY_MS = 30_000;

let clearTimer: ReturnType<typeof setTimeout> | null = null;

/** Annule l'effacement programmé du presse-papiers, s'il y en a un. */
export function cancelClipboardClear(): void {
  if (clearTimer !== null) {
    clearTimeout(clearTimer);
    clearTimer = null;
  }
}

/**
 * Copie `value` dans le presse-papiers puis l'efface après `clearAfterMs`,
 * à condition qu'il contienne toujours cette valeur (on n'efface pas ce que
 * l'utilisateur a copié entre-temps). Une nouvelle copie annule l'effacement
 * précédent. Un délai <= 0 désactive l'effacement automatique.
 */
export async function copyWithAutoClear(
  value: string,
  clearAfterMs = CLIPBOARD_CLEAR_DELAY_MS
): Promise<void> {
  cancelClipboardClear();
  await Clipboard.setStringAsync(value);
  // Une autre copie a pu être lancée pendant l'attente : on garde la dernière.
  cancelClipboardClear();
  if (clearAfterMs <= 0) return;

  clearTimer = setTimeout(() => {
    clearTimer = null;
    void clearIfUnchanged(value);
  }, clearAfterMs);
}

async function clearIfUnchanged(value: string): Promise<void> {
  try {
    const current = await Clipboard.getStringAsync();
    if (current === value) await Clipboard.setStringAsync("");
  } catch {
    // Presse-papiers indisponible : rien à faire.
  }
}
