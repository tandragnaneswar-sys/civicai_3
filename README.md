# CivicAI 🌍

> **Google Solution Challenge 2026** — AI-powered civic issue reporting and volunteer dispatch platform.

CivicAI converts field reports, survey scans, and urgent public needs into **prioritized response tasks** for verified volunteers — all powered by Google Gemini AI and Firebase.

---

## ✨ Features

| Feature | Status |
|---|---|
| 📸 AI OCR + Gemini NLP Issue Extraction | ✅ Live |
| 🗺️ Real-time Leaflet Heatmap (Free, no API key) | ✅ Live |
| 📋 Kanban Issue Board | ✅ Live |
| 🤝 Geo-based Volunteer Matching (Haversine) | ✅ Live |
| 📲 SMS/WhatsApp Notifications (Twilio) | ✅ Live |
| 📧 Email Notifications (SendGrid) | ✅ Live |
| 🔐 Role-Based Access Control (Firebase RBAC) | ✅ Live |
| 📶 PWA Offline Sync (IndexedDB) | ✅ Live |
| 🛡️ Super Admin Dashboard | ✅ Live |

---

## 🏗️ Tech Stack

- **Frontend**: React 19 + TypeScript + Vite + Tailwind CSS v4
- **Backend**: Node.js Cloud Functions (Express.js)
- **Database**: Cloud Firestore (with real-time subscriptions)
- **Auth**: Firebase Authentication + Custom Claims (RBAC)
- **AI**: Google Gemini 1.5 Flash + Google Vision API
- **Map**: Leaflet.js + OpenStreetMap (100% free)
- **Notifications**: Twilio (SMS/WhatsApp) + SendGrid (Email)
- **PWA**: Vite PWA Plugin + Workbox

---

## 🚀 Getting Started

### Prerequisites
- Node.js 20+
- Firebase CLI: `npm install -g firebase-tools`
- Java (required for Firestore emulator only)

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/civicai.git
cd civicai

# Install frontend deps
cd frontend && npm install

# Install functions deps
cd ../functions && npm install
```

### 2. Configure Environment
```bash
cp functions/.env.example functions/.env
# Fill in your API keys in functions/.env
```

### 3. Run Locally (Full Stack)
```bash
# Terminal 1 — Build & start Firebase Emulators
cd functions && npm run build
cd .. && firebase emulators:start --project demo-project --only functions,auth,hosting

# Terminal 2 — Start frontend dev server
cd frontend && npm run dev
```

Open **http://localhost:5173** to see the app.

---

## 🔑 Environment Variables

Copy `functions/.env.example` to `functions/.env` and fill in:

| Variable | Where to get it |
|---|---|
| `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/app/apikey) |
| `TWILIO_ACCOUNT_SID` | [Twilio Console](https://www.twilio.com/console) |
| `TWILIO_AUTH_TOKEN` | Twilio Console |
| `SENDGRID_API_KEY` | [SendGrid Dashboard](https://app.sendgrid.com/settings/api_keys) |

> **Note**: Google Maps API key is **not required** — the app uses free Leaflet.js + OpenStreetMap.

---

## 📁 Project Structure

```
civicai/
├── frontend/          # React + Vite frontend
│   └── src/
│       ├── pages/     # All route pages
│       ├── components/# Reusable UI components
│       ├── store/     # Zustand state (Firestore-backed)
│       └── lib/       # Firebase SDK config
├── functions/         # Firebase Cloud Functions (Express)
│   └── src/
│       ├── index.ts           # Main Express app + triggers
│       └── services/
│           ├── ai.service.ts          # Vision OCR + Gemini NLP
│           ├── matching.service.ts    # Volunteer geo-matching
│           └── notification.service.ts # Twilio + SendGrid
├── firestore.rules    # RBAC security rules
├── firestore.indexes.json
└── firebase.json
```

---

## 🧪 Testing

```bash
cd functions
npm test
```

---

## 📄 License

MIT © CivicAI Team 2026
