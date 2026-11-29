import type { TranslationShape } from "../../types";
import type fr from "../fr/common";

const common: TranslationShape<typeof fr> = {
  actions: {
    add: "Añadir",
    back: "Atrás",
    cancel: "Cancelar",
    close: "Cerrar",
    continue: "Continuar",
    copy: "Copiar",
    delete: "Eliminar",
    edit: "Editar",
    retry: "Reintentar",
    save: "Guardar",
  },
  copied: {
    title: "{{label}} copiado",
    message: "Se borrará del portapapeles en 30 s",
  },
  strength: {
    label: "Seguridad: {{label}}",
    empty: "sin contraseña",
    levels: ["Muy débil", "Débil", "Media", "Segura", "Muy segura"],
  },
  password: {
    show: "Mostrar contraseña",
    hide: "Ocultar contraseña",
    hidden: "Contraseña oculta",
  },
  date: {
    months: [
      "enero",
      "febrero",
      "marzo",
      "abril",
      "mayo",
      "junio",
      "julio",
      "agosto",
      "septiembre",
      "octubre",
      "noviembre",
      "diciembre",
    ],
    dateTime: "{{day}} de {{month}} de {{year}} a las {{hours}}:{{minutes}}",
  },
  language: {
    title: "Idioma",
    system: "Auto",
    names: { fr: "Français", en: "English", es: "Español" },
  },
  errors: {
    generic: "Se ha producido un error.",
    server: "Se ha producido un error al contactar con el servidor.",
    network: "Se ha producido un error de red.",
  },
};

export default common;
