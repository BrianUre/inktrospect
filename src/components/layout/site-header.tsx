import Image from "next/image";
import Link from "next/link";
import type { ReactElement, ReactNode } from "react";

import { SiteNav } from "./site-nav";

interface SiteHeaderProps {
  children?: ReactNode;
}

function SiteHeader({ children }: SiteHeaderProps): ReactElement {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 px-4 py-4">
      <div className="flex items-center gap-2 sm:gap-4">
        <Link
          href="/"
          className="shrink-0 rounded-md focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none"
        >
          <Image
            src="/Inktrospect-font-logo-04.svg"
            alt="Inktrospect"
            width={326}
            height={93}
            // A small vector logo; the image optimizer would only rasterize it.
            unoptimized
            preload
            className="h-8 w-auto sm:h-9"
          />
        </Link>
        <SiteNav />
      </div>
      <div className="flex items-center gap-3">{children}</div>
    </header>
  );
}

export { SiteHeader };
