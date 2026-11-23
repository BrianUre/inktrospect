"use client";

import { Check, Copy, Download } from "lucide-react";
import { useState, type ReactElement } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

const DOWNLOAD_FILE_NAME = "inktrospect-recovery-key.txt";

interface RecoveryKeyPanelProps {
  recoveryKey: string;
  isConfirmed: boolean;
  onConfirmedChange: (isConfirmed: boolean) => void;
}

/** Shows a new recovery key once, with ways to keep it, and asks the user to confirm they did. */
function RecoveryKeyPanel({
  recoveryKey,
  isConfirmed,
  onConfirmedChange,
}: RecoveryKeyPanelProps): ReactElement {
  const [hasCopied, setHasCopied] = useState(false);

  async function handleCopy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(recoveryKey);
      setHasCopied(true);
    } catch {
      toast.error("Couldn't copy. Select the key and copy it yourself.");
    }
  }

  function handleDownload(): void {
    const text = [
      "Inktrospect journal recovery key",
      "",
      recoveryKey,
      "",
      "This key unlocks your journal if you lose your passkeys and passphrase.",
      "Keep it somewhere safe and private. Nobody, including Inktrospect, can recover your journal without it.",
      "",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = DOWNLOAD_FILE_NAME;
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex flex-col gap-4" data-testid="recovery-key-panel">
      <p
        className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-5 text-center font-mono text-lg font-semibold tracking-wider break-all text-slate-900 select-all sm:text-xl"
        data-testid="recovery-key"
      >
        {recoveryKey}
      </p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button variant="outline" onClick={handleCopy}>
          {hasCopied ? (
            <Check className="size-4" aria-hidden />
          ) : (
            <Copy className="size-4" aria-hidden />
          )}
          {hasCopied ? "Copied" : "Copy"}
        </Button>
        <Button variant="outline" onClick={handleDownload}>
          <Download className="size-4" aria-hidden />
          Download
        </Button>
      </div>
      <label className="flex cursor-pointer items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        <input
          type="checkbox"
          checked={isConfirmed}
          onChange={(event) => onConfirmedChange(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 cursor-pointer accent-slate-900"
          data-testid="recovery-key-confirm"
        />
        <span>
          I&apos;ve saved my recovery key somewhere safe. I understand that
          without it, nobody can get my journal back if I lose my other ways in.
        </span>
      </label>
    </div>
  );
}

export { RecoveryKeyPanel };
