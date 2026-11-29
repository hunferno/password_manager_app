import type { TranslationShape } from "../../types";
import type fr from "../fr/settings";

const settings: TranslationShape<typeof fr> = {
  title: "Settings",
  sections: {
    account: "Account",
    security: "Security",
    appearance: "Appearance",
    session: "Session",
  },
  account: {
    fallback: "Account",
    subtitle: "Lockwords account",
    changePassword: "Change master password",
  },
  biometrics: {
    title: "Biometric unlock",
    available: "Fingerprint or face",
    unavailable: "Not available on this device",
    prompt: "Turn on biometric unlock",
    disabledTitle: "Biometrics turned off",
    disabledMessage: "Locking will now sign you out.",
    enabledTitle: "Biometrics turned on",
    enabledMessage: "Unlock Lockwords with your fingerprint.",
  },
  autoLock: {
    title: "Auto-lock",
    withBiometrics: "After inactivity or when leaving the app",
    withoutBiometrics: "Without biometrics, you'll be signed out",
    immediate: "Immediately",
    minutes: "{{count}} min",
  },
  theme: {
    title: "Theme",
    system: "Auto",
    light: "Light",
    dark: "Dark",
  },
  language: {
    systemA11y: "Automatic language",
  },
  logout: {
    title: "Sign out",
    confirmTitle: "Sign out?",
    confirmMessage: "You'll need to enter your master password to come back.",
  },
  changePassword: {
    title: "Master password",
    intro: "The master password protects access to your vault. Make it long and unique.",
    current: "Current password",
    new: "New password",
    confirm: "Confirm new password",
    submit: "Change password",
    successTitle: "Password changed",
    successMessage: "Use it next time you sign in.",
  },
};

export default settings;
