import type { Metadata } from "next";
import { Suspense } from "react";
import IssueBadgePage from "@/views/admin/IssueBadgePage";

export const metadata: Metadata = { title: "Issue Badge | Certify" };

export default function Page() {
  // IssueBadgePage reads the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense>
      <IssueBadgePage />
    </Suspense>
  );
}
