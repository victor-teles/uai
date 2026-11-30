"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  BillingPortal,
  BillingPortalAlert,
  BillingPortalButton,
  BillingPortalCancel,
  BillingPortalDescription,
  BillingPortalDetails,
  BillingPortalGrid,
  BillingPortalHeader,
  BillingPortalHeading,
  BillingPortalInvoice,
  BillingPortalInvoiceCell,
  BillingPortalInvoices,
  BillingPortalInvoicesBody,
  BillingPortalInvoicesColumn,
  BillingPortalInvoicesHeader,
  BillingPortalPrice,
  BillingPortalSection,
  BillingPortalSectionDescription,
  BillingPortalSectionFooter,
  BillingPortalSectionHeader,
  BillingPortalSectionTitle,
  BillingPortalTitle,
  BillingPortalUsage,
  type BillingPortalVariant,
} from "@/components/uai/billing-portal";
import {
  ConfirmationDialogActions,
  ConfirmationDialogCancel,
  ConfirmationDialogConfirm,
  ConfirmationDialogContent,
  ConfirmationDialogDescription,
  ConfirmationDialogImpact,
  ConfirmationDialogTitle,
  ConfirmationDialogTrigger,
} from "@/components/ui/uai/confirmation-dialog";
import {
  DescriptionListAction,
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
} from "@/components/ui/uai/description-list";
import {
  FormField,
  FormFieldError,
  FormFieldInput,
  FormFieldLabel,
} from "@/components/ui/uai/form-field";
import {
  ProgressSummaryBar,
  ProgressSummaryHeader,
  ProgressSummaryStatusText,
  ProgressSummaryTitle,
  ProgressSummaryValue,
} from "@/components/ui/uai/progress-summary";
import {
  StatusBannerAction,
  StatusBannerActions,
  StatusBannerContent,
  StatusBannerDescription,
  StatusBannerDismiss,
  StatusBannerIcon,
  StatusBannerTitle,
} from "@/components/ui/uai/status-banner";

const invoices = [
  { id: "INV-2026-009", date: "Sep 14, 2026", amount: "$48.00", status: "Failed" },
  { id: "INV-2026-008", date: "Aug 14, 2026", amount: "$48.00", status: "Paid" },
  { id: "INV-2026-007", date: "Jul 14, 2026", amount: "$48.00", status: "Paid" },
];

type CardStep = "idle" | "editing" | "saving" | "updated";

export function BillingPortalPreview({ variant = "overview" }: { variant?: BillingPortalVariant }) {
  const [alertOpen, setAlertOpen] = useState(true);
  const [cancelled, setCancelled] = useState(false);
  const [card, setCard] = useState({ last4: "4421", expires: "08 / 2028" });
  const [step, setStep] = useState<CardStep>("idle");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [errors, setErrors] = useState({ number: "", expiry: "" });
  const numberRef = useRef<HTMLInputElement>(null);
  const expiryRef = useRef<HTMLInputElement>(null);
  const updateRef = useRef<HTMLButtonElement>(null);
  const editing = step === "editing" || step === "saving";
  const field = variant === "compact" ? "compact" : "outlined";

  const previous = useRef(step);
  const timer = useRef(0);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  // Opening the form moves focus into it; closing it returns focus to the card row.
  useEffect(() => {
    const wasEditing = previous.current === "editing" || previous.current === "saving";
    previous.current = step;
    if (step === "editing" && !wasEditing) numberRef.current?.focus();
    if (!editing && wasEditing) updateRef.current?.focus();
  }, [step, editing]);

  const startUpdate = () => {
    if (editing) numberRef.current?.focus();
    else setStep("editing");
  };

  const save = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const digits = number.replace(/\D/g, "");
    const match = /^(0[1-9]|1[0-2])\s*\/\s*(\d{2})$/.exec(expiry.trim());
    const next = {
      number: digits.length >= 13 && digits.length <= 19 ? "" : "Enter the full card number.",
      expiry: match && Number(match[2]) >= 26 ? "" : "Enter a future expiry date as MM / YY.",
    };
    setErrors(next);
    if (next.number) return numberRef.current?.focus();
    if (next.expiry) return expiryRef.current?.focus();
    setStep("saving");
    timer.current = window.setTimeout(() => {
      setCard({ last4: digits.slice(-4), expires: `${match?.[1]} / 20${match?.[2]}` });
      setNumber("");
      setExpiry("");
      setAlertOpen(true);
      setStep("updated");
    }, 900);
  };

  return (
    <BillingPortal variant={variant}>
      <BillingPortalHeader>
        <BillingPortalHeading>
          <BillingPortalTitle>Billing</BillingPortalTitle>
          <BillingPortalDescription>
            Manage the Northwind Goods subscription, payment method, and invoices.
          </BillingPortalDescription>
        </BillingPortalHeading>
      </BillingPortalHeader>
      {step === "updated" ? (
        <BillingPortalAlert
          key="updated"
          tone="success"
          open={alertOpen}
          onOpenChange={setAlertOpen}
        >
          <StatusBannerIcon />
          <StatusBannerContent>
            <StatusBannerTitle>Card updated</StatusBannerTitle>
            <StatusBannerDescription>
              We charged the $48.00 September payment to the card ending {card.last4}.
            </StatusBannerDescription>
          </StatusBannerContent>
          <StatusBannerDismiss />
        </BillingPortalAlert>
      ) : (
        <BillingPortalAlert key="failed" tone="warning">
          <StatusBannerIcon />
          <StatusBannerContent>
            <StatusBannerTitle>Your September payment failed</StatusBannerTitle>
            <StatusBannerDescription>
              We’ll retry on October 2. Update the card to avoid losing access.
            </StatusBannerDescription>
          </StatusBannerContent>
          <StatusBannerActions>
            <StatusBannerAction onClick={startUpdate}>Update card</StatusBannerAction>
          </StatusBannerActions>
        </BillingPortalAlert>
      )}
      <BillingPortalGrid>
        <BillingPortalSection>
          <BillingPortalSectionHeader>
            <BillingPortalSectionTitle>Growth plan</BillingPortalSectionTitle>
          </BillingPortalSectionHeader>
          <BillingPortalPrice>
            $48
            <span style={{ color: "var(--uai-subtle)", fontSize: 13, fontWeight: 400 }}>
              per month
            </span>
          </BillingPortalPrice>
          <BillingPortalSectionDescription>
            {cancelled
              ? "Cancelled. You keep access until October 14, 2026."
              : "Renews on October 14, 2026."}
          </BillingPortalSectionDescription>
          <BillingPortalUsage value={3210} max={5000}>
            <ProgressSummaryHeader>
              <ProgressSummaryTitle>Orders this cycle</ProgressSummaryTitle>
              <ProgressSummaryStatusText>3,210 of 5,000 included orders</ProgressSummaryStatusText>
            </ProgressSummaryHeader>
            <ProgressSummaryValue />
            <ProgressSummaryBar aria-valuetext="3,210 of 5,000 orders" />
          </BillingPortalUsage>
          <BillingPortalSectionFooter>
            <BillingPortalButton emphasis="primary">Change plan</BillingPortalButton>
            <BillingPortalCancel>
              <ConfirmationDialogTrigger disabled={cancelled}>
                {cancelled ? "Cancellation scheduled" : "Cancel subscription"}
              </ConfirmationDialogTrigger>
              <ConfirmationDialogContent>
                <ConfirmationDialogTitle>Cancel the Growth plan?</ConfirmationDialogTitle>
                <ConfirmationDialogDescription>
                  <p style={{ margin: 0 }}>On October 14, 2026, Northwind Goods will:</p>
                  <ConfirmationDialogImpact>
                    <li>Stop accepting new orders</li>
                    <li>Move to read-only access for 9 team members</li>
                    <li>Keep invoices available for download</li>
                  </ConfirmationDialogImpact>
                </ConfirmationDialogDescription>
                <ConfirmationDialogActions>
                  <ConfirmationDialogCancel>Keep plan</ConfirmationDialogCancel>
                  <ConfirmationDialogConfirm onClick={() => setCancelled(true)}>
                    Cancel subscription
                  </ConfirmationDialogConfirm>
                </ConfirmationDialogActions>
              </ConfirmationDialogContent>
            </BillingPortalCancel>
          </BillingPortalSectionFooter>
        </BillingPortalSection>
        <BillingPortalSection>
          <BillingPortalSectionHeader>
            <BillingPortalSectionTitle>Payment method</BillingPortalSectionTitle>
          </BillingPortalSectionHeader>
          {editing ? (
            <form noValidate onSubmit={save} aria-label="Update card" className="grid gap-3">
              <FormField
                variant={field}
                required
                invalid={Boolean(errors.number)}
                value={number}
                onValueChange={setNumber}
              >
                <FormFieldLabel>Card number</FormFieldLabel>
                <FormFieldInput
                  ref={numberRef}
                  inputMode="numeric"
                  autoComplete="cc-number"
                  placeholder="4242 4242 4242 4242"
                  readOnly={step === "saving"}
                />
                <FormFieldError>{errors.number}</FormFieldError>
              </FormField>
              <FormField
                variant={field}
                required
                invalid={Boolean(errors.expiry)}
                value={expiry}
                onValueChange={setExpiry}
              >
                <FormFieldLabel>Expires</FormFieldLabel>
                <FormFieldInput
                  ref={expiryRef}
                  inputMode="numeric"
                  autoComplete="cc-exp"
                  placeholder="MM / YY"
                  readOnly={step === "saving"}
                />
                <FormFieldError>{errors.expiry}</FormFieldError>
              </FormField>
              <BillingPortalSectionFooter>
                <BillingPortalButton
                  type="submit"
                  emphasis="primary"
                  aria-disabled={step === "saving"}
                  onClick={(event) => step === "saving" && event.preventDefault()}
                >
                  {step === "saving" ? "Saving card…" : "Save card"}
                </BillingPortalButton>
                <BillingPortalButton
                  disabled={step === "saving"}
                  onClick={() => {
                    setErrors({ number: "", expiry: "" });
                    setStep("idle");
                  }}
                >
                  Cancel
                </BillingPortalButton>
              </BillingPortalSectionFooter>
            </form>
          ) : (
            <BillingPortalDetails>
              <DescriptionListItem>
                <DescriptionListTerm>Card</DescriptionListTerm>
                <DescriptionListDetails>
                  Visa ending {card.last4}
                  <DescriptionListAction
                    ref={updateRef}
                    aria-label="Update card"
                    onClick={startUpdate}
                  >
                    Update
                  </DescriptionListAction>
                </DescriptionListDetails>
              </DescriptionListItem>
              <DescriptionListItem>
                <DescriptionListTerm>Expires</DescriptionListTerm>
                <DescriptionListDetails>{card.expires}</DescriptionListDetails>
              </DescriptionListItem>
              <DescriptionListItem>
                <DescriptionListTerm>Billing email</DescriptionListTerm>
                <DescriptionListDetails>finance@northwind.example</DescriptionListDetails>
              </DescriptionListItem>
            </BillingPortalDetails>
          )}
        </BillingPortalSection>
        <BillingPortalSection span>
          <BillingPortalSectionHeader>
            <BillingPortalSectionTitle>Invoices</BillingPortalSectionTitle>
            <BillingPortalButton>Download all</BillingPortalButton>
          </BillingPortalSectionHeader>
          <BillingPortalInvoices aria-label="Invoices">
            <BillingPortalInvoicesHeader>
              <BillingPortalInvoicesColumn>Invoice</BillingPortalInvoicesColumn>
              <BillingPortalInvoicesColumn>Date</BillingPortalInvoicesColumn>
              <BillingPortalInvoicesColumn>Status</BillingPortalInvoicesColumn>
              <BillingPortalInvoicesColumn align="end">Amount</BillingPortalInvoicesColumn>
            </BillingPortalInvoicesHeader>
            <BillingPortalInvoicesBody>
              {invoices.map(({ status: billed, ...invoice }) => {
                // The failed invoice is paid once the card update succeeds.
                const status = billed === "Failed" && step === "updated" ? "Paid" : billed;
                return (
                  <BillingPortalInvoice key={invoice.id}>
                    <BillingPortalInvoiceCell>
                      <a
                        href={`#${invoice.id}`}
                        style={{ color: "inherit", fontWeight: 500, textDecoration: "none" }}
                      >
                        {invoice.id}
                      </a>
                    </BillingPortalInvoiceCell>
                    <BillingPortalInvoiceCell style={{ color: "var(--uai-muted)" }}>
                      {invoice.date}
                    </BillingPortalInvoiceCell>
                    <BillingPortalInvoiceCell>
                      <span
                        style={{
                          display: "inline-block",
                          padding: "0 8px",
                          borderRadius: 999,
                          background: `color-mix(in oklab, var(${
                            status === "Failed" ? "--uai-danger" : "--uai-success"
                          }) 14%, transparent)`,
                          color: status === "Failed" ? "var(--uai-danger)" : "var(--uai-success)",
                          fontSize: 11.5,
                          lineHeight: "20px",
                          fontWeight: 500,
                        }}
                      >
                        {status}
                      </span>
                    </BillingPortalInvoiceCell>
                    <BillingPortalInvoiceCell align="end">
                      {invoice.amount}
                    </BillingPortalInvoiceCell>
                  </BillingPortalInvoice>
                );
              })}
            </BillingPortalInvoicesBody>
          </BillingPortalInvoices>
        </BillingPortalSection>
      </BillingPortalGrid>
    </BillingPortal>
  );
}
