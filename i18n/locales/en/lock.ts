import type { TranslationShape } from "../../types";
import type fr from "../fr/lock";

const lock: TranslationShape<typeof fr> = {
  prompt: "Unlock Lockwords",
  locked: "Your vault is locked.",
  unlock: "Unlock",
};

export default lock;
