# MalyuKiDs Site

Офіційний сайт проєкту MalyuKiDs.

## Running the code

Run `npm i` to install the dependencies.

Run `npm run dev` to start the development server.

Run `npm run build` to create the production site in `dist/`, and `npm run preview` to check it locally.

The build refreshes the list of songs and clips, builds the site, and prerenders `dist/index.html`.

## Songs and clips

- Songs: the full list is saved in `src/data/playlists.json`. New full-length channel videos (no Shorts) and new songs at the top of the audio playlist are added automatically. The player shuffles the list on every visit.
- Clips: the first 15 videos of the clips playlist.

To use other public playlists, set `VITE_YOUTUBE_AUDIO_PLAYLIST_ID` and `VITE_YOUTUBE_CLIPS_PLAYLIST_ID` in `.env` locally (see `.env.example`) and in the Cloudflare Pages settings for production.

Every build adds new songs to `src/data/playlists.json`. YouTube feeds contain only 15 videos, so run `npm run build` and commit this file from time to time (at least once per 15 releases). To remove a song, edit the file (videos still in the feeds are added back).

Between builds, the Cloudflare Pages Function `functions/api/playlists.js` serves recent songs and clips (cached for one hour), so new videos appear without a redeploy. If it is unavailable, the site shows the saved lists.
