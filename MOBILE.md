# Turn the website into an Android app (Capacitor)

Do this only after the website works on localhost.

1. Put the server online (Render, Railway or similar) so a phone can reach it.
   Copy the variables from server/.env there. Set:
   CLIENT_ORIGIN=https://localhost,capacitor://localhost
2. In client/.env add:  VITE_API_URL=https://your-server-address/api
3. In the client folder run:
   npm install @capacitor/core @capacitor/android
   npm install -D @capacitor/cli
   npm run build
   npx cap add android
   npx cap sync
   npx cap open android        (needs Android Studio)
4. In android/app/src/main/AndroidManifest.xml, above <application>, add:
   <uses-permission android:name="android.permission.RECORD_AUDIO" />
   <uses-permission android:name="android.permission.MODIFY_AUDIO_SETTINGS" />
5. In Android Studio connect your phone (USB debugging on) and press Run.

After any code change: npm run build, npx cap sync, then Run again.
iPhone apps need a Mac with Xcode (npx cap add ios).
