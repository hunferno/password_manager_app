import type { TranslationShape } from "../../types";
import type fr from "../fr/errors";

const errors: TranslationShape<typeof fr> = {
  network: "A network error occurred",
  timeout: "The server is taking too long to respond. Check your connection and try again.",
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
  /** Messages des codes d'erreur de l'API (champ `code`). */
  api: {
    VALIDATION_ERROR: "Some information is invalid.",
    WEAK_PASSWORD: "The password must contain at least 8 characters, 1 letter, 1 number and 1 special character.",
    INVALID_JSON: "The request is invalid.",
    PAYLOAD_TOO_LARGE: "The data sent is too large.",
    NOT_FOUND: "Resource not found.",
    RATE_LIMITED: "Too many attempts. Try again in a few minutes.",
    SERVER_ERROR: "Something went wrong on the server. Try again later.",
    SERVICE_UNAVAILABLE: "The service is temporarily unavailable.",
    EMAIL_SEND_FAILED: "The email couldn't be sent. Try again in a moment.",
    UNAUTHENTICATED: "Please sign in again.",
    TOKEN_INVALID: "Your session has expired. Please sign in again.",
    INVALID_CREDENTIALS: "Incorrect email or password.",
    ACCOUNT_NOT_VERIFIED: "You haven't confirmed your email.",
    EMAIL_TAKEN: "An account already exists with this email.",
    ALREADY_VERIFIED: "Your account is already verified.",
    OTP_INVALID: "Incorrect code.",
    OTP_EXPIRED: "This code has expired. Request a new one.",
    OTP_TOO_MANY_ATTEMPTS: "Too many incorrect codes. Request a new one.",
    OTP_RESEND_TOO_SOON: "Wait a minute before requesting a new code.",
    OLD_PASSWORD_INCORRECT: "Your current password is incorrect.",
    ITEM_NOT_FOUND: "This item no longer exists.",
  },
  attemptsRemaining_one: "{{count}} attempt left",
  attemptsRemaining_other: "{{count}} attempts left",
};

export default errors;
