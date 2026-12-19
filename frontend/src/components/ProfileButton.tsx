import { ArrowUpRight } from "lucide-react";
import ProfileIcon from "./ProfileIcon";
import SmartLink from "./SmartLink";

/** A pill whose round badge carries the site's mark. Pointing at it spreads the badge's colour over the whole button. */
export default function ProfileButton({ text, link, className = "" }: { text: string; link: string; className?: string }) {
  return (
    <SmartLink
      href={link}
      className={`group btn-step relative isolate inline-flex min-h-14 items-center gap-3 overflow-hidden rounded-full border border-brand bg-snow py-1.5 pl-1.5 pr-6 font-medium text-brand-deep hover:text-white focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${className}`}
    >
      <span className="relative grid size-11 shrink-0 place-items-center text-white">
        <span
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-brand-deep transition-transform duration-500 ease-out group-hover:scale-[14] group-focus-visible:scale-[14] motion-reduce:transition-none"
        />
        <ProfileIcon href={link} className="size-5" />
      </span>
      {text}
      <ArrowUpRight
        aria-hidden
        className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 motion-reduce:transition-none"
      />
    </SmartLink>
  );
}
