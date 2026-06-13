import { QRCodeSVG } from "qrcode.react";
import { socket } from "../../socket/socket";
import { Countdown } from "../../shared/Countdown";
import { PlayerList } from "../../shared/PlayerList";
import { RoomHeader } from "../../shared/RoomHeader";

export function TriviaHost({ room, error }) {
  const joinUrl = `${window.location.origin}?room=${room.code}`;
  return (
    <section className="game-grid">
      <div className="host-display">
        <RoomHeader room={room} />
        {room.phase === "lobby" && (
          <div className="lobby-layout">
            <div>
              <p className="room-code">{room.code}</p>
              <p className="muted">Join at {joinUrl}</p>
            </div>
            <QRCodeSVG value={joinUrl} size={180} />
          </div>
        )}
        {room.phase !== "lobby" && <QuestionPanel room={room} />}
        {room.phase === "final_scores" && <h2>Final Scores</h2>}
      </div>
      <aside className="side-panel">
        <PlayerList players={room.players} />
        <HostControls room={room} />
        {error && <p className="error">{error}</p>}
      </aside>
    </section>
  );
}

function HostControls({ room }) {
  if (room.phase === "lobby") {
    return (
      <button className="primary" disabled={room.players.length === 0} onClick={() => socket.emit("host:startGame", { code: room.code })}>
        Start Game
      </button>
    );
  }

  if (room.phase === "reveal_answer") {
    const isLast = room.currentQuestionIndex + 1 >= room.questionCount;
    return (
      <button className="primary" onClick={() => socket.emit("host:nextQuestion", { code: room.code })}>
        {isLast ? "Show Final Scores" : "Next Question"}
      </button>
    );
  }

  return null;
}

function QuestionPanel({ room }) {
  const correctChoiceId = room.question?.correctChoiceId;
  return (
    <div className="question-panel">
      <div className="question-meta">
        <span>Question {room.currentQuestionIndex + 1} / {room.questionCount}</span>
        <Countdown deadline={room.deadline} />
        <span>{room.answeredCount} / {room.players.filter((player) => player.connected).length} answered</span>
      </div>
      <h1>{room.question?.prompt}</h1>
      <div className="choice-grid">
        {room.question?.choices.map((choice) => (
          <div key={choice.id} className={choice.id === correctChoiceId ? "choice correct" : "choice"}>
            <strong>{choice.id}</strong>
            <span>{choice.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
