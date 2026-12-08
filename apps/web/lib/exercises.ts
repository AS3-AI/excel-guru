import { Sheet } from "@excel-guru/engine";
import { LESSON_TODAY } from "@excel-guru/grader";
import type { FormulaStep, Lesson } from "@excel-guru/grader";

export type Exercise = {
  lessonId: string;
  lessonTitle: string;
  prompt: string;
  /** Header row of column letters, then each grid row as shown values (formulas evaluated). */
  rows: string[][];
  solution: string;
  explain?: string;
};

const squash = (s: string) => s.replace(/\s+/g, "").toLowerCase();

/**
 * One public practice exercise per lesson: its first formula step whose prompt does not already
 * spell out the answer (so the page is a real exercise), else its first formula step.
 */
export function pickExercise(lesson: Lesson): Exercise | null {
  const steps = lesson.steps.filter((s): s is FormulaStep => s.type === "formula");
  const step = steps.find((s) => !squash(s.prompt).includes(squash(s.solution))) ?? steps[0];
  if (!step) return null;
  return {
    lessonId: lesson.id,
    lessonTitle: lesson.title,
    prompt: step.prompt,
    rows: displayRows(step.grid),
    solution: step.solution,
    explain: step.explain,
  };
}

function displayRows(grid: FormulaStep["grid"]): string[][] {
  const sheet = new Sheet(grid, { today: LESSON_TODAY });
  const width = Math.max(0, ...grid.map((row) => row.length));
  const letters = Array.from({ length: width }, (_, c) => String.fromCharCode(65 + c));
  return [
    ["", ...letters],
    ...grid.map((row, r) => [
      String(r + 1),
      ...letters.map((col) => {
        const v = sheet.get(`${col}${r + 1}`);
        return v === null ? "" : typeof v === "object" ? v.error : String(v);
      }),
    ]),
  ];
}

/** Lesson text separates paragraphs with newlines. */
export const paragraphs = (text: string) => text.split(/\n+/).filter((p) => p.trim());
