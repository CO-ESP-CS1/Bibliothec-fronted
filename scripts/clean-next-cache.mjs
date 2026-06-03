import { rmSync } from "node:fs";
import { join } from "node:path";

const nextDir = join(process.cwd(), ".next");
try {
  rmSync(nextDir, { recursive: true, force: true });
  console.log("✓ Cache .next supprimé");
} catch {
  console.warn("⚠ Impossible de supprimer .next — arrêtez le serveur Next puis relancez npm run dev:clean");
}
