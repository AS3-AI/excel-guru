import { describe, expect, it } from "vitest";
import type { Lesson } from "@excel-guru/grader";
import { pickExercise } from "./exercises";
import { getLesson, getOrder } from "./lessons";

const step = (id: string, prompt: string, solution: string) => ({
  id,
  type: "formula" as const,
  prompt,
  grid: [
    ["Sales", null],
    [10, "=A2*2"],
    [5, null],
  ],
  targetCell: "B3",
  expectedValue: 15,
  solution,
});

const lesson = (steps: Lesson["steps"]): Lesson => ({
  id: "demo",
  module: "x",
  title: "Demo",
  difficulty: 1,
  requiredCorrect: 1,
  isIntro: false,
  video: null,
  steps,
});

describe("pickExercise", () => {
  it("skips steps whose prompt gives the answer away", () => {
    const ex = pickExercise(
      lesson([
        step("s1", "Type `=SUM(A2:A3)`", "=SUM(A2:A3)"),
        step("s2", "Total column A", "=SUM(A2:A3)"),
      ]),
    );
    expect(ex?.prompt).toBe("Total column A");
  });

  it("falls back to the first formula step, and shows evaluated values under column letters", () => {
    const ex = pickExercise(lesson([step("s1", "Type =sum(a2:a3)", "=SUM(A2:A3)")]));
    expect(ex?.prompt).toBe("Type =sum(a2:a3)");
    expect(ex?.rows).toEqual([
      ["", "A", "B"],
      ["1", "Sales", ""],
      ["2", "10", "20"],
      ["3", "5", ""],
    ]);
  });

  it("returns null without a formula step", () => {
    expect(pickExercise(lesson([]))).toBeNull();
  });

  it("finds an exercise for most real lessons", () => {
    const found = getOrder().filter((id) => {
      const l = getLesson(id);
      return l && pickExercise(l);
    });
    expect(found.length).toBeGreaterThan(30);
  });
});
