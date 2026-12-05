import type { ReactNode } from "react";
import { SITE_HEADER_VARIANTS, type SiteHeaderVariant } from "@/components/uai/site-header";
import { type PreviewEntry, SpecimenStage, variantControl } from "../preview-chrome";
import { SiteHeaderPreview } from "./site-header-preview";

/** A scrolling page under the header, so it sticks, condenses, and has room for an open menu. */
function PageFrame({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <section
      aria-label={label}
      // biome-ignore lint/a11y/noNoninteractiveTabindex: the frame scrolls, so keyboard users need to reach it.
      tabIndex={0}
      className={`relative overflow-y-auto overscroll-contain rounded-[14px] bg-background shadow-[0_0_0_1px_var(--border)] outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${className}`}
    >
      {children}
      <div className="grid gap-3 px-6 pt-14 pb-[480px] text-center">
        <p className="m-0 text-[12.5px] text-muted-foreground">
          Field service, without the phone tag
        </p>
        <p className="m-0 mx-auto max-w-[18ch] text-[28px]/[1.1] font-medium tracking-[-0.03em] text-balance text-foreground">
          Every request, routed before the first coffee.
        </p>
        <p className="m-0 mx-auto max-w-[44ch] text-[13px]/[20px] text-pretty text-muted-foreground">
          Scroll this page: the header stays pinned and condenses once the page moves under it.
        </p>
      </div>
    </section>
  );
}

export const entry: PreviewEntry = {
  control: variantControl("site header variant", SITE_HEADER_VARIANTS),
  render: (selection) => {
    const variant = selection as SiteHeaderVariant;
    return (
      <SpecimenStage label="Marketing sites" maxWidth={1040}>
        <div className="grid gap-6">
          <PageFrame label="Desktop page" className="h-[460px]">
            <SiteHeaderPreview key={variant} variant={variant} defaultValue="product" />
          </PageFrame>
          <div className="grid justify-items-center gap-2 max-md:hidden">
            <p className="m-0 text-[12px] text-muted-foreground">
              Below 768px the menus move into a sheet
            </p>
            <PageFrame label="Mobile page" className="h-[320px] w-[360px]">
              <SiteHeaderPreview variant={variant} />
            </PageFrame>
          </div>
        </div>
      </SpecimenStage>
    );
  },
};
