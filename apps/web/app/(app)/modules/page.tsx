import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Icon } from "@/components/icons";
import { decideLessonAccess, loadLessonAccess } from "@/lib/access";
import { getLesson, getOrder, getSyllabus } from "@/lib/lessons";
import { LESSONS_HREF, levelSlug } from "@/lib/nav-links";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { JsonLd } from "@/components/JsonLd";
import { STATIC_METADATA, breadcrumbLd, courseLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: STATIC_METADATA.course.title,
  description: STATIC_METADATA.course.description,
  alternates: { canonical: "/modules" },
  openGraph: {
    title: STATIC_METADATA.course.title,
    description: STATIC_METADATA.course.description,
  },
};

export const dynamic = "force-dynamic";

export default async function ModulesIndexPage() {
  const order = getOrder();
  const syllabus = getSyllabus();
  const session = await createClient();
  const {
    data: { user },
  } = session ? await session.auth.getUser() : { data: { user: null } };

  let access: Awaited<ReturnType<typeof loadLessonAccess>> | null = null;
  if (user) {
    const admin = createAdminClient();
    if (admin) {
      try {
        access = await loadLessonAccess(admin, user.id, order[0] ?? "intro");
      } catch {
        access = null;
      }
    }
  }

  const completedMap = new Map((access?.completedRows ?? []).map((row) => [row.lesson_id, row]));
  const completedSet = new Set(access?.completedLessonIds ?? []);
  const availableTopics = syllabus
    .flatMap((l) => l.topics)
    .filter((t) => !!t.lesson && !!getLesson(t.lesson));
  const doneCount = availableTopics.filter((t) => t.lesson && completedSet.has(t.lesson)).length;
  const totalCount = availableTopics.length;
  const pct = totalCount > 0 ? Math.min(100, Math.round((doneCount / totalCount) * 100)) : 0;
  const nextId = order.find((id) => !completedSet.has(id)) ?? order[0] ?? "intro";

  return (
    <>
      <SiteHeader signedIn={!!user} />
      <JsonLd data={courseLd(syllabus)} />
      <JsonLd
        data={breadcrumbLd([
          { name: "Home", path: "/" },
          { name: "Excel course", path: "/modules" },
        ])}
      />
      <main className="wrap pt-s7 pb-s9 max-w-[1040px] m-[0_auto]" id="main">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <Icon name="chevronRight" size={14} />
          <span aria-current="page">Curriculum</span>
        </nav>

        <header className="flex flex-wrap items-end justify-between gap-s5 mb-s6">
          <div>
            <p className="eyebrow">
              <span className="ref">fx</span>Full Curriculum
            </p>
            <h1>Excel course: every lesson, beginner to advanced</h1>
            <p className="lead mb-s4">
              {totalCount} interactive Excel lessons across {syllabus.length} levels, from your
              first formula to lookups, pivot tables, dynamic arrays and Excel with AI. Each one
              runs in a live spreadsheet. Pick up where you left off or jump to any topic, or warm
              up with the <Link href="/excel-exercises">Excel practice exercises</Link>.
            </p>
            <div className="flex items-center gap-s3 text-muted text-ledger-sm [&_.meter]:w-[180px]">
              <div
                className="meter"
                role="progressbar"
                aria-label="Curriculum progress"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={pct}
              >
                <i style={{ width: `${pct}%` }} />
              </div>
              <span className="num text-ink font-semibold">
                {doneCount}/{totalCount}
              </span>
              <span>completed</span>
            </div>
          </div>
          <Link className="btn btn-lg" href={user ? `/lesson/${nextId}` : LESSONS_HREF}>
            {doneCount === 0
              ? "Start Lesson 1"
              : doneCount >= totalCount
                ? "Review Formulas"
                : "Continue Learning"}{" "}
            <Icon name="arrowRight" size={18} />
          </Link>
        </header>

        <nav className="flex flex-wrap gap-s2 mb-s6" aria-label="Jump to level">
          {syllabus.map((level) => (
            <a
              key={level.title}
              href={`#${levelSlug(level.title)}`}
              className="inline-flex items-center px-[12px] py-[6px] rounded-[9999px] bg-surface [border:1.5px_solid_var(--ink)] [box-shadow:2px_2px_0_var(--ink)] font-ledger-code text-ledger-xs font-bold text-ink no-underline transition-[background-color,transform] duration-[120ms] hover:bg-butter hover:-translate-x-[1px] hover:-translate-y-[1px]"
            >
              {level.title}
            </a>
          ))}
        </nav>

        <div className="grid gap-s6">
          {syllabus.map((level) => {
            const levelAvailable = level.topics.filter((t) => t.lesson && getLesson(t.lesson));
            const levelDone = levelAvailable.filter(
              (t) => t.lesson && completedSet.has(t.lesson),
            ).length;

            return (
              <section
                key={level.title}
                id={levelSlug(level.title)}
                className="bg-surface [border:var(--line)] rounded-ledger-lg [box-shadow:var(--shadow-2)] overflow-hidden scroll-mt-[84px]"
                aria-labelledby={`heading-${levelSlug(level.title)}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-s3 px-s5 py-s4 bg-surface-sunk [border-bottom:var(--line)]">
                  <h2
                    id={`heading-${levelSlug(level.title)}`}
                    className="m-0 font-heading text-ledger-lg font-bold text-ink"
                  >
                    {level.title}
                  </h2>
                  <span className="num font-ledger-code text-ledger-xs font-bold text-muted">
                    {levelDone}/{levelAvailable.length} done
                  </span>
                </div>
                <ol className="list-none m-0 p-0 [&_li+li]:[border-top:1px_solid_var(--border)]">
                  {level.topics.map((topic) => {
                    const lesson = topic.lesson ? getLesson(topic.lesson) : null;
                    if (!lesson) {
                      return (
                        <li
                          key={topic.n}
                          className="grid grid-cols-[44px_minmax(0,_1fr)_auto] items-center gap-s4 px-s5 py-s4 text-faint"
                        >
                          <span className="num font-ledger-code text-ledger-xs text-center">
                            {topic.n}
                          </span>
                          <div>
                            <strong className="block font-medium">{topic.title}</strong>
                            <small className="text-ledger-xs">Coming soon</small>
                          </div>
                        </li>
                      );
                    }

                    const completion = completedMap.get(lesson.id);
                    const isDone = !!completion;
                    // Signed out: show what a new free account gets (Intro open, the rest locked).
                    const allowed = !user
                      ? lesson.id === "intro"
                      : decideLessonAccess({
                          lessonId: lesson.id,
                          userId: user.id,
                          completedLessonIds: access?.completedLessonIds ?? [],
                          openedLessonIds: access?.openedLessonIds ?? [],
                          premium: access?.premium,
                          groupPremium: access?.groupPremium,
                        }).allowed;

                    return (
                      <li key={lesson.id}>
                        <Link
                          href={`/lesson/${lesson.id}`}
                          className="grid grid-cols-[44px_22px_minmax(0,_1fr)_auto_18px] items-center gap-s4 px-s5 py-s4 text-text no-underline transition-colors duration-[120ms] hover:bg-butter [@media(max-width:640px)]:grid-cols-[32px_20px_minmax(0,_1fr)_16px] [@media(max-width:640px)]:px-s4"
                        >
                          <span className="num font-ledger-code text-ledger-xs text-muted text-center">
                            {topic.n}
                          </span>
                          <span
                            className={`grid place-items-center w-[20px] h-[20px] rounded-[50%] [border:2px_solid_var(--ink)] ${
                              isDone
                                ? "bg-primary text-primary-ink"
                                : !allowed
                                  ? "bg-surface-sunk text-muted border-border-strong"
                                  : "bg-surface"
                            }`}
                            aria-hidden="true"
                          >
                            {isDone ? (
                              <Icon name="check" size={12} strokeWidth={2.75} />
                            ) : !allowed ? (
                              <Icon name="lock" size={11} />
                            ) : null}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-semibold text-ink">{lesson.title}</span>
                            {topic.covers.length > 0 && (
                              <span className="block text-ledger-xs text-muted mt-[2px] truncate">
                                {topic.covers.slice(0, 3).join(" · ")}
                              </span>
                            )}
                          </span>
                          <span className="font-ledger-code text-ledger-xs text-muted whitespace-nowrap [@media(max-width:640px)]:hidden">
                            {isDone
                              ? `${Math.round((completion.first_try_accuracy ?? 0) * 100)}% first try`
                              : !user
                                ? lesson.id === "intro"
                                  ? "Free"
                                  : "Preview"
                                : !allowed
                                  ? "Pro"
                                  : lesson.id === "intro"
                                    ? "Free"
                                    : ""}
                          </span>
                          <Icon name="chevronRight" size={16} className="text-faint" />
                        </Link>
                      </li>
                    );
                  })}
                </ol>
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
