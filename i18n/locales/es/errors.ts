import type { TranslationShape } from "../../types";
import type fr from "../fr/errors";

const errors: TranslationShape<typeof fr> = {
  network: "Se ha producido un error de red",
  authMissing: "No se encontró la clave de autenticación.",
  notImplemented: "Función no implementada.",
  sessionExpired: {
    title: "Error",
    message: "Su sesión ha caducado",
  },
  biometric: {
    prompt: "Confirme su identidad",
    cancel: "CANCELAR",
    successTitle: "Éxito",
    successMessage: "Sesión iniciada correctamente",
  },
  emailCheck: {
    invalidResponse: "Respuesta del servidor no válida al verificar la dirección de correo.",
    unavailable: "No se puede verificar la dirección de correo en este momento.",
  },
  login: {
    wrongPassword: "Contraseña incorrecta. Inténtelo de nuevo.",
    notVerified: "No ha confirmado su correo.",
  },
  verificationEmail: {
    sendFailed:
      "No se pudo enviar el correo de verificación. Inténtelo de nuevo en unos instantes o compruebe su conexión a internet.",
  },
};

export default errors;
