import type { ReactNode } from "react";
import { ArrowUpRight, BarChart3, CircleDollarSign, ShieldCheck } from "lucide-react";
import { HeaderLogo } from "@/components/header-logo";

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[#f7f8f5] lg:grid lg:grid-cols-[minmax(480px,0.94fr)_1.06fr]">
      <section className="relative flex min-h-screen flex-col px-6 py-7 sm:px-10 lg:px-14 xl:px-20">
        <HeaderLogo />
        <div className="flex flex-1 items-center justify-center py-12">
          <div className="w-full max-w-[400px]">{children}</div>
        </div>
        <p className="text-center text-xs text-[#858b84] lg:text-left">
          © {new Date().getFullYear()} Fintrak. Your money, in perspective.
        </p>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#174d3b] px-12 py-14 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-44 size-[560px] rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 size-[390px] rounded-full border border-white/10" />
        <div aria-hidden="true" className="pointer-events-none absolute -bottom-64 -left-48 size-[590px] rounded-full bg-[#89b99a]/10 blur-3xl" />

        <div className="relative flex items-center gap-2 text-sm font-medium text-white/70">
          <span className="flex size-8 items-center justify-center rounded-xl bg-white/10 text-[#c9e2ce]"><BarChart3 className="size-4" /></span>
          Personal finance, made clearer
        </div>

        <div className="relative mx-auto w-full max-w-[570px] py-16">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.06] px-3.5 py-2 text-xs font-medium tracking-wide text-[#d4e7d7]">
            <span className="size-1.5 rounded-full bg-[#a6d6b1]" />
            A better view of your finances
          </div>
          <h2 className="max-w-[540px] text-balance text-5xl font-semibold leading-[1.1] tracking-[-0.045em] xl:text-[58px]">
            Feel good about where your money goes.
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">
            Bring your accounts and everyday spending into one clear, thoughtful dashboard.
          </p>

          <div className="mt-12 grid max-w-lg grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs text-white/60"><CircleDollarSign className="size-4 text-[#b8d8bd]" /> Know your cash flow</div>
              <div className="mt-4 flex h-10 items-end gap-1.5" aria-hidden="true">
                {[35, 50, 42, 70, 56, 82, 67, 92, 72, 100, 78, 88].map((height, index) => (
                  <span key={index} className="flex-1 rounded-t-sm bg-[#a7d2ae]/70" style={{ height: `${height}%` }} />
                ))}
              </div>
            </div>
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.07] p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs text-white/60"><ShieldCheck className="size-4 text-[#b8d8bd]" /> Built for peace of mind</div>
              <div className="mt-5 flex items-center justify-between text-sm font-medium text-white/90">
                Thoughtful by design <ArrowUpRight className="size-4 text-[#b8d8bd]" />
              </div>
            </div>
          </div>
        </div>

        <div className="relative flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/45">
          <span>See the whole picture.</span>
          <span>Simple. Secure. Yours.</span>
        </div>
      </aside>
    </main>
  );
}
