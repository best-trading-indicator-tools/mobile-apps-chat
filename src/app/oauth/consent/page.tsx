import { Suspense } from "react";
import { WorkspaceConsent } from "@/components/WorkspaceConsent";
import "../../workspace/workspace.css";
export const metadata = {
  title: "Connect your assistant",
  robots: { index: false, follow: false },
};
export default function Page() {
  return (
    <Suspense fallback={<p>Loading…</p>}>
      <WorkspaceConsent />
    </Suspense>
  );
}
