import type { Metadata } from "next";
import { Suspense } from "react";
import CertificateListPage from "@/views/admin/CertificateListPage";

export const metadata: Metadata = { title: "Issued Certificates | Certify" };

export default function Page() {
  // CertificateListPage reads the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense>
      <CertificateListPage />
    </Suspense>
  );
}
