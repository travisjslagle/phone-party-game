import { connectedPlayers, publicPlayers } from "../../rooms/players.js";
import { questionPacks } from "./questionPacks.js";

const DEFAULT_QUESTION_SECONDS = 20;
const DEFAULT_QUESTION_COUNT = 5;
const REVEAL_SECONDS = 10;
const DISPLAY_CHOICE_IDS = ["A", "B", "C", "D"];

export const triviaGame = {
  type: "trivia",
  createInitialState,
  getPublicRoomState,
  getPublicPlayerState,
  updateSettings,
  returnToSetup,
  openLobby,
  startGame,
  nextQuestion,
  restartRound,
  returnToLobby,
  submitAnswer,
  revealAnswers
};

function createInitialState() {
  return {
    phase: "setup",
    settings: defaultSettings(),
    questionPacks,
    currentQuestionIndex: -1,
    questions: [],
    answers: new Map(),
    deadline: null,
    timer: null,
    roundNumber: 0,
    roundResults: [],
    usedQuestionIds: new Set()
  };
}

function updateSettings(room, nextSettings = {}) {
  const gameState = room.gameState;
  if (!["setup", "lobby"].includes(gameState.phase)) {
    return { ok: false, error: "Settings can only be changed before a round starts." };
  }

  const settings = sanitizeSettings({
    ...gameState.settings,
    ...nextSettings
  });

  if (availableQuestions(settings.selectedPackIds).length === 0) {
    return { ok: false, error: "Select at least one question pack with available questions." };
  }

  gameState.settings = settings;
  return { ok: true };
}

function openLobby(room) {
  const gameState = room.gameState;
  if (!["setup", "lobby"].includes(gameState.phase)) {
    return { ok: false, error: "The lobby can only be opened before a round starts." };
  }

  gameState.phase = "lobby";
  return { ok: true };
}

function returnToSetup(room) {
  const gameState = room.gameState;
  if (!["setup", "lobby"].includes(gameState.phase)) {
    return { ok: false, error: "Setup can only be reopened before a round starts." };
  }

  gameState.phase = "setup";
  return { ok: true };
}

function startGame(room, { scheduleReveal }) {
  if (!["setup", "lobby", "final_scores"].includes(room.gameState.phase)) {
    return { ok: false, error: "A round is already in progress." };
  }

  if (room.players.size === 0) {
    return { ok: false, error: "At least one player needs to join first." };
  }

  const questions = buildQuestionSet(room.gameState);
  if (questions.length === 0) {
    return { ok: false, error: "Select at least one question pack with available questions." };
  }

  markQuestionsUsed(room.gameState, questions);
  resetScores(room);
  room.gameState.roundNumber += 1;
  room.gameState.questions = questions;
  room.gameState.roundResults = [];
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

function restartRound(room, { scheduleReveal }) {
  const gameState = room.gameState;
  clearTimeout(gameState.timer);
  gameState.deadline = null;
  gameState.answers = new Map();
  return startGame(room, { scheduleReveal });
}

function returnToLobby(room) {
  const gameState = room.gameState;
  clearTimeout(gameState.timer);
  gameState.phase = "lobby";
  gameState.currentQuestionIndex = -1;
  gameState.questions = [];
  gameState.answers = new Map();
  gameState.deadline = null;
  gameState.roundResults = [];
  resetScores(room);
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

function revealAnswers(room, { scheduleNext } = {}) {
  const gameState = room.gameState;
  if (gameState.phase !== "answering") return { ok: false };

  clearTimeout(gameState.timer);
  const question = currentQuestion(room);
  const questionResults = [];

  for (const player of room.players.values()) {
    const answer = gameState.answers.get(player.id);
    const correct = answer?.choiceId === question.correctChoiceId;
    if (correct) player.score += 100;
    questionResults.push({
      playerId: player.id,
      choiceId: answer?.choiceId || null,
      correct
    });
  }

  gameState.roundResults.push({
    questionId: question.id,
    correctChoiceId: question.correctChoiceId,
    results: questionResults
  });
  gameState.phase = "reveal_answer";
  gameState.deadline = Date.now() + REVEAL_SECONDS * 1000;
  gameState.timer = scheduleNext ? scheduleNext(REVEAL_SECONDS * 1000) : null;
  return { ok: true };
}

function startQuestion(room, index, { scheduleReveal }) {
  const gameState = room.gameState;
  const questionMs = gameState.settings.questionSeconds * 1000;
  gameState.phase = "answering";
  gameState.currentQuestionIndex = index;
  gameState.answers = new Map();
  gameState.deadline = Date.now() + questionMs;
  clearTimeout(gameState.timer);
  gameState.timer = scheduleReveal(questionMs + 250);
}

function getPublicRoomState(room) {
  const gameState = room.gameState;
  const question = currentQuestion(room);
  const packs = publicQuestionPacks(gameState);
  return {
    code: room.code,
    gameType: room.gameType,
    serverNow: Date.now(),
    phase: gameState.phase,
    players: publicPlayers(room),
    settings: publicSettings(gameState, packs),
    questionPacks: packs,
    currentQuestionIndex: gameState.currentQuestionIndex,
    questionCount: gameState.questions.length || gameState.settings.questionCount,
    deadline: gameState.deadline,
    answeredCount: gameState.answers.size,
    mobileHostPlayerId: room.mobileHostPlayerId,
    roundNumber: gameState.roundNumber,
    finalScores: rankedPlayers(room),
    question: question && {
      id: question.id,
      prompt: question.prompt,
      choices: question.choices,
      packId: question.packId,
      packTitle: question.packTitle,
      correctChoiceId: isAnswerVisible(gameState.phase) ? question.correctChoiceId : null
    },
    answers: isAnswerVisible(gameState.phase) ? Object.fromEntries(gameState.answers) : {}
  };
}

function getPublicPlayerState(room, player) {
  const gameState = room.gameState;
  const answer = gameState.answers.get(player.id);
  const rank = rankedPlayers(room).findIndex((ranked) => ranked.id === player.id) + 1;
  return {
    ...getPublicRoomState(room),
    me: {
      id: player.id,
      name: player.name,
      score: player.score,
      rank,
      isHost: player.id === room.mobileHostPlayerId,
      answer: answer || null
    }
  };
}

function defaultSettings() {
  return sanitizeSettings({
    selectedPackIds: questionPacks.filter((pack) => pack.enabledByDefault).map((pack) => pack.id),
    questionCount: DEFAULT_QUESTION_COUNT,
    questionSeconds: DEFAULT_QUESTION_SECONDS
  });
}

function sanitizeSettings(settings) {
  const enabledIds = new Set(questionPacks.map((pack) => pack.id));
  const selectedPackIds = [...new Set(settings.selectedPackIds || [])].filter((id) => enabledIds.has(id));
  return {
    selectedPackIds: selectedPackIds.length > 0 ? selectedPackIds : [questionPacks[0].id],
    questionCount: clampNumber(settings.questionCount, 1, 20, DEFAULT_QUESTION_COUNT),
    questionSeconds: clampNumber(settings.questionSeconds, 8, 60, DEFAULT_QUESTION_SECONDS)
  };
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, Math.round(number)));
}

function buildQuestionSet(gameState) {
  const candidates = availableQuestions(gameState.settings.selectedPackIds);
  const unusedCandidates = candidates.filter((question) => !gameState.usedQuestionIds.has(question.id));
  const repeatedCandidates = candidates.filter((question) => gameState.usedQuestionIds.has(question.id));
  const selectedQuestions = [
    ...shuffle(unusedCandidates),
    ...shuffle(repeatedCandidates)
  ].slice(0, Math.min(gameState.settings.questionCount, candidates.length));

  return selectedQuestions
    .map(randomizeChoiceOrder);
}

function markQuestionsUsed(gameState, questions) {
  for (const question of questions) {
    gameState.usedQuestionIds.add(question.id);
  }
}

function availableQuestions(selectedPackIds) {
  const selectedIds = new Set(selectedPackIds);
  return questionPacks
    .filter((pack) => selectedIds.has(pack.id))
    .flatMap((pack) => {
      return pack.questions.map((question) => ({
        ...question,
        id: `${pack.id}:${question.id}`,
        packId: pack.id,
        packTitle: pack.title
      }));
    });
}

function publicQuestionPacks(gameState) {
  const selectedIds = new Set(gameState.settings.selectedPackIds);
  return questionPacks.map(({ id, title, description, source, status, difficulty, tags, questions }) => ({
    id,
    title,
    description,
    source,
    status,
    difficulty,
    tags,
    questionCount: questions.length,
    selected: selectedIds.has(id)
  }));
}

function publicSettings(gameState, packs) {
  const availableQuestionCount = packs
    .filter((pack) => pack.selected)
    .reduce((sum, pack) => sum + pack.questionCount, 0);

  return {
    ...gameState.settings,
    availableQuestionCount
  };
}

function rankedPlayers(room) {
  return publicPlayers(room).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
}

function resetScores(room) {
  for (const player of room.players.values()) {
    player.score = 0;
  }
}

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function randomizeChoiceOrder(question) {
  const shuffledChoices = shuffle(question.choices);
  const choices = shuffledChoices.map((choice, index) => ({
    ...choice,
    sourceChoiceId: choice.id,
    id: DISPLAY_CHOICE_IDS[index] || String(index + 1)
  }));
  const correctChoice = choices.find((choice) => choice.sourceChoiceId === question.correctChoiceId);

  return {
    ...question,
    choices,
    sourceCorrectChoiceId: question.correctChoiceId,
    correctChoiceId: correctChoice?.id || question.correctChoiceId
  };
}

function currentQuestion(room) {
  return room.gameState.questions[room.gameState.currentQuestionIndex];
}

function isAnswerVisible(phase) {
  return phase === "reveal_answer" || phase === "final_scores";
}
