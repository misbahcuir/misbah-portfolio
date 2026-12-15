import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Sign in, dashboard", robots: { index: false, follow: false } };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-dvh place-items-center bg-[linear-gradient(180deg,var(--site-white),var(--brand-soft))] px-5 py-10">
      <LoginForm />
    </main>
  );
}
