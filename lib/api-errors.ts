/** Longueur minimale alignée sur le backend (class-validator). */
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 72;

const VALIDATION_RULES: Array<{ pattern: RegExp; message: string }> = [
  {
    pattern: /^(ancienMotDePasse|nouveauMotDePasse|motDePasse).*must be longer than or equal to 8/i,
    message: "Le mot de passe doit contenir au moins 8 caractères.",
  },
  {
    pattern: /^nouveauMotDePasse.*must be longer than or equal to 8/i,
    message: "Le nouveau mot de passe doit contenir au moins 8 caractères.",
  },
  {
    pattern: /^ancienMotDePasse.*must be longer than or equal to 8/i,
    message: "Le mot de passe actuel doit contenir au moins 8 caractères.",
  },
  {
    pattern: /^(ancienMotDePasse|nouveauMotDePasse|motDePasse).*must be shorter than or equal to 72/i,
    message: "Le mot de passe ne doit pas dépasser 72 caractères.",
  },
  {
    pattern: /^email must be an email/i,
    message: "L'adresse e-mail n'est pas valide.",
  },
  {
    pattern: /^email must be shorter than/i,
    message: "L'adresse e-mail est trop longue.",
  },
  {
    pattern: /^(nom|prenom) must be shorter than/i,
    message: "Le nom ou le prénom est trop long (100 caractères maximum).",
  },
  {
    pattern: /^(nom|prenom) should not be empty/i,
    message: "Le nom et le prénom sont obligatoires.",
  },
  {
    pattern: /must be longer than or equal to 8 characters/i,
    message: "Le mot de passe doit contenir au moins 8 caractères.",
  },
  {
    pattern: /must be shorter than or equal to 72 characters/i,
    message: "Le mot de passe ne doit pas dépasser 72 caractères.",
  },
  {
    pattern: /must be an email/i,
    message: "L'adresse e-mail n'est pas valide.",
  },
  {
    pattern: /should not be empty/i,
    message: "Veuillez remplir tous les champs obligatoires.",
  },
];

function looksLikeTechnicalMessage(message: string): boolean {
  return (
    /must be|should not|should exist|longer than|shorter than|characters$/i.test(message) ||
    /^(unauthorized|forbidden( resource)?|not found|bad request|conflict|internal server error|bad gateway|service unavailable|gateway timeout|payload too large|file too large)$/i.test(message) ||
    /too many requests|throttler|^cannot (get|post|put|patch|delete) |failed to fetch|^[{<[]/i.test(message)
  );
}

function mapSingleMessage(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  for (const { pattern, message } of VALIDATION_RULES) {
    if (pattern.test(trimmed)) return message;
  }

  if (!looksLikeTechnicalMessage(trimmed)) return trimmed;

  return "";
}

/** Transforme une réponse brute du serveur en message lisible pour l'utilisateur. */
export function toUserFriendlyError(raw: string, status?: number): string {
  const parts = raw
    .split(/,\s*/)
    .map(mapSingleMessage)
    .filter(Boolean);

  if (parts.length > 0) {
    return parts.length === 1 ? parts[0]! : parts.join(" ");
  }

  if (status === 401) {
    return "Votre session a expiré. Reconnectez-vous.";
  }
  if (status === 403) {
    return "Vous n'avez pas l'autorisation d'effectuer cette action.";
  }
  if (status === 404) {
    return "Élément introuvable.";
  }
  if (status === 409) {
    return "Cette action n'est pas possible dans l'état actuel.";
  }
  if (status === 429) {
    return "Trop de tentatives. Patientez un instant avant de réessayer.";
  }
  if (status === 400) {
    return "Les informations saisies ne sont pas valides. Vérifiez le formulaire.";
  }
  if (status === 413) {
    return "Le fichier est trop volumineux.";
  }
  if (status && status >= 500) {
    return "Le service est momentanément indisponible. Réessayez dans un instant.";
  }

  return "Une erreur est survenue. Réessayez ou contactez le support.";
}

export function getErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.name === "ApiError") return err.message;
  if (err instanceof Error && err.message) {
    const friendly = toUserFriendlyError(err.message);
    return friendly || fallback;
  }
  return fallback;
}
