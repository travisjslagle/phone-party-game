const PLAYER_STORAGE_KEY = "phone-party-player";
export const DEFAULT_ROOM_CODE = "TEST";

export function readSavedPlayer() {
  try {
    return JSON.parse(localStorage.getItem(PLAYER_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

export function savePlayer(identity) {
  localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(identity));
}
