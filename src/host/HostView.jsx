import React from "react";
import { getGameRenderer } from "../games/gameRenderers";
import { socket } from "../socket/socket";

export function HostView() {
  const [room, setRoom] = React.useState(null);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    socket.on("room:created", setRoom);
    socket.on("room:update", setRoom);
    socket.on("game:error", setError);
    return () => {
      socket.off("room:created", setRoom);
      socket.off("room:update", setRoom);
      socket.off("game:error", setError);
    };
  }, []);

  if (!room) {
    return (
      <section className="hero-panel">
        <p className="eyebrow">Host screen</p>
        <h1>Phone Party Game</h1>
        <p>Create a room, let players join from their phones, then run the trivia round from here.</p>
        <button className="primary" onClick={() => socket.emit("host:createRoom")}>Create Game</button>
        {error && <p className="error">{error}</p>}
      </section>
    );
  }

  const { Host } = getGameRenderer(room.gameType);
  return <Host room={room} error={error} />;
}
