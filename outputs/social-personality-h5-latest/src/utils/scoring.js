(() => {
const { priority, RESULT_IDS } = window.SocialPersonalityResults;

function calculateResult(answers) {
  const counts = Object.fromEntries(RESULT_IDS.map((id) => [id, 0]));

  Object.values(answers).forEach((id) => {
    if (id in counts) counts[id] += 1;
  });

  const max = Math.max(...Object.values(counts));
  let candidates = Object.keys(counts).filter((id) => counts[id] === max);
  if (candidates.length === 1) return candidates[0];

  const answeredQuestionIds = Object.keys(answers)
    .map(Number)
    .filter((id) => Number.isFinite(id))
    .sort((a, b) => a - b);
  const lastQuestionIds = answeredQuestionIds.slice(-5);
  const lastFiveCounts = Object.fromEntries(candidates.map((id) => [id, 0]));
  lastQuestionIds.forEach((qId) => {
    const answer = answers[qId];
    if (answer in lastFiveCounts) lastFiveCounts[answer] += 1;
  });

  const lastMax = Math.max(...Object.values(lastFiveCounts));
  candidates = candidates.filter((id) => lastFiveCounts[id] === lastMax);
  if (candidates.length === 1) return candidates[0];

  return priority.find((id) => candidates.includes(id)) || priority[0];
}

window.SocialPersonalityScoring = { calculateResult };
})();
