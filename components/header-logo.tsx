import Image from "next/image";
import Link from "next/link";

export const HeaderLogo = () => (
  <Link href="/" aria-label="Fintrak home" className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
    <Image src="/icon.svg" alt="" width={36} height={36} loading="eager" unoptimized />
    <span className="text-[22px] font-extrabold tracking-[-0.055em]">fintrak<span className="text-primary">.</span></span>
  </Link>
);
