import { socket } from "../../socket/socket";
import { Countdown } from "../../shared/Countdown";
import { PlayerList } from "../../shared/PlayerList";
import { RoomHeader } from "../../shared/RoomHeader";

export function TriviaPlayer({ room, error }) {
  return (
    <section className="phone-panel">
      <RoomHeader room={room} />
      <p className="player-name">{room.me.name}</p>
      {room.phase === "setup" && <p className="waiting">Host is setting up the next trivia round.</p>}
      {room.phase === "lobby" && <p className="waiting">You're in. Waiting for the host.</p>}
      {room.phase === "answering" && <AnswerPad room={room} />}
      {room.phase === "reveal_answer" && <Reveal room={room} />}
      {room.phase === "final_scores" && <FinalScores room={room} />}
      {error && <p className="error">{error}</p>}
    </section>
  );
}

function AnswerPad({ room }) {
  const locked = Boolean(room.me.answer);
  return (
    <div className="answer-pad">
      <Countdown deadline={room.deadline} />
      <h2>{room.question.prompt}</h2>
      {room.question.choices.map((choice) => (
        <button
          key={choice.id}
          className={locked && room.me.answer.choiceId === choice.id ? "selected" : ""}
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
    <div>
      <h1>{correct ? "Correct" : "Not this time"}</h1>
      <p>The answer was {correctChoice?.text}.</p>
      <p className="score">Score: {room.me.score}</p>
    </div>
  );
}

function FinalScores({ room }) {
  return (
    <div>
      <p className="eyebrow">You finished #{room.me.rank}</p>
      <h1>Final Score</h1>
      <p className="score">{room.me.score}</p>
      <PlayerList players={room.players} />
      <p className="waiting">Waiting for the host to restart or return to the lobby.</p>
    </div>
  );
}
