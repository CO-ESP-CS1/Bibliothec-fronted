import { toUserFriendlyError } from "./api-errors";
import type {
  AccesLectureResponse,
  AdminAchat,
  AdminLivre,
  AdminStats,
  AdminUtilisateur,
  AchatStatutResponse,
  AuthResponse,
  BibliothequeItem,
  CatalogueResponse,
  Categorie,
  InitierAchatResponse,
  LienLectureResponse,
  LivrePublic,
  OperateursResponse,
  Utilisateur,
} from "./types";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3000/api";

export function lectureFichierUrl(lectureToken: string): string {
  return `${API_URL}/lecture/fichier/${lectureToken}`;
}

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function parseError(res: Response): Promise<string> {
  let raw = "";
  try {
    const body = await res.json();
    if (typeof body.message === "string") raw = body.message;
    else if (Array.isArray(body.message)) raw = body.message.join(", ");
    else raw = JSON.stringify(body);
  } catch {
    raw = res.statusText || "";
  }
  return toUserFriendlyError(raw, res.status);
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

  const res = await fetch(`${API_URL}${path}`, { ...init, headers });

  if (!res.ok) {
    throw new ApiError(res.status, await parseError(res));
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
    onUploadProgress?: (percent: number) => void;
    signal?: AbortSignal;
  },
): Promise<T> {
  const { token, formData, onUploadProgress, signal } = options;

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API_URL}${path}`);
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

  changerMotDePasse: (
    token: string,
    data: { ancienMotDePasse: string; nouveauMotDePasse: string },
  ) =>
    apiFetch<{ message: string }>("/auth/mot-de-passe", {
      method: "PATCH",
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
  initier: (
    token: string,
    data: { livreId: string; numeroTelephone: string; operateur?: string },
  ) =>
    apiFetch<InitierAchatResponse>("/achats", {
      method: "POST",
      token,
      body: JSON.stringify(data),
    }),

  bibliotheque: (token: string) =>
    apiFetch<BibliothequeItem[]>("/achats/bibliotheque", { token }),

  statut: (token: string, id: string) =>
    apiFetch<AchatStatutResponse>(`/achats/${id}`, { token }),

  confirmerSimulation: (token: string, id: string) =>
    apiFetch<{ traite: boolean; statut?: string; raison?: string }>(
      `/achats/${id}/confirmer-simulation`,
      { method: "POST", token },
    ),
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

  livres: (token: string) =>
    apiFetch<AdminLivre[]>("/admin/livres", { token }),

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

  modifierLivre: (token: string, id: string, data: Record<string, unknown>) =>
    apiFetch<AdminLivre>(`/admin/livres/${id}`, {
      method: "PATCH",
      token,
      body: JSON.stringify(data),
    }),

  archiverLivre: (token: string, id: string) =>
    apiFetch<{ message: string }>(`/admin/livres/${id}`, {
      method: "DELETE",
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
};

export { API_URL };
