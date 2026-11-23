"use client";

import { usePathname, useSearchParams } from "next/navigation";

/** The sign-in page's URL, carrying the current URL so sign-in returns here. */
function useSignInHref(): string {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = searchParams.toString();
  const currentPath = query === "" ? pathname : `${pathname}?${query}`;

  return `/sign-in?${new URLSearchParams({ next: currentPath }).toString()}`;
}

export { useSignInHref };
