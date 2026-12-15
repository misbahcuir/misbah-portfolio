import type { Metadata, Viewport } from "next";
import Dashboard from "@/components/admin/Dashboard";

export const metadata: Metadata = { title: "Dashboard", robots: { index: false, follow: false } };
// Lets the phone tab bar sit above the home indicator.
export const viewport: Viewport = { viewportFit: "cover" };

export default function AdminPage() {
  return <Dashboard />;
}
