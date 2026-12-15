import type { Metadata } from "next";
import { Suspense } from "react";
import BulkIssueCertificatesPage from "@/views/admin/BulkIssueCertificatesPage";

export const metadata: Metadata = { title: "Bulk Issue Certificates | Certify" };

export default function Page() {
  // BulkIssueCertificatesPage reads the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense>
      <BulkIssueCertificatesPage />
    </Suspense>
  );
}
