import type { Metadata } from "next";
import { Suspense } from "react";
import IssueCertificatePage from "@/views/admin/IssueCertificatePage";

export const metadata: Metadata = { title: "Issue Certificate | Certify" };

export default function Page() {
  // IssueCertificatePage reads the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense>
      <IssueCertificatePage />
    </Suspense>
  );
}
