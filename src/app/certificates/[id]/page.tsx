import type { Metadata } from "next";
import PreviewPage from "@/views/PreviewPage";

export const metadata: Metadata = { title: "Certificate Preview | Certify" };

export default function Page() {
  return <PreviewPage />;
}
