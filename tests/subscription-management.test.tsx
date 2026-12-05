import { expect, mock, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import {
  ConfirmationDialogActions,
  ConfirmationDialogCancel,
  ConfirmationDialogConfirm,
  ConfirmationDialogContent,
  ConfirmationDialogDescription,
  ConfirmationDialogTitle,
  ConfirmationDialogTrigger,
} from "@/components/ui/uai/confirmation-dialog";
import {
  PricingToggleList,
  PricingToggleOption,
  PricingTogglePrice,
} from "@/components/ui/uai/pricing-toggle";
import {
  SUBSCRIPTION_MANAGEMENT_VARIANTS,
  SubscriptionManagement,
  SubscriptionManagementCancel,
  SubscriptionManagementMeter,
  SubscriptionManagementPanel,
  SubscriptionManagementPlanConfirm,
  SubscriptionManagementPlanConfirmAction,
  SubscriptionManagementPlanOption,
  SubscriptionManagementPlanOptions,
  SubscriptionManagementPlanStatus,
  SubscriptionManagementPlanSubmit,
  SubscriptionManagementPlans,
  type SubscriptionManagementProps,
  SubscriptionManagementTitle,
} from "@/registry/uai/blocks/subscription-management";

function Fixture({
  onPlanChange,
  onCancel,
  ...props
}: SubscriptionManagementProps & {
  onPlanChange?: (plan: string, period: string) => void;
  onCancel?: () => void;
}) {
  return (
    <SubscriptionManagement {...props}>
      <SubscriptionManagementTitle>Subscription</SubscriptionManagementTitle>
      <SubscriptionManagementPanel title="Change plan">
        <SubscriptionManagementPlans
          currentPlan="studio"
          defaultPeriod="monthly"
          onPlanChange={onPlanChange}
        >
          <PricingToggleList aria-label="Billing period">
            <PricingToggleOption value="monthly">Monthly</PricingToggleOption>
            <PricingToggleOption value="yearly">Yearly</PricingToggleOption>
          </PricingToggleList>
          <SubscriptionManagementPlanOptions>
            <SubscriptionManagementPlanOption value="starter">
              Starter
              <PricingTogglePrice period="monthly">$12</PricingTogglePrice>
              <PricingTogglePrice period="yearly">$10</PricingTogglePrice>
            </SubscriptionManagementPlanOption>
            <SubscriptionManagementPlanOption value="studio">
              Studio
            </SubscriptionManagementPlanOption>
          </SubscriptionManagementPlanOptions>
          <SubscriptionManagementPlanSubmit />
        </SubscriptionManagementPlans>
      </SubscriptionManagementPanel>
      <SubscriptionManagementMeter label="Seats" value={8} max={10} valueText="8 of 10" />
      <SubscriptionManagementCancel>
        <ConfirmationDialogTrigger>Cancel subscription</ConfirmationDialogTrigger>
        <ConfirmationDialogContent>
          <ConfirmationDialogTitle>Cancel the Studio plan?</ConfirmationDialogTitle>
          <ConfirmationDialogActions>
            <ConfirmationDialogCancel>Keep plan</ConfirmationDialogCancel>
            <ConfirmationDialogConfirm onClick={onCancel}>Cancel plan</ConfirmationDialogConfirm>
          </ConfirmationDialogActions>
        </ConfirmationDialogContent>
      </SubscriptionManagementCancel>
    </SubscriptionManagement>
  );
}

test("changes plan and billing period with the keyboard", async () => {
  const user = userEvent.setup();
  const onPlanChange = mock();
  render(<Fixture onPlanChange={onPlanChange} />);
  expect(screen.getByRole("region", { name: "Subscription" })).toBeTruthy();
  const submit = screen.getByRole("button", { name: "Change plan" }) as HTMLButtonElement;
  const studio = screen.getByRole("radio", { name: /Studio/ });
  expect(studio.getAttribute("aria-checked")).toBe("true");
  expect(studio.closest("label")?.textContent).toContain("Current plan");
  expect(submit.disabled).toBe(true);
  expect(screen.getByText("$12")).toBeTruthy();
  screen.getByRole("radio", { name: "Monthly" }).focus();
  await user.keyboard("{ArrowRight}");
  expect(screen.getByText("$10")).toBeTruthy();
  await user.click(screen.getByRole("radio", { name: /Starter/ }));
  expect(submit.disabled).toBe(false);
  await user.click(submit);
  expect(onPlanChange).toHaveBeenCalledWith("starter", "yearly");
});

function ConfirmFixture({ onPlanChange }: { onPlanChange: (plan: string) => Promise<void> }) {
  const [current, setCurrent] = useState("studio");
  return (
    <SubscriptionManagement>
      <SubscriptionManagementPlans
        currentPlan={current}
        defaultPeriod="monthly"
        onPlanChange={async (plan) => {
          await onPlanChange(plan);
          setCurrent(plan);
        }}
      >
        <PricingToggleList aria-label="Billing period">
          <PricingToggleOption value="monthly">Monthly</PricingToggleOption>
        </PricingToggleList>
        <SubscriptionManagementPlanOptions>
          <SubscriptionManagementPlanOption value="studio">Studio</SubscriptionManagementPlanOption>
          <SubscriptionManagementPlanOption value="business">
            Business
          </SubscriptionManagementPlanOption>
        </SubscriptionManagementPlanOptions>
        <SubscriptionManagementPlanSubmit />
        <SubscriptionManagementPlanStatus>
          You're on the {current} plan.
        </SubscriptionManagementPlanStatus>
        <SubscriptionManagementPlanConfirm>
          <ConfirmationDialogTitle>Switch to Business?</ConfirmationDialogTitle>
          <ConfirmationDialogDescription>
            Your price goes from $29 to $59.
          </ConfirmationDialogDescription>
          <ConfirmationDialogActions>
            <ConfirmationDialogCancel>Keep Studio</ConfirmationDialogCancel>
            <SubscriptionManagementPlanConfirmAction>
              Switch to Business
            </SubscriptionManagementPlanConfirmAction>
          </ConfirmationDialogActions>
        </SubscriptionManagementPlanConfirm>
      </SubscriptionManagementPlans>
    </SubscriptionManagement>
  );
}

test("confirms a plan change, shows it pending, announces it, and keeps focus", async () => {
  const user = userEvent.setup();
  let settle = () => {};
  const onPlanChange = mock(
    () =>
      new Promise<void>((resolve) => {
        settle = resolve;
      }),
  );
  render(<ConfirmFixture onPlanChange={onPlanChange} />);
  const submit = screen.getByRole("button", { name: "Change plan" }) as HTMLButtonElement;
  const status = screen.getByRole("status");
  expect(status.textContent).toBe("");

  await user.click(screen.getByRole("radio", { name: /Business/ }));
  await user.click(submit);
  expect(onPlanChange).not.toHaveBeenCalled();
  expect(screen.getByRole("alertdialog", { name: "Switch to Business?" })).toBeTruthy();
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep Studio" }));

  await user.click(screen.getByRole("button", { name: "Keep Studio" }));
  expect(screen.queryByRole("alertdialog")).toBeNull();
  expect(onPlanChange).not.toHaveBeenCalled();
  expect(document.activeElement).toBe(submit);

  await user.click(submit);
  await user.click(screen.getByRole("button", { name: "Switch to Business" }));
  expect(onPlanChange).toHaveBeenCalledWith("business");
  expect(submit.textContent).toBe("Changing plan…");
  expect(submit.getAttribute("aria-disabled")).toBe("true");
  expect(submit.disabled).toBe(false);
  expect(document.activeElement).toBe(submit);

  await act(async () => settle());
  expect(status.textContent).toBe("You're on the business plan.");
  const business = screen.getByRole("radio", { name: /Business/ });
  expect(business.closest("label")?.textContent).toContain("Current plan");
  expect(document.activeElement).toBe(business);
  expect(submit.textContent).toBe("Change plan");
  expect(submit.disabled).toBe(true);
});

test("reports a failed plan change and lets the person retry", async () => {
  const user = userEvent.setup();
  render(<ConfirmFixture onPlanChange={() => Promise.reject(new Error("declined"))} />);
  await user.click(screen.getByRole("radio", { name: /Business/ }));
  await user.click(screen.getByRole("button", { name: "Change plan" }));
  await user.click(screen.getByRole("button", { name: "Switch to Business" }));
  expect(screen.getByRole("status").textContent).toBe("Your plan did not change. Try again.");
  const submit = screen.getByRole("button", { name: "Change plan" }) as HTMLButtonElement;
  expect(submit.disabled).toBe(false);
  expect(document.activeElement).toBe(submit);
});

test("exposes usage as a meter and confirms cancellation in a dialog", async () => {
  const user = userEvent.setup();
  const onCancel = mock();
  render(<Fixture onCancel={onCancel} />);
  const meter = screen.getByRole("meter", { name: "Seats" });
  expect(meter.getAttribute("aria-valuenow")).toBe("8");
  expect(meter.getAttribute("aria-valuetext")).toBe("8 of 10");
  expect(meter.dataset.nearLimit).toBe("true");
  await user.click(screen.getByRole("button", { name: "Cancel subscription" }));
  expect(document.activeElement).toBe(screen.getByRole("button", { name: "Keep plan" }));
  await user.click(screen.getByRole("button", { name: "Cancel plan" }));
  expect(onCancel).toHaveBeenCalledTimes(1);
});

test("renders every variant and guards regions", () => {
  const dialogs = { split: "centered", stacked: "sheet", compact: "compact" };
  for (const variant of SUBSCRIPTION_MANAGEMENT_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    expect(view.container.querySelector("section")?.dataset.variant).toBe(variant);
    expect(view.container.querySelector(`[data-variant="${dialogs[variant]}"]`)).toBeTruthy();
    view.unmount();
  }
  expect(() => render(<SubscriptionManagementPanel title="x" />)).toThrow(
    "SubscriptionManagementPanel must be used within SubscriptionManagement",
  );
  expect(() =>
    render(
      <SubscriptionManagement>
        <SubscriptionManagementPlanSubmit />
      </SubscriptionManagement>,
    ),
  ).toThrow("SubscriptionManagementPlanSubmit must be used within SubscriptionManagementPlans");
});
