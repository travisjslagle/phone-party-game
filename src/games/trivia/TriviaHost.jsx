import { QRCodeSVG } from "qrcode.react";
import React from "react";
import { socket } from "../../socket/socket";
import { Countdown } from "../../shared/Countdown";
import { PlayerList } from "../../shared/PlayerList";
import { RoomHeader } from "../../shared/RoomHeader";
import { useHostMusic } from "./useHostMusic";

export function TriviaHost({ room, error }) {
  const music = useHostMusic();
  return (
    <section className={room.phase === "final_scores" ? "final-stage" : "game-grid"}>
      <div className="host-display">
        <RoomHeader room={room} />
        {room.phase === "setup" && <SetupPanel room={room} />}
        {room.phase === "lobby" && <LobbyPanel room={room} />}
        {room.phase === "answering" && <QuestionPanel room={room} />}
        {room.phase === "reveal_answer" && <QuestionPanel room={room} />}
        {room.phase === "final_scores" && <FinalScoreboard room={room} />}
      </div>
      {room.phase !== "final_scores" && (
        <aside className="side-panel">
          <MusicControls music={music} />
          <PlayerList players={room.players} />
          <HostControls room={room} />
          {error && <p className="error">{error}</p>}
        </aside>
      )}
      {room.phase === "final_scores" && <FinalControls room={room} error={error} music={music} />}
    </section>
  );
}

function SetupPanel({ room }) {
  const selectedCount = room.questionPacks.filter((pack) => pack.selected).length;
  const canOpenLobby = selectedCount > 0 && room.settings.availableQuestionCount > 0;

  return (
    <div className="setup-panel">
      <div>
        <p className="eyebrow">Trivia setup</p>
        <h1>Build The Round</h1>
        <p className="muted">Choose question packs and tune the round before players join.</p>
      </div>

      <div className="settings-row">
        <label>
          Questions
          <input
            type="number"
            min="1"
            max="20"
            value={room.settings.questionCount}
            onChange={(event) => updateSettings(room, { questionCount: event.target.value })}
          />
        </label>
        <label>
          Seconds
          <input
            type="number"
            min="8"
            max="60"
            value={room.settings.questionSeconds}
            onChange={(event) => updateSettings(room, { questionSeconds: event.target.value })}
          />
        </label>
      </div>

      <div className="pack-grid">
        {room.questionPacks.map((pack) => (
          <button
            key={pack.id}
            className={pack.selected ? "pack-card selected" : "pack-card"}
            onClick={() => togglePack(room, pack.id)}
          >
            <span className="pack-title">{pack.title}</span>
            <span className="pack-meta">{pack.questionCount} questions | {pack.status}</span>
            <span className="pack-description">{pack.description}</span>
            <span className="pack-tags">{pack.tags.join(" / ")}</span>
          </button>
        ))}
      </div>

      <div className="setup-footer">
        <p className="muted">{room.settings.availableQuestionCount} questions available from {selectedCount} selected packs.</p>
        <button className="primary" disabled={!canOpenLobby} onClick={() => socket.emit("host:openLobby", { code: room.code })}>
          Open Lobby
        </button>
      </div>
    </div>
  );
}

function LobbyPanel({ room }) {
  const { joinUrl, alternateJoinUrls } = useJoinUrl(room.code);
  return (
    <div className="lobby-panel">
      <div className="lobby-layout">
        <div>
          <p className="room-code">{room.code}</p>
          <p className="muted">Join at {joinUrl}</p>
          <p className="round-summary">
            {room.settings.questionCount} questions | {room.settings.questionSeconds}s each | {selectedPackNames(room)}
          </p>
          {alternateJoinUrls.length > 0 && (
            <div className="join-alternates">
              <span>Other network links:</span>
              {alternateJoinUrls.map((url) => (
                <span key={url}>{url}</span>
              ))}
            </div>
          )}
        </div>
        <QRCodeSVG value={joinUrl} size={180} />
      </div>
      <div className="setup-footer">
        <button className="primary" disabled={room.players.length === 0} onClick={() => socket.emit("host:startGame", { code: room.code })}>
          Start Game
        </button>
        <button className="secondary" onClick={() => socket.emit("host:returnToSetup", { code: room.code })}>
          Back To Setup
        </button>
      </div>
    </div>
  );
}

function useJoinUrl(roomCode) {
  const [joinOrigin, setJoinOrigin] = React.useState(window.location.origin);
  const [alternateOrigins, setAlternateOrigins] = React.useState([]);

  React.useEffect(() => {
    const host = window.location.hostname;
    const isLocalHost = host === "localhost" || host === "127.0.0.1";
    if (!isLocalHost) return;

    const serverOrigin = `${window.location.protocol}//${host}:3001`;
    fetch(`${serverOrigin}/network-info`)
      .then((response) => response.json())
      .then((networkInfo) => {
        if (networkInfo.preferredOrigin) {
          setJoinOrigin(networkInfo.preferredOrigin);
        }
        if (networkInfo.origins) {
          setAlternateOrigins(networkInfo.origins.filter((origin) => origin !== networkInfo.preferredOrigin));
        }
      })
      .catch(() => {
        setJoinOrigin(window.location.origin);
      });
  }, []);

  return {
    joinUrl: `${joinOrigin}?room=${roomCode}`,
    alternateJoinUrls: alternateOrigins.map((origin) => `${origin}?room=${roomCode}`)
  };
}

function HostControls({ room }) {
  if (room.phase === "reveal_answer") {
    const isLast = room.currentQuestionIndex + 1 >= room.questionCount;
    return (
      <button className="primary" onClick={() => socket.emit("host:nextQuestion", { code: room.code })}>
        {isLast ? "Skip To Final Scores" : "Skip Timer"}
      </button>
    );
  }

  return null;
}

function FinalControls({ room, error, music }) {
  return (
    <aside className="final-controls">
      <MusicControls music={music} compact />
      <button className="primary" onClick={() => socket.emit("host:restartRound", { code: room.code })}>
        Restart Round
      </button>
      <button className="secondary" onClick={() => socket.emit("host:returnToLobby", { code: room.code })}>
        Back To Lobby
      </button>
      {error && <p className="error">{error}</p>}
    </aside>
  );
}

function MusicControls({ music, compact = false }) {
  return (
    <div className={compact ? "music-controls compact" : "music-controls"}>
      <button className="secondary" onClick={music.toggle}>
        {music.enabled ? "Stop Music" : "Start Music"}
      </button>
      <label>
        Volume
        <input
          type="range"
          min="0"
          max="0.5"
          step="0.01"
          value={music.volume}
          onChange={(event) => music.setVolume(Number(event.target.value))}
        />
      </label>
      {music.error && <span className="music-error">{music.error}</span>}
    </div>
  );
}

function QuestionPanel({ room }) {
  const correctChoiceId = room.question?.correctChoiceId;
  return (
    <div className="question-panel">
      <div className="question-meta">
        <span>Question {room.currentQuestionIndex + 1} / {room.questionCount}</span>
        <Countdown deadline={room.deadline} serverNow={room.serverNow} />
        <span>{room.answeredCount} / {room.players.filter((player) => player.connected).length} answered</span>
      </div>
      {room.question?.packTitle && <p className="question-pack-note">From {room.question.packTitle}</p>}
      <h1>{room.question?.prompt}</h1>
      <div className="choice-grid">
        {room.question?.choices.map((choice) => (
          <div key={choice.id} className={`choice choice-${choice.id.toLowerCase()} ${choice.id === correctChoiceId ? "correct" : ""}`}>
            <strong>{choice.id}</strong>
            <span>{choice.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function FinalScoreboard({ room }) {
  const winner = room.finalScores[0];
  return (
    <div className="final-scoreboard">
      <div className="celebration-burst" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p className="eyebrow">Round {room.roundNumber} complete</p>
      <h1>{winner ? `${winner.name} Wins!` : "Final Scores"}</h1>
      <div className="podium">
        {room.finalScores.slice(0, 3).map((player, index) => (
          <div className={`podium-card place-${index + 1}`} key={player.id}>
            <span className="place">#{index + 1}</span>
            <strong>{player.name}</strong>
            <span>{player.score}</span>
          </div>
        ))}
      </div>
      <div className="final-list">
        {room.finalScores.slice(3).map((player, index) => (
          <div className="player-row" key={player.id}>
            <span>{index + 4}. {player.name}</span>
            <span>{player.score}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function updateSettings(room, settings) {
  socket.emit("host:updateSettings", {
    code: room.code,
    settings
  });
}

function togglePack(room, packId) {
  const selectedPackIds = room.questionPacks
    .filter((pack) => (pack.id === packId ? !pack.selected : pack.selected))
    .map((pack) => pack.id);
  updateSettings(room, { selectedPackIds });
}

function selectedPackNames(room) {
  return room.questionPacks
    .filter((pack) => pack.selected)
    .map((pack) => pack.title)
    .join(", ");
}
