import Link from "next/link";
import { cn } from "@/lib/utils";

export function SiteFrame({
  children,
  width = "narrow",
}: {
  children: React.ReactNode;
  width?: "narrow" | "medium" | "wide";
}) {
  const widths = {
    narrow: "max-w-xl",
    medium: "max-w-2xl",
    wide: "max-w-4xl",
  };

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-[#1c1712]/15">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-4 px-4 py-4">
          <Link href="/" className="min-w-0">
            <p className="kicker whitespace-nowrap">Academia Raúl Luna</p>
            <p className="font-heading text-xl leading-none text-[#1c1712] sm:text-2xl">Inteligencia 180</p>
          </Link>
          <p className="shrink-0 text-sm font-medium text-[#5c5146]">Ventas180</p>
        </div>
      </header>
      <main className={cn("mx-auto w-full flex-1 px-4 py-6 sm:py-10", widths[width])}>{children}</main>
      <footer className="px-4 py-6 text-center text-sm text-[#5c5146]">
        Academia Raúl Luna · Ventas180. Cada ficha queda en la hoja de Marco.
      </footer>
    </div>
  );
}
