/**
 * Met à jour .env.local avec l'IP Wi‑Fi du PC (pour téléphone sur le même réseau).
 */
import { networkInterfaces } from "node:os";
import { writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const backendPort = process.env.BACKEND_PORT ?? "3000";

function getLanIp() {
  const nets = networkInterfaces();
  const candidates = [];
  for (const [name, addrs] of Object.entries(nets)) {
    if (!addrs || /loopback|vmware|vethernet|virtual|docker|wsl/i.test(name)) continue;
    for (const net of addrs) {
      if (net.family !== "IPv4" || net.internal || net.address.startsWith("169.254.")) continue;
      const score =
        (/wi-?fi|wlan|wireless/i.test(name) ? 100 : 0) +
        (/ethernet|eth/i.test(name) ? 80 : 0);
      candidates.push({ ip: net.address, score });
    }
  }
  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.ip;
}

const ip = getLanIp();
if (!ip) {
  console.error("IP Wi‑Fi introuvable.");
  process.exit(1);
}

const content = `# Généré par npm run env:ip — ${new Date().toISOString()}
NEXT_PUBLIC_API_URL=http://${ip}:${backendPort}/api
`;

writeFileSync(join(root, ".env.local"), content, "utf8");
console.log(`✓ .env.local → http://${ip}:${backendPort}/api`);
console.log(`  Frontend (téléphone) : http://${ip}:3001`);
