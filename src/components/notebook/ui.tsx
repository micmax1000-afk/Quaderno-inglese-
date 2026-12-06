import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/utils";

export function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-rule bg-card px-4 py-4 shadow-sm", className)}>
      {children}
    </section>
  );
}

export function PrimaryButton({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-pen px-5 text-base font-semibold text-card disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function QuietButton({
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full border border-rule bg-card px-4 text-sm font-semibold text-ink disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

export function Chip({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "h-10 shrink-0 rounded-full border px-3 text-sm font-semibold",
        active ? "border-ink bg-ink text-card" : "border-rule bg-card text-ink",
      )}
    >
      {children}
    </button>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="text-xs font-semibold tracking-wide text-muted uppercase">{children}</span>;
}
