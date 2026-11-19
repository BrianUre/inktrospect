"use client";

import type { ReactElement } from "react";
import { useFormStatus } from "react-dom";

import { Button, type ButtonProps } from "./button";

type SubmitButtonProps = Omit<ButtonProps, "type" | "isLoading">;

/** A submit button that shows the spinner while its parent form's action runs. */
function SubmitButton(props: SubmitButtonProps): ReactElement {
  const { pending } = useFormStatus();

  return <Button type="submit" isLoading={pending} {...props} />;
}

export { SubmitButton };
export type { SubmitButtonProps };
