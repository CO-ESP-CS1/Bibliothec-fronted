import type { CoordonneesBancaires } from "@/lib/types";

interface CoordonneesBancairesCardProps {
  coords: CoordonneesBancaires;
  referenceCommande?: string;
  montantLabel?: string;
}

export function CoordonneesBancairesCard({
  coords,
  referenceCommande,
  montantLabel,
}: CoordonneesBancairesCardProps) {
  return (
    <div className="rounded-xl border border-border bg-background/50 p-4 text-sm space-y-2">
      {montantLabel && (
        <p className="font-semibold text-primary border-b border-border pb-2">
          {montantLabel}
        </p>
      )}
      {referenceCommande && (
        <p>
          <span className="text-muted">Référence à indiquer :</span>{" "}
          <strong className="font-mono">{referenceCommande}</strong>
        </p>
      )}
      <p>
        <span className="text-muted">Bénéficiaire :</span> {coords.beneficiaire}
      </p>
      {coords.nomBanque && (
        <p>
          <span className="text-muted">Banque :</span> {coords.nomBanque}
        </p>
      )}
      <p>
        <span className="text-muted">IBAN :</span>{" "}
        <span className="font-mono text-xs break-all">{coords.iban}</span>
      </p>
      {coords.bicSwift && (
        <p>
          <span className="text-muted">BIC / SWIFT :</span> {coords.bicSwift}
        </p>
      )}
      {coords.adresseBanque && (
        <p>
          <span className="text-muted">Adresse :</span> {coords.adresseBanque}
        </p>
      )}
      {coords.instructions && (
        <p className="text-muted text-xs pt-1 border-t border-border mt-2 pt-2">
          {coords.instructions}
        </p>
      )}
    </div>
  );
}
