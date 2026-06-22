# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v56.0.0/ before writing any code.

# DEPLOY BACKEND KE VERCEL + TiDB SERVERLESS

## 1. Buat TiDB Serverless (MySQL gratis)
1. Buka https://tidbcloud.com → Sign up (gratis, tanpa kartu kredit)
2. Buat cluster **Serverless Tier** (5GB storage, gratis selamanya)
3. Dapatkan connection string: `mysql://<user>:<pass>@<host>:4000/<db>?ssl-mode=VERIFY_IDENTITY`

## 2. Deploy ke Vercel
```bash
cd c:\xampp\htdocs\aplikasiWarung\backend

# Install Vercel CLI
npm i -g vercel

# Login & deploy
vercel login
vercel --prod
```

## 3. Set Environment Variables di Vercel Dashboard
Setelah deploy, buka Vercel Dashboard → Project → Settings → Environment Variables:

| Key | Value |
|-----|-------|
| `APP_KEY` | `base64:GmpMOR3qS+offH4zZm/tcxf81Puku+JiKOG/JN2aRMM=` |
| `APP_URL` | `https://<your-app>.vercel.app` |
| `DB_CONNECTION` | `mysql` |
| `DB_HOST` | Host dari TiDB |
| `DB_PORT` | `4000` |
| `DB_DATABASE` | Nama database dari TiDB |
| `DB_USERNAME` | Username dari TiDB |
| `DB_PASSWORD` | Password dari TiDB |
| `MYSQL_ATTR_SSL_CA` | `/etc/ssl/certs/ca-certificates.crt` |

## 4. Set Production API URL di Admin Mobile
Buka `constants/api.ts` → ganti `PROD_API` dengan URL Vercel:

```ts
const PROD_API = 'https://<your-app>.vercel.app/api';
```

## 5. Catatan
- **Upload file**: Di Vercel (serverless), file upload tidak persist. Gunakan URL gambar saja.
- **Database**: Migrasi dijalankan otomatis saat pertama deploy via `composer setup` atau manual via Vercel CLI.
- **Cold start**: Request pertama mungkin lambat (~5-10 detik) karena cold start serverless.
