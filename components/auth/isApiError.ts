/** Réponse d'erreur renvoyée par les méthodes de l'AuthContext. */
export type ApiError = { error: true; message: string; code?: string };

export function isApiError(value: unknown): value is ApiError {
  return (
    value !== null &&
    typeof value === "object" &&
    "error" in value &&
    (value as { error: unknown }).error === true
  );
}

/** Erreur de connexion d'un compte dont l'email n'est pas encore vérifié. */
export function isLoginNotVerifiedError(
  value: unknown
): value is ApiError & { code: "ACCOUNT_NOT_VERIFIED" } {
  return (
    value !== null &&
    typeof value === "object" &&
    "code" in value &&
    (value as { code: string }).code === "ACCOUNT_NOT_VERIFIED"
  );
}
