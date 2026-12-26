# LinguaBridge

A language exchange web app. You teach a language you know and learn a language from your partner.

**Live app:** https://linguabridge-web.onrender.com
The first request may take about a minute, because the free server sleeps when idle.

## Features

- Sign up and log in
- Voice test with AI scoring to verify teachers
- Partner matching, with a “Same city” label
- Live chat with Translate and Listen
- Star ratings and reporting
- Voice calls (WebRTC) with mute and an incoming call alert
- TURN relay for difficult networks
- Lessons page

## Languages

**Spoken languages:** users choose what they teach and what they learn, for example English, Russian and Spanish. The app shows the full list at sign-up.

**Programming languages:** JavaScript (JSX), SQL, CSS and HTML.

## Tools and services

| Part | Used |
|---|---|
| Website (frontend) | React with Vite |
| Server (backend) | Node.js with Express |
| Database, login, live chat, call signalling | Supabase (PostgreSQL) |
| AI voice test and scoring | OpenAI library (provider set in `server/.env`) |
| Calls | WebRTC, Google STUN, Metered TURN |
| Website hosting | Render Static Site (`linguabridge-web`) |
| Server hosting | Render Web Service: https://linguabridge-wtbz.onrender.com |
| Code | GitHub |

## Project files

```
linguabridge/
├── client/                  Website
│   ├── src/
│   │   ├── pages/           Screens: Matches, Chat, Lessons, Call, IncomingCall and more
│   │   ├── services/        api, chat, match, ratings, supabase, translate, voiceTest
│   │   ├── main.jsx         Starts the app
│   │   └── *.css            Styles
│   └── vite.config.js
├── server/                  Backend
│   ├── app.js               Starts the server
│   ├── controllers/         Voice test logic
│   ├── middleware/          Login check, errors, rate limit, uploads
│   ├── routes/              call, match, rating, translate, voiceTest
│   ├── services/            Matching, ratings, scoring, AI, Supabase
│   └── utils/               Prompts and input checks
├── database/                SQL setup files
├── MOBILE.md
└── README.md
```

## How to run on your computer

You need Git, Node.js and your own Supabase project.

### 1. Download

```powershell
git clone https://github.com/prosunguha71-spec/linguabridge.git
cd linguabridge
```

### 2. Set up the database

In the Supabase SQL Editor, run `database/all_in_one.sql`, then `database/realtime_policies.sql` (once), then `database/updates.sql`. To test chat, set `is_adult` to TRUE for adult test accounts only.

### 3. Add settings

Never upload `.env` files or share real keys.

`client/.env`

```
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
VITE_API_URL=http://localhost:5000/api
VITE_TURN_USER=
VITE_TURN_PASSWORD=
```

`server/.env`: copy `server/.env.example` and fill it in (Supabase address and service key, AI key and models, `CLIENT_ORIGIN=http://localhost:5173`).

### 4. Start the server

```powershell
cd server
npm install
npm run dev
```

### 5. Start the website (second window, from the project folder)

```powershell
cd client
npm install
npm run dev
```

Open http://localhost:5173

## How to use

1. Create an account and choose your languages.
2. Take the voice test.
3. Open **Partners** and press **Message**.
4. Press **Voice call**. Your partner presses **Answer**. You can ring someone only after they have messaged you.

## Team

| Name | GitHub | Role | Work |
|---|---|---|---|
| Prosun Guha | [@prosunguha71-spec](https://github.com/prosunguha71-spec) | Owner | Built the first version, set up the database, calls and hosting |
| Saheli | [@sahelirkvm07-cell](https://github.com/sahelirkvm07-cell) | Collaborator (invited) | Planned: testing, design and new features |

## How we work together

1. `git checkout main`, then `git pull`
2. `git checkout -b your-change-name`
3. Make and test your change.
4. `git add .`, then `git commit -m "What changed"`
5. `git push -u origin your-change-name`
6. Open a pull request, check it together, then merge.

Merging into `main` can update the live app.

## Still to do

- Protect the TURN password with temporary credentials
- Stop caller ID from being faked
- Remove test accounts
- Add a ringing sound

## Contact

Contact us through our GitHub profiles above, or open an **Issue** in this repository.

