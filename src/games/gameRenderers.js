import { TriviaHost } from "./trivia/TriviaHost";
import { TriviaPlayer } from "./trivia/TriviaPlayer";

const gameRenderers = {
  trivia: {
    Host: TriviaHost,
    Player: TriviaPlayer
  }
};

export function getGameRenderer(gameType = "trivia") {
  return gameRenderers[gameType] || gameRenderers.trivia;
}
