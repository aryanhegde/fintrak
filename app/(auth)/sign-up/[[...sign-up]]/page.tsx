import { ClerkLoaded, ClerkLoading, SignUp } from "@clerk/nextjs";
import { Loader2 } from "lucide-react";
import { AuthLayout } from "@/components/auth-layout";

export default function Page() {
  return (
    <AuthLayout>
      <ClerkLoaded>
        <SignUp
          path="/sign-up"
          appearance={{
            elements: {
              rootBox: "w-full",
              cardBox: "w-full shadow-none",
              card: "w-full rounded-2xl border border-[#e7eae4] bg-white p-2 shadow-[0_16px_48px_-28px_rgba(27,52,37,0.22)] sm:p-4",
              headerTitle: "text-[#202820] text-2xl font-semibold tracking-[-0.03em]",
              headerSubtitle: "text-[#737b73]",
              socialButtonsBlockButton: "h-11 rounded-xl border-[#e3e7e0] text-[#303830] hover:bg-[#f7f8f5]",
              formFieldLabel: "text-sm font-medium text-[#364036]",
              formFieldInput: "h-11 rounded-xl border-[#e0e5dd] bg-white focus:border-[#387b5a] focus:ring-[#387b5a]",
              formButtonPrimary: "h-11 rounded-xl bg-[#216347] text-sm font-semibold shadow-none hover:bg-[#194d37]",
              footerActionLink: "font-semibold text-[#216347] hover:text-[#174d3b]",
              identityPreviewText: "text-[#303830]",
            },
            variables: {
              colorPrimary: "#216347",
              colorForeground: "#202820",
              colorMutedForeground: "#737b73",
              borderRadius: "0.75rem",
            },
          }}
        />
      </ClerkLoaded>
      <ClerkLoading>
        <div className="flex min-h-72 items-center justify-center rounded-2xl border border-[#e7eae4] bg-white">
          <Loader2 className="size-5 animate-spin text-[#216347]" aria-label="Loading sign up" />
        </div>
      </ClerkLoading>
    </AuthLayout>
  );
}
