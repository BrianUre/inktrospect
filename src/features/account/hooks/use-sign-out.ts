"use client";

import { useTransition } from "react";

import { signOut } from "../actions/sign-out";
import { DEFAULT_REDIRECT_PATH } from "../utils/redirect-path";

interface UseSignOutInterface {
  isSigningOut: boolean;
  handleSignOut: () => void;
}

/**
 * Runs the sign-out action, then reloads into the app. A full page load, not a
 * client-side navigation, so in-memory secrets (an unlocked journal key) are
 * gone for whoever uses this browser next. Pending until the page unloads.
 */
function useSignOut(): UseSignOutInterface {
  const [isSigningOut, startSignOut] = useTransition();

  function handleSignOut(): void {
    startSignOut(async () => {
      await signOut();
      window.location.assign(DEFAULT_REDIRECT_PATH);
    });
  }

  return { isSigningOut, handleSignOut };
}

export { useSignOut };
