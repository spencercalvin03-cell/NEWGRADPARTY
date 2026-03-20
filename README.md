# GradParty

Find and share graduation parties with your whole school — nationwide.

---

## Setup: Do these steps in order

### Step 1 — Run the SQL in Supabase

1. Go to **supabase.com** → your project → **SQL Editor**
2. Open the file `SUPABASE_SETUP.sql` from this project
3. Copy everything in it and paste it into the SQL Editor
4. Click **Run**

This creates all your database tables.

### Step 2 — Create a storage bucket in Supabase

1. Go to **Storage** in the Supabase sidebar
2. Click **New bucket**
3. Name it exactly: `gradparty`
4. Make it **Public**
5. Click **Create**

This allows party photo uploads to work.

### Step 3 — Import all US schools

This loads ~27,000 real US high schools into your database so students nationwide can find their school.

You need Python installed. Then run:

```bash
pip install requests supabase
python import_schools.py
```

Takes about 2-5 minutes. Only needs to be done once.

### Step 4 — Deploy to Vercel

1. Push this project to GitHub
2. Go to vercel.com → **Add New Project** → import your repo
3. Add these environment variables in Vercel Settings:
   - `VITE_SUPABASE_URL` = `https://sezgzdhatsuuvezknmlq.supabase.co`
   - `VITE_SUPABASE_ANON_KEY` = `sb_publishable_v0YEqVjKvmg4JKce-hcj8g_w1H16rjN`
4. Click **Deploy**

### Step 5 — Enable email auth in Supabase

1. Go to **Authentication** → **Providers**
2. Make sure **Email** is turned on
3. Turn on **Confirm email** so students verify before posting

---

## Running locally

```bash
npm install
npm start
```

App runs at http://localhost:5173

---

## File structure

```
gradparty/
├── src/
│   ├── components/
│   │   ├── Auth.jsx          Sign in / sign up
│   │   ├── Onboarding.jsx    State → County → School picker
│   │   ├── Navbar.jsx
│   │   ├── EventsList.jsx    Browse all parties
│   │   ├── EventDetail.jsx   Party detail + invite link
│   │   ├── CreateEvent.jsx   Host a party + photo upload
│   │   ├── Calendar.jsx      Monthly calendar view
│   │   └── Profile.jsx       Your profile + your parties
│   ├── context/
│   │   └── AppContext.jsx    All Supabase data + auth
│   ├── supabaseClient.js     Supabase connection
│   ├── App.jsx               Routing
│   ├── index.jsx             Entry point
│   └── index.css             All styles
├── SUPABASE_SETUP.sql        Run once in Supabase SQL Editor
├── import_schools.py         Run once to load all US schools
├── package.json
├── vite.config.js
└── vercel.json
```

---

## Tech stack

- React 18 + React Router
- Supabase (auth, database, storage)
- Vite
- Plain CSS
- Deployed on Vercel
