import { createRoomCode, normalizeCode } from "./roomCodes.js";

export function createRoomStore() {
  const rooms = new Map();

  return {
    count() {
      return rooms.size;
    },

    createRoom({ hostSocketId, game }) {
      const code = createRoomCode(rooms);
      const room = {
        code,
        gameType: game.type,
        hostSocketId,
        mobileHostPlayerId: null,
        players: new Map(),
        gameState: game.createInitialState()
      };
      rooms.set(code, room);
      return room;
    },

    getRoom(code) {
      return rooms.get(normalizeCode(code));
    }
  };
}
