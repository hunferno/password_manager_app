import type { TranslationShape } from "../../types";
import type fr from "../fr/vault";

const vault: TranslationShape<typeof fr> = {
  home: {
    title: "Bóveda",
    add: "Añadir un elemento",
    search: {
      label: "Buscar",
      placeholder: "Github, Netflix, wifi…",
    },
    filters: {
      all: "Todo",
      logins: "Credenciales",
      notes: "Notas",
      favorites: "Favoritos",
    },
    itemHint: "Abre el elemento. Deslice a la izquierda para más acciones.",
    copyPasswordOf: "Copiar la contraseña de {{name}}",
    loadError: "No se pudo cargar la bóveda",
    empty: {
      title: "Añada su primera credencial",
      description: "Sus contraseñas y notas están cifradas y disponibles en todos sus dispositivos.",
      action: "Añadir una credencial",
    },
    noResults: {
      title: "Sin resultados",
      query: "Nada coincide con «{{query}}».",
      filter: "No hay elementos en este filtro.",
    },
    addMenu: {
      title: "AÑADIR",
      login: { title: "Credencial", subtitle: "Sitio, aplicación, cuenta" },
      note: { title: "Nota segura", subtitle: "Código wifi, tarjeta, texto libre" },
    },
  },
  secureNote: "Nota segura",
  favorites: {
    add: "Añadir a favoritos",
    remove: "Quitar de favoritos",
  },
  delete: {
    title: "¿Eliminar «{{name}}»?",
    message: "Esta acción es definitiva.",
    successTitle: "Eliminado",
    successMessage: "«{{name}}» se ha eliminado.",
    errorTitle: "No se pudo eliminar",
  },
  detail: {
    notFound: {
      title: "Elemento no encontrado",
      description: "Es posible que se haya eliminado.",
    },
    fields: {
      username: "Usuario",
      password: "Contraseña",
      twoFA: "Código 2FA",
      website: "Sitio web",
      content: "Contenido",
      note: "Nota",
    },
    copyUsername: "Copiar el usuario",
    copyPassword: "Copiar la contraseña",
    copyTwoFA: "Copiar el código 2FA",
    copyNote: "Copiar la nota",
    openWebsite: "Abrir el sitio",
    secondsRemaining_one: "{{count}} segundo restante",
    secondsRemaining_other: "{{count}} segundos restantes",
    seconds: "{{count}} s",
    codeA11y: "Código {{code}}",
    emptyNote: "Esta nota está vacía.",
    updatedAt: "Modificado el {{date}}",
    createdAt: "Creado el {{date}}",
  },
  editLogin: {
    titleNew: "Nueva credencial",
    titleEdit: "Editar credencial",
    added: "Credencial añadida",
    updated: "Credencial modificada",
    name: { label: "Nombre", placeholder: "Github" },
    url: { label: "Sitio web", placeholder: "github.com" },
    username: { label: "Usuario o correo", placeholder: "nombre@ejemplo.com" },
    password: { label: "Contraseña", generate: "Generar una contraseña" },
    twoFA: {
      label: "Clave 2FA (opcional)",
      placeholder: "JBSWY3DPEHPK3PXP u otpauth://…",
      helper: "Pegue la clave secreta que proporciona el sitio para ver los códigos de 6 dígitos.",
    },
  },
  editNote: {
    titleNew: "Nueva nota",
    titleEdit: "Editar nota",
    added: "Nota añadida",
    updated: "Nota modificada",
    title: { label: "Título", placeholder: "Wifi de casa" },
    content: { label: "Contenido", placeholder: "Escriba el texto que desea proteger" },
  },
};

export default vault;
