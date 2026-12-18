"use client";

import { useActionState, type ReactElement } from "react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/ui/submit-button";

import {
  updateProfile,
  type UpdateProfileResult,
} from "../actions/update-profile";
import type { AccountInterface } from "../types/account";
import { DISPLAY_NAME_MAX_LENGTH } from "../utils/profile-input";

interface ProfileFormProps {
  account: AccountInterface;
}

interface ProfileFormStateInterface {
  result: UpdateProfileResult | null;
  displayName: string;
}

async function submitProfile(
  _previous: ProfileFormStateInterface,
  formData: FormData,
): Promise<ProfileFormStateInterface> {
  const submittedDisplayName = String(formData.get("displayName") ?? "");
  const result = await updateProfile(formData);

  if (result.ok) {
    toast.success("Profile saved");
  } else if (result.error.code !== "INVALID_PROFILE_INPUT") {
    toast.error(result.error.message);
  }

  // React resets the form to its default values after the action, so a rejected
  // submit carries what the user typed back in as the new default.
  return {
    result,
    displayName: result.ok ? result.value.displayName : submittedDisplayName,
  };
}

function ProfileForm({ account }: ProfileFormProps): ReactElement {
  const [state, formAction] = useActionState(submitProfile, {
    result: null,
    displayName: account.displayName ?? "",
  });
  const displayNameError =
    state.result !== null && !state.result.ok
      ? (state.result.error.fieldErrors.displayName ?? null)
      : null;

  return (
    <form
      action={formAction}
      className="flex flex-col gap-6"
      data-testid="profile-form"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="displayName">Name</Label>
        <Input
          id="displayName"
          name="displayName"
          defaultValue={state.displayName}
          maxLength={DISPLAY_NAME_MAX_LENGTH}
          autoComplete="name"
          required
          aria-invalid={displayNameError !== null}
          aria-describedby={
            displayNameError === null ? undefined : "displayName-error"
          }
          data-testid="profile-display-name"
        />
        {displayNameError === null ? null : (
          <p id="displayName-error" className="text-sm text-red-600">
            {displayNameError}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={account.email ?? ""}
          readOnly
          aria-describedby="email-hint"
        />
        <p id="email-hint" className="text-xs text-slate-500">
          Your email is the one you signed up with. It can&apos;t be changed
          here.
        </p>
      </div>

      <SubmitButton className="self-start" data-testid="profile-save">
        Save changes
      </SubmitButton>
    </form>
  );
}

export { ProfileForm };
