# MalyuKiDs Site

Офіційний сайт проєкту MalyuKiDs.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

Run `npm run build` to create the production site in `dist/`, and `npm run preview` to check it locally.

The build refreshes the list of songs and clips, builds the site, and prerenders `dist/index.html`.

## Songs and clips

Both lists come from YouTube playlists (the latest 15 videos of each):

- Songs: by default, all full-length videos of the MalyuKiDs channel, without Shorts. To use your own playlist, set `VITE_YOUTUBE_AUDIO_PLAYLIST_ID`.
- Clips: set `VITE_YOUTUBE_CLIPS_PLAYLIST_ID` to override the default clips playlist.

Playlists must be public. Set the variables in `.env` locally (see `.env.example`) and in the Cloudflare Pages settings for production.

The lists are saved to `src/data/playlists.json` on every build. Between builds, the Cloudflare Pages Function `functions/api/playlists.js` serves fresh lists (cached for one hour), so new videos appear without a redeploy. If it is unavailable, the site shows the saved lists.
