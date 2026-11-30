import type { TranslationShape } from "../../types";
import type fr from "../fr/auth";

const auth: TranslationShape<typeof fr> = {
  shared: {
    signIn: "Iniciar sesión",
    createAccount: "Crear una cuenta",
    email: "Correo electrónico",
    emailPlaceholder: "usted@ejemplo.com",
    masterPassword: "Contraseña maestra",
    confirmPassword: "Confirmar la contraseña",
    sending: "Enviando…",
  },
  stepIndicator: "Paso {{current}} de {{total}}",
  launch: {
    tagline: "La app que protege sus contraseñas. Descanse con tranquilidad.",
    unlock: "Desbloquear",
    unlockWithBiometrics: "Desbloquear con biometría",
  },
  login: {
    steps: {
      email: {
        title: "Iniciar sesión",
        subtitle: "Introduzca su correo para acceder a su caja fuerte.",
      },
      password: {
        title: "Bienvenido de nuevo",
        subtitle: "Correo reconocido. Introduzca su contraseña maestra.",
      },
    },
    noAccount: "¿Aún no tiene cuenta?",
    emailNotFound: "Correo no reconocido",
    forgotPassword: "¿Olvidó su contraseña?",
    pending: {
      title: "Cuenta pendiente de verificación",
      hint: "¿Recuerda su contraseña? Introdúzcala abajo y pulse «Iniciar sesión».",
      resend: "Reenviar el código por correo",
      haveCode: "Ya tengo el código, verificar mi cuenta",
    },
    codeResentToast: {
      title: "Código reenviado",
      message: "Revise su bandeja de entrada",
    },
  },
  register: {
    steps: {
      email: {
        title: "Crear una cuenta",
        subtitle: "Empecemos por su dirección de correo.",
      },
      password: {
        title: "Contraseña maestra",
        subtitle: "Es su aliada más valiosa: elíjala robusta y no la comparta.",
      },
      confirm: {
        title: "Confirmación",
        subtitle: "¡Recibido! Introdúzcala de nuevo para confirmarla.",
      },
      biometrics: {
        title: "Último detalle",
        subtitle: "Personalice la app a su gusto.",
      },
    },
    submit: "Crear mi cuenta",
    haveAccount: "¿Ya tiene cuenta?",
    emailExists: "Este correo ya está en uso",
    biometrics: {
      title: "Desbloqueo biométrico",
      description: "Desbloquee la app con su huella o su rostro.",
      switchLabel: "Activar el desbloqueo biométrico",
    },
  },
  verification: {
    title: "Verifique su correo",
    subtitleRegister: "Último paso: introduzca el código de {{length}} dígitos enviado a {{email}}.",
    subtitle: "Introduzca el código de {{length}} dígitos enviado a {{email}}.",
    verify: "Verificar",
    noCode: "¿No ha recibido el código?",
    resend: "Reenviar el código",
    inputLabel: "Código de verificación",
    inputHint: "{{typed}} de {{total}} dígitos introducidos",
    validity: "Este código es válido durante {{minutes}} minutos.",
    registeredToast: {
      title: "Registro",
      message: "Ya está registrado",
    },
    resentToast: {
      title: "Código reenviado",
      message: "Código reenviado correctamente",
    },
  },
  forgotPassword: {
    steps: {
      email: {
        title: "Contraseña olvidada",
        subtitle: "Introduzca su correo: le enviaremos un código de verificación.",
      },
      password: {
        title: "Nueva contraseña",
        subtitle: "Para terminar, elija una nueva contraseña maestra.",
      },
      done: {
        title: "Todo listo",
      },
    },
    sendCode: "Enviar el código",
    reset: "Restablecer la contraseña",
    successFallback: "Contraseña actualizada.",
    enterNewCode: "Introducir un nuevo código",
  },
};

export default auth;
