import { describe, expect, it } from "vitest";
import { currentStreak, gameReducer, initialState, readAttempts, recordAttempt, storageKey, uploadDatesSealed, type GameState } from "./game";

describe("investigation", () => {
  const submit = { type: "submit", caseId: "test", correctIndex: 2, playedOn: "2026-12-12" } as const;
  function answer() {
    return gameReducer(gameReducer(initialState, { type: "start" }), { type: "answer" });
  }

  it("tracks distinct evidence and keeps hints and selection when reviewing", () => {
    let state: GameState = gameReducer(initialState, { type: "start" });
    for (const index of [1, 1, 99]) state = gameReducer(state, { type: "inspect", index });
    expect(state).toMatchObject({ stage: "evidence", seen: [0, 1], evidence: 1 });
    state = gameReducer(state, { type: "answer" });
    state = gameReducer(state, { type: "select", index: 2 });
    state = gameReducer(state, { type: "hint" });
    state = gameReducer(state, { type: "back" });
    expect(state).toMatchObject({ stage: "evidence", hints: 1, selected: 2 });
  });

  it("requires selection, caps hints and awards 600 points after two hints", () => {
    const unselected = answer();
    expect(gameReducer(unselected, submit)).toBe(unselected);
    let state = gameReducer(unselected, { type: "select", index: 2 });
    for (let n = 0; n < 3; n++) state = gameReducer(state, { type: "hint" });
    state = gameReducer(state, submit);
    expect(state).toMatchObject({ stage: "reveal", result: { hints: 2, correct: true, score: 600 } });
    expect(gameReducer(state, submit)).toBe(state);
    expect(gameReducer(state, { type: "results" })).toMatchObject({ stage: "results" });
  });

  it("scores an incorrect guess at zero", () => {
    const state = gameReducer(gameReducer(answer(), { type: "select", index: 1 }), submit);
    expect(state).toMatchObject({ stage: "reveal", result: { correct: false, score: 0, selected: 1 } });
  });

  it("seals upload dates through review and selection, then unseals on any locked answer", () => {
    const inspecting = gameReducer(initialState, { type: "start" });
    const selected = gameReducer(answer(), { type: "select", index: 1 });
    for (const state of [initialState, inspecting, gameReducer(answer(), submit), selected, gameReducer(selected, { type: "back" })]) {
      expect(uploadDatesSealed("archaeology", state.stage)).toBe(true);
      expect(uploadDatesSealed("where-in-the-world", state.stage)).toBe(false);
      expect(uploadDatesSealed("common-thread", state.stage)).toBe(false);
    }
    for (const attempt of [selected, gameReducer(answer(), { type: "select", index: 2 })]) {
      const resolved = gameReducer(attempt, submit);
      if (resolved.stage !== "reveal") throw new Error("Expected reveal");
      expect(uploadDatesSealed("archaeology", resolved.stage)).toBe(false);
      expect(uploadDatesSealed("archaeology", gameReducer(resolved, { type: "results" }).stage)).toBe(false);
      expect(uploadDatesSealed("archaeology", gameReducer(initialState, { type: "restore", result: resolved.result }).stage)).toBe(false);
    }
  });

  it("restores a finished case and counts distinct consecutive UTC play dates", () => {
    const state = gameReducer(gameReducer(answer(), { type: "select", index: 2 }), submit);
    if (state.stage !== "reveal") throw new Error("Expected reveal");
    const earlier = { ...state.result, caseId: "second", playedOn: "2026-12-11" };
    const history = recordAttempt([earlier], state.result);
    expect(recordAttempt(history, state.result)).toBe(history);
    expect(currentStreak(history, new Date("2026-12-13T00:30:00Z"))).toBe(2);
    expect(currentStreak(history, new Date("2026-12-14T00:30:00Z"))).toBe(0);
    expect(readAttempts({ getItem: (name) => name === storageKey ? JSON.stringify([...history, null, {}]) : null })).toEqual(history);
    expect(readAttempts({ getItem: () => "{not-json" })).toEqual([]);
    expect(gameReducer(initialState, { type: "restore", result: state.result })).toMatchObject({ stage: "results" });
  });
});
