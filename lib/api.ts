import { toUserFriendlyError } from "./api-errors";
import type {
  AccesLectureResponse,
  AdminAchat,
  AdminLivre,
  AdminStats,
  AdminUtilisateur,
  AchatExterneEnAttente,
  AchatStatutResponse,
  AdminAchatDetail,
  AuthResponse,
  BibliothequeItem,
  CatalogueResponse,
  Categorie,
  CoordonneesBancaires,
  DeviseOption,
  IndicatifOption,
  InitierAchatExterneResponse,
  InitierAchatResponse,
  LienLectureResponse,
  LivrePublic,
  Notification,
  OperateursResponse,
  Utilisateur,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

const MESSAGE_RESEAU =
  "Connexion au service impossible. Vérifiez votre accès à internet et réessayez.";

export function lectureFichierUrl(lectureToken: string): string {
  return `${API_URL}/lecture/fichier/${lectureToken}`;
}

export class ApiError extends Error {
  lockedUntil?: string;
  remainingAttempts?: number;

  constructor(
    public status: number,
    message: string,
    lockedUntil?: string,
    remainingAttempts?: number,
  ) {
    super(message);
    this.name = "ApiError";
    this.lockedUntil = lockedUntil;
    this.remainingAttempts = remainingAttempts;
  }
}

async function parseError(
  res: Response,
): Promise<{ message: string; lockedUntil?: string; remainingAttempts?: number }> {
  let raw = "";
  let lockedUntil: string | undefined;
  let remainingAttempts: number | undefined;
  try {
    const body = await res.json();
    if (typeof body.message === "string") raw = body.message;
    else if (Array.isArray(body.message)) raw = body.message.join(", ");
    else raw = JSON.stringify(body);
    if (typeof body.lockedUntil === "string") lockedUntil = body.lockedUntil;
    if (typeof body.remainingAttempts === "number") {
      remainingAttempts = body.remainingAttempts;
    }
  } catch {
    raw = res.statusText || "";
  }
  return {
    message: toUserFriendlyError(raw, res.status),
    lockedUntil,
    remainingAttempts,
  };
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, ...init } = options;
  const headers = new Headers(init.headers);

  if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, { ...init, headers });
  } catch (err) {
    // Le navigateur dit « Failed to fetch » : message lisible, type conservé (voir isNetworkError).
    if (err instanceof TypeError) throw new TypeError(MESSAGE_RESEAU);
    throw err;
  }

  if (!res.ok) {
    const { message, lockedUntil, remainingAttempts } = await parseError(res);
    throw new ApiError(res.status, message, lockedUntil, remainingAttempts);
  }

  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

/** Upload multipart avec suivi d’avancement (fetch ne expose pas la progression). */
export function uploadFormData<T>(
  path: string,
  options: {
    token: string;
    formData: FormData;
    method?: "POST" | "PATCH";
    onUploadProgress?: (percent: number) => void;
    signal?: AbortSignal;
  },
): Promise<T> {
  const { token, formData, method = "POST", onUploadProgress, signal } = options;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open(method, `${API_URL}${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.responseType = "json";

    const onAbort = () => {
      xhr.abort();
      reject(new ApiError(0, "Envoi annulé"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onUploadProgress) {
        onUploadProgress(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };

    xhr.onload = () => {
      signal?.removeEventListener("abort", onAbort);
      const res = xhr.response as { message?: string | string[] } | null;

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve((res ?? undefined) as T);
        return;
      }

      let raw = "";
      if (res?.message) {
        raw = Array.isArray(res.message) ? res.message.join(", ") : res.message;
      } else if (typeof xhr.responseText === "string" && xhr.responseText) {
        raw = xhr.responseText;
      }
      reject(new ApiError(xhr.status, toUserFriendlyError(raw, xhr.status)));
    };

    xhr.onerror = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(
        new ApiError(
          0,
          "Connexion interrompue pendant l’envoi. Vérifiez le réseau et ne fermez pas la page avant la fin.",
        ),
      );
    };

    xhr.onabort = () => {
      signal?.removeEventListener("abort", onAbort);
      reject(new ApiError(0, "Envoi annulé"));
    };

    xhr.send(formData);
  });
}

// ——— Auth ———
export const authApi = {
  inscription: (data: {
    nom: string;
    prenom: string;
    email: string;
    motDePasse: string;
  }) =>
    apiFetch<AuthResponse>("/auth/inscription", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  connexion: (data: { email: string; motDePasse: string }) =>
    apiFetch<AuthResponse>("/auth/connexion", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  moi: (token: string) =>
    apiFetch<Utilisateur>("/auth/moi", { token }),

  modifierProfil: (
    token: string,
    data: { nom: string; prenom: string },
  ) =>
    apiFetch<Utilisateur>("/auth/profil", {
      method: "PATCH",
      token,
      body: JSON.stringify(data),
    }),

  changerMotDePasse: (
    token: string,
    data: { ancienMotDePasse: string; nouveauMotDePasse: string },
  ) =>
    apiFetch<{ message: string } & Partial<AuthResponse>>("/auth/mot-de-passe", {
      method: "PATCH",
      token,
      body: JSON.stringify(data),
    }),

  supprimerCompte: (token: string, data: { motif: string }) =>
    apiFetch<{ message: string }>("/auth/compte", {
      method: "DELETE",
      token,
      body: JSON.stringify(data),
    }),
};

// ——— Catalogue ———
export const catalogueApi = {
  livres: (params?: {
    categorieId?: string;
    recherche?: string;
    page?: number;
    limit?: number;
  }) => {
    const q = new URLSearchParams();
    if (params?.categorieId) q.set("categorieId", params.categorieId);
    if (params?.recherche) q.set("recherche", params.recherche);
    if (params?.page) q.set("page", String(params.page));
    if (params?.limit) q.set("limit", String(params.limit));
    const qs = q.toString();
    return apiFetch<CatalogueResponse>(`/livres${qs ? `?${qs}` : ""}`);
  },

  livre: (id: string) => apiFetch<LivrePublic>(`/livres/${id}`),

  categories: () => apiFetch<Categorie[]>("/categories"),
};

// ——— Pawapay ———
export const pawapayApi = {
  operateurs: () => apiFetch<OperateursResponse>("/pawapay/operateurs"),
};

// ——— Achats ———
export const achatsApi = {
  devises: (token: string) =>
    apiFetch<{ devises: DeviseOption[] }>("/achats/meta/devises", { token }),

  indicatifsTelephone: (token: string) =>
    apiFetch<{ indicatifs: IndicatifOption[] }>(
      "/achats/meta/indicatifs-telephone",
      { token },
    ),

  coordonneesBancaires: (token: string) =>
    apiFetch<CoordonneesBancaires>("/achats/meta/coordonnees-bancaires", {
      token,
    }),

  initier: (
    token: string,
    data: { livreId: string; numeroTelephone: string; operateur?: string },
  ) =>
    apiFetch<InitierAchatResponse>("/achats", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  initierExterne: (token: string, data: { livreId: string }) =>
    apiFetch<InitierAchatExterneResponse>("/achats/externe", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  externesEnAttente: (token: string) =>
    apiFetch<AchatExterneEnAttente[]>("/achats/externes/en-attente", { token }),

  bibliotheque: (token: string) =>
    apiFetch<BibliothequeItem[]>("/achats/bibliotheque", { token }),

  statut: (token: string, id: string) =>
    apiFetch<AchatStatutResponse>(`/achats/${id}`, { token }),

  soumettrePreuve: (
    token: string,
    achatId: string,
    formData: FormData,
    options?: { onUploadProgress?: (percent: number) => void; signal?: AbortSignal },
  ) =>
    uploadFormData<{ achatId: string; statut: string; message: string }>(
      `/achats/${achatId}/soumettre-preuve`,
      { token, formData, ...options },
    ),

};

// ——— Notifications ———
export const notificationsApi = {
  lister: (token: string) =>
    apiFetch<Notification[]>("/notifications", { token }),

  nonLuesCount: (token: string) =>
    apiFetch<{ count: number }>("/notifications/non-lues/count", { token }),

  marquerLue: (token: string, id: string) =>
    apiFetch<Notification | null>(`/notifications/${id}/lu`, {
      method: "PATCH",
      token,
    }),

  marquerToutesLues: (token: string) =>
    apiFetch<{ message: string }>("/notifications/marquer-toutes-lues", {
      method: "POST",
      token,
    }),
};

// ——— Lecture ———
export const lectureApi = {
  genererLien: (token: string, achatId: string) =>
    apiFetch<LienLectureResponse>(`/lecture/achats/${achatId}/lien`, {
      method: "POST",
      token,
    }),

  acces: (token: string, lectureToken: string) =>
    apiFetch<AccesLectureResponse>(`/lecture/acces/${lectureToken}`, { token }),
};

// ——— Admin ———
export const adminApi = {
  stats: (token: string) =>
    apiFetch<AdminStats>("/admin/stats", { token }),

  utilisateurs: (token: string) =>
    apiFetch<AdminUtilisateur[]>("/admin/utilisateurs", { token }),

  achats: (token: string) =>
    apiFetch<AdminAchat[]>("/admin/achats", { token }),

  achatDetail: (token: string, id: string) =>
    apiFetch<AdminAchatDetail>(`/admin/achats/${id}`, { token }),

  validerPaiement: (token: string, id: string) =>
    apiFetch<{ message: string; statut: string }>(
      `/admin/achats/${id}/valider-paiement`,
      { method: "POST", token },
    ),

  refuserPaiement: (token: string, id: string, motif?: string) =>
    apiFetch<{ message: string; statut: string }>(
      `/admin/achats/${id}/refuser-paiement`,
      {
        method: "POST",
        token,
        body: JSON.stringify({ motif }),
      },
    ),

  revaliderPaiement: (token: string, id: string, motDePasseAdmin: string) =>
    apiFetch<{ message: string; statut: string }>(
      `/admin/achats/${id}/revalider-paiement`,
      {
        method: "POST",
        token,
        body: JSON.stringify({ motDePasseAdmin }),
      },
    ),

  livres: (token: string) =>
    apiFetch<AdminLivre[]>("/admin/livres", { token }),

  detailLivre: (token: string, id: string) =>
    apiFetch<AdminLivre>(`/admin/livres/${id}`, { token }),

  creerLivre: (
    token: string,
    formData: FormData,
    options?: { onUploadProgress?: (percent: number) => void; signal?: AbortSignal },
  ) =>
    uploadFormData<{
      id: string;
      titre: string;
      prix: number;
      statut: string;
      couvertureUrl: string | null;
    }>("/admin/livres", {
      token,
      formData,
      onUploadProgress: options?.onUploadProgress,
      signal: options?.signal,
    }),

  modifierLivre: (
    token: string,
    id: string,
    formData: FormData,
    options?: { onUploadProgress?: (percent: number) => void; signal?: AbortSignal },
  ) =>
    uploadFormData<{
      id: string;
      titre: string;
      prix: number;
      statut: string;
      couvertureUrl: string | null;
    }>(`/admin/livres/${id}`, {
      token,
      formData,
      method: "PATCH",
      onUploadProgress: options?.onUploadProgress,
      signal: options?.signal,
    }),

  archiverLivre: (token: string, id: string) =>
    apiFetch<{ message: string }>(`/admin/livres/${id}`, {
      method: "DELETE",
      token,
    }),

  desarchiverLivre: (token: string, id: string) =>
    apiFetch<{ message: string }>(`/admin/livres/${id}/desarchiver`, {
      method: "POST",
      token,
    }),

  creerCategorie: (
    token: string,
    data: { nom: string; description?: string },
  ) =>
    apiFetch<Categorie>("/admin/categories", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  modifierCategorie: (
    token: string,
    id: string,
    data: { nom?: string; description?: string },
  ) =>
    apiFetch<Categorie>(`/admin/categories/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(data),
    }),
};

export { API_URL };
