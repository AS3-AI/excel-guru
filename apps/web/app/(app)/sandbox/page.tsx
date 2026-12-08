import type { Metadata } from "next";
import Link from "next/link";
import { Grid } from "@/components/grid/Grid";
import { Icon } from "@/components/icons";
import { LESSONS_HREF, MODULES_HREF } from "@/lib/nav-links";
import { createClient } from "@/lib/supabase/server";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "Sandbox",
  description: "Practice spreadsheet formulas freely in the Excel Eazy sandbox.",
  robots: { index: false },
};

export default async function SandboxPage() {
  const session = await createClient();
  const {
    data: { user },
  } = session ? await session.auth.getUser() : { data: { user: null } };

  return (
    <>
      <SiteHeader signedIn={!!user} />
      <main
        className="wrap"
        id="main"
        style={{ paddingTop: "var(--s7)", paddingBottom: "var(--s8)" }}
      >
        <div className="flex flex-wrap items-end justify-between gap-s4 mb-s5">
          <div>
            <p className="eyebrow">
              <span className="ref">A1</span>Sandbox
            </p>
            <h1>Free practice sheet</h1>
            <p className="lead mb-0">
              Type 1, 2 and 3 into the shaded cells, then <code className="chip">=SUM(A1:A3)</code>{" "}
              into the dashed cell.
            </p>
          </div>
          <div className="flex flex-wrap gap-s3">
            <Link className="btn" href={LESSONS_HREF}>
              Try guided lessons <Icon name="arrowRight" size={16} />
            </Link>
            <Link className="btn btn-quiet" href={MODULES_HREF}>
              Browse curriculum
            </Link>
          </div>
        </div>
        <Grid grid={[]} highlightCells={["A1:A3"]} targetCell="B1" />
      </main>
      <SiteFooter />
    </>
  );
}
