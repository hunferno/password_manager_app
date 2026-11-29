import type { TranslationShape } from "../../types";
import type fr from "../fr/vault";

const vault: TranslationShape<typeof fr> = {
  home: {
    title: "Vault",
    add: "Add an item",
    search: {
      label: "Search",
      placeholder: "Github, Netflix, wifi…",
    },
    filters: {
      all: "All",
      logins: "Logins",
      notes: "Notes",
      favorites: "Favorites",
    },
    itemHint: "Opens the item. Swipe left for more actions.",
    copyPasswordOf: "Copy the password for {{name}}",
    loadError: "Couldn't load the vault",
    empty: {
      title: "Add your first login",
      description: "Your passwords and notes are encrypted and available on all your devices.",
      action: "Add a login",
    },
    noResults: {
      title: "No results",
      query: "Nothing matches “{{query}}”.",
      filter: "No items in this filter.",
    },
    addMenu: {
      title: "ADD",
      login: { title: "Login", subtitle: "Website, app, account" },
      note: { title: "Secure note", subtitle: "Wifi code, card, free text" },
    },
  },
  secureNote: "Secure note",
  favorites: {
    add: "Add to favorites",
    remove: "Remove from favorites",
  },
  delete: {
    title: "Delete “{{name}}”?",
    message: "This can't be undone.",
    successTitle: "Deleted",
    successMessage: "“{{name}}” has been deleted.",
    errorTitle: "Couldn't delete",
  },
  detail: {
    notFound: {
      title: "Item not found",
      description: "It may have been deleted.",
    },
    fields: {
      username: "Username",
      password: "Password",
      twoFA: "2FA code",
      website: "Website",
      content: "Content",
      note: "Note",
    },
    copyUsername: "Copy username",
    copyPassword: "Copy password",
    copyTwoFA: "Copy 2FA code",
    copyNote: "Copy note",
    openWebsite: "Open website",
    secondsRemaining_one: "{{count}} second left",
    secondsRemaining_other: "{{count}} seconds left",
    seconds: "{{count}} s",
    codeA11y: "Code {{code}}",
    emptyNote: "This note is empty.",
    updatedAt: "Updated {{date}}",
    createdAt: "Created {{date}}",
  },
  editLogin: {
    titleNew: "New login",
    titleEdit: "Edit login",
    added: "Login added",
    updated: "Login updated",
    name: { label: "Name", placeholder: "Github" },
    url: { label: "Website", placeholder: "github.com" },
    username: { label: "Username or email", placeholder: "name@example.com" },
    password: { label: "Password", generate: "Generate a password" },
    twoFA: {
      label: "2FA key (optional)",
      placeholder: "JBSWY3DPEHPK3PXP or otpauth://…",
      helper: "Paste the secret key provided by the website to show 6-digit codes.",
    },
  },
  editNote: {
    titleNew: "New note",
    titleEdit: "Edit note",
    added: "Note added",
    updated: "Note updated",
    title: { label: "Title", placeholder: "Home wifi" },
    content: { label: "Content", placeholder: "Enter the text to protect" },
  },
};

export default vault;
