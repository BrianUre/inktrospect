"use client";

import { Lightbulb, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactElement } from "react";

import { cn } from "@/utils/cn";

interface NavLinkInterface {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_LINKS: NavLinkInterface[] = [
  { href: "/prompts", label: "Prompts", icon: Sparkles },
  { href: "/inspo", label: "Inspo", icon: Lightbulb },
];

/** The app's main sections. Labels collapse to icons on narrow screens, where the header is tight. */
function SiteNav(): ReactElement {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="flex items-center gap-1">
      {NAV_LINKS.map(({ href, label, icon: Icon }) => {
        const isActive = pathname === href || pathname.startsWith(`${href}/`);

        return (
          <Link
            key={href}
            href={href}
            aria-label={label}
            aria-current={isActive ? "page" : undefined}
            title={label}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-2.5 text-sm font-medium transition duration-150 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95",
              isActive
                ? "bg-slate-900/5 text-slate-900"
                : "text-slate-500 hover:bg-slate-900/5 hover:text-slate-900",
            )}
            data-testid={`site-nav-${label.toLowerCase()}`}
          >
            <Icon className="size-4" aria-hidden />
            <span className="hidden sm:inline">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export { SiteNav };
