import Image from "next/image";
import Link from "next/link";
import { Suspense, type ReactElement, type ReactNode } from "react";

import { MobileMenu } from "./mobile-menu";
import { SiteNav, SiteNavLinks } from "./site-nav";

interface SiteHeaderProps {
  /** Inline controls, shown from `sm` up. */
  children?: ReactNode;
  /** The same controls as `MobileMenuSection`s, shown behind the burger below `sm`. */
  menu?: ReactNode;
}

/**
 * Below `sm` the header is a three-column grid: the nav sits in the middle column so it
 * stays centered whether or not the burger is there. From `sm` up it is logo + nav on the
 * left and the controls on the right.
 */
function SiteHeader({ children, menu }: SiteHeaderProps): ReactElement {
  return (
    <header className="mx-auto grid w-full max-w-5xl grid-cols-[1fr_auto_1fr] items-center gap-2 px-4 py-4 sm:flex sm:justify-between">
      <div className="col-start-2 flex items-center gap-4">
        <Link
          href="/"
          className="hidden shrink-0 rounded-md focus-visible:ring-2 focus-visible:ring-slate-400 focus-visible:outline-none sm:block"
        >
          <Image
            src="/Inktrospect-font-logo-04.svg"
            alt="Inktrospect"
            width={326}
            height={93}
            // A small vector logo; the image optimizer would only rasterize it.
            unoptimized
            preload
            className="h-9 w-auto"
          />
        </Link>
        <Suspense fallback={<SiteNavLinks pathname={null} />}>
          <SiteNav />
        </Suspense>
      </div>
      <div className="col-start-3 flex min-h-9 items-center justify-end">
        <div className="hidden items-center gap-3 sm:flex">{children}</div>
        {menu === undefined ? null : <MobileMenu>{menu}</MobileMenu>}
      </div>
    </header>
  );
}

export { SiteHeader };
