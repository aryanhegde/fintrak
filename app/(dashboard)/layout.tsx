import Header from "@/components/header";
import { QuickAddButton } from "@/components/quick-add-button";
import { SheetProvider } from "@/providers/sheet-provider";

// Every dashboard page renders per-user data behind auth and reads
// useSearchParams in client components; static prerendering is never valid.
export const dynamic = "force-dynamic";

type Props = {
  children: React.ReactNode;
};

const DashboardLayout = ({ children }: Props) => {
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main id="main-content" className="mx-auto w-full max-w-[1320px] px-4 pb-24 pt-8 sm:px-8 lg:px-10 lg:pt-10">{children}</main>
      <SheetProvider />
      <QuickAddButton />
    </div>
  );
};

export default DashboardLayout;
