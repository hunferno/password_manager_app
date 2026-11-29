import type { TranslationShape } from "../../types";
import type fr from "../fr/health";

const health: TranslationShape<typeof fr> = {
  title: "Salud",
  empty: {
    title: "Nada que analizar por ahora",
    description: "Añada credenciales para medir la seguridad de sus contraseñas.",
  },
  score: {
    a11y: "Puntuación de seguridad {{score}} de 100",
    label: "Puntuación de seguridad sobre 100",
    local: "Análisis hecho en su teléfono, no se envía nada.",
  },
  stats: { strong: "Seguras", weak: "Débiles", reused: "Reutilizadas" },
  reused: {
    title: "Contraseñas reutilizadas",
    description: "Si uno de estos sitios sufre un ataque, las demás cuentas del grupo quedan expuestas.",
    sameAs_one: "Misma contraseña que {{count}} otra",
    sameAs_other: "Misma contraseña que {{count}} otras",
  },
  weak: {
    title: "Contraseñas débiles",
    subtitle: "Demasiado corta o predecible",
  },
  allGood: {
    title: "Todo en orden",
    description: "Ninguna contraseña débil o reutilizada.",
  },
};

export default health;
