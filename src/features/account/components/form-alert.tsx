import { CircleAlert } from "lucide-react";
import type { ReactElement } from "react";

interface FormAlertProps {
  message: string;
  "data-testid"?: string;
}

/** An error that concerns a whole form or page, above its fields. */
function FormAlert({
  message,
  "data-testid": testId,
}: FormAlertProps): ReactElement {
  return (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-xl bg-red-50 px-3 py-2 text-left text-sm text-red-700"
      data-testid={testId}
    >
      <CircleAlert className="size-4 shrink-0" aria-hidden />
      {message}
    </p>
  );
}

export { FormAlert };
