import Image from "next/image";
import { cn } from "@/lib/utils";

/**
 * A brand's logo. Falls back to a monogram (initials) when no logo URL is set,
 * so the UI never shows a broken image.
 */
export function BrandLogo({
  name,
  logoUrl,
  size = 48,
  className,
}: {
  name: string;
  logoUrl?: string | null;
  size?: number;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <Image
        src={logoUrl}
        alt={`${name} logo`}
        width={size}
        height={size}
        className={cn(
          "rounded-lg border border-slate-200 bg-white object-contain p-1",
          className
        )}
      />
    );
  }

  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      aria-hidden
      style={{ width: size, height: size }}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg bg-brand-50 font-bold text-brand-700",
        className
      )}
    >
      {initials}
    </div>
  );
}
