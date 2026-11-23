"use client";

import {
  Lightbulb,
  NotebookPen,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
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
  { href: "/journal", label: "Journal", icon: NotebookPen },
];

interface SiteNavLinksProps {
  /** The current path, to mark its section; `null` marks none. */
  pathname: string | null;
}

/** The nav itself, without reading the URL: the Suspense fallback renders it too. */
function SiteNavLinks({ pathname }: SiteNavLinksProps): ReactElement {
  return (
    <nav aria-label="Main" className="flex items-center gap-1">
      {NAV_LINKS.map(({ href, label, icon: Icon }) => {
        const isActive =
          pathname !== null &&
          (pathname === href || pathname.startsWith(`${href}/`));

        return (
          <Link
            key={href}
            href={href}
            aria-current={isActive ? "page" : undefined}
            className={cn(
              "inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-sm font-medium transition duration-150 focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none active:scale-95",
              isActive
                ? "bg-slate-900/5 text-slate-900"
                : "text-slate-500 hover:bg-slate-900/5 hover:text-slate-900",
            )}
            data-testid={`site-nav-${label.toLowerCase()}`}
          >
            <Icon className="size-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * The app's main sections. Reads the pathname, which on a route with an
 * unknown dynamic param (`/journal/[id]`) only exists at request time, so
 * render it inside a `<Suspense>` with `SiteNavLinks` as the fallback.
 */
function SiteNav(): ReactElement {
  const pathname = usePathname();

  return <SiteNavLinks pathname={pathname} />;
}

export { SiteNav, SiteNavLinks };
