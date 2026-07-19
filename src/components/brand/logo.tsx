import { cn } from "@/lib/utils";

/**
 * DigiVelo mark — a minimalist "V" cut from a rounded square, formed by two
 * gradient strokes converging to a point (velocity / verification motif).
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("size-8", className)}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dv-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop stopColor="hsl(var(--grad-from))" />
          <stop offset="0.5" stopColor="hsl(var(--grad-via))" />
          <stop offset="1" stopColor="hsl(var(--grad-to))" />
        </linearGradient>
      </defs>
      <rect
        x="1.5"
        y="1.5"
        width="37"
        height="37"
        rx="11"
        stroke="url(#dv-grad)"
        strokeWidth="2.5"
        strokeOpacity="0.35"
      />
      <path
        d="M11 12L20 28L29 12"
        stroke="url(#dv-grad)"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="28" r="2.4" fill="hsl(var(--grad-to))" />
    </svg>
  );
}

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark />
      {showText && (
        <span className="text-lg font-bold tracking-tight">
          Digi<span className="text-gradient">Velo</span>
        </span>
      )}
    </span>
  );
}
