import {
  PASSWORD_FIELD_VARIANTS,
  type PasswordFieldVariant,
} from "@/components/ui/uai/password-field";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { PasswordFieldPreview } from "./password-field-preview";

export const entry: PreviewEntry = {
  control: variantControl("password field variant", PASSWORD_FIELD_VARIANTS),
  render: (selection) => (
    <SpecimenStage label="Forms and usability" maxWidth={400}>
      <PasswordFieldPreview variant={selection as PasswordFieldVariant} />
    </SpecimenStage>
  ),
};
