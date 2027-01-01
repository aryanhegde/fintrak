import Link from "next/link";
import { BarChart3 } from "lucide-react";

export const HeaderLogo = () => (
  <Link href="/" aria-label="Fintrak home" className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
    <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-white">
      <BarChart3 className="size-5" strokeWidth={2.2} aria-hidden="true" />
    </span>
    <span className="text-[22px] font-extrabold tracking-[-0.055em]">fintrak<span className="text-primary">.</span></span>
  </Link>
);
