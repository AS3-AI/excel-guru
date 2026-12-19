"use client";

import { useRef, type ReactNode } from "react";
import { track } from "@vercel/analytics";

/**
 * Wraps a public sample answer reveal and logs `answer_reveal` at most once per mount.
 * Revealing an answer does NOT count as a completed exercise.
 */
export function SampleAnswerReveal({
  lessonId,
  children,
}: {
  lessonId: string;
  children: ReactNode;
}) {
  const firedRef = useRef(false);

  return (
    <details
      className="my-s3"
      onToggle={(e) => {
        if (e.currentTarget.open && !firedRef.current) {
          firedRef.current = true;
          track("answer_reveal", { lesson: lessonId });
        }
      }}
    >
      <summary className="cursor-pointer font-semibold">Show answer</summary>
      {children}
    </details>
  );
}
