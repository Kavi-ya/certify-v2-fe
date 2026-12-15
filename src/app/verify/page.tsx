import type { Metadata } from "next";
import VerificationPage from "@/views/VerificationPage";

export const metadata: Metadata = { title: "Verify | Certify" };

export default function Page() {
  return <VerificationPage />;
}
