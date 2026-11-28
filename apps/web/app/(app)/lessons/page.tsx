import { redirect } from "next/navigation";
import { getOrder } from "@/lib/lessons";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export default async function LessonsEntryPage() {
  const order = getOrder();
  const firstLesson = order[0] ?? "intro";

  const session = await createClient();
  const {
    data: { user },
  } = session ? await session.auth.getUser() : { data: { user: null } };

  if (!user) {
    redirect(`/lesson/${firstLesson}`);
  }

  const admin = createAdminClient();
  if (!admin) {
    redirect(`/lesson/${firstLesson}`);
  }

  const { data: progressRows } = await admin
    .from("lesson_progress")
    .select("lesson_id")
    .eq("user_id", user.id);

  const completed = new Set((progressRows ?? []).map((row) => row.lesson_id));
  const nextLesson = order.find((id) => !completed.has(id)) ?? firstLesson;
  redirect(`/lesson/${nextLesson}`);
}
