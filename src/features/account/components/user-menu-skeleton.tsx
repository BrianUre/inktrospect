import type { ReactElement } from "react";

function UserMenuSkeleton(): ReactElement {
  return (
    <div
      className="size-9 animate-pulse rounded-full bg-slate-100"
      aria-hidden
    />
  );
}

export { UserMenuSkeleton };
