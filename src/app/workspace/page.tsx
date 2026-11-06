import { Suspense } from "react";
import { Workspace } from "@/components/Workspace";
import { PERSONA_ROSTER } from "@/lib/founders";
import "./workspace.css";
export const metadata = {
  title: "My workspace",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <Suspense fallback={<p>Loading your workspace…</p>}>
      <Workspace
        mentors={PERSONA_ROSTER.map(({ slug, name }) => ({ slug, name }))}
      />
    </Suspense>
  );
}
