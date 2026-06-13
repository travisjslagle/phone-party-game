import { phaseLabel } from "./phaseLabels";

export function RoomHeader({ room }) {
  return (
    <header className="room-header">
      <span>Room {room.code}</span>
      <span>{phaseLabel(room.phase)}</span>
    </header>
  );
}
