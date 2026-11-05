import { describe, expect, it } from "vitest";
import { getNextSpeakerLine, getScene, scenes } from "../src/data/scenes.js";
import {
  advancePractice,
  choosePracticeAnswer,
  createPracticeSession,
  practiceScore
} from "../src/data/practice.js";

describe("Everyday English scene content", () => {
  it("contains three distinct chapters", () => {
    expect(scenes).toHaveLength(3);
    expect(scenes.map((scene) => scene.id)).toEqual(["cafe", "airport", "boutique"]);
    expect(new Set(scenes.map((scene) => scene.chapter)).size).toBe(3);
  });

  it.each(scenes)("$id has a complete two-person learning scene", (scene) => {
    expect(Object.keys(scene.characters)).toHaveLength(2);
    expect(scene.dialogue.length).toBeGreaterThanOrEqual(8);
    expect(scene.vocabulary.length).toBeGreaterThanOrEqual(4);
    expect(scene.phrases.length).toBeGreaterThanOrEqual(3);
    expect(scene.intro.english.length).toBeGreaterThan(60);
    expect(scene.intro.chinese.length).toBeGreaterThan(20);

    const speakers = new Set(scene.dialogue.map((line) => line.speaker));
    expect(speakers.size).toBe(2);
    for (const line of scene.dialogue) {
      expect(scene.characters[line.speaker]).toBeTruthy();
      expect(line.en.trim().length).toBeGreaterThan(0);
      expect(line.zh.trim().length).toBeGreaterThan(0);
    }
    for (const item of scene.vocabulary) {
      expect(item.word).toBeTruthy();
      expect(item.meaning).toBeTruthy();
      expect(item.example).toBeTruthy();
    }
  });

  it.each(scenes)("$id practice has one correct answer per step", (scene) => {
    expect(scene.practice.steps.length).toBeGreaterThanOrEqual(3);
    for (const step of scene.practice.steps) {
      expect(step.options.length).toBe(3);
      expect(step.options.filter((option) => option.correct)).toHaveLength(1);
      for (const option of step.options) {
        expect(option.text).toBeTruthy();
        expect(option.feedback).toBeTruthy();
      }
    }
  });

  it("finds the next line for the other speaker", () => {
    const scene = getScene(0);
    expect(getNextSpeakerLine(scene, "mia", -1)).toBe(1);
    expect(getNextSpeakerLine(scene, "leo", 1)).toBe(2);
    expect(getNextSpeakerLine(scene, "leo", 2)).toBe(4);
  });
});

describe("Practice state", () => {
  it("locks an answer, records the result, and advances", () => {
    const scene = getScene(0);
    let session = createPracticeSession(scene.practice);
    expect(session.stepIndex).toBe(0);
    expect(session.selectedOption).toBeNull();

    session = choosePracticeAnswer(session, 0);
    expect(session.selectedOption).toBe(0);
    expect(session.results).toHaveLength(1);
    expect(session.results[0].correct).toBe(true);

    const locked = choosePracticeAnswer(session, 1);
    expect(locked).toBe(session);

    session = advancePractice(session);
    expect(session.stepIndex).toBe(1);
    expect(session.selectedOption).toBeNull();
    expect(practiceScore(session)).toBe(1);
  });

  it("completes after the final practice step", () => {
    const practice = getScene(0).practice;
    let session = createPracticeSession(practice);
    for (let step = 0; step < practice.steps.length; step += 1) {
      const correctIndex = practice.steps[step].options.findIndex((option) => option.correct);
      session = choosePracticeAnswer(session, correctIndex);
      session = advancePractice(session);
    }
    expect(session.completed).toBe(true);
    expect(practiceScore(session)).toBe(practice.steps.length);
    expect(createPracticeSession(practice).completed).toBe(false);
  });

  it("ignores invalid choices and early advancement", () => {
    const session = createPracticeSession(getScene(1).practice);
    expect(choosePracticeAnswer(session, 99)).toBe(session);
    expect(advancePractice(session)).toBe(session);
  });
});
