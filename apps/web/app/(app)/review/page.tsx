import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import { Icon } from "@/components/icons";
import { getLesson, getOrder } from "@/lib/lessons";
import { LESSONS_HREF, MODULES_HREF, PROFILE_HREF } from "@/lib/nav-links";
import { buildRecentActivity, type LessonMeta } from "@/lib/profile-stats";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Review Formulas — Excel Eazy",
  description: "Replay completed Excel lessons and tighten your first-try accuracy.",
  robots: { index: false },
};

export const dynamic = "force-dynamic";

export default async function ReviewPage() {
  const session = await createClient();
  const {
    data: { user },
  } = session ? await session.auth.getUser() : { data: { user: null } };
  if (!user) redirect("/login?next=/review");

  const order = getOrder();
  const lessonsById = new Map<string, LessonMeta>();
  for (const id of order) {
    const lesson = getLesson(id);
    if (lesson) lessonsById.set(id, { id: lesson.id, title: lesson.title, module: lesson.module });
  }

  const admin = createAdminClient();
  const { data: progressRows } = admin
    ? await admin
        .from("lesson_progress")
        .select("lesson_id,completed_at,first_try_accuracy,times_completed")
        .eq("user_id", user.id)
    : { data: [] };

  const allCompleted = buildRecentActivity(progressRows ?? [], lessonsById, order.length);
  const needsPractice = [...allCompleted]
    .filter((item) => item.accuracyPct < 100)
    .sort((a, b) => a.accuracyPct - b.accuracyPct);
  const mastered = allCompleted.filter((item) => item.accuracyPct >= 100);

  return (
    <>
      <SiteHeader signedIn />
      <main className="wrap pt-s7 pb-s9 max-w-[960px] m-[0_auto]" id="main">
        <nav className="crumbs" aria-label="Breadcrumb">
          <Link href="/">Home</Link>
          <Icon name="chevronRight" size={14} />
          <Link href={PROFILE_HREF}>Profile</Link>
          <Icon name="chevronRight" size={14} />
          <span aria-current="page">Review</span>
        </nav>

        <header className="flex flex-wrap items-end justify-between gap-s5 mb-s6">
          <div>
            <p className="eyebrow">
              <span className="ref">fx</span>Formula Review
            </p>
            <h1>Sharpen your accuracy</h1>
            <p className="lead mb-0">
              Replay any completed lesson — start with the ones where you had a few extra tries.
            </p>
          </div>
          <div className="flex flex-wrap gap-s3">
            <Link className="btn" href={MODULES_HREF}>
              All lessons
            </Link>
            <Link className="btn btn-quiet" href={PROFILE_HREF}>
              Back to profile
            </Link>
          </div>
        </header>

        {allCompleted.length === 0 ? (
          <section className="p-s6 bg-surface [border:var(--line)] rounded-ledger-lg [box-shadow:var(--shadow-1)] text-center">
            <h2 className="text-ledger-lg mb-s2">No completed lessons yet</h2>
            <p className="text-muted mb-s5">
              Finish your first interactive lesson and it will show up here for quick review.
            </p>
            <Link className="btn btn-lg" href={LESSONS_HREF}>
              Start Lesson 1 <Icon name="arrowRight" size={18} />
            </Link>
          </section>
        ) : (
          <div className="grid gap-s6">
            {needsPractice.length > 0 && (
              <section
                className="bg-surface [border:var(--line)] rounded-ledger-lg [box-shadow:var(--shadow-2)] overflow-hidden"
                aria-labelledby="practice-heading"
              >
                <div className="flex items-center justify-between gap-s3 px-s5 py-s4 bg-butter [border-bottom:var(--line)]">
                  <h2 id="practice-heading" className="m-0 text-ledger-lg font-bold text-ink">
                    Practice these first
                  </h2>
                  <span className="num font-ledger-code text-ledger-xs font-bold text-ink">
                    {needsPractice.length} lesson{needsPractice.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="list-none m-0 p-0 [&_li+li]:[border-top:1px_solid_var(--border)]">
                  {needsPractice.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/lesson/${item.id}`}
                        className="flex items-center justify-between gap-s4 px-s5 py-s4 text-ink no-underline transition-colors duration-[120ms] hover:bg-surface-warm"
                      >
                        <div className="min-w-0">
                          <strong className="block truncate">{item.title}</strong>
                          <small className="font-ledger-code text-ledger-xs text-muted">
                            {item.module} · Completed {item.timesCompleted}×
                          </small>
                        </div>
                        <span className="inline-flex items-center gap-s3 shrink-0">
                          <span className="num px-[10px] py-[3px] rounded-[9999px] bg-butter [border:1.5px_solid_var(--ink)] font-ledger-code text-ledger-xs font-bold">
                            {item.accuracyPct}% first try
                          </span>
                          <Icon name="arrowRight" size={16} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {mastered.length > 0 && (
              <section
                className="bg-surface [border:var(--line)] rounded-ledger-lg [box-shadow:var(--shadow-1)] overflow-hidden"
                aria-labelledby="mastered-heading"
              >
                <div className="flex items-center justify-between gap-s3 px-s5 py-s4 bg-mint [border-bottom:var(--line)]">
                  <h2 id="mastered-heading" className="m-0 text-ledger-lg font-bold text-ink">
                    100% first-try mastered
                  </h2>
                  <span className="num font-ledger-code text-ledger-xs font-bold text-ink">
                    {mastered.length} lesson{mastered.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="list-none m-0 p-0 [&_li+li]:[border-top:1px_solid_var(--border)]">
                  {mastered.map((item) => (
                    <li key={item.id}>
                      <Link
                        href={`/lesson/${item.id}`}
                        className="flex items-center justify-between gap-s4 px-s5 py-s4 text-ink no-underline transition-colors duration-[120ms] hover:bg-butter"
                      >
                        <div className="min-w-0">
                          <strong className="block truncate">{item.title}</strong>
                          <small className="font-ledger-code text-ledger-xs text-muted">
                            {item.module}
                          </small>
                        </div>
                        <span className="inline-flex items-center gap-s3 shrink-0">
                          <span className="num px-[10px] py-[3px] rounded-[9999px] bg-mint [border:1.5px_solid_var(--ink)] font-ledger-code text-ledger-xs font-bold">
                            100%
                          </span>
                          <Icon name="arrowRight" size={16} />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
