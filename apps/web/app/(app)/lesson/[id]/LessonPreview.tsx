import Link from "next/link";
import type { Lesson } from "@excel-guru/grader";
import { RichText } from "@/components/RichText";
import { SheetPreview } from "@/components/SheetPreview";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Icon } from "@/components/icons";
import { JsonLd } from "@/components/JsonLd";
import { paragraphs, pickExercise } from "@/lib/exercises";
import { getArticles } from "@/lib/learn";
import { getLesson, getOrder, getSyllabus } from "@/lib/lessons";
import { MODULES_HREF, levelSlug } from "@/lib/nav-links";
import { SampleAnswerReveal } from "./SampleAnswerReveal";
import { SITE_NAME, breadcrumbLd, siteUrl } from "@/lib/seo";

/**
 * What signed-out visitors (and search engines) see at /lesson/<id>: the lesson's goal, what it
 * covers, its opening explanation and one exercise, then a sign-up call to action. Everyone
 * signed out sees the same page; the interactive player still needs an account.
 */
export function LessonPreview({ lesson }: { lesson: Lesson }) {
  const order = getOrder();
  const index = order.indexOf(lesson.id);
  const prev = index > 0 ? getLesson(order[index - 1]!) : null;
  const next = index >= 0 && index < order.length - 1 ? getLesson(order[index + 1]!) : null;
  const level = getSyllabus().find((l) => l.topics.some((t) => t.lesson === lesson.id));
  const covers = level?.topics.find((t) => t.lesson === lesson.id)?.covers ?? [];
  const intro = lesson.steps.find((s) => s.type === "info");
  const exercise = pickExercise(lesson);
  const topics = [...new Set(lesson.steps.map((s) => s.topic).filter((t): t is string => !!t))];
  const guide = getArticles().find((a) => a.lessonId === lesson.id);
  const nextParam = encodeURIComponent(`/lesson/${lesson.id}`);
  const levelHref = level ? `${MODULES_HREF}#${levelSlug(level.title)}` : MODULES_HREF;

  return (
    <>
      <SiteHeader />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Excel course", path: "/modules" },
          { name: lesson.title, path: `/lesson/${lesson.id}` },
        ])}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "LearningResource",
          name: lesson.title,
          description: lesson.goal,
          url: siteUrl(`/lesson/${lesson.id}`),
          learningResourceType: "Interactive exercise",
          interactivityType: "active",
          inLanguage: "en",
          isPartOf: { "@id": siteUrl("/modules#course") },
          provider: { "@type": "Organization", name: SITE_NAME },
        }}
      />
      <main className="doc !pb-[96px] [&_h2]:mt-s7 [&_p]:leading-[1.7]" id="main">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <Icon name="chevronRight" size={14} />
          <Link href={levelHref}>{level?.title ?? "Excel course"}</Link>
          <Icon name="chevronRight" size={14} />
          <span aria-current="page">{lesson.title}</span>
        </nav>
        <p className="eyebrow">
          <span className="ref">fx</span>
          {index >= 0 ? `Lesson ${index + 1} of ${order.length}` : "Excel lesson"}
          {level ? ` · ${level.title}` : ""}
        </p>
        <h1>{lesson.title}</h1>
        {lesson.goal && <p className="lead">{lesson.goal}</p>}
        <p className="flex flex-wrap items-center gap-s3">
          <Link className="btn btn-lg" href={`/signup?next=${nextParam}`}>
            Sign up free (2 free lessons) <Icon name="arrowRight" size={18} />
          </Link>
          <Link href={`/login?next=${nextParam}`}>I have an account</Link>
        </p>

        {covers.length > 0 && (
          <>
            <h2>What you&apos;ll learn</h2>
            <ul>
              {covers.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </>
        )}

        {intro && "text" in intro && (
          <>
            <h2>{intro.topic ?? "How it works"}</h2>
            {paragraphs(intro.text).map((p, k) => (
              <p key={k}>
                <RichText text={p} />
              </p>
            ))}
          </>
        )}

        {exercise && (
          <section id="sample-challenge" className="scroll-mt-[84px]">
            <h2>Try an exercise from this lesson</h2>
            {paragraphs(exercise.prompt).map((p, k) => (
              <p key={k}>
                <RichText text={p} />
              </p>
            ))}
            <SheetPreview rows={exercise.rows} />
            <SampleAnswerReveal lessonId={lesson.id}>
              <p>
                <code>{exercise.solution}</code>
              </p>
              {exercise.explain &&
                paragraphs(exercise.explain).map((p, k) => (
                  <p className="text-muted" key={k}>
                    <RichText text={p} />
                  </p>
                ))}
            </SampleAnswerReveal>
          </section>
        )}

        {topics.length > 0 && (
          <>
            <h2>Inside this lesson</h2>
            <p>
              {lesson.steps.length} steps you work through in a live spreadsheet, each checked the
              moment you press Enter:
            </p>
            <ol>
              {topics.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>
          </>
        )}

        {guide && (
          <p>
            Prefer to read first? See the guide{" "}
            <Link href={`/learn/${guide.slug}`}>{guide.title}</Link>.
          </p>
        )}

        <p className="flex flex-wrap items-center gap-s3">
          <Link className="btn" href={`/signup?next=${nextParam}`}>
            Create a free account to practise <Icon name="arrowRight" size={16} />
          </Link>
          <Link href="/excel-exercises">More Excel practice exercises</Link>
        </p>

        <nav className="mt-s7 flex flex-wrap justify-between gap-s4" aria-label="Other lessons">
          {prev ? <Link href={`/lesson/${prev.id}`}>← {prev.title}</Link> : <span />}
          {next && <Link href={`/lesson/${next.id}`}>{next.title} →</Link>}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
