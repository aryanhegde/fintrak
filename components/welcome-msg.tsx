"use client";

import { useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";

export const WelcomeMsg = () => {
  const { user } = useUser();
  const [greeting, setGreeting] = useState("Welcome back");
  useEffect(() => {
    const hour = new Date().getHours();
    setGreeting(
      hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening"
    );
  }, []);
  return (
    <h1 className="min-w-0 break-words text-2xl font-semibold tracking-[-0.045em] sm:text-[32px] sm:leading-tight">
      {greeting}
      {user?.firstName && ", " + user.firstName}
    </h1>
  );
};
