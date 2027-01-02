import { ClerkLoaded, ClerkLoading, UserButton } from "@clerk/nextjs";
import { HeaderLogo } from "./header-logo";
import { Navigation } from "./navigation";

const Header = () => (
  <header className="border-b border-border bg-white">
    <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:rounded-lg focus:bg-primary focus:p-3 focus:text-white">
      Skip to content
    </a>
    <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between gap-4 px-4 sm:px-8 lg:px-10">
      <div className="flex flex-1 items-center gap-3 lg:gap-14">
        <HeaderLogo />
        <Navigation />
      </div>
      <div className="flex items-center gap-4">
        <span className="hidden border-r border-border pr-5 text-xs font-medium text-muted-foreground sm:block">Personal workspace</span>
        <div className="flex size-9 items-center justify-center rounded-full bg-secondary">
          <ClerkLoaded><UserButton /></ClerkLoaded>
          <ClerkLoading><span className="size-8 animate-pulse rounded-full bg-muted" aria-label="Loading profile" /></ClerkLoading>
        </div>
      </div>
    </div>
  </header>
);

export default Header;
