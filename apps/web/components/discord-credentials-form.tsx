"use client";
import { useTranslate } from "@/components/message";


import { useCallback, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Loader2 } from "lucide-react";

export interface DiscordCredentialsFormProps {
  sessionId?: string;
  className?: string;
}

export function DiscordCredentialsForm({
  sessionId,
  className = "",
}: DiscordCredentialsFormProps) {
  const tr = useTranslate();
  const [value, setValue] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">(
    "idle"
  );
  const [error, setError] = useState<string | null>(null);

  const disabled = useMemo(() => {
    if (!sessionId) return true;
    if (status === "saving" || status === "saved") return true;
    if (value.trim().length === 0) return true;
    return false;
  }, [sessionId, status, value]);

  const submit = useCallback(async () => {
    if (!sessionId) {
      setStatus("error");
      setError(tr("Missing checkout session id. Please refresh the page."));
      return;
    }

    setStatus("saving");
    setError(null);

    try {
      const res = await fetch("/api/save-discord-credentials", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, discord: value }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string };

      if (!res.ok || !json.ok) {
        setStatus("error");
        setError(json.error ?? tr("Could not save your Discord contact."));
        return;
      }

      setStatus("saved");
    } catch {
      setStatus("error");
      setError(tr("Network error. Please try again."));
    }
  }, [tr, sessionId, value]);

  return (
    <div className={`rounded-[12px] border border-ani-line bg-ani-panel p-4 text-sm text-ani-muted ${className}`.trim()}>
      <h4 className="mb-1 font-medium text-ani-text">{tr("Your Discord contact (optional)")}</h4>
      <p className="mb-3">
        {tr("Leave your Discord username so we can reach you faster about refunds or questions.")}
      </p>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={tr("Example: .profun")}
          className="h-10 flex-1 rounded-full border border-ani-control-border bg-ani-canvas px-3 text-sm text-ani-text placeholder:text-ani-muted focus:border-ani-focus focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ani-focus"
          aria-label={tr("Discord username")}
          disabled={status === "saving" || status === "saved"}
        />

        <Button
          type="button"
          variant="cream"
          size="control"
          className="h-11"
          onClick={submit}
          disabled={disabled}
        >
          {status === "saving" ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              {tr("Saving…")}
            </>
          ) : status === "saved" ? (
            <>
              <Check className="mr-2 h-4 w-4" aria-hidden="true" />
              {tr("Saved")}
            </>
          ) : (
            tr("Save")
          )}
        </Button>
      </div>

      {!sessionId ? (
        <p className="mt-2 text-xs text-ani-muted">
          {tr("Note: this field is only available when you arrive from Stripe checkout.")}
        </p>
      ) : null}

      {error ? <p className="mt-2 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

