# 🎬 Discord Watch Party Activity

Nonton film bareng di Discord voice channel, tersinkronisasi realtime.

---

## ✅ Fitur
- 🎬 Video player tersinkronisasi (play, pause, seek)
- 👥 Lihat siapa saja yang nonton
- 💬 Chat realtime
- 🎉 Reaksi emoji melayang
- 🔗 Support video dari direct URL (mp4, webm, dll)

---

## 🛠️ Cara Setup

### 1. Install dependencies
```bash
npm install
```

---

### 2. Daftarkan Discord Application

1. Buka https://discord.com/developers/applications
2. Klik **New Application** → beri nama (misal: "Watch Party")
3. Copy **Application ID** (Client ID)
4. Masuk ke menu **Activities** → aktifkan
5. Di menu **OAuth2**, tambahkan redirect URL: `https://domain-kamu.com`

---

### 3. Ganti Client ID

Di file `public/index.html`, cari baris:
```js
const CLIENT_ID = window.DISCORD_CLIENT_ID || 'YOUR_CLIENT_ID_HERE';
```
Ganti `YOUR_CLIENT_ID_HERE` dengan Application ID kamu.

---

### 4. Deploy

#### Option A — Railway (Gratis, Recommended)
1. Push project ini ke GitHub
2. Buka https://railway.app → New Project → Deploy from GitHub
3. Railway otomatis detect Node.js dan deploy
4. Dapat URL seperti `https://watch-party-xxx.railway.app`

#### Option B — Render (Gratis)
1. Push ke GitHub
2. Buka https://render.com → New Web Service
3. Set Build Command: `npm install`
4. Set Start Command: `node server.js`

#### Option C — Testing Lokal dengan ngrok
```bash
npm start
# Di terminal lain:
npx ngrok http 3000
# Copy URL https dari ngrok
```

---

### 5. Daftarkan URL di Discord Developer Portal

1. Kembali ke https://discord.com/developers/applications
2. Pilih app kamu → **Activities**
3. Di bagian **URL Mappings**, set:
   - Root Mapping: `https://domain-kamu.com`
4. Simpan

---

### 6. Test di Discord

1. Buka Discord → masuk ke Voice Channel di server kamu
2. Klik tombol **Activities** (icon rocket) di bawah nama channel
3. Cari nama app kamu → Launch
4. Paste URL video (.mp4 / .webm) → klik Load
5. Ajak teman masuk ke voice channel yang sama → otomatis sync! 🎉

---

## 📌 Tips URL Video

Gunakan direct link yang berakhiran `.mp4` atau `.webm`:
- Google Drive: Export as direct link (gunakan tool converter)
- Cloudflare R2 / AWS S3: Public URL
- VPS sendiri: `https://domain.com/film.mp4`

> ⚠️ YouTube / Netflix tidak bisa karena bukan direct link dan melanggar ToS mereka.

---

## 📁 Struktur Project

```
watchparty/
├── server.js          # Backend WebSocket + Express
├── package.json
└── public/
    └── index.html     # Frontend (video player + chat + Discord SDK)
```
