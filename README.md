# Reza Content Radar

Private daily content intelligence dashboard untuk Reza Erfit.

Dashboard ini dirancang buat ngasih minimal 10 ide konten harian dari berbagai sinyal: YouTube, X/Twitter, RSS/news, Google Trends, manual TikTok/Instagram links, lalu dianalisis oleh OpenClaw/OpenAI-compatible gateway.

## Apa yang sudah ada

- Next.js dashboard dark UI
- Login password sederhana
- PostgreSQL + Prisma
- Daily idea cards
- Source collectors:
  - RSS feeds
  - YouTube Data API
  - X Recent Search API
  - NewsAPI
  - Google Trends RSS
  - Manual source input
- AI pipeline via OpenClaw `/v1/chat/completions`
- Generate script
- Generate carousel
- Verify/fact-check idea
- Status workflow: NEW, SAVED, SCRIPTED, RECORDING, POSTED, ARCHIVED
- Worker cron harian jam 05.00 Asia/Jakarta
- Telegram daily brief optional
- Docker Compose untuk VPS

## Filosofi sistem

Ini bukan sekadar "AI kasih 10 ide konten".

Ini editorial system:

1. Ambil sinyal.
2. Simpan sumber.
3. AI nge-cluster dan milih angle.
4. Ide dikasih score.
5. Ide wajib punya sumber dan risk check.
6. Lo pilih mana yang mau dijadiin script/carousel.
7. Semua asset tersimpan di dashboard.

## Stack

- Next.js
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma
- Docker Compose
- OpenClaw / OpenAI-compatible chat completions

## Setup lokal

### 1. Clone repo

```bash
git clone <your-repo-url>
cd reza-content-radar
```

### 2. Install dependencies

```bash
npm install
```

### 3. Siapkan `.env`

```bash
cp .env.example .env
nano .env
```

Minimal isi:

```env
DATABASE_URL=postgresql://radar:radar_password@localhost:5432/content_radar
DASHBOARD_PASSWORD=password-kuat-lo
SESSION_SECRET=random-secret-panjang
CRON_SECRET=random-cron-secret

OPENCLAW_BASE_URL=http://127.0.0.1:18789/v1
OPENCLAW_API_KEY=token-openclaw-lo
OPENCLAW_MODEL=openclaw/default
```

Kalau dashboard jalan di Docker dan OpenClaw gateway lo jalan di host VPS, pakai:

```env
OPENCLAW_BASE_URL=http://host.docker.internal:18789/v1
```

### 4. Jalankan Postgres lokal via Docker

```bash
docker compose up -d db
```

### 5. Push schema

```bash
npm run db:push
```

### 6. Seed sample data

```bash
npm run db:seed
```

### 7. Run dashboard

```bash
npm run dev
```

Buka:

```text
http://localhost:3000
```

## Setup OpenClaw

Sistem ini menganggap OpenClaw lo exposed sebagai OpenAI-compatible gateway:

```text
/v1/chat/completions
```

Contoh test:

```bash
curl http://127.0.0.1:18789/v1/models \
  -H "Authorization: Bearer TOKEN_LO"
```

Contoh env:

```env
OPENCLAW_BASE_URL=http://127.0.0.1:18789/v1
OPENCLAW_API_KEY=TOKEN_LO
OPENCLAW_MODEL=openclaw/default
```

Kalau dari container:

```env
OPENCLAW_BASE_URL=http://host.docker.internal:18789/v1
```

Di `docker-compose.yml` sudah ada:

```yaml
extra_hosts:
  - "host.docker.internal:host-gateway"
```

## Menjalankan daily radar

Manual:

```bash
npm run daily
```

Via API:

```bash
curl -X POST http://localhost:3000/api/cron/daily \
  -H "x-cron-secret: CRON_SECRET_LO"
```

Via dashboard:

Klik tombol **Run daily radar**.

## Worker harian

Worker otomatis jalan dari `docker-compose.yml`.

Default schedule:

```env
CRON_TIME=0 5 * * *
TIMEZONE=Asia/Jakarta
```

Artinya run setiap jam 05.00 WIB.

## Deploy ke VPS Hostinger

### 1. Install Docker

```bash
apt update
apt install -y docker.io docker-compose-plugin nginx certbot python3-certbot-nginx git
systemctl enable docker
systemctl start docker
```

### 2. Clone repo di VPS

```bash
cd /opt
git clone <your-repo-url> reza-content-radar
cd reza-content-radar
```

### 3. Setup `.env`

```bash
cp .env.example .env
nano .env
```

Pastikan isi:

```env
APP_URL=https://radar.domainlo.com
DASHBOARD_PASSWORD=...
SESSION_SECRET=...
CRON_SECRET=...
OPENCLAW_BASE_URL=http://host.docker.internal:18789/v1
OPENCLAW_API_KEY=...
OPENCLAW_MODEL=openclaw/default
```

### 4. Build dan run

```bash
docker compose up -d --build
```

### 5. Push DB schema di container

```bash
docker compose exec app npx prisma db push
docker compose exec app npm run db:seed
```

### 6. Test health

```bash
curl http://127.0.0.1:3000/api/health
```

### 7. Nginx reverse proxy

Copy config:

```bash
cp deploy/nginx.conf /etc/nginx/sites-available/content-radar
nano /etc/nginx/sites-available/content-radar
```

Ganti:

```nginx
server_name radar.yourdomain.com;
```

Aktifkan:

```bash
ln -s /etc/nginx/sites-available/content-radar /etc/nginx/sites-enabled/content-radar
nginx -t
systemctl reload nginx
```

SSL:

```bash
certbot --nginx -d radar.yourdomain.com
```

## Push ke GitHub

```bash
git init
git add .
git commit -m "Initial Reza Content Radar"
git branch -M main
git remote add origin git@github.com:USERNAME/reza-content-radar.git
git push -u origin main
```

## Cara pakai harian

1. Buka dashboard pagi.
2. Klik **Run daily radar** kalau worker belum jalan.
3. Baca 10 idea cards.
4. Pilih satu yang paling kuat.
5. Klik:
   - Generate Script
   - Generate Carousel
   - Verify
6. Tandai status:
   - SAVED
   - SCRIPTED
   - RECORDING
   - POSTED
7. Masukkan link TikTok/IG/X manual kalau nemu referensi dari FYP.

## Source keys yang opsional

Sistem tetap bisa jalan tanpa semua API key, tapi output terbaik muncul kalau source aktif.

### YouTube

Isi:

```env
YOUTUBE_API_KEY=
YOUTUBE_KEYWORDS=AI Indonesia,Gemini AI,Claude AI,OpenAI,AI video,deepfake Indonesia,tools AI
```

### X/Twitter

Isi:

```env
X_BEARER_TOKEN=
X_SEARCH_QUERY=(AI OR Gemini OR Claude OR OpenAI OR "AI video" OR deepfake) lang:id OR lang:en
```

### NewsAPI

Isi:

```env
NEWS_API_KEY=
NEWS_QUERY=AI OR Gemini OR Claude OR OpenAI OR "AI video" OR "artificial intelligence"
```

### RSS

Isi:

```env
RSS_FEEDS=https://blog.google/technology/ai/rss/,https://openai.com/news/rss.xml,https://www.anthropic.com/news/rss
```

### Telegram

Isi:

```env
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=
```

## Catatan penting

Jangan pakai scraping liar untuk TikTok/Instagram sebagai backbone utama. Lebih aman:
- pakai manual source input,
- pakai TikTok Creative Center manual,
- pakai API resmi kalau tersedia,
- pakai RSS/news/YouTube/X sebagai radar utama.

Kalau lo pakai scraping, risiko:
- diblok,
- data tidak stabil,
- legal/ToS abu-abu,
- dashboard rusak mendadak.

## Roadmap berikutnya

- Tambah analytics performa konten IG/TikTok manual.
- Tambah "learn from my viral posts".
- Tambah ranking khusus:
  - cocok untuk Reels
  - cocok untuk Carousel
  - cocok untuk Story
- Tambah source dari file upload PDF/video.
- Tambah queue untuk script panjang.
- Tambah semantic search pakai pgvector.
- Tambah export ke Notion/Google Sheets.
