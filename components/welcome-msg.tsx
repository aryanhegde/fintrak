"use client";

import { useUser } from "@clerk/nextjs";

export const WelcomeMsg = () => {
  const { user } = useUser();
  return (
    <div>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Your finances, in focus</p>
      <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-[36px] sm:leading-tight">Overview</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        Welcome back{user?.firstName ? `, ${user.firstName}` : ""}. Here’s your financial picture.
      </p>
    </div>
  );
};
