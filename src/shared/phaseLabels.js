export function phaseLabel(phase) {
  return {
    lobby: "Lobby",
    answering: "Question",
    reveal_answer: "Reveal",
    final_scores: "Final"
  }[phase] || phase;
}
