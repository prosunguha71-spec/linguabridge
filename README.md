# LinguaBridge
A language exchange app. You teach one language and learn another.

## Features
- Sign up and a voice test to verify teachers
- Partner matching
- Chat with Translate and Listen
- Star ratings and reporting
- Free voice calls (WebRTC) with an incoming call alert
- Lessons

## How to use
1. Create an account and choose the languages you teach and learn.
2. Take the voice test.
3. Open Partners and press Message.
4. Press Voice call. Your partner presses Answer.

## Run on your computer
1. In Supabase SQL Editor, run database/all_in_one.sql, then database/realtime_policies.sql (once).
2. Add your settings to client/.env and server/.env.
3. In server: npm install, then npm run dev
4. In client: npm install, then npm run dev
5. Open http://localhost:5173
