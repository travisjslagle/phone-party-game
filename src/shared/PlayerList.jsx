export function PlayerList({ players }) {
  const ranked = [...players].sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  return (
    <div className="player-list">
      <h2>Players</h2>
      {ranked.length === 0 && <p className="muted">No players yet.</p>}
      {ranked.map((player, index) => (
        <div className="player-row" key={player.id}>
          <span>{index + 1}. {player.name}</span>
          <span>{player.score}</span>
          <span className={player.connected ? "status online" : "status"}>{player.connected ? "online" : "away"}</span>
        </div>
      ))}
    </div>
  );
}
