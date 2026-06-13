import { randomUUID } from "node:crypto";

export function cleanName(name = "Player") {
  return String(name).trim().slice(0, 24) || "Player";
}

export function createPlayer({ name, socketId }) {
  return {
    id: randomUUID(),
    reconnectToken: randomUUID(),
    name: cleanName(name),
    score: 0,
    connected: true,
    socketId
  };
}

export function findReconnectPlayer(room, playerId, reconnectToken) {
  const player = room.players.get(playerId);
  return player?.reconnectToken === reconnectToken ? player : null;
}

export function connectPlayer(player, { name, socketId }) {
  player.name = cleanName(name || player.name);
  player.connected = true;
  player.socketId = socketId;
  return player;
}

export function disconnectPlayer(room, playerId) {
  const player = room.players.get(playerId);
  if (!player) return null;

  player.connected = false;
  player.socketId = null;
  return player;
}

export function connectedPlayers(room) {
  return [...room.players.values()].filter((player) => player.connected);
}

export function publicPlayers(room) {
  return [...room.players.values()].map(({ id, name, score, connected }) => ({
    id,
    name,
    score,
    connected,
    isHost: id === room.mobileHostPlayerId
  }));
}
