import type { TranslationShape } from "../../types";
import type fr from "../fr/auth";

const auth: TranslationShape<typeof fr> = {
  shared: {
    signIn: "Sign in",
    createAccount: "Create an account",
    email: "Email",
    emailPlaceholder: "you@example.com",
    masterPassword: "Master password",
    confirmPassword: "Confirm password",
    sending: "Sending…",
  },
  stepIndicator: "Step {{current}} of {{total}}",
  launch: {
    tagline: "The app that keeps your passwords safe. Sleep soundly.",
    unlock: "Unlock",
    unlockWithBiometrics: "Unlock with biometrics",
  },
  login: {
    steps: {
      email: {
        title: "Sign in",
        subtitle: "Enter your email to access your vault.",
      },
      password: {
        title: "Welcome back",
        subtitle: "Email recognized. Enter your master password.",
      },
    },
    noAccount: "Don't have an account?",
    emailNotFound: "Email not recognized",
    forgotPassword: "Forgot password?",
    pending: {
      title: "Account pending verification",
      hint: "Remember your password? Enter it below, then tap “Sign in”.",
      resend: "Resend the code by email",
      haveCode: "I got the code, verify my account",
    },
    codeResentToast: {
      title: "Code resent",
      message: "Check your inbox",
    },
  },
  register: {
    steps: {
      email: {
        title: "Create an account",
        subtitle: "Let's start with your email address.",
      },
      password: {
        title: "Master password",
        subtitle: "It's your most precious ally: make it strong and keep it to yourself.",
      },
      confirm: {
        title: "Confirmation",
        subtitle: "Got it! Enter it again to confirm.",
      },
      biometrics: {
        title: "Final touch",
        subtitle: "Make the app your own.",
      },
    },
    submit: "Create my account",
    haveAccount: "Already have an account?",
    emailExists: "Email already in use",
    biometrics: {
      title: "Biometric unlock",
      description: "Unlock the app with your fingerprint or face.",
      switchLabel: "Enable biometric unlock",
    },
  },
  verification: {
    title: "Check your email",
    subtitleRegister: "Last step: enter the {{length}}-digit code sent to {{email}}.",
    subtitle: "Enter the {{length}}-digit code sent to {{email}}.",
    verify: "Verify",
    noCode: "Didn't get a code?",
    resend: "Resend code",
    inputLabel: "Verification code",
    inputHint: "{{typed}} of {{total}} digits entered",
    validity: "This code is valid for {{minutes}} minutes.",
    registeredToast: {
      title: "Sign-up",
      message: "You're now registered",
    },
    resentToast: {
      title: "Code resent",
      message: "Code resent successfully",
    },
  },
  forgotPassword: {
    steps: {
      email: {
        title: "Forgot password",
        subtitle: "Enter your email: we'll send you a verification code.",
      },
      password: {
        title: "New password",
        subtitle: "Last step: choose a new master password.",
      },
      done: {
        title: "All set",
      },
    },
    sendCode: "Send code",
    reset: "Reset password",
    successFallback: "Password updated.",
    enterNewCode: "Enter a new code",
  },
};

export default auth;
