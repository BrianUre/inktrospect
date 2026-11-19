import type { ReactElement } from "react";

function SignInPanelSkeleton(): ReactElement {
  return (
    <div
      className="h-11 w-full animate-pulse rounded-full bg-slate-100"
      aria-hidden
    />
  );
}

export { SignInPanelSkeleton };
