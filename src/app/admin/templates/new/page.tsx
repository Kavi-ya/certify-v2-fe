import type { Metadata } from "next";
import TemplateUploadPage from "@/views/admin/TemplateUploadPage";

export const metadata: Metadata = { title: "Upload Template | Certify" };

export default function Page() {
  return <TemplateUploadPage />;
}
