# Coin Collector

A simple full-stack project with a client (frontend) and server (backend). The client is a browser-based UI, and the server is a Node.js API. This README provides setup, run, gameplay, and deployment instructions.

## Project Structure

```
Coin_collector/
├─ client/
│  ├─ src/
│  │  └─ main.js
│  ├─ index.html
│  ├─ styles.css
│  └─ package.json
└─ server/
   ├─ src/
   │  └─ index.js
   └─ package.json
```

## Prerequisites

- Node.js LTS (>= 18.x recommended)
- npm (comes with Node)
- A modern web browser (Chrome, Edge, Firefox, Safari)

Verify versions:

```
node -v
npm -v
```

## Install Dependencies

Install dependencies for both client and server in their respective folders.

- Client
  1. Open a terminal
  2. Navigate to the client directory
     ```
     cd client
     ```
  3. Install
     ```
     npm install
     ```

- Server
  1. Open another terminal (or reuse after client install)
  2. Navigate to the server directory
     ```
     cd server
     ```
  3. Install
     ```
     npm install
     ```

## Running the App (Development)

You can run client and server in parallel. Open two terminals: one for the server, one for the client.

- Start the server
  ```
  cd server
  npm start
  ```
  By default this starts the WebSocket server on ws://localhost:8080 (verify in server/src/index.js). If you also run an HTTP API, check its port in package.json or your server code.

- Start the client
  ```
  cd client
  npm start
  ```
  This will start a local dev server for the frontend and open it in your browser. If the client is plain static (no dev server configured), open index.html directly in the browser or use a simple static server (e.g., `npx serve .`).

## Environment Variables

If the server requires configuration, you can use a `.env` file in the `server` directory. Common variables:

```
PORT=3000
CORS_ORIGIN=http://localhost:5173
```

If the client needs to know the API base URL, expose it via a client-side configuration mechanism or environment variable depending on your bundler/dev setup. For vanilla setups, you might define it in `src/main.js` as a constant.

## How to Play

- Start the server and client as described above. The client connects to the game server at ws://localhost:8080.
- When the page shows “Connected. Press START GAME.”, click the green START GAME bar at the top to begin. Click it again any time to restart after a match ends.
- Two players are created automatically on the first browser that connects:
  - Player 1 controls: W, A, S, D keys
  - Player 2 controls: Arrow keys (↑ ↓ ← →)
- Objective: Move your glowing circle to collect the golden coins that spawn on the board.
- Scoring: Each coin is worth 10 points. The first player to reach 100 points wins.
- End of game: A winner overlay appears with final scores. Close it or press START GAME to play again.
- Spectators: Additional browsers that connect become spectators; they see the live game but cannot control players.

Tips
- Diagonal movement works by pressing two direction keys at once.
- The server intentionally simulates latency (200 ms). Small input lag is expected; this is useful for testing real-time sync.

## Scripts

Check each package.json for available scripts. Typical scripts are:

- Server
  - `npm start` — Run the server
  - `npm run dev` — Run with live-reload (if configured with nodemon)

- Client
  - `npm start` — Run the client dev server or open the static site (depends on package.json setup)
  - `npm run build` — Build the client for production (if a bundler is configured)

## Build (Production)

- Client
  - If a bundler is configured, run:
    ```
    cd client
    npm run build
    ```
    The production build output will be in a `dist/` (or similar) folder.

- Server
  - Typically no build is needed for plain Node.js. Ensure `process.env.PORT` is respected and that static hosting of the built client is configured if you intend to serve the client from the server.

## Deploy

- Server
  - Deploy to any Node-compatible host (Render, Railway, Fly.io, Heroku alternatives, VPS). Ensure environment variables are set.
- Client
  - If the client is a static build, host it on any static hosting (Netlify, Vercel, GitHub Pages, Cloudflare Pages). Set the API base URL to the deployed server.

## API Overview

Refer to `server/src/index.js` for available routes and WebSocket events. Common patterns:
- GAME_STATE snapshots broadcast at ~20 Hz
- START_GAME to reset and start a match
- INPUT messages for movement; server performs collision and scoring

If CORS is needed, configure it in the server and ensure the client origin is allowed during development and production.

## Development Notes

- Code style: follow standard JS best practices.
- Keep client-server contracts (request/response shapes) in sync.
- Use semantic commits and small PRs for contributions.

## Troubleshooting

- Port in use errors
  - Change PORT in `.env` or stop the conflicting process.
- CORS errors
  - Ensure server CORS config allows the client origin and methods.
- Client cannot reach server
  - Verify the WebSocket server ws://localhost:8080 is running and reachable.
- npm install fails behind a proxy
  - Configure npm proxy or try a different network.

## License

This project is provided as-is for educational and demonstration purposes. Add a license file if you intend to open source it.
