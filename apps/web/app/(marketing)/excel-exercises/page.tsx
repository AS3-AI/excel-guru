import type { Metadata } from "next";
import Link from "next/link";
import { RichText } from "@/components/RichText";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { SheetPreview } from "@/components/SheetPreview";
import { paragraphs, pickExercise } from "@/lib/exercises";
import { getArticles } from "@/lib/learn";
import { getLesson, getSyllabus } from "@/lib/lessons";
import { STATIC_METADATA, breadcrumbLd, faqLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: STATIC_METADATA.exercises.title,
  description: STATIC_METADATA.exercises.description,
  alternates: { canonical: "/excel-exercises" },
  openGraph: {
    title: STATIC_METADATA.exercises.title,
    description: STATIC_METADATA.exercises.description,
  },
};

const FAQ = [
  {
    q: "How do I practise Excel online for free?",
    a: "Every exercise on this page shows the sheet, the task and the answer. To type your own formula and have it checked instantly, open the matching lesson: it runs a real spreadsheet in your browser, so you don't need Excel installed.",
  },
  {
    q: "What Excel skills should I practise first?",
    a: "Start with SUM and simple arithmetic, then cell references, IF and COUNTIF/SUMIF. After that, lookups (XLOOKUP, VLOOKUP, INDEX MATCH) cover most of what job tests and day-to-day work ask for.",
  },
  {
    q: "Are these exercises good preparation for an Excel test at a job interview?",
    a: "Yes. Interview Excel tests mostly ask for totals, conditional counts and sums, IF logic, lookups and pivot-style summaries, which are the skills these exercises practise.",
  },
  {
    q: "Do the answers work in Google Sheets?",
    a: "Almost all of them. A few newer functions, such as TEXTBEFORE or GROUPBY, need Microsoft 365.",
  },
];

export default function ExercisesPage() {
  const guideByLesson = new Map(getArticles().map((a) => [a.lessonId, a]));
  const levels = getSyllabus()
    .map((level) => ({
      title: level.title,
      exercises: level.topics.flatMap((topic) => {
        const lesson = topic.lesson ? getLesson(topic.lesson) : null;
        const exercise = lesson ? pickExercise(lesson) : null;
        return exercise ? [exercise] : [];
      }),
    }))
    .filter((level) => level.exercises.length > 0);
  const count = levels.reduce((n, level) => n + level.exercises.length, 0);

  return (
    <>
      <SiteHeader />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Excel practice exercises", path: "/excel-exercises" },
        ])}
      />
      <JsonLd data={faqLd(FAQ)} />
      <main className="doc !pb-[96px] [&_h2]:mt-s8 [&_h3]:mt-s6 [&_p]:leading-[1.7]" id="main">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <Icon name="chevronRight" size={14} />
          <span aria-current="page">Excel exercises</span>
        </nav>
        <p className="eyebrow">
          <span className="ref">fx</span>Practice
        </p>
        <h1>Excel practice exercises with answers</h1>
        <p className="lead">
          {count} Excel exercises, beginner to advanced. Each one gives you a small sheet and a
          task. Work out the formula, then check the answer. To type it and have it graded
          instantly, open the lesson: it runs a live spreadsheet in your browser.
        </p>
        <nav className="flex flex-wrap gap-s2" aria-label="Exercise levels">
          {levels.map((level, i) => (
            <a
              className="rounded-ledger-sm border-2 border-solid border-ink bg-surface px-[12px] py-[6px] text-ledger-sm text-text no-underline hover:border-primary"
              href={`#level-${i + 1}`}
              key={level.title}
            >
              {level.title}
            </a>
          ))}
        </nav>

        {levels.map((level, i) => (
          <section key={level.title} id={`level-${i + 1}`} className="scroll-mt-[84px]">
            <h2>{level.title} exercises</h2>
            {level.exercises.map((ex) => (
              <article key={ex.lessonId} className="border-b border-solid border-border pb-s5">
                <h3>{ex.lessonTitle}</h3>
                {paragraphs(ex.prompt).map((p, k) => (
                  <p key={k}>
                    <RichText text={p} />
                  </p>
                ))}
                <SheetPreview rows={ex.rows} />
                <details className="my-s3">
                  <summary className="cursor-pointer font-semibold">Show answer</summary>
                  <p>
                    <code>{ex.solution}</code>
                  </p>
                  {ex.explain &&
                    paragraphs(ex.explain).map((p, k) => (
                      <p className="text-muted" key={k}>
                        <RichText text={p} />
                      </p>
                    ))}
                </details>
                <p className="flex flex-wrap items-center gap-s4">
                  <Link href={`/lesson/${ex.lessonId}#sample-challenge`}>
                    Practise {ex.lessonTitle} in the live sheet <Icon name="arrowRight" size={14} />
                  </Link>
                  {guideByLesson.get(ex.lessonId) && (
                    <Link href={`/learn/${guideByLesson.get(ex.lessonId)!.slug}`}>
                      Read the {guideByLesson.get(ex.lessonId)!.fn} guide
                    </Link>
                  )}
                </p>
              </article>
            ))}
          </section>
        ))}

        <h2>Excel practice FAQ</h2>
        {FAQ.map((item) => (
          <section key={item.q}>
            <h3>{item.q}</h3>
            <p>{item.a}</p>
          </section>
        ))}
        <p>
          Want the reasoning behind a function first? Read the{" "}
          <Link href="/learn">Excel function guides</Link> or see the{" "}
          <Link href="/modules">full Excel course syllabus</Link>.
        </p>
      </main>
      <SiteFooter />
    </>
  );
}
