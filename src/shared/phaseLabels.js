export function phaseLabel(phase) {
  return {
    setup: "Setup",
    lobby: "Lobby",
    answering: "Question",
    reveal_answer: "Reveal",
    final_scores: "Final"
  }[phase] || phase;
}
