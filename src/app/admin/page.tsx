import type { Metadata } from "next";
import AdminDashboardPage from "@/views/admin/AdminDashboardPage";

export const metadata: Metadata = { title: "Admin Dashboard | Certify" };

export default function Page() {
  return <AdminDashboardPage />;
}
