export const PHONE_COUNTRY_CODE = "242";
export const PHONE_LOCAL_MAX_LENGTH = 10;

export function isMtnOperator(code: string): boolean {
  return code.includes("MTN");
}

export function isAirtelOperator(code: string): boolean {
  return code.includes("AIRTEL");
}

/** Chiffres uniquement, tronqués à 10 caractères max. */
export function sanitizeLocalPhoneInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, PHONE_LOCAL_MAX_LENGTH);
}

export function validateLocalPhone(
  localDigits: string,
  operateurCode: string,
): string | null {
  if (!localDigits) {
    return "Numéro requis";
  }
  if (localDigits.length > PHONE_LOCAL_MAX_LENGTH) {
    return "Maximum 10 chiffres";
  }
  if (isMtnOperator(operateurCode) && !localDigits.startsWith("06")) {
    return "MTN : le numéro doit commencer par 06";
  }
  if (isAirtelOperator(operateurCode) && !localDigits.startsWith("05")) {
    return "Airtel : le numéro doit commencer par 05";
  }
  return null;
}

export function toMsisdn(localDigits: string): string {
  return `${PHONE_COUNTRY_CODE}${localDigits}`;
}

export function phonePlaceholder(operateurCode: string): string {
  if (isAirtelOperator(operateurCode)) return "05XXXXXXXX";
  return "06XXXXXXXX";
}
