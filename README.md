# NEXA AI — Phase 1

A premium dark, cross-platform (Android + Web) AI workspace starter built with Expo and React Native.

## What Phase 1 includes
- Home dashboard and premium dark visual system
- Chat screen with a model selector for ChatGPT/OpenAI, Claude/Anthropic, and Gemini/Google
- Local demo conversation UI
- History, Agents, and Profile tabs
- Responsive layout using React Native components

## Important: demo mode
This phase is the front-end foundation. The model selector changes the selected label, but messages are **not** sent to OpenAI, Anthropic, or Google yet. Phase 2 adds a secure backend and real provider API calls. Do not put provider API keys in this app or commit secrets to GitHub.

## Run from Android phone (no computer required)
1. Install **Expo Go** from Google Play.
2. Create a GitHub account if you do not already have one.
3. Create a new repository named `nexa-ai`.
4. Upload the project files from this folder to the repository (keep the folder structure).
5. Open `https://snack.expo.dev` in Chrome on your phone.
6. Create a new Snack, open the file explorer, and replace its `App.js` with the contents of `App.tsx` (if Snack asks for a filename, use `App.js` and remove TypeScript-only type annotations; easiest is to use the computer workflow below if you have a PC).
7. Add dependencies `expo`, `expo-status-bar`, `@expo/vector-icons`, and `react-native-safe-area-context`.
8. Press **Run** and open the QR code with Expo Go.

### Recommended reliable workflow (Android phone + GitHub)
For a full TypeScript Expo project, use GitHub Codespaces from your phone browser:
1. Open your repository on GitHub.
2. Tap **Code → Codespaces → Create codespace on main**.
3. In the terminal run:
   ```bash
   npm install
   npx expo start --tunnel
   ```
4. Scan the QR code with Expo Go, or open the web URL printed by Expo.

## Run on a computer
```bash
npm install
npx expo start
```
- Android: press `a` (Android emulator) or scan QR with Expo Go.
- Web: press `w` or run `npm run web`.

## Before publishing
- Change `com.yourbrand.nexaai` in `app.json` to a unique reverse-domain package ID you control.
- Replace the NEXA AI brand text and app name if you choose another name.
- Add privacy policy, terms, account deletion and provider branding disclosures as appropriate.
- Add authentication, database, rate limits, abuse controls and billing before public launch.

## Phase roadmap
- Phase 2: backend API gateway + real OpenAI/Claude/Gemini model connections + secure environment variables.
- Phase 3: user accounts, saved conversations, agent workflows.
- Phase 4: file upload, web search, voice and image tools.
- Phase 5: subscriptions, usage metering, admin dashboard and deployment.
