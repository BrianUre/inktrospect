"use client";

import { useEffect, useState } from "react";

import { canUsePasskeys } from "../crypto/passkey";

/** Whether to offer passkeys: `null` until the browser has answered, so nothing flickers in and out. */
function usePasskeySupport(): boolean | null {
  const [isSupported, setIsSupported] = useState<boolean | null>(null);

  useEffect(() => {
    let isCurrent = true;

    async function check(): Promise<void> {
      const supported = await canUsePasskeys();

      if (isCurrent) {
        setIsSupported(supported);
      }
    }

    void check();

    return () => {
      isCurrent = false;
    };
  }, []);

  return isSupported;
}

export { usePasskeySupport };
