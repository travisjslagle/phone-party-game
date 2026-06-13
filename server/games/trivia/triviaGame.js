import { connectedPlayers, publicPlayers } from "../../rooms/players.js";
import { questions } from "./questions.js";

const QUESTION_MS = 20_000;

export const triviaGame = {
  type: "trivia",
  createInitialState,
  getPublicRoomState,
  getPublicPlayerState,
  startGame,
  nextQuestion,
  submitAnswer,
  revealAnswers
};

function createInitialState() {
  return {
    phase: "lobby",
    currentQuestionIndex: -1,
    questions,
    answers: new Map(),
    deadline: null,
    timer: null
  };
}

function startGame(room, { scheduleReveal }) {
  if (room.players.size === 0) {
    return { ok: false, error: "At least one player needs to join first." };
  }

  startQuestion(room, 0, { scheduleReveal });
  return { ok: true };
}

function nextQuestion(room, { scheduleReveal }) {
  const gameState = room.gameState;
  const nextIndex = gameState.currentQuestionIndex + 1;

  if (nextIndex >= gameState.questions.length) {
    clearTimeout(gameState.timer);
    gameState.phase = "final_scores";
    gameState.deadline = null;
    return { ok: true };
  }

  startQuestion(room, nextIndex, { scheduleReveal });
  return { ok: true };
}

function submitAnswer(room, playerId, choiceId) {
  const gameState = room.gameState;
  if (gameState.phase !== "answering") {
    return { ok: false, error: "This room is not accepting answers right now." };
  }

  const player = room.players.get(playerId);
  if (!player) {
    return { ok: false, error: "Player not found." };
  }

  if (Date.now() > gameState.deadline) {
    return { ok: false, error: "Time is up." };
  }

  const question = currentQuestion(room);
  if (!question.choices.some((choice) => choice.id === choiceId)) {
    return { ok: false, error: "That answer is not valid." };
  }

  if (gameState.answers.has(playerId)) {
    return { ok: false, error: "Answer already locked." };
  }

  gameState.answers.set(playerId, { choiceId, submittedAt: Date.now() });
  return {
    ok: true,
    shouldReveal: connectedPlayers(room).every((candidate) => gameState.answers.has(candidate.id))
  };
}

function revealAnswers(room) {
  const gameState = room.gameState;
  if (gameState.phase !== "answering") return { ok: false };

  clearTimeout(gameState.timer);
  const question = currentQuestion(room);
  for (const [playerId, answer] of gameState.answers) {
    const player = room.players.get(playerId);
    if (player && answer.choiceId === question.correctChoiceId) {
      player.score += 100;
    }
  }

  gameState.phase = "reveal_answer";
  gameState.deadline = null;
  return { ok: true };
}

function startQuestion(room, index, { scheduleReveal }) {
  const gameState = room.gameState;
  gameState.phase = "answering";
  gameState.currentQuestionIndex = index;
  gameState.answers = new Map();
  gameState.deadline = Date.now() + QUESTION_MS;
  clearTimeout(gameState.timer);
  gameState.timer = scheduleReveal(QUESTION_MS + 250);
}

function getPublicRoomState(room) {
  const gameState = room.gameState;
  const question = currentQuestion(room);
  return {
    code: room.code,
    gameType: room.gameType,
    phase: gameState.phase,
    players: publicPlayers(room),
    currentQuestionIndex: gameState.currentQuestionIndex,
    questionCount: gameState.questions.length,
    deadline: gameState.deadline,
    answeredCount: gameState.answers.size,
    question: question && {
      id: question.id,
      prompt: question.prompt,
      choices: question.choices,
      correctChoiceId: isAnswerVisible(gameState.phase) ? question.correctChoiceId : null
    },
    answers: isAnswerVisible(gameState.phase) ? Object.fromEntries(gameState.answers) : {}
  };
}

function getPublicPlayerState(room, player) {
  const gameState = room.gameState;
  const answer = gameState.answers.get(player.id);
  return {
    ...getPublicRoomState(room),
    me: {
      id: player.id,
      name: player.name,
      score: player.score,
      answer: answer || null
    }
  };
}

function currentQuestion(room) {
  return room.gameState.questions[room.gameState.currentQuestionIndex];
}

function isAnswerVisible(phase) {
  return phase === "reveal_answer" || phase === "final_scores";
}
