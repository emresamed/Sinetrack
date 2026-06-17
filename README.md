# SineTrack

Film öneri ve izleme listesi uygulaması (Expo mobile + API server).

## Gereksinimler

- Node.js 22+ (24 önerilir)
- [pnpm](https://pnpm.io/) 10+
- PostgreSQL (API için)

### pnpm kurulumu (Windows)

`pnpm` komutu tanınmıyorsa, PowerShell'de:

```powershell
npm install -g pnpm@10.28.0
```

Kurulumdan sonra terminali kapatıp yeniden açın, ardından:

```powershell
pnpm -v
pnpm install
```

Alternatif (Corepack ile):

```powershell
corepack enable
corepack prepare pnpm@10.28.0 --activate
```

## Kurulum

```bash
pnpm install
```

## Çalıştırma

```bash
# API sunucusu (port 5000)
pnpm --filter @workspace/api-server run dev

# Mobil uygulama (Expo)
pnpm --filter @workspace/mobile run dev

# Mockup / bileşen önizleme (port 5173)
pnpm --filter @workspace/mockup-sandbox run dev
```

## Diğer komutlar

```bash
pnpm run typecheck          # Tüm paketlerde tip kontrolü
pnpm run build              # Tip kontrolü + build
pnpm --filter @workspace/api-spec run codegen   # OpenAPI → client/zod
pnpm --filter @workspace/db run push            # DB şemasını uygula (dev)
```

## Ortam değişkenleri

| Değişken | Paket | Açıklama |
|----------|-------|----------|
| `DATABASE_URL` | api-server, db | PostgreSQL bağlantı dizesi |
| `EXPO_PUBLIC_TMDB_TOKEN` | mobile | TMDB API token |
| `EXPO_PUBLIC_DOMAIN` | mobile (build) | Statik Expo build için deployment domain |

Mobil build:

```bash
EXPO_PUBLIC_DOMAIN=example.com pnpm --filter @workspace/mobile run build
```

## Stack

- pnpm workspaces, TypeScript 5.9
- API: Express 5, PostgreSQL + Drizzle ORM
- Mobile: Expo 54, React Native
- Mockup: Vite 7, React, Tailwind CSS 4
