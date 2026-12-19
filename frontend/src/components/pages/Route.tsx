import type { ReactNode } from "react";

/** A vertical line that fills with colour as its list is read (scripts/motion.ts). */
export default function Route({ children }: { children: ReactNode }) {
  return (
    <div data-route className="relative pl-8 sm:pl-14">
      <span aria-hidden className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-line sm:left-[7px]" />
      <span aria-hidden data-fill style={{ transformOrigin: "50% 0%" }} className="absolute bottom-0 left-[5px] top-3 w-0.5 bg-brand sm:left-[7px]" />
      {children}
    </div>
  );
}
