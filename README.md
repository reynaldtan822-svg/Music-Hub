# MusicHub GitHub Pages — Fixed Phase

This version adds detailed Search error messages.

## Setup
1. Upload all files to your GitHub repository root.
2. In `script.js`, replace `PASTE_YOUR_YOUTUBE_API_KEY_HERE` with your YouTube Data API v3 key.
3. Enable **YouTube Data API v3** in Google Cloud.
4. Restrict the key to YouTube Data API v3 and configure website/referrer restrictions appropriate for your GitHub Pages URL.
5. GitHub: Settings → Pages → Deploy from branch → `main` → `/ (root)`.
6. Open the Pages URL on Android.

## Errors now identified
- API key not configured
- API request invalid
- API access denied
- API key/referrer restriction
- quota exceeded
- too many requests
- YouTube server error
- network/configuration failure

## Important
GitHub Pages is public, so a browser-side API key can be exposed. Use a restricted key. For stronger secret protection, a server-side backend is required.

This project searches YouTube and links to YouTube. It does not implement YouTube-to-MP3 ripping.
