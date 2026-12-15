import type { Metadata } from "next";
import TemplateLibraryPage from "@/views/admin/TemplateLibraryPage";

export const metadata: Metadata = { title: "Certificate Templates | Certify" };

export default function Page() {
  return <TemplateLibraryPage kind="certificate" />;
}
