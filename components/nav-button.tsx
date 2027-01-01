import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = { href: string; label: string; isActive: boolean };

export const NavButton = ({ href, isActive, label }: Props) => (
  <Link
    href={href}
    aria-current={isActive ? "page" : undefined}
    className={cn(
      "inline-flex h-10 items-center rounded-lg px-3.5 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
      isActive ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"
    )}
  >
    {label}
  </Link>
);
