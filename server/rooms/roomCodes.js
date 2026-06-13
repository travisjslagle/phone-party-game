const ROOM_CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const ROOM_CODE_LENGTH = 4;
const DEFAULT_DEV_ROOM_CODE = "TEST";

export function createRoomCode(existingCodes) {
  if (!existingCodes.has(DEFAULT_DEV_ROOM_CODE)) {
    return DEFAULT_DEV_ROOM_CODE;
  }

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
