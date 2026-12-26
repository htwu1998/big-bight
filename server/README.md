# bigbight.app

Serves the game itself, and lets friends fish on the same boat. It runs on Cloudflare's free plan.

## The boat server

- One small object per boat code. It passes along who is aboard, where they stand and what they caught. Every phone still runs its own fish.
- Nothing is stored after a boat goes home. Friends on a boat opened with a code can type a few words that show over their head (60 characters). On an open boat with strangers there are only the preset shouts.
- What everybody is doing is passed along too: where they walk, a wave or a cheer, and a photo together, which only the captain can call.
- The first person aboard is the captain. If the captain's phone drops off for 90 seconds, the next person takes over.
- A seat is held for ten minutes after a phone goes to sleep, so you can leave the game to send the code.

## Moving bags

A saved game with its photos can wait on the server under an eight-letter code, so a player can move to another address or phone. It is erased once it has been picked up, or after an hour.

## Put it online

1. In the Cloudflare dashboard, open Workers & Pages, choose Create application, then GitHub, and pick this repository.
2. Set the project name to `big-bight`. Leave the root directory and the build command empty, and the deploy command as `npx wrangler deploy`. The settings are in `wrangler.jsonc` in the top folder.
3. Deploy. `site.sh` copies the built game into `public/`, and the domain is connected once in the dashboard, on the project's Domains page. Every push to `main` deploys again.
4. Check that https://bigbight.app opens the game and https://bigbight.app/boats says the server is running. Then set `LIVE=1` in `src/game/76a-net.js`. The old GitHub address then shows friends mode and offers to move saves over.

Keep the GitHub address running, without a custom domain in its Pages settings. Saves live in the browser under that address, and it is the only place they can be moved from.

## Try it on this computer

    cd server && npm install && npm run dev

Then serve the game folder on `localhost` and open it in two windows. On `localhost` the game looks for the server on port 8787. `npm test` runs the checks.
