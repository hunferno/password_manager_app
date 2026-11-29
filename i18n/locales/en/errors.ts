import type { TranslationShape } from "../../types";
import type fr from "../fr/errors";

const errors: TranslationShape<typeof fr> = {
  network: "A network error occurred",
  authMissing: "Authentication key not found.",
  notImplemented: "Feature not implemented.",
  sessionExpired: {
    title: "Error",
    message: "Your session has expired",
  },
  biometric: {
    prompt: "Confirm your identity",
    cancel: "CANCEL",
    successTitle: "Success",
    successMessage: "Signed in successfully",
  },
  emailCheck: {
    invalidResponse: "Invalid server response while checking the email address.",
    unavailable: "Unable to check the email address right now.",
  },
  login: {
    wrongPassword: "Incorrect password. Please try again.",
    notVerified: "You haven't confirmed your email.",
  },
  verificationEmail: {
    sendFailed:
      "Unable to send the verification email. Try again in a moment or check your internet connection.",
  },
};

export default errors;
