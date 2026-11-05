export const createPracticeSession = (practice) => ({
  stepIndex: 0,
  selectedOption: null,
  results: [],
  completed: false,
  practice
});

export const choosePracticeAnswer = (session, optionIndex) => {
  if (session.completed || session.selectedOption !== null) return session;
  const step = session.practice.steps[session.stepIndex];
  const option = step?.options[optionIndex];
  if (!option) return session;

  return {
    ...session,
    selectedOption: optionIndex,
    results: [
      ...session.results,
      {
        stepIndex: session.stepIndex,
        selectedOption: optionIndex,
        correct: option.correct
      }
    ]
  };
};

export const advancePractice = (session) => {
  if (session.completed || session.selectedOption === null) return session;
  const nextStep = session.stepIndex + 1;
  if (nextStep >= session.practice.steps.length) {
    return {
      ...session,
      completed: true,
      selectedOption: null
    };
  }
  return {
    ...session,
    stepIndex: nextStep,
    selectedOption: null
  };
};

export const practiceScore = (session) =>
  session.results.filter((result) => result.correct).length;
