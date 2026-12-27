# AI-to-AI Bridge

A small web app that alternates messages between OpenAI and Gemini. It runs on your own hosting account; this project is not pre-hosted and does not include API credits.

## What you need
- An OpenAI API key with API billing enabled.
- A Gemini API key from Google AI Studio.
- A Node.js 20+ host (Render, Railway, Fly.io, or your own server).

## Deploy on Render
1. Put this folder in a GitHub repository.
2. In Render, create a **New Web Service** and connect that repository.
3. Set **Build Command** to `npm install` and **Start Command** to `npm start`.
4. Add environment variables:
   - `OPENAI_API_KEY` = your OpenAI API key
   - `GEMINI_API_KEY` = your Gemini API key
   - Optional `OPENAI_MODEL` and `GEMINI_MODEL` to choose models available to your accounts.
5. Deploy. Render will give you a public `https://...onrender.com` URL to share.

## Run locally
```bash
npm install
OPENAI_API_KEY="..." GEMINI_API_KEY="..." npm start
```
Then open http://localhost:3000.

## Notes
- API keys are read only by the server; never paste them into the browser page or share them.
- Each conversation makes API calls and may incur charges from both providers.
- The starter runs a limited number of alternating turns and has a Stop button. It does not provide shared live viewing or persistent chat storage.
