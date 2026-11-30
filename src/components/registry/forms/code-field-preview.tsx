"use client";

import { MessageSquareText } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  CodeField,
  CodeFieldCell,
  CodeFieldControl,
  CodeFieldDescription,
  CodeFieldError,
  CodeFieldGroup,
  CodeFieldLabel,
  CodeFieldSeparator,
  CodeFieldStatus,
  type CodeFieldVariant,
} from "@/components/ui/uai/code-field";

export type CodeFieldPreviewState = "idle" | "verifying" | "invalid" | "verified";

// Stands in for the text message and the server check; your app owns both.
const SENT_CODE = "482913";

export function CodeFieldPreview({
  variant = "cells",
  state = "idle",
}: {
  variant?: CodeFieldVariant;
  state?: CodeFieldPreviewState;
}) {
  const [code, setCode] = useState(state === "idle" || state === "invalid" ? "" : SENT_CODE);
  const [status, setStatus] = useState(state);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const verify = (candidate: string) => {
    setStatus("verifying");
    timer.current = window.setTimeout(() => {
      if (candidate === SENT_CODE) {
        setStatus("verified");
        return;
      }
      setStatus("invalid");
      setCode("");
    }, 700);
  };

  return (
    <div className="grid justify-items-center gap-5">
      <CodeField
        variant={variant}
        length={6}
        value={code}
        onValueChange={(next) => {
          setCode(next);
          if (status === "invalid") setStatus("idle");
        }}
        onComplete={verify}
        invalid={status === "invalid"}
        busy={status === "verifying"}
        success={status === "verified"}
      >
        <CodeFieldLabel>Verification code</CodeFieldLabel>
        <CodeFieldControl name="code">
          {variant === "segmented" ? (
            <>
              <CodeFieldGroup>
                {[0, 1, 2].map((index) => (
                  <CodeFieldCell key={index} index={index} />
                ))}
              </CodeFieldGroup>
              <CodeFieldSeparator />
              <CodeFieldGroup>
                {[3, 4, 5].map((index) => (
                  <CodeFieldCell key={index} index={index} />
                ))}
              </CodeFieldGroup>
            </>
          ) : (
            <CodeFieldGroup>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <CodeFieldCell key={index} index={index} />
              ))}
            </CodeFieldGroup>
          )}
        </CodeFieldControl>
        <CodeFieldDescription>
          Sent by text to (31) 9••••-4821. It expires in 10 minutes.
        </CodeFieldDescription>
        <CodeFieldError>
          That code doesn’t match. Check the latest text and try again.
        </CodeFieldError>
        <CodeFieldStatus>
          {status === "verifying"
            ? "Checking code…"
            : status === "verified"
              ? "Phone verified"
              : null}
        </CodeFieldStatus>
      </CodeField>
      <Button
        type="button"
        variant="secondary"
        disabled={status === "verifying" || status === "verified"}
        onClick={() => {
          setCode(SENT_CODE);
          verify(SENT_CODE);
        }}
        className="h-7 cursor-pointer gap-1.5 rounded-full border-0 px-3 text-[12.5px] font-medium transition-[background-color,scale] duration-140 ease-out-quint hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring enabled:active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 has-[>svg]:px-3 [&_svg:not([class*='size-'])]:size-3.5"
      >
        <MessageSquareText aria-hidden="true" />
        Fill from text message
      </Button>
    </div>
  );
}
