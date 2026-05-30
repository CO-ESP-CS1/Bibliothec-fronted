import { copyFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const src = join(root, "node_modules", "pdfjs-dist", "build", "pdf.worker.min.mjs");
const dest = join(root, "public", "pdf.worker.min.mjs");

if (!existsSync(src)) {
  console.warn("pdf.worker.min.mjs introuvable — exécutez npm install");
  process.exit(0);
}

copyFileSync(src, dest);
console.log("✓ pdf.worker.min.mjs copié dans public/");
