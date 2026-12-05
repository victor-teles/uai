import { SITE_FOOTER_VARIANTS, type SiteFooterVariant } from "@/components/uai/site-footer";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { SiteFooterPreview } from "./site-footer-preview";

// "Mobile" stages the Columns variant in a phone-width container, where its columns collapse.
const MOBILE = { id: "mobile", label: "Mobile" };

export const entry: PreviewEntry = {
  control: variantControl("site footer variant", SITE_FOOTER_VARIANTS, [MOBILE]),
  render: (selection) =>
    selection === MOBILE.id ? (
      <SpecimenStage label="Marketing sites" maxWidth={360}>
        <SiteFooterPreview variant="columns" />
      </SpecimenStage>
    ) : (
      <SpecimenStage label="Marketing sites" maxWidth={960}>
        <SiteFooterPreview variant={selection as SiteFooterVariant} />
      </SpecimenStage>
    ),
};
