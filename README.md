# ⚡ snip.ly — Smart URL Shortener

A production-grade URL shortener built with **React + Vite + Firebase**.  
Features Google Auth, custom aliases, click analytics, QR codes, and link expiry.

---

## ✨ Features

| Feature | Details |
|---|---|
| 🔗 URL Shortening | Instantly shorten any URL with a 6-char random code |
| ✏️ Custom Aliases | Choose your own slug (e.g. `/my-project`) |
| 📊 Click Analytics | Total clicks, daily trend chart, browser breakdown |
| ▣ QR Codes | Auto-generated, downloadable SVG QR for every link |
| ⏳ Link Expiry | Set an expiry date — links auto-deactivate |
| 🔒 Google Auth | Sign in with Google, links tied to your account |
| 🚀 Firebase Hosting | Deploy to your own custom domain |

---

## 🗂 Project Structure

```
url-shortener/
├── public/
│   └── favicon.svg
├── src/
│   ├── firebase/
│   │   └── config.js          ← Firebase init
│   ├── context/
│   │   └── AuthContext.jsx    ← Google Auth context
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── LinkCard.jsx       ← Individual link row
│   │   ├── CreateLinkModal.jsx
│   │   ├── AnalyticsModal.jsx ← Charts with Recharts
│   │   ├── QRModal.jsx        ← QR code display & download
│   │   ├── Toast.jsx          ← Global notifications
│   │   └── ProtectedRoute.jsx
│   ├── pages/
│   │   ├── Home.jsx           ← Landing + quick shortener
│   │   ├── Dashboard.jsx      ← Manage all links
│   │   └── Redirect.jsx       ← /:slug → redirect handler
│   ├── utils/
│   │   └── helpers.js         ← Pure utility functions
│   ├── App.jsx                ← Router setup
│   ├── main.jsx
│   └── index.css              ← Global design system
├── .env.example
├── .gitignore
├── firebase.json              ← Hosting config
├── firestore.rules            ← Security rules
├── firestore.indexes.json     ← Composite indexes
├── vite.config.js
└── package.json
```

---

## 🚀 Setup Guide

### Step 1 — Clone & install dependencies

```bash
git clone <your-repo-url>
cd url-shortener
npm install
```

---

### Step 2 — Create a Firebase project

1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Click **Add project** → give it a name (e.g. `snip-ly`) → Continue
3. Disable Google Analytics (not needed) → **Create project**

---

### Step 3 — Enable services in Firebase

#### A. Authentication
1. Left sidebar → **Build → Authentication → Get started**
2. Sign-in method tab → **Google** → Enable → Add your project support email → **Save**

#### B. Firestore Database
1. Left sidebar → **Build → Firestore Database → Create database**
2. Choose **Start in production mode** → select your region (e.g. `asia-south1` for India) → **Enable**

#### C. Hosting
1. Left sidebar → **Build → Hosting → Get started**
2. Follow the prompts (you'll deploy later) → **Finish**

---

### Step 4 — Get your Firebase config keys

1. In Firebase Console → ⚙️ **Project Settings** (gear icon, top left)
2. Scroll down to **Your apps** section → Click **</>** (Web) → Register app
3. Copy the `firebaseConfig` object values

---

### Step 5 — Set up environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in your values:

```env
VITE_FIREBASE_API_KEY=AIzaSy...
VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

---

### Step 6 — Deploy Firestore rules & indexes

```bash
# Install Firebase CLI globally (once)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in the project (select Hosting + Firestore)
firebase init

# Deploy rules and indexes
firebase deploy --only firestore:rules,firestore:indexes
```

---

### Step 7 — Run locally

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173)

---

### Step 8 — Deploy to Firebase Hosting (custom domain)

```bash
# Build the production bundle
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

Firebase gives you a free `your-project-id.web.app` URL.

#### Connect a custom domain (optional)
1. Firebase Console → Hosting → **Add custom domain**
2. Enter your domain (e.g. `snip.ly`) → follow DNS verification steps
3. Firebase provisions an SSL certificate automatically

---

## 🔒 Firestore Security Rules

Rules are in `firestore.rules`. Key logic:

- **Read** — public (anyone can look up a short code to redirect)
- **Create** — authenticated users only, must own the link
- **Update** — owner can change anything; anyone can increment click stats
- **Delete** — owner only

Deploy with:
```bash
firebase deploy --only firestore:rules
```

---

## 🗄 Firestore Data Model

### Collection: `links`

| Field | Type | Description |
|---|---|---|
| `originalUrl` | string | The full destination URL |
| `shortCode` | string | 6-char code or custom alias |
| `userId` | string | Firebase Auth UID of creator |
| `userEmail` | string | Creator's email |
| `userName` | string | Creator's display name |
| `createdAt` | timestamp | Firestore server timestamp |
| `expiresAt` | timestamp \| null | Expiry date, null = never |
| `clickCount` | number | Running total of clicks |
| `clicks` | array | `[{ timestamp, browser, referrer }]` |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + Vite |
| Styling | Pure CSS (custom design system, no UI library) |
| Auth | Firebase Authentication (Google) |
| Database | Firestore (real-time) |
| Charts | Recharts |
| QR Codes | qrcode.react |
| Routing | React Router v6 |
| Hosting | Firebase Hosting |
| Fonts | Syne + DM Mono + Onest (Google Fonts) |

---

## 📈 Resume Metrics to Track

Once deployed, note these for your resume:

- Total links created
- Total redirects served (clicks)
- Latency of redirect page (aim for < 200ms)
- Lighthouse performance score (aim for 90+)

Example resume bullet:
> *"Built and deployed a full-stack URL shortener with React + Firebase supporting custom aliases, click analytics, QR code generation, and link expiry; served X+ redirects with sub-200ms response times"*

---

## 🐛 Common Issues

**`Missing or insufficient permissions`**
→ Deploy Firestore rules: `firebase deploy --only firestore:rules`

**`The query requires an index`**
→ Deploy indexes: `firebase deploy --only firestore:indexes`

**Google sign-in popup blocked**
→ Add `localhost` to Firebase Auth → Authorized domains

**Blank page after deploy**
→ Check `firebase.json` has the `"rewrites"` block (for SPA routing)

---

Built by **Akkinapalli Nirmal Kumar** · SRM Institute of Science and Technology
