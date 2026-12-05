import { CODE_FIELD_VARIANTS, type CodeFieldVariant } from "@/components/ui/uai/code-field";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { CodeFieldPreview, type CodeFieldPreviewState } from "./code-field-preview";

const STATES = ["verifying", "invalid", "verified"] as const satisfies CodeFieldPreviewState[];

export const entry: PreviewEntry = {
  control: variantControl("code field variant", CODE_FIELD_VARIANTS, STATES),
  render: (selection) => {
    const state = STATES.find((option) => option === selection);
    return (
      <SpecimenStage label="Forms and usability" maxWidth={440}>
        <CodeFieldPreview
          key={selection}
          variant={state ? "cells" : (selection as CodeFieldVariant)}
          state={state ?? "idle"}
        />
      </SpecimenStage>
    );
  },
};
