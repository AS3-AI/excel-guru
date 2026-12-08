import { plPageClasses, plTopClasses } from "./player-styles";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getLesson, getSyllabus, nextLessonId, stepSequence } from "@/lib/lessons";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { decideAndRecordLessonOpen, decideLessonAccess, loadLessonAccess } from "@/lib/access";
import { Logo } from "@/components/SiteChrome";
import { Icon } from "@/components/icons";
import { VideoModal } from "@/components/VideoModal";
import { LeaderboardRank } from "@/components/LeaderboardRank";
import { MODULES_HREF, PROFILE_HREF, levelSlug } from "@/lib/nav-links";
import { Player } from "./Player";
import { LessonPreview } from "./LessonPreview";
import { TopbarProgress } from "./TopbarProgress";
import type { LessonNavItem } from "./LessonList";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) return {};
  const title = `${lesson.title}: Interactive Excel Lesson`;
  const description = (
    lesson.goal ??
    `Practise ${lesson.title} in Excel with interactive exercises and instant grading.`
  ).slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/lesson/${lesson.id}` },
    openGraph: { title, description },
  };
}

export default async function LessonPage({ params }: Props) {
  const { id } = await params;
  const lesson = getLesson(id);
  if (!lesson) notFound();
  const session = await createClient();
  const {
    data: { user },
  } = session ? await session.auth.getUser() : { data: { user: null } };
  // Signed out (visitors and search engines): a public preview instead of a redirect to sign-up.
  if (!user) return <LessonPreview lesson={lesson} />;
  let decision = decideLessonAccess({
    lessonId: id,
    userId: user?.id ?? null,
    completedLessonIds: [],
  });
  let access: Awaited<ReturnType<typeof loadLessonAccess>> | null = null;
  if (user) {
    const admin = createAdminClient();
    if (!admin) throw new Error("Lesson access is temporarily unavailable");
    access = await loadLessonAccess(admin, user.id, id);
    decision = await decideAndRecordLessonOpen({
      admin,
      lessonId: id,
      userId: user.id,
      completedLessonIds: access.completedLessonIds,
      openedLessonIds: access.openedLessonIds,
      premium: access.premium,
      groupPremium: access.groupPremium,
    });
  }
  if (!decision.allowed)
    redirect(
      decision.reason === "signup"
        ? `/signup?next=${encodeURIComponent(`/lesson/${id}`)}`
        : "/pricing",
    );
  const completedRows = (access?.completedRows ?? []).filter(
    (row): row is { lesson_id: string; completed_at: string; first_try_accuracy: number | null } =>
      typeof row.completed_at === "string",
  );
  // Where the paywall would start (2nd lesson done), invited learners see a "no payment needed" note instead.
  const inviteNotice =
    !!access?.invited &&
    access.completedLessonIds.length === 1 &&
    !access.completedLessonIds.includes(id);
  const completionById = new Map(completedRows.map((row) => [row.lesson_id, row]));
  const syllabus = getSyllabus();
  const currentLevel = syllabus.find((level) => level.topics.some((topic) => topic.lesson === id));
  // The whole course index; topics without a written lesson show as "Coming soon".
  const lessons: LessonNavItem[] = syllabus.flatMap((level) =>
    level.topics.map((topic, i) => {
      const item = topic.lesson ? getLesson(topic.lesson) : null;
      const base = { n: topic.n, ...(i === 0 ? { level: level.title } : {}) };
      if (!item) return { ...base, id: `soon-${topic.n}`, title: topic.title, comingSoon: true };
      const completion = completionById.get(item.id);
      const itemAllowed = decideLessonAccess({
        lessonId: item.id,
        userId: user?.id ?? null,
        completedLessonIds: access?.completedLessonIds ?? [],
        openedLessonIds: access?.openedLessonIds ?? [],
        premium: access?.premium,
        groupPremium: access?.groupPremium,
      }).allowed;
      return {
        ...base,
        id: item.id,
        title: item.title,
        locked: !itemAllowed,
        ...(completion
          ? {
              lastCompletedAt: completion.completed_at,
              firstTryAccuracy: completion.first_try_accuracy ?? 0,
            }
          : {}),
      };
    }),
  );

  const rawName =
    access?.firstName ||
    (typeof user?.user_metadata?.first_name === "string"
      ? user.user_metadata.first_name.trim()
      : "");
  const avatarChar = rawName ? rawName.charAt(0).toUpperCase() : "";

  return (
    <div className={`pl-page ${plPageClasses}`}>
      <header className={plTopClasses}>
        <Logo />
        <nav
          className="pl-breadcrumb flex items-center gap-[6px] min-w-0 text-muted text-ledger-sm pl-s5 [border-left:2px_solid_var(--ink)]
          [@media(max-width:640px)]:pl-0 [@media(max-width:640px)]:[border-left:0]
          [@media(max-width:640px)]:[flex-basis:100%]
          [&_a]:text-muted [&_a]:no-underline [&_a]:whitespace-nowrap
          [&_a:hover]:text-ink [&_a:hover]:underline
          [&_svg]:[flex:none] [&_svg]:text-faint
          [&_[aria-current]]:text-ink [&_[aria-current]]:font-medium [&_[aria-current]]:overflow-hidden
          [&_[aria-current]]:[text-overflow:ellipsis] [&_[aria-current]]:whitespace-nowrap"
          aria-label="Breadcrumb"
        >
          <Link href="/">Home</Link>
          <Icon name="chevronRight" size={14} />
          <Link
            href={currentLevel ? `${MODULES_HREF}#${levelSlug(currentLevel.title)}` : MODULES_HREF}
          >
            {currentLevel ? currentLevel.title : "Curriculum"}
          </Link>
          <Icon name="chevronRight" size={14} />
          <span aria-current="page">{lesson.title}</span>
        </nav>
        <div className="ml-auto flex flex-wrap items-center gap-s3 min-w-0 max-w-full">
          <TopbarProgress totalSteps={lesson.steps.length} />
          <VideoModal videoId={lesson.video} />
          <a
            className="pl-workbook-link inline-flex items-center gap-[6px] text-ledger-sm text-muted no-underline hover:text-ink hover:underline"
            href={`/api/lessons/${encodeURIComponent(lesson.id)}/workbook`}
            aria-label="Download practice workbook"
          >
            <Icon name="download" size={16} />
            Workbook
          </a>
          {user && <LeaderboardRank />}
          {user && (
            <Link
              href={PROFILE_HREF}
              aria-label="Profile"
              title={rawName ? `${rawName} — Profile` : "Profile"}
              className="grid place-items-center w-[34px] h-[34px] rounded-[50%] bg-mint [border:2px_solid_var(--ink)] [box-shadow:2px_2px_0_var(--ink)] text-ink font-heading text-[0.88rem] font-bold uppercase no-underline shrink-0 [transition:transform_var(--d1)_var(--ease),_box-shadow_var(--d1)_var(--ease),_background-color_var(--d1)_var(--ease)] hover:bg-butter hover:-translate-x-[1px] hover:-translate-y-[1px] hover:[box-shadow:3px_3px_0_var(--ink)]"
            >
              {avatarChar || <Icon name="user" size={16} />}
            </Link>
          )}
        </div>
      </header>
      <Player
        lesson={lesson}
        next={stepSequence(lesson.steps.length)}
        nextLessonId={nextLessonId(id)}
        lessons={lessons}
        signedIn={!!user}
        inviteNotice={inviteNotice}
      />
    </div>
  );
}
