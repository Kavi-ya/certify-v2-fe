import type { Metadata } from "next";
import BadgeTemplateUploadPage from "@/views/admin/BadgeTemplateUploadPage";

export const metadata: Metadata = { title: "Upload Badge Template | Certify" };

export default function Page() {
  return <BadgeTemplateUploadPage />;
}
