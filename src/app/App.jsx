import React from "react";
import { HostView } from "../host/HostView";
import { PlayerView } from "../player/PlayerView";

export function App() {
  const [mode, setMode] = React.useState("host");
  return (
    <main className="app-shell">
      <div className="mode-tabs" role="tablist" aria-label="View mode">
        <button className={mode === "host" ? "active" : ""} onClick={() => setMode("host")}>Host</button>
        <button className={mode === "player" ? "active" : ""} onClick={() => setMode("player")}>Phone</button>
      </div>
      {mode === "host" ? <HostView /> : <PlayerView />}
    </main>
  );
}
