# Prototype Trivia Game Plan

## Goal

Build a web-based trivia party game where one host screen runs the shared game display and players use their phones as simple answer controllers.

The prototype should prove the core loop:

1. A host creates a room.
2. Players join on phones with a room code or QR code.
3. The host starts a trivia round.
4. Players submit answers from their phones.
5. The host screen reveals results and scores.
6. The game advances through multiple questions.

## Product Shape

There are three main parts:

- **Host screen:** The big shared display, likely shown on a laptop, TV, or projector.
- **Phone client:** A mobile web page with simple controls for joining, answering, and waiting.
- **Server:** The authority for rooms, players, questions, answers, scoring, and game state.

The phone client is not a full game app. It is a controller that updates based on the current phase.

## Target Prototype Experience

### Host Flow

1. Host opens the app.
2. Host clicks "Create Game."
3. App creates a room code, such as `K7P4`.
4. Host screen shows:
   - Room code
   - Join URL
   - QR code
   - Player list
5. Host waits for players to join.
6. Host starts the game.
7. Host screen shows the current question and timer.
8. Host screen shows who has answered without revealing answers.
9. When time ends or all players answer, host reveals the correct answer.
10. Scores update.
11. Host advances to the next question.
12. Final scoreboard appears at the end.

### Player Flow

1. Player scans QR code or visits the join URL.
2. Player enters a display name.
3. Player lands in the lobby and sees "Waiting for host."
4. When a question starts, the phone shows answer choices.
5. Player taps an answer.
6. Phone confirms "Answer locked."
7. Player waits while others answer.
8. After reveal, phone shows whether they were correct.
9. At the end, phone shows final placement or score.

## Prototype Game Rules

Start with multiple-choice trivia because it keeps the phone UI simple and avoids answer-matching complexity.

- 4 answer choices per question.
- 10 questions per game.
- 15-20 seconds per question.
- Correct answer gives 100 points.
- Optional later improvement: faster correct answers get more points.
- Players can submit only one answer per question.
- Answers lock immediately after submission.
- Late answers are rejected after the timer ends.

## Game State Model

Use a clear state machine. This will make the game easier to reason about and prevent weird timing bugs.

Core phases:

```text
lobby -> question -> reveal -> scoreboard -> next question/final
```

More detailed version:

```text
lobby
question_intro
answering
locked
reveal_answer
show_scores
final_scores
```

Each phase should define:

- What the host screen displays.
- What the phone clients display.
- What player actions are allowed.
- What host actions are allowed.
- What automatically moves the game forward.

## Technical Architecture

### Recommended Stack

- **Frontend:** React with Vite
- **Backend:** Node.js with Express
- **Realtime:** Socket.IO
- **QR code:** QR code package on the host screen
- **State storage for prototype:** In-memory JavaScript objects

For the first prototype, avoid a database. Room state can live in memory while the server is running.

### High-Level Structure

```text
client/
  host views
  player views
  shared socket client

server/
  room creation
  player join/reconnect
  game state machine
  answer submission
  scoring
  socket events
```

## Room Model

Each room should track:

- Room code
- Host socket id
- Current phase
- Players
- Current question index
- Questions
- Submitted answers
- Scores
- Timer deadline

Example shape:

```js
{
  code: "K7P4",
  phase: "answering",
  players: {
    "player-1": {
      id: "player-1",
      name: "Alex",
      score: 200,
      connected: true
    }
  },
  currentQuestionIndex: 3,
  answers: {
    "player-1": {
      choiceId: "B",
      submittedAt: 1710000000000
    }
  },
  deadline: 1710000015000
}
```

## Socket Events

### Host Events

Client to server:

- `host:createRoom`
- `host:startGame`
- `host:nextQuestion`
- `host:endGame`

Server to client:

- `room:created`
- `room:update`
- `game:state`
- `game:error`

### Player Events

Client to server:

- `player:joinRoom`
- `player:rejoinRoom`
- `player:setName`
- `player:submitAnswer`

Server to client:

- `player:joined`
- `player:state`
- `player:answerAccepted`
- `player:error`

### Broadcast Events

Server to room:

- `room:playersUpdated`
- `game:phaseChanged`
- `game:questionStarted`
- `game:answerReveal`
- `game:scoresUpdated`
- `game:finalScores`

## Host UI Screens

### Create Room

- Button to create room.
- Optional game settings later.

### Lobby

- Room code in large text.
- QR code.
- Player list.
- Start button enabled once at least one player joins.

### Question

- Question text.
- Four answer choices.
- Countdown timer.
- Submitted count, such as `3 / 6 answered`.
- Do not reveal individual answers yet.

### Reveal

- Correct answer highlighted.
- Optional answer distribution.
- Player result summary.

### Scoreboard

- Ranked player list.
- Next question button.
- Final game button when finished.

## Phone UI Screens

### Join

- Room code if not already in URL.
- Display name input.
- Join button.

### Lobby

- "You're in."
- Player name.
- Waiting for host message.

### Answering

- Question prompt or short version of it.
- Four large answer buttons.
- Countdown timer.

### Answer Locked

- Selected answer.
- Waiting state.

### Reveal

- Correct or incorrect result.
- Correct answer.
- Current score.

### Final

- Final score.
- Ranking.
- Option to play again if host restarts.

## Reconnection Plan

Phones will refresh, lock, or lose connection. The prototype should handle this early.

- Generate a `playerId` and `reconnectToken` when a player joins.
- Store them in local storage on the phone.
- On reconnect, the phone sends the token back to reclaim the same player.
- If a player disconnects, keep them in the room as disconnected.
- Show disconnected players on the host screen with a subtle status.

## Timer Plan

The server should own timing.

- When a question starts, server sets a deadline timestamp.
- Host and phones display countdown based on that deadline.
- Server rejects answers received after the deadline.
- Server moves to reveal when:
  - all connected players answer, or
  - the deadline passes.

## Content Plan

For the prototype, hard-code a small trivia question bank.

Question format:

```js
{
  id: "q1",
  prompt: "What planet is known as the Red Planet?",
  choices: [
    { id: "A", text: "Venus" },
    { id: "B", text: "Mars" },
    { id: "C", text: "Jupiter" },
    { id: "D", text: "Mercury" }
  ],
  correctChoiceId: "B"
}
```

Later, questions could come from JSON files, admin input, or an external trivia API.

## MVP Build Order

1. Set up React, Node, Express, and Socket.IO.
2. Implement room creation.
3. Implement player join by room code.
4. Render lobby on host and phone.
5. Add server-owned room state.
6. Add hard-coded question bank.
7. Implement start game.
8. Implement answering phase.
9. Implement answer submission and locking.
10. Implement reveal and scoring.
11. Implement next question and final scoreboard.
12. Add QR code for joining.
13. Add basic reconnect support.
14. Polish mobile layout and host readability.

## Risks And Decisions

### Local Network Testing

Phones need to reach the development server. During local testing, the server must bind to the machine's LAN address, not only `localhost`.

Example:

```text
http://192.168.x.x:5173
```

### Scaling

In-memory rooms are fine for a prototype but will not survive server restarts and will not work across multiple server instances. If the game grows, move room state to Redis.

### Cheating

The prototype does not need aggressive anti-cheat, but the server should still validate:

- Player is in the room.
- Current phase accepts answers.
- Choice id is valid.
- Player has not already answered.
- Deadline has not passed.

### Accessibility

Use large tap targets, strong contrast, and readable host text. Party settings are noisy and imperfect, so the UI needs to be obvious at a glance.

## First Prototype Definition Of Done

The prototype is successful when:

- A host can create a room.
- Two or more phones can join.
- Host can start a trivia game.
- Phones can submit answers.
- Host sees answer progress.
- Server scores answers correctly.
- Host can advance through at least three questions.
- Final scoreboard is shown.
- Refreshing a phone does not permanently remove the player.

