# Three.js FPS game

## Run locally (single player)
- `npm install`
- `npm run dev`

## Run locally with multiplayer
- Start game + socket server: `npm run dev:multi`
- Open two browser windows at `http://localhost:5173`

## Netlify + multiplayer
Netlify only hosts the frontend. For multiplayer, deploy `server/multiplayer-server.js` on a Node host (Render/Railway/Fly).

1. Deploy this repo to Netlify.
2. Deploy the WebSocket server separately with start command: `node server/multiplayer-server.js`
3. In Netlify site settings, add environment variable:
   - `VITE_MULTIPLAYER_WS_URL=wss://<your-server-domain>`
4. Trigger redeploy.

You can also override at runtime with query string:
- `https://your-site.netlify.app/?ws=wss://<your-server-domain>`
