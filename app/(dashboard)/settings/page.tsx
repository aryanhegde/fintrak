"use client";

import { UserProfile } from "@clerk/nextjs";
import { ArrowUpRight, Landmark, ShieldCheck, Tags } from "lucide-react";
import Link from "next/link";

const workspaceLinks = [
  {
    href: "/accounts",
    title: "Accounts",
    description: "Manage the accounts you use to track your money.",
    icon: Landmark,
  },
  {
    href: "/categories",
    title: "Categories",
    description: "Organize transactions in a way that works for you.",
    icon: Tags,
  },
];

const SettingsPage = () => {
  return (
    <div className="w-full space-y-7 pb-8">
      <div>
        <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-primary">
          Your account, your way
        </p>
        <h1 className="text-3xl font-semibold tracking-[-0.045em] sm:text-[36px] sm:leading-tight">
          Settings
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Manage your personal details, account security, and financial workspace.
        </p>
      </div>

      <div className="space-y-7 border-t border-border pt-6">
        <section
          aria-labelledby="profile-settings-title"
          className="overflow-hidden rounded-2xl border border-border bg-white"
        >
          <div className="flex items-start gap-3 border-b border-border/70 px-5 py-5 sm:px-6">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
              <ShieldCheck className="size-5" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div>
              <h2 id="profile-settings-title" className="text-base font-semibold tracking-tight">
                Profile &amp; security
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Keep your details up to date and manage how you sign in.
              </p>
            </div>
          </div>

          <div className="min-w-0 overflow-x-auto">
            <UserProfile
              routing="hash"
              appearance={{
                variables: {
                  colorPrimary: "hsl(158 54% 24%)",
                  colorForeground: "hsl(160 14% 14%)",
                  colorMutedForeground: "hsl(145 5% 44%)",
                  colorBackground: "#ffffff",
                  borderRadius: "0.75rem",
                  fontFamily: "var(--font-manrope), sans-serif",
                },
                elements: {
                  rootBox: "w-full min-w-0",
                  cardBox: "w-full max-w-none rounded-none border-0 shadow-none",
                  navbar: "bg-muted/50 border-border/70",
                  navbarButton: "rounded-lg text-muted-foreground hover:bg-accent hover:text-primary data-[active=true]:bg-accent data-[active=true]:text-primary",
                  navbarButtonText: "font-medium text-sm",
                  pageScrollBox: "bg-white",
                  headerTitle: "text-xl font-semibold tracking-tight text-foreground",
                  headerSubtitle: "text-sm text-muted-foreground",
                  profileSectionTitleText: "text-sm font-semibold text-foreground",
                  profileSectionPrimaryButton: "text-primary hover:bg-accent",
                  formFieldLabel: "text-sm font-medium text-foreground",
                  formFieldInput: "rounded-xl border-input shadow-none focus:ring-primary/20",
                  formButtonPrimary: "rounded-xl bg-primary text-white shadow-none hover:bg-primary/90",
                },
              }}
            />
          </div>
        </section>

        <section aria-labelledby="workspace-settings-title" className="grid gap-5 lg:grid-cols-[240px_1fr] lg:gap-8">
          <div className="lg:pt-2">
            <h2 id="workspace-settings-title" className="text-base font-semibold tracking-tight">
              Financial workspace
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              Keep the building blocks of your finances organized.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
            {workspaceLinks.map(({ href, title, description, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                className="group min-w-0 rounded-2xl border border-border bg-white p-5 transition-colors hover:border-primary/30 hover:bg-accent/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <div className="flex items-center justify-between gap-3">
                  <span className="flex size-9 items-center justify-center rounded-xl bg-muted text-primary">
                    <Icon className="size-[18px]" strokeWidth={1.5} aria-hidden="true" />
                  </span>
                  <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" aria-hidden="true" />
                </div>
                <h3 className="mt-4 text-sm font-semibold">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

export default SettingsPage;
