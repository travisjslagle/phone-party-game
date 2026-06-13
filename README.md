# Phone Party Game

Web-based trivia party game prototype. A host creates a room on a shared display, and players join from phones to answer multiple-choice questions.

## Stack

- React + Vite for the browser app
- Express + Socket.IO for the realtime server
- In-memory room state for the prototype
- QR code on the host lobby screen

## Run Locally

```bash
npm install
npm run dev:server
```

In a second terminal, start the browser app:

```bash
npm run dev
```

Open the host view at:

```text
http://localhost:5173
```

Phones on the same network need the computer's LAN address instead of `localhost`, for example:

```text
http://192.168.x.x:5173
```

The Socket.IO server runs on port `3001`.

## Current Prototype Loop

1. Host creates a room.
2. Players join with a room code or QR link.
3. Host starts the game.
4. Players submit one answer per question.
5. Server locks answers and scores correct responses.
6. Host advances through questions.
7. Final scores are shown.

## Notes

Room state lives in memory, so restarting the server clears rooms. The player client stores a reconnect token in local storage so refreshes can reclaim the same player while the server is still running.

## Project Structure

The app is shaped as a local party-game platform with trivia as the first game:

```text
server/
  index.js                 Socket.IO transport and broadcasts
  rooms/                   Shared room codes, player identity, reconnect helpers
  games/trivia/            Trivia phases, questions, validation, scoring, public state

src/
  app/                     Top-level host/player mode shell
  socket/                  Browser Socket.IO client
  host/                    Generic host entry point
  player/                  Generic phone entry point and local player identity
  shared/                  Reusable UI pieces
  games/trivia/            Trivia host and phone screens
```

Future games should get their own `server/games/<game>` module and `src/games/<game>` renderer, then be registered with the server game map and client renderer map.
