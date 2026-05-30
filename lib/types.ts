export type Role = "USER" | "ADMIN";
export type LivreFormat = "PDF" | "EPUB" | "MOBI";
export type LivreStatut = "PUBLIE" | "ARCHIVE";
export type AchatStatut = "EN_ATTENTE" | "SUCCES" | "ECHEC";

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
  statut: AchatStatut;
  message: string;
}

export interface AchatStatutResponse {
  id: string;
  statut: AchatStatut;
  montant: number;
  devise: string;
  livre: { id: string; titre: string; couvertureUrl: string | null };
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
  lectureUrl: string;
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
  _count?: { achats: number };
}

export interface AdminAchat {
  id: string;
  statut: AchatStatut;
  montant: number;
  devise: string;
  createdAt: string;
  utilisateur: { id: string; nom: string; prenom: string; email: string };
  livre: { id: string; titre: string };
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
