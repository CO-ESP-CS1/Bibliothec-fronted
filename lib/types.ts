export type Role = "USER" | "ADMIN";
export type LivreFormat = "PDF" | "EPUB" | "MOBI";
export type LivreStatut = "PUBLIE" | "ARCHIVE";
export type AchatStatut = "EN_ATTENTE" | "PAIEMENT_SOUMIS" | "SUCCES" | "ECHEC";
export type TypePaiement = "INTERNE" | "EXTERNE";
export type NotificationType =
  | "PAIEMENT_SOUMIS"
  | "PAIEMENT_VALIDE"
  | "PAIEMENT_REFUSE"
  | "COMPTE_SUPPRIME";

export interface Utilisateur {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  derniereConnexion?: string;
  createdAt?: string;
}

export interface AuthResponse {
  accessToken: string;
  utilisateur: Utilisateur;
}

export interface Categorie {
  id: string;
  nom: string;
  description?: string;
}

export interface LivrePublic {
  id: string;
  titre: string;
  auteur: string | null;
  resume: string | null;
  couvertureUrl: string | null;
  format: LivreFormat;
  prix: number;
  devise: string;
  nombrePages: number | null;
  anneePublication: number | null;
  statut: LivreStatut;
  createdAt: string;
  categorie?: { id: string; nom: string };
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface CatalogueResponse {
  data: LivrePublic[];
  pagination: Pagination;
}

export interface OperateurPawapay {
  code: string;
  nom: string;
  indicatif: string;
  description: string;
}

export interface OperateursResponse {
  pays: string;
  devise: string;
  operateurParDefaut: string;
  operateurs: OperateurPawapay[];
  numerosTestSandbox: Record<string, string>;
}

export interface InitierAchatResponse {
  achatId: string;
  depositId: string;
  typePaiement?: TypePaiement;
  statut: AchatStatut;
  message: string;
}

export interface CoordonneesBancaires {
  beneficiaire: string;
  nomBanque: string;
  iban: string;
  bicSwift: string;
  adresseBanque: string;
  instructions: string;
  referencePrefix: string;
  delaiValidationHeures: number;
}

export interface DeviseOption {
  code: string;
  label: string;
  symbole: string;
}

export interface IndicatifOption {
  code: string;
  label: string;
}

export interface InitierAchatExterneResponse {
  achatId: string;
  typePaiement: TypePaiement;
  statut: AchatStatut;
  montant: number;
  devise: string;
  livre: { id: string; titre: string; couvertureUrl: string | null };
  coordonneesBancaires: CoordonneesBancaires;
  referenceCommande: string;
  message: string;
}

export interface SoumissionPaiementResume {
  refTransaction: string;
  nomBanque: string;
  montantDeclare: number;
  deviseDeclare: string;
  datePaiement: string;
  preuveUrl1: string;
  preuveUrl2: string | null;
  telephoneIndicatif: string | null;
  telephoneNumero: string | null;
  createdAt: string;
}

export interface AchatStatutResponse {
  id: string;
  typePaiement: TypePaiement;
  statut: AchatStatut;
  montant: number;
  devise: string;
  livre: { id: string; titre: string; couvertureUrl: string | null };
  motifRefus: string | null;
  createdAt: string;
  soumissionPaiement: SoumissionPaiementResume | null;
  coordonneesBancaires?: CoordonneesBancaires;
  referenceCommande?: string;
}

export interface AchatExterneEnAttente {
  id: string;
  statut: AchatStatut;
  montant: number;
  devise: string;
  createdAt: string;
  livre: { id: string; titre: string; couvertureUrl: string | null };
  preuveSoumise: boolean;
  motifRefus: string | null;
}

export interface Notification {
  id: string;
  type: NotificationType;
  titre: string;
  message: string;
  lien: string | null;
  achatId: string | null;
  lu: boolean;
  createdAt: string;
}

export interface BibliothequeItem {
  achatId: string;
  acheteLe: string;
  livre: {
    id: string;
    titre: string;
    auteur?: string | null;
    resume: string | null;
    couvertureUrl: string | null;
    format: LivreFormat;
    nombrePages: number | null;
    anneePublication?: number | null;
    categorie?: { id: string; nom: string };
  };
}

export interface LienLectureResponse {
  token: string;
  expiresAt: string;
  urlAcces: string;
  message: string;
}

export interface AccesLectureResponse {
  livreId: string;
  titre: string;
  format: LivreFormat;
  /** Chemin API du flux PDF (JWT requis) — plus d’URL Cloudinary exposée. */
  fichierUrl: string;
  expiresAt: string;
}

export interface AdminStats {
  utilisateurs: number;
  livres: number;
  achatsReussis: number;
  chiffreAffaires: number;
  topVentes: { livreId: string; titre: string; ventes: number }[];
}

export interface AdminLivre extends LivrePublic {
  fichierUrl?: string;
  deletedAt?: string | null;
  _count?: { achats: number };
}

export interface AdminAchat {
  id: string;
  statut: AchatStatut;
  typePaiement: TypePaiement;
  montant: number;
  devise: string;
  operateur: string;
  motifRefus: string | null;
  createdAt: string;
  utilisateur: { id: string; nom: string; prenom: string; email: string };
  livre: { id: string; titre: string };
  soumissionPaiement: { id: string; createdAt: string } | null;
}

export interface AdminAchatDetail extends Omit<AdminAchat, "soumissionPaiement"> {
  numeroTelephone: string | null;
  refTransaction: string | null;
  soumissionPaiement: SoumissionPaiementResume | null;
  revalidation?: {
    eligible: boolean;
    raison: string | null;
  };
}

export interface AdminUtilisateur {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: Role;
  createdAt: string;
  derniereConnexion: string | null;
}
