# 🚀 Deployment Guide — Social Listening × SRI Plan 2571-2575

## สิ่งที่อยู่ใน Package นี้

```
sri-webapp/
├── dist/                    # ⭐ Production build (พร้อม deploy ทันที)
│   ├── index.html
│   └── assets/
│       └── index-*.js       # React + Recharts bundled
├── src/
│   ├── main.jsx
│   └── App.jsx              # Dashboard component
├── index.html
├── vite.config.js
├── package.json
└── DEPLOY.md                # ไฟล์นี้
```

---

## วิธี Deploy (เรียงจากง่ายสุด → Production-grade)

---

### 🥇 Option 1: Vercel (แนะนำ — ฟรี, เร็วสุด)

**เวลา: ~2 นาที**

1. Push โค้ดขึ้น GitHub:
```bash
cd sri-webapp
git init
git add .
git commit -m "SRI Social Listening Dashboard"
git remote add origin https://github.com/YOUR_USERNAME/sri-dashboard.git
git push -u origin main
```

2. ไปที่ [vercel.com](https://vercel.com) → Import project จาก GitHub

3. Settings:
   - Framework Preset: **Vite**
   - Build Command: `npm run build`
   - Output Directory: `dist`

4. กด **Deploy** → ได้ URL เช่น `https://sri-dashboard.vercel.app`

**ข้อดี:** Auto-deploy เมื่อ push ใหม่, SSL ฟรี, CDN ทั่วโลก

---

### 🥈 Option 2: Netlify (ฟรี, ง่ายมาก)

**เวลา: ~2 นาที**

**วิธี Drag & Drop (ง่ายสุด):**
1. ไปที่ [app.netlify.com/drop](https://app.netlify.com/drop)
2. ลาก **โฟลเดอร์ `dist/`** ไปวางบนหน้าเว็บ
3. เสร็จ! ได้ URL ทันที

**วิธี CLI:**
```bash
npm install -g netlify-cli
cd sri-webapp
netlify deploy --prod --dir=dist
```

---

### 🥉 Option 3: GitHub Pages (ฟรี)

**เวลา: ~5 นาที**

1. Push ขึ้น GitHub (เหมือน Option 1)

2. สร้างไฟล์ `.github/workflows/deploy.yml`:
```yaml
name: Deploy
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 20
      - run: npm ci
      - run: npm run build
      - uses: peaceiris/actions-gh-pages@v3
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
          publish_dir: ./dist
```

3. ตั้งค่า GitHub Pages → Source: `gh-pages` branch

---

### 🏢 Option 4: VPS / Server ของหน่วยงาน

**สำหรับ deploy บน server ภายใน (เช่น สกสว.)**

**วิธี A — Static file (ง่ายสุด):**
```bash
# Copy โฟลเดอร์ dist/ ไปที่ web root
scp -r dist/* user@your-server:/var/www/sri-dashboard/

# Nginx config
server {
    listen 80;
    server_name sri-dashboard.tsri.or.th;
    root /var/www/sri-dashboard;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

**วิธี B — Docker:**
```bash
# สร้าง Dockerfile
cat > Dockerfile << 'EOF'
FROM nginx:alpine
COPY dist/ /usr/share/nginx/html/
EXPOSE 80
EOF

# Build & Run
docker build -t sri-dashboard .
docker run -d -p 8080:80 sri-dashboard
```

เข้าได้ที่ `http://localhost:8080`

---

### ☁️ Option 5: Cloud Run (Google Cloud) / AWS Amplify

**Google Cloud Run:**
```bash
# ใช้ Dockerfile จาก Option 4B
gcloud run deploy sri-dashboard \
  --source . \
  --region asia-southeast1 \
  --allow-unauthenticated
```

**AWS Amplify:**
1. Push ขึ้น GitHub
2. AWS Console → Amplify → Connect repository
3. Framework: Vite → Deploy

---

## 🔧 Development (แก้ไขเพิ่มเติม)

```bash
cd sri-webapp

# ติดตั้ง dependencies
npm install

# เปิด dev server (hot reload)
npm run dev
# → http://localhost:5173

# Build production
npm run build

# ทดสอบ production build
npm run preview
# → http://localhost:4173
```

---

## 📊 การเพิ่มข้อมูลใหม่

ข้อมูลทั้งหมดอยู่ใน `src/App.jsx` — แก้ไข arrays ต่อไปนี้:

- `socialData` — เพิ่ม social posts ใหม่
- `expertData` — เพิ่มผู้ทรงคุณวุฒิ/นักการเมือง
- `sriPrograms` — แก้ไขแผนงาน ววน.
- `linkages` — เพิ่ม expert-program linkages
- `socialSriLinks` — เพิ่ม social-program linkages

**สำหรับ production จริง:** ควรแยก data ออกมาเป็น API endpoint 
หรือ JSON files แล้วใช้ `fetch()` โหลด เพื่อ update ข้อมูลได้โดยไม่ต้อง rebuild

---

## 🔒 หมายเหตุด้านความปลอดภัย

- Dashboard นี้เป็น **static site** (ไม่มี backend/database)
- ข้อมูลทั้งหมดถูก bundle ใน JS — ถ้ามีข้อมูล sensitive ควรเพิ่ม authentication
- สำหรับใช้ภายในหน่วยงาน แนะนำ deploy บน VPS + Basic Auth หรือ VPN
