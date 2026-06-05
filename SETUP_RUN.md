# WSpeedrun.com — Backend Setup & Run Guide

Platform backend microservices untuk WSpeedrun.com menggunakan NestJS dan Prisma ORM.

---

## Arsitektur

| Service | Port | Database | Fungsi |
|---|---|---|---|
| Auth Service | 3000 | wspeedrun_auth | Register, Login, User Profile |
| Game Service | 3001 | game_db | Game Catalog, Run Categories (CRUD Admin) |
| Run Service | 3002 | run_db | Speedrun Entries, Comments, Admin Verification |

---

## Prasyarat

- **Node.js** v18 atau lebih baru
- **MySQL** server (running di default port 3306, atau sesuaikan dengan `.env`)
- **npm** atau **yarn**

---

## Langkah 1 — Buat Database di MySQL

```bash
# Secara manual satu per satu
mysql -u root -p -e "CREATE DATABASE wspeedrun_auth;"
mysql -u root -p -e "CREATE DATABASE game_db;"
mysql -u root -p -e "CREATE DATABASE run_db;"

# Atau import dari file SQL yang sudah disediakan
mysql -u root -p < auth/database/wspeedrun.sql
mysql -u root -p < games/database.sql
mysql -u root -p < run/database.sql
```

> Pastikan MySQL sedang berjalan sebelum melanjutkan.

---

## Langkah 2 — Setup Auth Service (Port 3000)

```bash
cd auth

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate --schema=auth_service/prisma/schema.prisma

# Push schema ke database (buat tabel)
npx prisma db push --schema=auth_service/prisma/schema.prisma

# Run service
npm run auth:start

# Atau mode development (auto-reload)
npm run auth:start:dev
```

**Swagger UI:** `http://localhost:3000/api/docs`

---

## Langkah 3 — Setup Game Service (Port 3001)

```bash
cd games

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Push schema ke database
npx prisma db push

# Run service
npm run start

# Atau mode development
npm run start:dev
```

**Swagger UI:** `http://localhost:3001/api/docs`

---

## Langkah 4 — Setup Run Service (Port 3002)

```bash
cd run

# Install dependencies
npm install

# Generate Prisma Client
npx prisma generate

# Push schema ke database
npx prisma db push

# Run service
npm run start

# Atau mode development
npm run start:dev
```

**Swagger UI:** `http://localhost:3002/api/docs`

---

## Konfigurasi Environment Variable

### auth/.env

```env
DATABASE_URL=mysql://root:password@localhost:3306/wspeedrun_auth
JWT_SECRET=edwin
JWT_EXPIRES_IN=1d
PORT=3000
```

### games/.env

```env
DATABASE_URL=mysql://root:password@localhost:3306/game_db
JWT_SECRET=edwin
PORT=3001
```

### run/.env

```env
DATABASE_URL=mysql://root:password@localhost:3306/run_db
JWT_SECRET=edwin
PORT=3002
AUTH_SERVICE_URL=http://localhost:3000
GAME_SERVICE_URL=http://localhost:3001
```

> **PENTING:** Jika MySQL kamu menggunakan port berbeda atau username/password berbeda, sesuaikan `DATABASE_URL` di setiap file `.env`.

---

## Cara Testing Endpoint

Gunakan **Swagger UI** (direkomendasikan) atau **Postman/Insomnia/curl**.

### 1. Register User (Guest)

```
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "username": "speedrunner01",
  "email": "runner@example.com",
  "country": "Indonesia",
  "password": "Str0ngPass!23"
}
```

### 2. Login User

```
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "runner@example.com",
  "password": "Str0ngPass!23"
}
```

**Response:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "tokenType": "Bearer"
}
```

> Simpan `accessToken` ini — gunakan di header untuk request yang butuh authentication.

### 3. Pakai Token di Header

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

---

## Alur Testing Lengkap

Lakukan langkah-langkah berikut secara berurutan untuk testing penuh:

### Langkah 1 — Register & Login

```
1. Register user baru       → POST /api/auth/register
2. Login                    → POST /api/auth/login  → simpan accessToken
```

### Langkah 2 — Setup Game (sebagai Admin)

```
3. Buat game                → POST /api/admin/games
   Header: Authorization: Bearer <token>

4. Lihat semua game         → GET /api/games

5. Lihat detail game        → GET /api/games/:id

6. Buat run category        → POST /api/admin/categories
   Header: Authorization: Bearer <token>

7. Lihat run category       → GET /api/categories/:id
```

### Langkah 3 — Submit Speedrun (sebagai User)

```
8. Submit speedrun          → POST /api/runs
   Header: Authorization: Bearer <token>

9. Lihat runs by category   → GET /api/runs/:id/category

10. Lihat runs by user      → GET /api/runs/:id/user
    Header: Authorization: Bearer <token>

11. Lihat detail run        → GET /api/runs/:id
```

### Langkah 4 — Verification (sebagai Admin)

```
12. Lihat runs pending      → GET /api/admin/runs/PENDING
    Header: Authorization: Bearer <token> (admin)

13. Accept run             → POST /api/admin/runs/:id/accept
    Header: Authorization: Bearer <token> (admin)
```

### Langkah 5 — Comment

```
14. Buat comment            → POST /api/comments
    Header: Authorization: Bearer <token>

15. Hapus comment           → DELETE /api/comments/:id
    Header: Authorization: Bearer <token>
```

---

## Script NPM

### Auth Service (folder `auth`)

| Command | Fungsi |
|---|---|
| `npm run auth:start` | Run production |
| `npm run auth:start:dev` | Run development (auto-reload) |
| `npm run auth:prisma:generate` | Generate Prisma client |
| `npm run db:push` | Push schema ke database |
| `npm run build` | Build project |

### Game Service (folder `games`)

| Command | Fungsi |
|---|---|
| `npm run start` | Run production |
| `npm run start:dev` | Run development (auto-reload) |
| `npm run build` | Build project |
| `npm run lint` | Lint code |

### Run Service (folder `run`)

| Command | Fungsi |
|---|---|
| `npm run start` | Run production |
| `npm run start:dev` | Run development (auto-reload) |
| `npm run build` | Build project |
| `npm run lint` | Lint code |

## Struktur Folder

```
wspeedrun/
├── auth/                          # Auth Service (Port 3000)
│   ├── .env                       # Environment variables
│   ├── database/
│   │   └── wspeedrun.sql          # SQL schema
│   └── auth_service/
│       ├── prisma/
│       │   └── schema.prisma      # Prisma schema
│       └── src/
│           ├── auth/              # Auth controller, service, module
│           ├── users/             # User profile controller, service
│           ├── common/            # Guards, decorators, enums
│           └── prisma/            # Prisma service
│
├── games/                         # Game Service (Port 3001)
│   ├── .env
│   ├── database.sql
│   ├── prisma/
│   │   └── schema.prisma
│   └── src/
│       ├── games/                # Game & category CRUD
│       ├── dto/                   # Data Transfer Objects
│       ├── guards/                # JWT & Roles guard
│       ├── strategies/            # JWT Strategy
│       └── prisma/               # Prisma service
│
└── run/                           # Run Service (Port 3002)
    ├── .env
    ├── database.sql
    ├── prisma/
    │   └── schema.prisma
    └── src/
        ├── runs/                  # Run submission & retrieval
        ├── comments/              # Comment create & delete
        ├── admin/                 # Admin verification
        ├── auth/                  # JWT Strategy & Guard
        ├── common/                # Enums, guards, utils
        └── prisma/               # Prisma service
```

---

## API Endpoints Summary

### Auth Service — Port 3000

| Method | Endpoint | Akses |
|---|---|---|
| POST | `/api/auth/register` | Guest |
| POST | `/api/auth/login` | Guest |
| GET | `/api/users/:id/profile` | Guest |

### Game Service — Port 3001

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/games` | Guest |
| GET | `/api/games/:id` | Guest |
| GET | `/api/categories/:id` | Guest |
| POST | `/api/admin/games` | Admin |
| PATCH | `/api/admin/games/:id/update` | Admin |
| DELETE | `/api/admin/games/:id/delete` | Admin |
| POST | `/api/admin/categories` | Admin |
| PATCH | `/api/admin/categories/:id/update` | Admin |
| DELETE | `/api/admin/categories/:id/delete` | Admin |

### Run Service — Port 3002

| Method | Endpoint | Akses |
|---|---|---|
| GET | `/api/runs/:id/category` | Guest |
| GET | `/api/runs/:id` | Guest |
| GET | `/api/runs/:id/user` | User (Auth) |
| POST | `/api/runs` | User (Auth) |
| POST | `/api/comments` | User (Auth) |
| DELETE | `/api/comments/:id` | User (Auth) |
| GET | `/api/admin/runs/:status` | Admin |
| POST | `/api/admin/runs/:id/accept` | Admin |
| POST | `/api/admin/runs/:id/reject` | Admin |

---

## Catatan Penting

1. **JWT_SECRET** harus sama di semua service agar token valid antar service
2. **Run Service** membutuhkan `AUTH_SERVICE_URL` dan `GAME_SERVICE_URL` untuk komunikasi antar service via axios
3. Semua service menggunakan **CORS** yang di-enable untuk komunikasi antar service
4. **Swagger** tersedia di setiap service: `http://localhost:[PORT]/api/docs`
5. Semua validasi input dilakukan di backend menggunakan `class-validator`