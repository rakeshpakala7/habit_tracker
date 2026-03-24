# 📅 Habit Tracker

A beautiful daily habit tracker app inspired by your Excel spreadsheet — built with Next.js, React, Recharts, and localStorage.

---

## ✅ Features

- **Monthly habit grid** (exactly like your Excel) — Sat to Fri columns, week-by-week layout
- **Click checkboxes** to mark habits done for any day
- **Overview tab** — donut chart, area chart, bar chart, top 10 habits ranked
- **Settings tab** — add/remove habits, set goals, change emoji & color
- **Persistent storage** — all data saved to localStorage (no backend needed)
- **Today highlighted** in gold
- **Deploy to Vercel in 2 minutes**

---

## 🚀 Run Locally (VS Code)

### 1. Install dependencies
```bash
npm install
```

### 2. Start dev server
```bash
npm run dev
```

### 3. Open in browser
```
http://localhost:3000
```

---

## 🌐 Deploy to Vercel

### Option A — Vercel CLI (fastest)
```bash
npm install -g vercel
vercel
```
Follow the prompts. Your app will be live in ~60 seconds.

### Option B — GitHub + Vercel Dashboard
1. Push this folder to a GitHub repo
2. Go to https://vercel.com → New Project
3. Import your GitHub repo
4. Click Deploy — done!

---

## 🌐 Deploy to Render

1. Push to GitHub
2. Go to https://render.com → New Web Service
3. Connect your repo
4. Set:
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm start`
   - **Environment**: Node
5. Deploy!

---

## 📁 Project Structure

```
habit-tracker/
├── app/
│   ├── layout.tsx          # Root layout
│   ├── page.tsx            # Main page
│   └── globals.css         # Global styles
├── components/
│   └── HabitTrackerApp.tsx # Full app (tracker, overview, settings)
├── lib/
│   └── data.ts             # Data types, helpers, localStorage
├── package.json
├── next.config.js
├── tailwind.config.js
└── tsconfig.json
```

---

## 🎨 Customization

- Edit default habits in `lib/data.ts` → `DEFAULT_HABITS` array
- Change colors in `globals.css` CSS variables
- Add more months — navigation arrows handle year rollover automatically

---

## 📦 Tech Stack

- **Next.js 14** (App Router)
- **React 18**
- **Recharts** (charts)
- **Lucide React** (icons)
- **Tailwind CSS** (utility styles)
- **localStorage** (persistence — no database needed)
