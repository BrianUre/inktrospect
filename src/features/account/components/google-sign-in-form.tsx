import type { ReactElement } from "react";

import { SubmitButton } from "@/components/ui/submit-button";

import { signInWithGoogle } from "../actions/sign-in-with-google";
import { GoogleLogo } from "./google-logo";

interface GoogleSignInFormProps {
  next: string;
}

function GoogleSignInForm({ next }: GoogleSignInFormProps): ReactElement {
  return (
    <form action={signInWithGoogle} className="w-full">
      <input type="hidden" name="next" value={next} />
      <SubmitButton
        variant="outline"
        className="h-11 w-full"
        data-testid="sign-in-google"
      >
        <GoogleLogo className="size-4" />
        Continue with Google
      </SubmitButton>
    </form>
  );
}

export { GoogleSignInForm };
