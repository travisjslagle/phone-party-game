import { io } from "socket.io-client";

export const socket = io(
  import.meta.env.VITE_SOCKET_URL || `${window.location.protocol}//${window.location.hostname}:3001`
);
