import { cn } from "@/lib/utils";

/** Centres content and applies the site's max width and horizontal padding. */
export function Container({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mx-auto w-full max-w-content px-4 sm:px-6", className)}>
      {children}
    </div>
  );
}
