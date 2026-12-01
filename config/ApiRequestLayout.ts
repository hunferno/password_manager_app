import axios, { type AxiosError, type AxiosRequestConfig, isAxiosError } from "axios";
import i18n from "../i18n";

/**
 * URL de l'API, fournie par la variable EXPO_PUBLIC_API_URL
 * (fichier .env à la racine en local, variables d'environnement EAS en build).
 * Voir .env.example.
 */
const BASE_URL = process.env.EXPO_PUBLIC_API_URL;

if (!BASE_URL) {
  console.error(
    "EXPO_PUBLIC_API_URL n'est pas définie : copiez .env.example en .env et renseignez l'URL de l'API."
  );
}

/** Au-delà, la requête échoue (« timeout of 15000ms exceeded ») au lieu de rester bloquée. */
export const API_TIMEOUT_MS = 15_000;

export const axiosAPI = axios.create({
  baseURL: BASE_URL,
  timeout: API_TIMEOUT_MS,
});

const buildAuthHeaders = (token?: string): AxiosRequestConfig["headers"] =>
  token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : undefined;

type ApiErrorBody = { code?: string; message?: string; attemptsRemaining?: number };

/** Erreur d'appel à l'API : message traduit + code stable renvoyé par le serveur. */
export class ApiRequestError extends Error {
  readonly code?: string;
  readonly status?: number;
  readonly attemptsRemaining?: number;

  constructor(
    message: string,
    options: { code?: string; status?: number; attemptsRemaining?: number; cause?: unknown } = {}
  ) {
    // `cause` garde l'erreur d'origine (ex. erreur réseau axios) pour le diagnostic.
    super(message, { cause: options.cause });
    this.name = "ApiRequestError";
    this.code = options.code;
    this.status = options.status;
    this.attemptsRemaining = options.attemptsRemaining;
  }
}

/**
 * Message à afficher pour une réponse d'erreur : traduction du code si l'app le connaît,
 * sinon message du serveur (en français).
 */
function messageFor(body: ApiErrorBody | undefined, fallback: string): string {
  const key = body?.code ? `errors:api.${body.code}` : undefined;
  const translate = i18n.t as unknown as (key: string, options?: Record<string, unknown>) => string;
  let message = key && i18n.exists(key) ? translate(key) : body?.message ?? fallback;
  if (body?.code === "OTP_INVALID" && typeof body.attemptsRemaining === "number") {
    message = `${message} ${translate("errors:attemptsRemaining", { count: body.attemptsRemaining })}`;
  }
  return message;
}

export const normalizeError = (error: unknown): ApiRequestError => {
  if (isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorBody>;
    const body = axiosError.response?.data;
    // Pas de réponse du serveur : message traduit plutôt que « Network Error » brut.
    if (!axiosError.response) {
      const key = axiosError.code === "ECONNABORTED" ? "errors:timeout" : "errors:network";
      return new ApiRequestError(i18n.t(key), { code: axiosError.code, cause: error });
    }
    const fallback = axiosError.response?.statusText || axiosError.message;
    return new ApiRequestError(messageFor(body, fallback), {
      code: body?.code,
      status: axiosError.response?.status,
      attemptsRemaining: body?.attemptsRemaining,
      cause: error,
    });
  }

  if (error instanceof ApiRequestError) return error;
  if (error instanceof Error) return new ApiRequestError(error.message);
  return new ApiRequestError(i18n.t("errors:network"));
};

// Session expirée ou révoquée (mot de passe changé ailleurs) : l'app se déconnecte.
const SESSION_ERROR_CODES = new Set(["TOKEN_INVALID", "UNAUTHENTICATED"]);
let onUnauthorized: (() => void) | null = null;

/** Enregistre l'action à lancer quand une requête authentifiée est refusée (401). */
export function setUnauthorizedHandler(handler: (() => void) | null): void {
  onUnauthorized = handler;
}

axiosAPI.interceptors.response.use(undefined, (error: unknown) => {
  if (isAxiosError(error)) {
    const sentToken = Boolean(error.config?.headers?.Authorization);
    const code = (error.response?.data as ApiErrorBody | undefined)?.code;
    if (sentToken && error.response?.status === 401 && code && SESSION_ERROR_CODES.has(code)) {
      onUnauthorized?.();
    }
  }
  return Promise.reject(error);
});

export async function axiosGetAPI<T = unknown>(
  url: string,
  token?: string
): Promise<T> {
  try {
    const response = await axiosAPI.get<T>(url, {
      headers: buildAuthHeaders(token),
    });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function axiosPostAPI<TResponse = unknown, TBody = unknown>(
  url: string,
  data: TBody,
  token?: string
): Promise<TResponse> {
  try {
    const response = await axiosAPI.post<TResponse>(url, data, {
      headers: buildAuthHeaders(token),
    });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function axiosPatchAPI<TResponse = unknown, TBody = unknown>(
  url: string,
  data: TBody,
  token?: string
): Promise<TResponse> {
  try {
    const response = await axiosAPI.patch<TResponse>(url, data, {
      headers: buildAuthHeaders(token),
    });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}

export async function axiosDeleteAPI<T = unknown>(
  url: string,
  token?: string
): Promise<T> {
  try {
    const response = await axiosAPI.delete<T>(url, {
      headers: buildAuthHeaders(token),
    });
    return response.data;
  } catch (error) {
    throw normalizeError(error);
  }
}
