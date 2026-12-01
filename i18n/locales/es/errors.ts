import type { TranslationShape } from "../../types";
import type fr from "../fr/errors";

const errors: TranslationShape<typeof fr> = {
  network: "Se ha producido un error de red",
  timeout: "El servidor tarda demasiado en responder. Compruebe su conexión e inténtelo de nuevo.",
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
  /** Messages des codes d'erreur de l'API (champ `code`). */
  api: {
    VALIDATION_ERROR: "Algunos datos no son válidos.",
    WEAK_PASSWORD: "La contraseña debe tener al menos 8 caracteres, 1 letra, 1 número y 1 carácter especial.",
    INVALID_JSON: "La solicitud no es válida.",
    PAYLOAD_TOO_LARGE: "Los datos enviados son demasiado grandes.",
    NOT_FOUND: "Recurso no encontrado.",
    RATE_LIMITED: "Demasiados intentos. Inténtelo de nuevo en unos minutos.",
    SERVER_ERROR: "Se ha producido un error en el servidor. Inténtelo más tarde.",
    SERVICE_UNAVAILABLE: "El servicio no está disponible temporalmente.",
    EMAIL_SEND_FAILED: "No se ha podido enviar el correo. Inténtelo de nuevo en un momento.",
    UNAUTHENTICATED: "Vuelva a iniciar sesión.",
    TOKEN_INVALID: "Su sesión ha caducado. Vuelva a iniciar sesión.",
    INVALID_CREDENTIALS: "Correo o contraseña incorrectos.",
    ACCOUNT_NOT_VERIFIED: "No ha confirmado su correo.",
    EMAIL_TAKEN: "Ya existe una cuenta con este correo.",
    ALREADY_VERIFIED: "Su cuenta ya está verificada.",
    OTP_INVALID: "Código incorrecto.",
    OTP_EXPIRED: "Este código ha caducado. Solicite uno nuevo.",
    OTP_TOO_MANY_ATTEMPTS: "Demasiados códigos incorrectos. Solicite uno nuevo.",
    OTP_RESEND_TOO_SOON: "Espere un minuto antes de solicitar un nuevo código.",
    OLD_PASSWORD_INCORRECT: "Su contraseña actual es incorrecta.",
    ITEM_NOT_FOUND: "Este elemento ya no existe.",
  },
  attemptsRemaining_one: "Queda {{count}} intento",
  attemptsRemaining_other: "Quedan {{count}} intentos",
};

export default errors;
