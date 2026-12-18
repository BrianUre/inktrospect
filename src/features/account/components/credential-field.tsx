import type { ReactElement } from "react";

import { Input, type InputProps } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CredentialFieldProps extends Omit<InputProps, "id" | "name"> {
  /** The form field's name, also used as the input's id. */
  name: string;
  label: string;
  /** The field's validation message, or `null` when it's fine. */
  error: string | null;
}

/** A labelled input of the sign-in forms, with its validation message under it. */
function CredentialField({
  name,
  label,
  error,
  ...inputProps
}: CredentialFieldProps): ReactElement {
  const errorId = `${name}-error`;

  return (
    <div className="flex flex-col gap-2 text-left">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        aria-invalid={error !== null}
        aria-describedby={error === null ? undefined : errorId}
        {...inputProps}
      />
      {error === null ? null : (
        <p id={errorId} className="text-sm text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export { CredentialField };
