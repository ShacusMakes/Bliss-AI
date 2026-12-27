# Bliss AI — starter website

This is a deployable starter for your Bliss AI chat website.

## Run locally
1. Install Node.js 18 or newer.
2. Open a terminal in this folder.
3. Run `npm start`.
4. Visit `http://localhost:3000`.

It works in **demo mode** without an API key. Chats are saved in the browser's local storage.

## Enable live Gemini responses
1. Create a Gemini API key in Google AI Studio.
2. Set the environment variable `GEMINI_API_KEY` in your hosting provider's server settings.
3. Restart/redeploy the app.
4. Check `https://YOUR-DOMAIN/api/health` — `aiConfigured` should be `true`.

Do not put the API key in `public/index.html`, Google Sites embed code, or a public AppsGeyser configuration.

The starter uses the Gemini `gemini-2.5-flash` API endpoint. If that model is unavailable to your account, update `model` in `server.js` to a model enabled for your API key.

## Deploy
Deploy this Node.js project to a host that supports Node 18+ and server-side environment variables (for example, a Node hosting service). Set the start command to `npm start`.

## Google Sites
Use Insert → Embed → URL and paste the deployed HTTPS website URL. If the host or browser blocks iframe embedding, link to the site instead. The standalone hosted website remains the main app.

## AppsGeyser
Use the deployed HTTPS URL as the website/WebView app address. Test microphone and file-picker permissions on the generated Android app.

## Current feature notes
- Bliss-themed responsive chat UI and uploaded logo.
- Model and agent selectors (Bliss model names are branded presets; the initial backend routes them through one Gemini model).
- Browser-local conversation history.
- Voice input where the browser supports Web Speech API.
- Read-aloud using browser speech synthesis.
- Image and text-file attachment support in the live Gemini request.
- Local demo fallback when the backend is not configured or unreachable.
- PDF is selectable but PDF text extraction is not included in this starter.
- API key is server-side only.

This is a starter implementation, not a production-grade multi-user service. Add authentication, a database, rate limits, abuse protection, and cloud chat storage before public launch.
