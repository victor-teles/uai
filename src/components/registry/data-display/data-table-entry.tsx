import { DATA_TABLE_VARIANTS, type DataTableVariant } from "@/components/ui/uai/data-table";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { DataTablePreview } from "./data-table-preview";

const states = ["loading", "empty", "error"] as const;
type State = (typeof states)[number];
const isState = (selection: string): selection is State =>
  (states as readonly string[]).includes(selection);

export const entry: PreviewEntry = {
  control: variantControl("data table variant", DATA_TABLE_VARIANTS, states),
  render: (selection) => (
    <SpecimenStage label="Data display" maxWidth={860}>
      <DataTablePreview
        key={selection}
        variant={isState(selection) ? "card" : (selection as DataTableVariant)}
        state={isState(selection) ? selection : "ready"}
      />
    </SpecimenStage>
  ),
};
