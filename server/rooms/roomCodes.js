const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_CODE_LENGTH = 4;

export function createRoomCode(existingCodes) {
  let code = "";
  do {
    code = Array.from({ length: ROOM_CODE_LENGTH }, () => {
      return ROOM_CODE_CHARS[Math.floor(Math.random() * ROOM_CODE_CHARS.length)];
    }).join("");
  } while (existingCodes.has(code));

  return code;
}

export function normalizeCode(code = "") {
  return String(code).trim().toUpperCase();
}
