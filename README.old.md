# LinguaBridge (complete project)

## Quick start
1. Copy everything from this zip into C:\projects\linguabridge (choose Replace).
2. Supabase: SQL Editor -> paste database/all_in_one.sql -> Run.
   Authentication settings: turn off "Confirm email".
3. client/.env  <- copy client/.env.example, add Supabase URL + anon key
   server/.env  <- copy server/.env.example, add Supabase URL + service_role key + OPENAI_API_KEY
   (DAILY_API_KEY is optional, only for voice calls)
4. Terminal 1:  cd server   then   npm run dev
   Terminal 2:  cd client   then   npm run dev
5. Open http://localhost:5173

## First-time installs (only if not done yet)
server: npm install express cors dotenv @supabase/supabase-js multer openai
        package.json needs  "type": "module"  and script  "dev": "node --watch app.js"
client: npm install react-router-dom @supabase/supabase-js

## Android app
See MOBILE.md (do it last, after the website works).
