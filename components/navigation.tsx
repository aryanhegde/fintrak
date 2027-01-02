"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, CalendarClock, LayoutDashboard, Menu, Settings2, Tags } from "lucide-react";
import { NavButton } from "./nav-button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "./ui/sheet";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";
import { HeaderLogo } from "./header-logo";

const routes = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
  { href: "/bills", label: "Bills", icon: CalendarClock },
  { href: "/categories", label: "Categories", icon: Tags },
  { href: "/settings", label: "Settings", icon: Settings2 },
];

export const Navigation = () => {
  const [isOpened, setIsOpened] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
        {routes.map((route) => <NavButton key={route.href} {...route} isActive={pathname === route.href} />)}
      </nav>
      <div className="ml-auto lg:hidden">
        <Sheet open={isOpened} onOpenChange={setIsOpened}>
          <SheetTrigger asChild>
            <Button aria-label="Open navigation menu" variant="ghost" size="icon" className="size-10 rounded-xl text-foreground hover:bg-accent hover:text-primary">
              <Menu aria-hidden="true" className="size-5" strokeWidth={2.2} />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[min(88vw,380px)] border-r-0 bg-background px-5 pb-6 pt-5 shadow-2xl" closeClassName="right-5 top-5 flex size-10 items-center justify-center rounded-xl border border-border bg-white text-muted-foreground opacity-100 hover:bg-accent hover:text-primary">
            <div className="flex min-h-10 items-center pr-12">
              <HeaderLogo />
            </div>
            <SheetTitle className="sr-only">Navigation menu</SheetTitle>
            <SheetDescription className="mt-3 text-sm">Your personal workspace</SheetDescription>
            <div className="my-6 h-px bg-border" />
            <p className="mb-2 px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Workspace</p>
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1.5">
              {routes.map((route) => (
                <Link key={route.href} href={route.href} onClick={() => setIsOpened(false)} aria-current={pathname === route.href ? "page" : undefined}
                  className={cn("group flex min-h-12 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-colors", pathname === route.href ? "bg-accent text-primary shadow-sm ring-1 ring-primary/10" : "text-muted-foreground hover:bg-muted hover:text-foreground")}>
                  <span className={cn("flex size-8 items-center justify-center rounded-lg", pathname === route.href ? "bg-white text-primary" : "bg-muted text-muted-foreground group-hover:text-foreground")}>
                    <route.icon aria-hidden="true" className="size-4" strokeWidth={2} />
                  </span>
                  {route.label}
                  {pathname === route.href && <span className="ml-auto size-1.5 rounded-full bg-primary" aria-hidden="true" />}
                </Link>
              ))}
            </nav>
            <div className="mt-8 rounded-2xl border border-border bg-white p-4">
              <p className="text-xs font-semibold text-foreground">Your finances, in focus</p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">Keep your spending and cashflow organized in one place.</p>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};
