import type { ReactNode } from "react";

/** The dashboard keeps the plain text face for its headings. */
export default function AdminLayout({ children }: { children: ReactNode }) {
  return <div className="dash contents">{children}</div>;
}
