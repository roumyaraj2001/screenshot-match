import { cn } from "@/lib/utils";

export function Spark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path
        fill="currentColor"
        d="M12 0c.8 7.200 4.200 11 12 12-7.800 1-11.200 4.800-12 12-.8-7.200-4.200-11-12-12C7.800 11 11.200 7.200 12 0Z"
      />
    </svg>
  );
}

export function StudioMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("size-9 shrink-0 text-lime", className)}
    >
      <path
        d="M2 11V2h9M21 2h9v9M30 21v9h-9M11 30H2v-9"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.500"
      />
      <circle cx="16" cy="16" r="6" fill="currentColor" />
    </svg>
  );
}

export function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={cn("size-5 shrink-0", className)}>
      <path
        fill="currentColor"
        d="M12.040 2A9.900 9.900 0 0 0 3.500 16.900L2 22l5.250-1.380A9.940 9.940 0 0 0 12.040 22 9.980 9.980 0 0 0 12.040 2Zm0 18.250a8.300 8.300 0 0 1-4.220-1.160l-.3-.18-3.120.82.83-3.040-.2-.31a8.250 8.250 0 1 1 7.010 3.870Zm4.530-6.180c-.25-.12-1.470-.72-1.700-.8-.23-.09-.39-.13-.56.12-.17.25-.64.8-.79.970-.14.17-.29.19-.54.060a6.780 6.780 0 0 1-3.380-2.950c-.25-.44.260-.41.730-1.350.08-.17.040-.31-.02-.44-.06-.12-.56-1.340-.76-1.840-.2-.48-.4-.42-.56-.42h-.48a.920.920 0 0 0-.66.31c-.23.25-.87.85-.87 2.080s.89 2.410 1.010 2.580c.13.17 1.760 2.680 4.260 3.760 1.580.68 2.200.74 2.990.62.480-.07 1.470-.6 1.680-1.180.2-.58.2-1.080.14-1.180-.06-.11-.23-.17-.48-.3Z"
      />
    </svg>
  );
}

export function SectionTag({ children, className }: { children: string; className?: string }) {
  return (
    <p
      className={cn(
        "flex items-center gap-3 font-display text-sm uppercase tracking-wide",
        className,
      )}
    >
      <Spark className="text-lime" />
      {children}
    </p>
  );
}
