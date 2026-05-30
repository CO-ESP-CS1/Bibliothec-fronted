import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "./api-errors";

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) {
    return "Veuillez saisir votre adresse e-mail.";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return "L'adresse e-mail n'est pas valide.";
  }
  return null;
}

export function validatePassword(
  password: string,
  options?: { label?: string; required?: boolean },
): string | null {
  const label = options?.label ?? "Le mot de passe";
  const required = options?.required ?? true;

  if (!password) {
    return required ? `${label} est obligatoire.` : null;
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `${label} doit contenir au moins ${PASSWORD_MIN_LENGTH} caractères.`;
  }
  if (password.length > PASSWORD_MAX_LENGTH) {
    return `${label} ne doit pas dépasser ${PASSWORD_MAX_LENGTH} caractères.`;
  }
  return null;
}

export function validateRequiredName(value: string, fieldLabel: string): string | null {
  if (!value.trim()) {
    return `${fieldLabel} est obligatoire.`;
  }
  if (value.trim().length > 100) {
    return `${fieldLabel} ne doit pas dépasser 100 caractères.`;
  }
  return null;
}
