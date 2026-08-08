# MusicHub Phase 2

Live YouTube search using the official YouTube Data API v3.

## Run
1. Install Node.js 18+.
2. Open a terminal in `backend`.
3. Run `npm install`.
4. Copy `.env.example` to `.env`.
5. Put your own API key in `.env`.
6. Run `npm start`.
7. Open `http://localhost:3000`.

Keep `.env` private. Restrict the API key to YouTube Data API v3 in Google Cloud.

This build intentionally does not include a YouTube-to-MP3 ripping endpoint. Search results link back to YouTube. Download features should only handle content you own or are authorized to download.
