# CinéSteeple

Application web permettant d’explorer un catalogue de films, de gérer des favoris et d’ajouter des notes personnelles.  

---

## Fonctionnalités

- Recherche de films via l’API TMDB
- Navigation avec pagination et filtres synchronisés dans l’URL
- Gestion des favoris en base de données
- Système de notes personnelles indépendant des favoris
  - Création, édition et suppression depuis la fiche film
  - Indicateurs visuels de sauvegarde
- Architecture basée sur des composables Vue pour isoler la logique métier

---

## Stack technique

### Client (`/packages/client`)
- Vue 3
- TypeScript
- Vite
- Tailwind CSS
- tRPC Client
- Architecture par composables (`useMovies`, `useFavorites`, `useNotes`)

### Serveur (`/packages/server`)
- Node.js
- Fastify
- tRPC Server
- Zod (validation des schémas)
- Drizzle ORM
- PostgreSQL (via Docker)

---

## Architecture du projet

```
.
├── packages/
│   ├── client/                  # Frontend (Vue 3 + Vite)
│   │   ├── src/
│   │   │   ├── api/             # Client tRPC (trpc.ts)
│   │   │   ├── components/      # Composants UI (Header, SearchBar, Pagination, MovieCard, MovieNote)
│   │   │   ├── composables/     # Logique métier réutilisable (useMovies, useFavorites, useNotes)
│   │   │   ├── router/          # Configuration du routing
│   │   │   ├── utils/           # Fonctions utilitaires
│   │   │   └── views/           # Pages principales (Home, Detail, Favorites)
│   │   └── .env                 # Configuration Client
│   │
│   └── server/                  # Backend (Fastify + tRPC)
│       ├── src/
│       │   ├── db/              # index.ts, schema.ts
│       │   ├── interfaces/      # types.interface.ts
│       │   ├── repositories/    # movie.repository.ts
│       │   ├── services/        # movie.service.ts
│       │   ├── utils/           # genres.ts
│       │   ├── context.ts
│       │   ├── main.ts
│       │   ├── router.ts
│       │   └── trpc.ts
│       ├── .env
│       ├── drizzle.config.ts
│       └── package.json
│
├── docker-compose.yml           # Orchestration BDD
├── package.json                 # Gestion des Workspaces
├── yarn.lock
└── README.md
```

---

## Installation et démarrage

### Prérequis

- Node.js ≥ 18
- Yarn
- Docker & Docker Compose

### Installation des dépendances

À la racine du projet :

```bash
yarn install
```

---

## Configuration

Créer les fichiers `.env` CLIENT et SERVER en suivant les modèles ci-dessous.

### client (`packages/client/.env`)

```env
VITE_API_URL="http://localhost:3000/trpc"
```


### Serveur (`packages/server/.env`)

```env
DATABASE_URL="postgres://userAdmin:steeple@localhost:5433/movies_db"
PORT=3000
CORS_ORIGIN="http://localhost:5173"
TMDB_TOKEN="token_tmdb"
```

---

## Base de données

### Lancement de PostgreSQL (dockerisé)

```bash
docker-compose up -d
```

### Initialisation du schéma

```bash
cd packages/server
yarn db:push
```

### Interface graphique de gestion

```bash
yarn db:studio
```

---

## Démarrage de l’application

Depuis la racine du projet :

```bash
yarn run dev
```

---

## Notes techniques

- Le client et le serveur partagent des types grâce à tRPC
- La validation des données est centralisée côté serveur avec Zod
- L’état applicatif est géré via des composables Vue réutilisables
- La base de données est entièrement versionnée via Drizzle

---
