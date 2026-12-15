import type { Metadata } from "next";
import { Suspense } from "react";
import BadgeVerifyPage from "@/views/BadgeVerifyPage";

export const metadata: Metadata = { title: "Verify Badge | Certify" };

export default function Page() {
  // BadgeVerifyPage reads the query string (useSearchParams), which needs a Suspense boundary.
  return (
    <Suspense>
      <BadgeVerifyPage />
    </Suspense>
  );
}
