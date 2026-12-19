import Link from "next/link";
import type { ComponentProps } from "react";

/** A phone number as a link that starts a call. */
export const telLink = (phone: string) => `tel:${phone.replace(/[^+\d]/g, "")}`;

/** A link whose address comes from the dashboard: site pages open in place, other websites in a new tab. */
export default function SmartLink({ href, ...rest }: Omit<ComponentProps<"a">, "href"> & { href: string }) {
  if (href.startsWith("/") && !/\.\w+$/.test(href)) return <Link href={href} {...rest} />;
  const outside = /^https?:/i.test(href);
  return <a href={href} {...(outside ? { target: "_blank", rel: "noopener noreferrer" } : {})} {...rest} />;
}
