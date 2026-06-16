import { socket } from "../../socket/socket";
import { Countdown } from "../../shared/Countdown";
import { PlayerList } from "../../shared/PlayerList";
import { RoomHeader } from "../../shared/RoomHeader";

export function TriviaPlayer({ room, error }) {
  return (
    <section className="phone-panel">
      <RoomHeader room={room} />
      <p className="player-name">{room.me.name}</p>
      {room.me.isHost && <p className="phone-host-badge">You are the room host</p>}
      {room.phase === "setup" && <p className="waiting">Host is setting up the next trivia round.</p>}
      {room.phase === "lobby" && <LobbyState room={room} />}
      {room.phase === "answering" && <AnswerPad room={room} />}
      {room.phase === "reveal_answer" && <Reveal room={room} />}
      {room.phase === "final_scores" && <FinalScores room={room} />}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

function LobbyState({ room }) {
  return (
    <div className="phone-host-controls">
      <p className="waiting">{room.me.isHost ? "Start when everyone is ready." : "You're in. Waiting for the host."}</p>
      {room.me.isHost && (
        <button className="primary" onClick={() => socket.emit("player:startGame", { code: room.code, playerId: room.me.id })}>
          Start Game
        </button>
      )}
    </div>
  );
}

function AnswerPad({ room }) {
  const locked = Boolean(room.me.answer);
  return (
    <div className="answer-pad">
      <h2>{room.question.prompt}</h2>
      <div className="phone-countdown">
        <Countdown deadline={room.deadline} serverNow={room.serverNow} />
      </div>
      {room.question.choices.map((choice) => (
        <button
          key={choice.id}
          className={`answer-choice choice-${choice.id.toLowerCase()} ${locked && room.me.answer.choiceId === choice.id ? "selected" : ""}`}
          disabled={locked}
          onClick={() => socket.emit("player:submitAnswer", { code: room.code, playerId: room.me.id, choiceId: choice.id })}
        >
          {choice.text}
        </button>
      ))}
      {locked && <p className="waiting">Answer locked.</p>}
    </div>
  );
}

function Reveal({ room }) {
  const correct = room.me.answer?.choiceId === room.question.correctChoiceId;
  const correctChoice = room.question.choices.find((choice) => choice.id === room.question.correctChoiceId);
  return (
    <div className="phone-reveal">
      <h1>{correct ? "Correct" : "Not this time"}</h1>
      <p>The answer was {correctChoice?.text}.</p>
      <p className="score">Score: {room.me.score}</p>
      <div className="phone-countdown">
        <span>Next question in</span>
        <Countdown deadline={room.deadline} serverNow={room.serverNow} />
      </div>
      {room.me.isHost && (
        <button className="secondary" onClick={() => socket.emit("player:nextQuestion", { code: room.code, playerId: room.me.id })}>
          Skip Timer
        </button>
      )}
    </div>
  );
}

function FinalScores({ room }) {
  return (
    <div>
      <p className="eyebrow">You finished #{room.me.rank}</p>
      <h1>Final Score</h1>
      <p className="score">{room.me.score}</p>
      <PlayerList players={room.finalScores} />
      {room.me.isHost ? <PhoneFinalControls room={room} /> : <p className="waiting">Waiting for the host to restart or return to the lobby.</p>}
    </div>
  );
}

function PhoneFinalControls({ room }) {
  return (
    <div className="phone-host-controls">
      <p className="waiting">Choose what happens next.</p>
      <button className="primary" onClick={() => socket.emit("player:restartRound", { code: room.code, playerId: room.me.id })}>
        Restart Round
      </button>
      <button className="secondary" onClick={() => socket.emit("player:returnToLobby", { code: room.code, playerId: room.me.id })}>
        Back To Lobby
      </button>
    </div>
  );
}
