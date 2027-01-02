import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

function CalendarArt() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 280"
      className="w-52 sm:w-full sm:max-w-[400px]"
    >
      <defs>
        <linearGradient id="bill-cover" x2="1" y2="1">
          <stop stopColor="#388668" />
          <stop offset="1" stopColor="#12523f" />
        </linearGradient>
        <filter id="bill-shadow" x="-45%" y="-45%" width="190%" height="210%">
          <feDropShadow
            dx="0"
            dy="12"
            stdDeviation="10"
            floodColor="#174b37"
            floodOpacity=".16"
          />
        </filter>
      </defs>
      <g fill="none" stroke="#b7d9c8">
        <ellipse
          cx="210"
          cy="144"
          rx="176"
          ry="73"
          transform="rotate(-18 210 144)"
          strokeDasharray="4 6"
        />
        <circle cx="210" cy="140" r="126" opacity=".6" />
      </g>
      <g fill="#d0a04a">
        <path d="M76 91q2 14 14 16-12 2-14 16-2-14-14-16 12-2 14-16M337 52q1 10 10 12-9 1-10 12-2-11-11-12 9-2 11-12" />
        <circle cx="348" cy="157" r="3" />
      </g>
      <g filter="url(#bill-shadow)" transform="rotate(-8 205 141)">
        <rect x="108" y="62" width="192" height="166" rx="21" fill="#bbd6c8" />
        <rect x="108" y="57" width="192" height="166" rx="21" fill="#e1efe7" />
        <rect x="108" y="52" width="192" height="166" rx="21" fill="white" />
        <path
          d="M108 98V73q0-21 21-21h150q21 0 21 21v25Z"
          fill="url(#bill-cover)"
        />
        {[150, 258].map((x) => (
          <g key={x}>
            <circle cx={x} cy="70" r="8" fill="#144735" />
            <rect
              x={x - 4}
              y="39"
              width="8"
              height="34"
              rx="4"
              fill="#eff7f2"
              stroke="#95b8a6"
            />
          </g>
        ))}
        {Array.from({ length: 15 }, (_, i) => (
          <rect
            key={i}
            x={129 + (i % 5) * 32}
            y={115 + Math.floor(i / 5) * 31}
            width="21"
            height="18"
            rx="5"
            fill={i === 7 ? "#4b9b79" : "#e5f0eb"}
          />
        ))}
      </g>
      <g filter="url(#bill-shadow)">
        <circle
          cx="292"
          cy="198"
          r="39"
          fill="#196448"
          stroke="white"
          strokeWidth="6"
        />
        <path
          d="m276 198 11 11 21-23"
          fill="none"
          stroke="white"
          strokeWidth="6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function BillWelcome({ onAdd }: { onAdd: () => void }) {
  return (
    <section className="relative isolate flex flex-col-reverse items-center justify-between overflow-hidden rounded-3xl border border-[#d5e6dc] bg-gradient-to-br from-white via-[#f2faf5] to-[#dcefe5] px-6 pb-8 text-center sm:flex-row sm:px-10 sm:py-7 sm:text-left lg:px-16 lg:py-10">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 opacity-30 [background-image:radial-gradient(#81ae98_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(90deg,transparent_40%,black)]"
      />
      <div className="max-w-md">
        <h2 className="text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">
          Schedule your first bill
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-6 text-[#4e665b] sm:text-[15px]">
          Choose how often it repeats. On the due date, you’ll get a draft to
          review before it counts as spending.
        </p>
        <Button
          className="mt-6 h-11 w-full gap-2 rounded-xl px-5 shadow-sm sm:w-auto"
          onClick={onAdd}
        >
          <Plus aria-hidden="true" className="size-4" />
          Add bill
        </Button>
      </div>
      <div className="flex justify-center sm:w-[43%]">
        <CalendarArt />
      </div>
    </section>
  );
}
