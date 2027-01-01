"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import Link from "next/link";
import { Menu } from "lucide-react";
import { NavButton } from "./nav-button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from "./ui/sheet";
import { Button } from "./ui/button";
import { cn } from "@/lib/utils";

const routes = [
  { href: "/", label: "Overview" },
  { href: "/transactions", label: "Transactions" },
  { href: "/categories", label: "Categories" },
  { href: "/settings", label: "Settings" },
];

export const Navigation = () => {
  const [isOpened, setIsOpened] = useState(false);
  const pathname = usePathname();

  return (
    <>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">
        {routes.map((route) => <NavButton key={route.href} {...route} isActive={pathname === route.href} />)}
      </nav>
      <div className="lg:hidden">
        <Sheet open={isOpened} onOpenChange={setIsOpened}>
          <SheetTrigger asChild>
            <Button aria-label="Open navigation menu" variant="ghost" size="icon" className="size-9">
              <Menu aria-hidden="true" className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="bg-white px-5">
            <SheetTitle className="mt-2 text-xl tracking-tight">fintrak.</SheetTitle>
            <SheetDescription className="mt-1">Your personal workspace</SheetDescription>
            <nav aria-label="Mobile navigation" className="mt-8 flex flex-col gap-2">
              {routes.map((route) => (
                <Link key={route.href} href={route.href} onClick={() => setIsOpened(false)} aria-current={pathname === route.href ? "page" : undefined}
                  className={cn("rounded-xl px-4 py-3 text-sm font-semibold", pathname === route.href ? "bg-accent text-primary" : "text-muted-foreground hover:bg-muted")}>
                  {route.label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </>
  );
};
