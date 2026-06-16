import express from "express";
import http from "node:http";
import os from "node:os";
import { Server } from "socket.io";
import { triviaGame } from "./games/trivia/triviaGame.js";
import { connectPlayer, createPlayer, disconnectPlayer, findReconnectPlayer } from "./rooms/players.js";
import { createRoomStore } from "./rooms/roomStore.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: true,
    methods: ["GET", "POST"]
  }
});

const PORT = Number(process.env.PORT || 3001);
const roomStore = createRoomStore();
const games = {
  [triviaGame.type]: triviaGame
};

app.use((_req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  next();
});

app.get("/health", (_req, res) => {
  res.json({ ok: true, rooms: roomStore.count() });
});

app.get("/network-info", (_req, res) => {
  const clientPort = Number(process.env.CLIENT_PORT || 5173);
  const addresses = getLanAddresses();
  res.json({
    addresses,
    origins: addresses.map((address) => `http://${address}:${clientPort}`),
    preferredOrigin: addresses[0] ? `http://${addresses[0]}:${clientPort}` : null
  });
});

io.on("connection", (socket) => {
  socket.on("host:createRoom", () => {
    const room = roomStore.createRoom({ hostSocketId: socket.id, game: triviaGame });
    socket.join(room.code);
    socket.emit("room:created", publicRoom(room));
    broadcastRoom(room);
  });

  socket.on("host:startGame", ({ code }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    const result = gameFor(room).startGame(room, { scheduleReveal: scheduleReveal(room) });
    if (!result.ok) {
      socket.emit("game:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("host:updateSettings", ({ code, settings }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    const result = gameFor(room).updateSettings(room, settings);
    if (!result.ok) {
      socket.emit("game:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("host:openLobby", ({ code }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    const result = gameFor(room).openLobby(room);
    if (!result.ok) {
      socket.emit("game:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("host:returnToSetup", ({ code }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    const result = gameFor(room).returnToSetup(room);
    if (!result.ok) {
      socket.emit("game:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("host:nextQuestion", ({ code }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    gameFor(room).nextQuestion(room, { scheduleReveal: scheduleReveal(room) });
    broadcastRoom(room);
  });

  socket.on("host:restartRound", ({ code }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    const result = gameFor(room).restartRound(room, { scheduleReveal: scheduleReveal(room) });
    if (!result.ok) {
      socket.emit("game:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("host:returnToLobby", ({ code }) => {
    const room = requireRoom(socket, code);
    if (!canHost(socket, room)) return;

    const result = gameFor(room).returnToLobby(room);
    if (!result.ok) {
      socket.emit("game:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("player:joinRoom", ({ code, name, playerId, reconnectToken }) => {
    const room = roomStore.getRoom(code);
    if (!room) {
      socket.emit("player:error", "Room not found.");
      return;
    }

    const existing = findReconnectPlayer(room, playerId, reconnectToken);
    const player = connectPlayer(existing || createPlayer({ name, socketId: socket.id }), {
      name,
      socketId: socket.id
    });

    room.players.set(player.id, player);
    if (!room.mobileHostPlayerId) {
      room.mobileHostPlayerId = player.id;
    }
    socket.join(room.code);
    socket.data.roomCode = room.code;
    socket.data.playerId = player.id;

    socket.emit("player:joined", {
      playerId: player.id,
      reconnectToken: player.reconnectToken,
      room: publicRoom(room),
      player: publicPlayer(room, player)
    });
    broadcastRoom(room);
  });

  socket.on("player:startGame", ({ code, playerId }) => {
    const room = requireRoom(socket, code, "player:error");
    if (!room || !canMobileHost(room, playerId)) return;

    const result = gameFor(room).startGame(room, { scheduleReveal: scheduleReveal(room) });
    if (!result.ok) {
      socket.emit("player:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("player:nextQuestion", ({ code, playerId }) => {
    const room = requireRoom(socket, code, "player:error");
    if (!room || !canMobileHost(room, playerId)) return;

    gameFor(room).nextQuestion(room, { scheduleReveal: scheduleReveal(room) });
    broadcastRoom(room);
  });

  socket.on("player:restartRound", ({ code, playerId }) => {
    const room = requireRoom(socket, code, "player:error");
    if (!room || !canMobileHost(room, playerId)) return;

    const result = gameFor(room).restartRound(room, { scheduleReveal: scheduleReveal(room) });
    if (!result.ok) {
      socket.emit("player:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("player:returnToLobby", ({ code, playerId }) => {
    const room = requireRoom(socket, code, "player:error");
    if (!room || !canMobileHost(room, playerId)) return;

    const result = gameFor(room).returnToLobby(room);
    if (!result.ok) {
      socket.emit("player:error", result.error);
      return;
    }

    broadcastRoom(room);
  });

  socket.on("player:submitAnswer", ({ code, playerId, choiceId }) => {
    const room = requireRoom(socket, code, "player:error");
    if (!room) return;

    const result = gameFor(room).submitAnswer(room, playerId, choiceId);
    if (!result.ok) {
      socket.emit("player:error", result.error);
      return;
    }

    const player = room.players.get(playerId);
    if (player) {
      socket.emit("player:answerAccepted", publicPlayer(room, player));
    }

    if (result.shouldReveal) {
      gameFor(room).revealAnswers(room, { scheduleNext: scheduleNext(room) });
    }
    broadcastRoom(room);
  });

  socket.on("disconnect", () => {
    const room = roomStore.getRoom(socket.data.roomCode);
    if (!room) return;

    const player = disconnectPlayer(room, socket.data.playerId);
    if (player) broadcastRoom(room);
  });
});

function requireRoom(socket, code, errorEvent = "game:error") {
  const room = roomStore.getRoom(code);
  if (!room) socket.emit(errorEvent, "Room not found.");
  return room;
}

function canHost(socket, room) {
  return Boolean(room && room.hostSocketId === socket.id);
}

function canMobileHost(room, playerId) {
  return Boolean(room && room.mobileHostPlayerId === playerId);
}

function gameFor(room) {
  return games[room.gameType];
}

function scheduleReveal(room) {
  return (delay) => {
    return setTimeout(() => {
      gameFor(room).revealAnswers(room, { scheduleNext: scheduleNext(room) });
      broadcastRoom(room);
    }, delay);
  };
}

function scheduleNext(room) {
  return (delay) => {
    return setTimeout(() => {
      gameFor(room).nextQuestion(room, { scheduleReveal: scheduleReveal(room) });
      broadcastRoom(room);
    }, delay);
  };
}

function publicRoom(room) {
  return gameFor(room).getPublicRoomState(room);
}

function publicPlayer(room, player) {
  return gameFor(room).getPublicPlayerState(room, player);
}

function broadcastRoom(room) {
  io.to(room.code).emit("room:update", publicRoom(room));
  for (const player of room.players.values()) {
    if (player.socketId) {
      io.to(player.socketId).emit("player:state", publicPlayer(room, player));
    }
  }
}

function getLanAddresses() {
  return Object.values(os.networkInterfaces())
    .flat()
    .filter((networkAddress) => {
      return networkAddress?.family === "IPv4" && !networkAddress.internal;
    })
    .map((networkAddress) => networkAddress.address)
    .sort((a, b) => addressPriority(a) - addressPriority(b));
}

function addressPriority(address) {
  if (address.startsWith("192.168.")) return 0;
  if (address.startsWith("172.")) return 1;
  if (address.startsWith("10.")) return 2;
  return 3;
}

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Phone party server listening on http://localhost:${PORT}`);
});
