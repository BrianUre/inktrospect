"use client";

import { useTransition } from "react";

import { signOut } from "../actions/sign-out";

interface UseSignOutInterface {
  isSigningOut: boolean;
  handleSignOut: () => void;
}

/** Runs the sign-out action and exposes its pending state until the redirect lands. */
function useSignOut(): UseSignOutInterface {
  const [isSigningOut, startSignOut] = useTransition();

  function handleSignOut(): void {
    startSignOut(async () => {
      await signOut();
    });
  }

  return { isSigningOut, handleSignOut };
}

export { useSignOut };
