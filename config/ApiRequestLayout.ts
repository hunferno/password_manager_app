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

export const axiosAPI = axios.create({
  baseURL: BASE_URL,
});

const buildAuthHeaders = (token?: string): AxiosRequestConfig["headers"] =>
  token
    ? {
        Authorization: `Bearer ${token}`,
      }
    : undefined;

const normalizeError = (error: unknown): Error => {
  if (isAxiosError(error)) {
    const axiosError = error as AxiosError<{ message?: string }>;
    const message =
      axiosError.response?.data?.message ??
      axiosError.response?.statusText ??
      axiosError.message;
    return new Error(message);
  }

  if (error instanceof Error) {
    return error;
  }

  return new Error(i18n.t("errors:network"));
};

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
