import type { ReactNode } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function AdminLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
