/**
 * Lance Next.js accessible depuis le téléphone (même réseau Wi‑Fi).
 * - Écoute sur 0.0.0.0 (pas seulement localhost)
 * - Configure NEXT_PUBLIC_API_URL avec l'IP LAN du PC
 */
import { networkInterfaces } from "node:os";
import { spawn } from "node:child_process";

const FRONTEND_PORT = process.env.PORT ?? "3001";
const BACKEND_PORT = process.env.BACKEND_PORT ?? "3000";

function getLanIp() {
  const nets = networkInterfaces();
  const candidates = [];

  for (const [name, addrs] of Object.entries(nets)) {
    if (!addrs) continue;
    if (/loopback|vmware|vethernet|virtual|docker|wsl|hyper-v/i.test(name)) {
      continue;
    }
    for (const net of addrs) {
      if (net.family !== "IPv4" || net.internal) continue;
      if (net.address.startsWith("169.254.")) continue;
      const score =
        (/wi-?fi|wlan|wireless/i.test(name) ? 100 : 0) +
        (/ethernet|eth/i.test(name) ? 80 : 0) -
        (/bluetooth/i.test(name) ? 50 : 0);
      candidates.push({ ip: net.address, name, score });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates[0]?.ip ?? null;
}

const ip = getLanIp();

if (!ip) {
  console.error(
    "\n❌ Aucune IP réseau trouvée. Connectez le PC au Wi‑Fi puis relancez.\n",
  );
  process.exit(1);
}

const apiUrl = `http://${ip}:${BACKEND_PORT}/api`;
const frontendUrl = `http://${ip}:${FRONTEND_PORT}`;

console.log("\n📱 Accès depuis le téléphone (même Wi‑Fi)\n");
console.log(`   Frontend : ${frontendUrl}`);
console.log(`   API      : ${apiUrl}`);
console.log("\n   ⚠ Le backend Nest doit aussi tourner sur ce PC (port " + BACKEND_PORT + ").");
console.log("   ⚠ Si ça ne charge pas : autorisez Node.js dans le pare-feu Windows.\n");

const child = spawn(
  "npx",
  ["next", "dev", "--hostname", "0.0.0.0", "--port", FRONTEND_PORT],
  {
    stdio: "inherit",
    shell: true,
    env: {
      ...process.env,
      NEXT_PUBLIC_API_URL: apiUrl,
      DEV_LAN_IP: ip,
      PORT: FRONTEND_PORT,
    },
  },
);

child.on("exit", (code) => process.exit(code ?? 0));
