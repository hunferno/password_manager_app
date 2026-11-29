import type { TranslationShape } from "../../types";
import type fr from "../fr/settings";

const settings: TranslationShape<typeof fr> = {
  title: "Ajustes",
  sections: {
    account: "Cuenta",
    security: "Seguridad",
    appearance: "Apariencia",
    session: "Sesión",
  },
  account: {
    fallback: "Cuenta",
    subtitle: "Cuenta de Lockwords",
    changePassword: "Cambiar la contraseña maestra",
  },
  biometrics: {
    title: "Desbloqueo biométrico",
    available: "Huella o rostro",
    unavailable: "No disponible en este dispositivo",
    prompt: "Activar el desbloqueo biométrico",
    disabledTitle: "Biometría desactivada",
    disabledMessage: "A partir de ahora, el bloqueo cerrará su sesión.",
    enabledTitle: "Biometría activada",
    enabledMessage: "Desbloquee Lockwords con su huella.",
  },
  autoLock: {
    title: "Bloqueo automático",
    withBiometrics: "Tras inactividad o al salir de la app",
    withoutBiometrics: "Sin biometría, se cerrará su sesión",
    immediate: "Inmediato",
    minutes: "{{count}} min",
  },
  theme: {
    title: "Tema",
    system: "Auto",
    light: "Claro",
    dark: "Oscuro",
  },
  language: {
    systemA11y: "Idioma automático",
  },
  logout: {
    title: "Cerrar sesión",
    confirmTitle: "¿Cerrar sesión?",
    confirmMessage: "Tendrá que introducir su contraseña maestra para volver.",
  },
  changePassword: {
    title: "Contraseña maestra",
    intro: "La contraseña maestra protege el acceso a su bóveda. Elija una larga y única.",
    current: "Contraseña actual",
    new: "Nueva contraseña",
    confirm: "Confirmar la nueva contraseña",
    submit: "Cambiar la contraseña",
    successTitle: "Contraseña cambiada",
    successMessage: "Úsela en su próximo inicio de sesión.",
  },
};

export default settings;
