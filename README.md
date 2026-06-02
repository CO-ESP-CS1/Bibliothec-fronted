# Bibliothèc — Frontend

Application Next.js (catalogue, achats, lecture en ligne, admin).

## Démarrage local

```bash
npm install
cp .env.local.example .env.local
npm run dev
```

Ouvrir [http://localhost:3001](http://localhost:3001).

## Variable d'environnement

| Variable | Description |
|----------|-------------|
| `NEXT_PUBLIC_API_URL` | URL de l'API backend (avec `/api` à la fin) |

Exemple production :

```env
NEXT_PUBLIC_API_URL=https://backend-finale-8nz8.onrender.com/api
```

## Déploiement Vercel

1. Importer le repo GitHub `CO-ESP-CS1/Bibliothec-fronted`.
2. Framework : **Next.js** (détecté automatiquement).
3. Build command : `npm run build` (défaut).
4. Dans **Environment Variables**, ajouter :
   - `NEXT_PUBLIC_API_URL` = `https://backend-finale-8nz8.onrender.com/api`
5. Déployer.

Après déploiement, vérifier que le catalogue charge les livres (appel vers `/api/livres`).

## Scripts utiles

- `npm run dev` — dev local (port 3001)
- `npm run build` — build production
- `npm run env:ip` — met à jour `.env.local` avec l'IP LAN pour tests mobile
