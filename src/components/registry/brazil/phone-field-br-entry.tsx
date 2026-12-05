"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  PHONE_FIELD_BR_VARIANTS,
  type PhoneFieldBrVariant,
} from "@/components/ui/uai/phone-field-br";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { PhoneFieldBrPreview } from "./phone-field-br-preview";

const SCENARIOS = [
  { id: "landline", label: "Landline", value: "(31) 3456-7890" },
  { id: "invalid-ddd", label: "Invalid DDD", value: "(23) 99876-5432" },
  { id: "paste", label: "Paste", value: "" },
] as const;

/** Formats people paste from contacts, spreadsheets, and old business cards. */
const PASTE_SAMPLES = ["+55 21 98765-4321", "(0xx21) 3456-7890", "0 15 11 98765.4321"];

/** Preview-only: copies a sample so the field's paste handling can be tried for real. */
function PasteSamples() {
  const [copied, setCopied] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const copy = async (sample: string) => {
    try {
      await navigator.clipboard.writeText(sample);
    } catch {
      return;
    }
    setCopied(sample);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setCopied(null), 1600);
  };

  return (
    <div className="mt-5 grid gap-2">
      <p className="text-[12px] leading-4 text-muted-foreground">
        Copie um formato e cole no campo:
      </p>
      <div className="flex flex-wrap gap-1.5">
        {PASTE_SAMPLES.map((sample) => (
          <Button
            key={sample}
            type="button"
            variant="secondary"
            onClick={() => copy(sample)}
            aria-label={`Copiar ${sample}`}
            className="h-7 cursor-pointer gap-1.5 rounded-full border-0 px-3 text-[12px] font-medium tabular-nums transition-[background-color,scale] duration-140 ease-out-quint hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-ring active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100 has-[>svg]:px-3 [&_svg:not([class*='size-'])]:size-3.5"
          >
            {copied === sample ? (
              <Check aria-hidden="true" className="text-success-ink" />
            ) : (
              <Copy aria-hidden="true" className="text-muted-foreground" />
            )}
            {sample}
          </Button>
        ))}
      </div>
      <p role="status" className="sr-only">
        {copied ? `${copied} copiado` : ""}
      </p>
    </div>
  );
}

export const entry: PreviewEntry = {
  control: variantControl(
    "Phone field variant",
    PHONE_FIELD_BR_VARIANTS,
    SCENARIOS.map(({ id, label }) => ({ id, label })),
  ),
  render: (selection) => {
    const scenario = SCENARIOS.find((option) => option.id === selection);
    return (
      <SpecimenStage label="Brazil" maxWidth={400} minHeight={180}>
        <PhoneFieldBrPreview
          key={selection}
          variant={scenario ? "prefix" : (selection as PhoneFieldBrVariant)}
          defaultValue={scenario?.value}
        />
        {scenario?.id === "paste" ? <PasteSamples /> : null}
      </SpecimenStage>
    );
  },
};
