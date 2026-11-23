"use client";

import { useId, useState, type FormEvent, type ReactElement } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  checkNewPassphrase,
  PASSPHRASE_MIN_LENGTH,
  type PassphraseProblemInterface,
} from "../utils/new-passphrase";

interface PassphraseFormProps {
  submitLabel: string;
  onSubmit: (passphrase: string) => Promise<void>;
}

/** Chooses a new passphrase: typed twice, at least 12 characters. */
function PassphraseForm({
  submitLabel,
  onSubmit,
}: PassphraseFormProps): ReactElement {
  const id = useId();
  const [passphrase, setPassphrase] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [problem, setProblem] = useState<PassphraseProblemInterface | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    const checked = checkNewPassphrase({ passphrase, confirmation });

    if (!checked.ok) {
      setProblem(checked.error);
      return;
    }

    setProblem(null);
    setIsSubmitting(true);
    await onSubmit(checked.value);
    setIsSubmitting(false);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-passphrase`}>Passphrase</Label>
        <Input
          id={`${id}-passphrase`}
          type="password"
          autoComplete="new-password"
          value={passphrase}
          onChange={(event) => setPassphrase(event.target.value)}
          aria-invalid={problem?.field === "passphrase"}
          aria-describedby={`${id}-passphrase-hint`}
          data-testid="new-passphrase"
        />
        <p
          id={`${id}-passphrase-hint`}
          className={
            problem?.field === "passphrase"
              ? "text-sm text-red-600"
              : "text-sm text-slate-500"
          }
          role={problem?.field === "passphrase" ? "alert" : undefined}
        >
          {problem?.field === "passphrase"
            ? problem.message
            : `At least ${PASSPHRASE_MIN_LENGTH} characters. A few unrelated words make a strong, memorable one.`}
        </p>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${id}-confirmation`}>Type it again</Label>
        <Input
          id={`${id}-confirmation`}
          type="password"
          autoComplete="new-password"
          value={confirmation}
          onChange={(event) => setConfirmation(event.target.value)}
          aria-invalid={problem?.field === "confirmation"}
          data-testid="new-passphrase-confirmation"
        />
        {problem?.field === "confirmation" ? (
          <p className="text-sm text-red-600" role="alert">
            {problem.message}
          </p>
        ) : null}
      </div>
      <Button
        type="submit"
        isLoading={isSubmitting}
        className="self-start"
        data-testid="new-passphrase-submit"
      >
        {submitLabel}
      </Button>
    </form>
  );
}

export { PassphraseForm };
