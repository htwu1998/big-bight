# The boat server

Lets friends fish on the same boat from the public game. It runs on Cloudflare's free plan.

- One small object per boat code. It passes along who is aboard, where they stand and what they caught. Every phone still runs its own fish.
- Nothing is stored after a boat goes home. There are no accounts and no chat, only the preset shouts.
- The first person aboard is the captain. If the captain's phone drops off for 90 seconds, the next person takes over.
- A seat is held for ten minutes after a phone goes to sleep, so you can leave the game to send the code.

## Put it online

1. In the Cloudflare dashboard, open Workers & Pages, choose Create application, then GitHub, and pick this repository.
2. Set the project name to `big-bight` and the root directory to `server`. Leave the build command empty and the deploy command as `npx wrangler deploy`.
3. Copy the address it gives you into `BOATS_AT` in `src/game/76a-net.js`, starting with `wss://`, then rebuild the game.

When the game moves to its own domain, add that address to `SITES` in `wrangler.jsonc`.

## Try it on this computer

    cd server && npm install && npm run dev

Then serve the game folder on `localhost` and open it in two windows. On `localhost` the game looks for the server on port 8787. `npm test` runs the checks.
