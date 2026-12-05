import { CODE_BLOCK_VARIANTS, type CodeBlockVariant } from "@/components/ui/uai/code-block";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { CodeBlockPreview } from "./code-block-preview";

export const entry: PreviewEntry = {
  control: variantControl("code block variant", CODE_BLOCK_VARIANTS),
  render: (selection) => (
    <SpecimenStage label="Content and community" maxWidth={640}>
      <CodeBlockPreview variant={selection as CodeBlockVariant} />
    </SpecimenStage>
  ),
};
