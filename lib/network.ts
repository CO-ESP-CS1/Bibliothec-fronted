import { ApiError } from "./api";

/** Erreur réseau ou backend injoignable (pas une réponse HTTP valide). */
export function isNetworkError(err: unknown): boolean {
  if (typeof navigator !== "undefined" && !navigator.onLine) return true;
  if (err instanceof TypeError) return true;
  return false;
}

/** Token expiré ou invalide — seul cas où on déconnecte hors ligne volontaire. */
export function isAuthError(err: unknown): boolean {
  return err instanceof ApiError && err.status === 401;
}
