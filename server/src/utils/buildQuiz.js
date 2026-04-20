export function buildQuizQuestions(words, requestedCount = 5) {
  if (!words.length) {
    return [];
  }

  const count = Math.min(Math.max(requestedCount, 1), words.length);
  const shuffled = [...words].sort(() => Math.random() - 0.5);
  const selected = shuffled.slice(0, count);

  return selected.map((current) => {
    const distractors = words
      .filter((item) => item._id.toString() !== current._id.toString())
      .sort(() => Math.random() - 0.5)
      .slice(0, 3)
      .map((item) => item.meaning);

    const options = [...distractors, current.meaning].sort(() => Math.random() - 0.5);

    return {
      id: current._id,
      term: current.term,
      options,
      answer: current.meaning,
    };
  });
}
