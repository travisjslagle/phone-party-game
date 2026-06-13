import React from "react";
import { getGameRenderer } from "../games/gameRenderers";
import { DEFAULT_ROOM_CODE, readSavedPlayer, savePlayer } from "./playerStorage";
import { socket } from "../socket/socket";

export function PlayerView() {
  const queryRoom = new URLSearchParams(window.location.search).get("room") || "";
  const saved = readSavedPlayer();
  const [code, setCode] = React.useState(queryRoom || saved.roomCode || DEFAULT_ROOM_CODE);
  const [name, setName] = React.useState(saved.name || "");
  const [state, setState] = React.useState(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    socket.on("player:joined", ({ playerId, reconnectToken, player, room }) => {
      savePlayer({ playerId, reconnectToken, name, roomCode: room.code });
      setState({ ...room, me: player.me });
    });
    socket.on("player:state", setState);
    socket.on("player:error", setError);
    return () => {
      socket.off("player:joined");
      socket.off("player:state", setState);
      socket.off("player:error", setError);
    };
  }, [name]);

  const joinRoom = () => {
    const identity = readSavedPlayer();
    const roomCode = code.trim().toUpperCase();
    savePlayer({ ...identity, name, roomCode });
    socket.emit("player:joinRoom", {
      code: roomCode,
      name,
      playerId: identity.playerId,
      reconnectToken: identity.reconnectToken
    });
  };

  if (!state) {
    return (
      <section className="phone-panel">
        <p className="eyebrow">Phone controller</p>
        <h1>Join Game</h1>
        <label>
          Room code
          <input value={code} onChange={(event) => setCode(event.target.value.toUpperCase())} placeholder={DEFAULT_ROOM_CODE} />
        </label>
        <label>
          Display name
          <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Alex" />
        </label>
        <button className="primary" onClick={joinRoom}>Join</button>
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  const { Player } = getGameRenderer(state.gameType);
  return <Player room={state} error={error} />;
}
