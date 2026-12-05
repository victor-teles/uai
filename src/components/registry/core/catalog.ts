import {
  BrainCircuit,
  Inbox,
  KeyRound,
  ListChecks,
  LogIn,
  MessageSquareText,
  PackageCheck,
  PackagePlus,
  PanelTop,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  TicketPercent,
  Truck,
  UserPlus,
} from "lucide-react";
import type { RegistryCatalogItem } from "../catalog";

export type CoreItemId =
  | "prompt-composer"
  | "thinking"
  | "approval-card"
  | "empty-state"
  | "task-list"
  | "sign-in-card"
  | "sign-up-card"
  | "password-recovery"
  | "coupon-field"
  | "quantity-picker"
  | "cart-item"
  | "price-summary"
  | "shipping-options"
  | "order-status"
  | "app-header";

/** The original registry items. Each `usage` is the matching `<id>-preview.tsx`, verbatim. */
export const coreCatalog: readonly RegistryCatalogItem[] = [
  {
    id: "prompt-composer",
    keywords: ["chat", "input", "prompt", "box", "message", "ai", "textarea", "composer"],
    name: "Prompt Composer",
    category: "Forms",
    description:
      "A prompt bar with ghost plus, ink send, and rounded, pill, ghost, and compact variants.",
    icon: MessageSquareText,
    usage: `"use client";

import { FileText, Globe } from "lucide-react";
import {
  PromptComposer,
  PromptComposerActions,
  PromptComposerAdd,
  PromptComposerAddItem,
  PromptComposerFileItem,
  PromptComposerInput,
  PromptComposerModelSelect,
  PromptComposerSubmit,
  type PromptComposerVariant,
} from "@/components/ui/uai/prompt-composer";

const composerModels = [
  { id: "your-model", label: "Your model" },
  { id: "fast", label: "Fast" },
  { id: "precise", label: "Precise" },
] as const;

export function PromptComposerPreview({
  variant = "rounded",
}: {
  variant?: PromptComposerVariant;
}) {
  return (
    <PromptComposer variant={variant}>
      <PromptComposerAdd>
        <PromptComposerFileItem />
        <PromptComposerAddItem
          icon={<FileText className="size-4" strokeWidth={1.8} aria-hidden="true" />}
          description="Attach saved context"
        >
          Workspace notes
        </PromptComposerAddItem>
        <PromptComposerAddItem
          icon={<Globe className="size-4" strokeWidth={1.8} aria-hidden="true" />}
          description="Live results"
        >
          Web search
        </PromptComposerAddItem>
        <div className="mt-1 border-t border-[var(--uai-border)] px-2 pt-[7px] pb-[5px] text-[11px] text-[var(--uai-muted)]">
          Attach files or mention a source
        </div>
      </PromptComposerAdd>
      <PromptComposerInput placeholder="Write a message…" />
      <PromptComposerActions>
        <PromptComposerModelSelect models={composerModels} />
        <PromptComposerSubmit />
      </PromptComposerActions>
    </PromptComposer>
  );
}
`,
    accessibility: [
      "The textarea has a persistent accessible label.",
      "Enter submits while Shift+Enter inserts a line break.",
      "Busy, disabled, and empty states disable submission.",
      "Source and model menus expose expanded state.",
      "Every icon-only action has an accessible name.",
      "Rounded, pill, ghost, and compact keep the same keyboard contract.",
    ],
  },
  {
    id: "thinking",
    keywords: ["reasoning", "loading", "ai", "activity", "steps"],
    name: "Thinking",
    category: "AI",
    description:
      "A live and inspectable activity disclosure with explicit states and structured evidence.",
    icon: BrainCircuit,
    usage: `"use client";

import { useState } from "react";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Thinking,
  ThinkingActivity,
  ThinkingContent,
  type ThinkingStatus,
  ThinkingTrigger,
  type ThinkingVariant,
} from "@/components/ui/uai/thinking";

const copy: Record<ThinkingStatus, { summary: string; duration: string }> = {
  thinking: { summary: "Checking the component interface and useful states.", duration: "1.8s" },
  complete: { summary: "The component contract is ready to review.", duration: "3.4s" },
  error: { summary: "The registry build stopped before validation.", duration: "2.6s" },
};

export function ThinkingPreview({ variant = "card" }: { variant?: ThinkingVariant }) {
  const [status, setStatus] = useState<ThinkingStatus>("thinking");

  return (
    <div className="grid w-full gap-3">
      <ToggleGroup
        type="single"
        aria-label="Thinking status"
        value={status}
        onValueChange={(next) => next && setStatus(next as ThinkingStatus)}
        className="justify-self-center"
      >
        <ToggleGroupItem value="thinking">Live</ToggleGroupItem>
        <ToggleGroupItem value="complete">Complete</ToggleGroupItem>
        <ToggleGroupItem value="error">Error</ToggleGroupItem>
      </ToggleGroup>
      <Thinking variant={variant} status={status}>
        <ThinkingTrigger summary={copy[status].summary} duration={copy[status].duration} />
        <ThinkingContent>
          <ThinkingActivity type="search" query="Thinking component accessibility" elapsed="0.3s">
            Found the component contract
          </ThinkingActivity>
          <ThinkingActivity
            type="file"
            path="src/registry/uai/components/thinking.tsx"
            elapsed="0.8s"
          >
            Read the public interface
          </ThinkingActivity>
          <ThinkingActivity
            type="tool"
            tool="bun run registry:build"
            elapsed={status === "thinking" ? undefined : status === "complete" ? "3.4s" : "2.6s"}
          >
            {status === "error" ? "Registry build failed" : "Checked the registry output"}
          </ThinkingActivity>
        </ThinkingContent>
      </Thinking>
    </div>
  );
}
`,
    accessibility: [
      "The trigger exposes expanded and collapsed state.",
      "The trigger references the disclosed content.",
      "New activity is announced through a polite live log.",
      "Activity entries keep their ordered-list semantics.",
      "Status is communicated with text instead of color alone.",
      "Decorative state icons stay hidden from assistive technology.",
      "Card, inline, and compact keep the same disclosure, states, and live regions.",
    ],
  },
  {
    id: "approval-card",
    keywords: ["confirm", "approve", "permission", "human", "in", "the", "loop", "ai"],
    name: "Approval Card",
    category: "Feedback",
    description:
      "A controlled decision surface for reviewing an AI action's risk, evidence, and impact.",
    icon: ShieldCheck,
    usage: `"use client";

import { useEffect, useRef, useState } from "react";
import {
  ApprovalCard,
  ApprovalCardActions,
  ApprovalCardApprove,
  ApprovalCardConfirmation,
  ApprovalCardDetail,
  ApprovalCardDetails,
  ApprovalCardError,
  ApprovalCardHeader,
  ApprovalCardReject,
  type ApprovalCardStatus,
  type ApprovalDecision,
} from "@/components/ui/uai/approval-card";

export const approvalScenarios = ["compact", "detailed", "critical", "error"] as const;
export type ApprovalScenario = (typeof approvalScenarios)[number];

type ApprovalPreviewState =
  | { status: Exclude<ApprovalCardStatus, "submitting" | "error"> }
  | { status: "submitting"; pendingDecision: ApprovalDecision }
  | { status: "error" };

export function ApprovalCardPreview({ scenario = "compact" }: { scenario?: ApprovalScenario }) {
  const [state, setState] = useState<ApprovalPreviewState>({ status: "ready" });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setState(scenario === "error" ? { status: "error" } : { status: "ready" });
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, [scenario]);

  const decide = (decision: ApprovalDecision) => {
    setState({ status: "submitting", pendingDecision: decision });
    timerRef.current = window.setTimeout(() => setState({ status: decision }), 900);
  };

  return (
    <>
      {scenario === "compact" ? (
        <ApprovalCard key={scenario} {...state} risk="low">
          <ApprovalCardHeader
            title="Archive 3 resolved conversations?"
            description="They remain searchable and can be restored later."
          />
          <ApprovalDecisionActions decide={decide} />
        </ApprovalCard>
      ) : scenario === "critical" ? (
        <ApprovalCard
          key={scenario}
          {...state}
          risk="critical"
          variant="detailed"
          confirmation={{ phrase: "support-search-prod" }}
        >
          <ApprovalCardHeader
            title="Delete the production search index?"
            description="This removes the index and every replica. It cannot be undone."
          />
          <ApprovalCardDetails>
            <DetailedApprovalContent critical />
          </ApprovalCardDetails>
          <ApprovalCardConfirmation />
          <ApprovalDecisionActions decide={decide} approveLabel="Delete index" />
        </ApprovalCard>
      ) : (
        <ApprovalCard key={scenario} {...state} risk="high" variant="detailed">
          <ApprovalCardHeader
            title="Deploy the generated refund policy?"
            description="This changes how new customer refunds are routed."
          />
          <ApprovalCardDetails>
            <DetailedApprovalContent />
          </ApprovalCardDetails>
          <ApprovalCardError>
            The approval service did not respond. Review the impact and try again.
          </ApprovalCardError>
          <ApprovalDecisionActions
            decide={decide}
            approveLabel={scenario === "error" ? "Try again" : "Deploy policy"}
          />
        </ApprovalCard>
      )}
    </>
  );
}

function DetailedApprovalContent({ critical = false }: { critical?: boolean }) {
  return (
    <>
      <ApprovalCardDetail label="Requested by">Operations agent · Refund triage</ApprovalCardDetail>
      <ApprovalCardDetail label="Affected resources">
        {critical ? "support-search-prod · 8.2M indexed records" : "refund-policy-v4 · 3 queues"}
      </ApprovalCardDetail>
      <ApprovalCardDetail label="Proposed changes">
        <ul>
          <li>
            {critical ? "Delete the production search index" : "Route refunds over $500 to review"}
          </li>
          <li>
            {critical ? "Remove its replicas and stored vectors" : "Notify the operations lead"}
          </li>
        </ul>
      </ApprovalCardDetail>
      <ApprovalCardDetail label="Supporting evidence">
        {critical
          ? "No restorable snapshot exists."
          : "A 14-day replay matched 98.6% of prior decisions."}
      </ApprovalCardDetail>
      <ApprovalCardDetail label="Downstream impact" className="sm:col-span-2">
        {critical
          ? "Search will be unavailable until the index is rebuilt from source documents."
          : "New refund requests begin using this policy immediately after approval."}
      </ApprovalCardDetail>
    </>
  );
}

function ApprovalDecisionActions({
  decide,
  approveLabel,
}: {
  decide: (decision: ApprovalDecision) => void;
  approveLabel?: string;
}) {
  return (
    <ApprovalCardActions>
      <ApprovalCardReject onClick={() => decide("rejected")} />
      <ApprovalCardApprove onClick={() => decide("approved")}>{approveLabel}</ApprovalCardApprove>
    </ApprovalCardActions>
  );
}
`,
    accessibility: [
      "Risk and status always appear as text in addition to icon and color.",
      "Approve and Reject use native buttons with visible keyboard focus.",
      "Submitting disables duplicate decisions and exposes busy state.",
      "Critical approval stays disabled until the confirmation phrase matches.",
      "Errors use an alert while preserving the evidence and retry actions.",
      "Composable details retain description-list semantics.",
    ],
  },
  {
    id: "empty-state",
    keywords: ["404", "not", "found", "blank", "no", "results", "placeholder"],
    name: "Empty State",
    category: "Feedback",
    description: "A composable blank-slate surface with card, plain, compact, and page variants.",
    icon: Inbox,
    usage: `"use client";

import { ArrowLeft, FolderOpen, Plus } from "lucide-react";
import { useState } from "react";
import {
  EmptyState,
  EmptyStateAction,
  EmptyStateActions,
  EmptyStateContent,
  EmptyStateDescription,
  EmptyStateHeader,
  EmptyStateMedia,
  EmptyStateNote,
  EmptyStateTitle,
  type EmptyStateVariant,
} from "@/components/ui/uai/empty-state";

export function EmptyStatePreview({ variant = "page" }: { variant?: EmptyStateVariant }) {
  const [started, setStarted] = useState(false);
  const page = variant === "page";

  return (
    <div
      className={
        page
          ? "w-full max-w-[760px]"
          : variant === "compact"
            ? "w-full max-w-[360px]"
            : "w-full max-w-[420px]"
      }
    >
      <EmptyState variant={variant}>
        <EmptyStateMedia aria-hidden="true">
          {page ? "404" : <FolderOpen strokeWidth={1.7} />}
        </EmptyStateMedia>
        <EmptyStateContent>
          <EmptyStateHeader>
            <EmptyStateTitle>{page ? "Page not found" : "No projects yet"}</EmptyStateTitle>
            <EmptyStateDescription>
              {page
                ? "The page you’re looking for may have moved or no longer exists."
                : "Create a project to organize files, feedback, and release notes."}
            </EmptyStateDescription>
          </EmptyStateHeader>
          <EmptyStateActions>
            {page ? (
              <>
                <EmptyStateAction href="/">
                  <ArrowLeft className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                  Back to home
                </EmptyStateAction>
                <EmptyStateAction emphasis="secondary" href="#components">
                  Browse components
                </EmptyStateAction>
              </>
            ) : (
              <EmptyStateAction disabled={started} onClick={() => setStarted(true)}>
                <Plus className="size-3.5" strokeWidth={1.9} aria-hidden="true" />
                {started ? "Creation started" : "Create project"}
              </EmptyStateAction>
            )}
          </EmptyStateActions>
          <EmptyStateNote role={!page && started ? "status" : undefined}>
            {page
              ? "Error code 404 · Check the address and try again."
              : started
                ? "Project setup is ready for the consuming application."
                : "You can invite collaborators after setup."}
          </EmptyStateNote>
        </EmptyStateContent>
      </EmptyState>
    </div>
  );
}
`,
    accessibility: [
      "The root is labelled by the composed empty-state title.",
      "Static empty content does not announce itself as a live region by default.",
      "Button actions default to type button and links retain native anchor semantics.",
      "Media meaning remains consumer-authored; decorative icons stay hidden from assistive technology.",
      "Long titles and localized descriptions wrap without truncation or horizontal overflow.",
      "Card, plain, compact, and page variants preserve the same content and action contract.",
    ],
  },
  {
    id: "task-list",
    keywords: ["todo", "checklist", "tasks", "steps"],
    name: "Task List",
    category: "Data Display",
    description: "A composable progress list with card, timeline, and compact variants.",
    icon: ListChecks,
    usage: `"use client";

import {
  TaskList,
  TaskListDescription,
  TaskListItem,
  TaskListTitle,
  type TaskListVariant,
} from "@/components/ui/uai/task-list";

export function TaskListPreview({ variant = "card" }: { variant?: TaskListVariant }) {
  return (
    <div className="w-full max-w-[420px]">
      <TaskList variant={variant} aria-label="Release progress">
        <TaskListItem status="complete">
          <TaskListTitle>Review the component interface</TaskListTitle>
          <TaskListDescription>Props and public behavior</TaskListDescription>
        </TaskListItem>
        <TaskListItem status="active">
          <TaskListTitle>Check keyboard interaction</TaskListTitle>
          <TaskListDescription>Focus and submit paths</TaskListDescription>
        </TaskListItem>
        <TaskListItem status="pending">
          <TaskListTitle>Build the registry item</TaskListTitle>
          <TaskListDescription>Files and dependencies</TaskListDescription>
        </TaskListItem>
        <TaskListItem status="pending">
          <TaskListTitle>Publish to the registry</TaskListTitle>
          <TaskListDescription>Tag v0.4.0 and update the changelog</TaskListDescription>
        </TaskListItem>
      </TaskList>
    </div>
  );
}
`,
    accessibility: [
      "Tasks retain ordered-list semantics.",
      "Every state includes text in addition to color.",
      "The active task exposes current-step semantics.",
      "Active animation respects reduced-motion preferences.",
      "Long titles and descriptions wrap instead of being truncated.",
      "Card, timeline, and compact variants preserve the same semantic contract.",
    ],
  },
  {
    id: "sign-in-card",
    keywords: [
      "login",
      "log",
      "in",
      "signin",
      "sign",
      "auth",
      "authentication",
      "entrar",
      "sso",
      "oauth",
    ],
    name: "Sign-in Card",
    category: "Authentication",
    description: "A composable sign-in form with card, split, and compact variants.",
    icon: LogIn,
    usage: `"use client";

import { Building2, Code2 } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  SignInCard,
  SignInCardBody,
  SignInCardDescription,
  SignInCardDivider,
  SignInCardError,
  SignInCardField,
  SignInCardFieldMessage,
  SignInCardFields,
  SignInCardFooter,
  SignInCardHeader,
  SignInCardInput,
  SignInCardLabel,
  SignInCardOptions,
  SignInCardProvider,
  SignInCardProviders,
  type SignInCardStatus,
  SignInCardSubmit,
  SignInCardTitle,
  type SignInCardVariant,
} from "@/components/ui/uai/sign-in-card";

export function SignInCardPreview({ variant = "card" }: { variant?: SignInCardVariant }) {
  const [status, setStatus] = useState<SignInCardStatus>("idle");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  function finishAuthentication(success: boolean) {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setStatus("submitting");
    timerRef.current = window.setTimeout(() => {
      setStatus(success ? "idle" : "error");
    }, 800);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    finishAuthentication(password === "preview");
  }

  return (
    <div
      className={
        variant === "split"
          ? "w-full max-w-[680px]"
          : variant === "compact"
            ? "w-full max-w-[320px]"
            : "w-full max-w-[380px]"
      }
    >
      <SignInCard variant={variant} status={status} onSubmit={handleSubmit}>
        <SignInCardHeader>
          <SignInCardTitle>Welcome back</SignInCardTitle>
          <SignInCardDescription>Sign in to continue to your workspace.</SignInCardDescription>
        </SignInCardHeader>
        <SignInCardBody>
          <SignInCardProviders>
            <SignInCardProvider onClick={() => finishAuthentication(true)}>
              <Building2 strokeWidth={1.8} aria-hidden="true" />
              Continue with SSO
            </SignInCardProvider>
            <SignInCardProvider onClick={() => finishAuthentication(true)}>
              <Code2 strokeWidth={1.8} aria-hidden="true" />
              Continue with GitHub
            </SignInCardProvider>
          </SignInCardProviders>
          <SignInCardDivider />
          <SignInCardFields>
            <SignInCardField>
              <SignInCardLabel>Email</SignInCardLabel>
              <SignInCardInput
                name="email"
                type="email"
                autoComplete="email"
                defaultValue="hello@acme.co"
                required
              />
            </SignInCardField>
            <SignInCardField invalid={status === "error"}>
              <SignInCardLabel>Password</SignInCardLabel>
              <SignInCardInput
                name="password"
                revealable
                autoComplete="current-password"
                defaultValue="preview"
                required
              />
              {status === "error" ? (
                <SignInCardFieldMessage>
                  That password did not match. Enter “preview” and try again.
                </SignInCardFieldMessage>
              ) : null}
            </SignInCardField>
            <SignInCardOptions>
              <label>
                <input type="checkbox" name="remember" defaultChecked /> Remember me
              </label>
              <a href="#recovery">Forgot password?</a>
            </SignInCardOptions>
            <SignInCardError>
              We could not sign you in. Check your details and try again.
            </SignInCardError>
            <SignInCardSubmit>{status === "error" ? "Try again" : "Sign in"}</SignInCardSubmit>
          </SignInCardFields>
        </SignInCardBody>
        <SignInCardFooter>
          New here? <a href="#sign-up">Create an account</a>
        </SignInCardFooter>
      </SignInCard>
    </div>
  );
}
`,
    accessibility: [
      "The form is labelled by its composed heading and uses native submit behavior.",
      "Every field label is programmatically associated with its input.",
      "The password reveal control exposes its pressed state and never submits the form.",
      "Submitting exposes busy state and disables providers, fields, and duplicate submission.",
      "Credential failures use an assertive alert and associate invalid field feedback.",
      "Card, split, and compact variants preserve the same form and keyboard contract.",
    ],
  },
  {
    id: "sign-up-card",
    keywords: [
      "register",
      "registration",
      "signup",
      "sign",
      "up",
      "create",
      "account",
      "cadastro",
      "auth",
    ],
    name: "Sign-up Card",
    category: "Authentication",
    description: "A composable account creation form with consent, guidance, and verification.",
    icon: UserPlus,
    usage: `"use client";

import { Building2, Code2 } from "lucide-react";
import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  SignUpCard,
  SignUpCardBody,
  SignUpCardCheckbox,
  SignUpCardConsent,
  SignUpCardConsentMessage,
  SignUpCardDescription,
  SignUpCardDivider,
  SignUpCardError,
  SignUpCardField,
  SignUpCardFieldMessage,
  SignUpCardFields,
  SignUpCardFooter,
  SignUpCardHeader,
  SignUpCardInput,
  SignUpCardLabel,
  SignUpCardPasswordGuide,
  SignUpCardPasswordRequirement,
  SignUpCardProvider,
  SignUpCardProviders,
  type SignUpCardStatus,
  SignUpCardSubmit,
  SignUpCardTitle,
  type SignUpCardVariant,
  SignUpCardVerification,
} from "@/components/ui/uai/sign-up-card";

export function SignUpCardPreview({ variant = "card" }: { variant?: SignUpCardVariant }) {
  const [status, setStatus] = useState<SignUpCardStatus>("idle");
  const [password, setPassword] = useState("Preview123!");
  const timerRef = useRef<number | null>(null);
  const hasMinimumLength = password.length >= 8;
  const hasNumberOrSymbol = /[\\d\\W]/.test(password);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  function finishAccountCreation(success: boolean) {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setStatus("submitting");
    timerRef.current = window.setTimeout(() => setStatus(success ? "verification" : "error"), 800);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    finishAccountCreation(hasMinimumLength && hasNumberOrSymbol);
  }

  return (
    <div
      className={
        variant === "split"
          ? "w-full max-w-[680px]"
          : variant === "compact"
            ? "w-full max-w-[320px]"
            : "w-full max-w-[400px]"
      }
    >
      <SignUpCard variant={variant} status={status} onSubmit={handleSubmit}>
        <SignUpCardHeader>
          <SignUpCardTitle>
            {status === "verification" ? "Check your inbox" : "Create your account"}
          </SignUpCardTitle>
          <SignUpCardDescription>
            {status === "verification"
              ? "We sent a verification link to hello@acme.co."
              : "Start with SSO or use your work email."}
          </SignUpCardDescription>
        </SignUpCardHeader>

        {status === "verification" ? (
          <SignUpCardVerification>
            <span>Open the link to finish creating your account.</span>
            <button
              type="button"
              className="inline-flex h-7 items-center rounded-full px-3 text-[12.5px] font-medium text-[var(--uai-muted)] transition-colors hover:bg-[var(--uai-surface-raised)] hover:text-[var(--uai-text)]"
              onClick={() => setStatus("idle")}
            >
              Use another email
            </button>
          </SignUpCardVerification>
        ) : (
          <SignUpCardBody>
            <SignUpCardProviders>
              <SignUpCardProvider onClick={() => finishAccountCreation(true)}>
                <Building2 strokeWidth={1.8} aria-hidden="true" />
                Continue with SSO
              </SignUpCardProvider>
              <SignUpCardProvider onClick={() => finishAccountCreation(true)}>
                <Code2 strokeWidth={1.8} aria-hidden="true" />
                Continue with GitHub
              </SignUpCardProvider>
            </SignUpCardProviders>
            <SignUpCardDivider />
            <SignUpCardFields>
              <SignUpCardField>
                <SignUpCardLabel>Name</SignUpCardLabel>
                <SignUpCardInput
                  name="name"
                  autoComplete="name"
                  defaultValue="Alex Morgan"
                  required
                />
              </SignUpCardField>
              <SignUpCardField>
                <SignUpCardLabel>Work email</SignUpCardLabel>
                <SignUpCardInput
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue="hello@acme.co"
                  required
                />
              </SignUpCardField>
              <SignUpCardField invalid={status === "error"}>
                <SignUpCardLabel>Password</SignUpCardLabel>
                <SignUpCardInput
                  name="password"
                  revealable
                  autoComplete="new-password"
                  aria-describedby="preview-password-requirements"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.currentTarget.value);
                    if (status === "error") setStatus("idle");
                  }}
                  required
                />
                <SignUpCardPasswordGuide id="preview-password-requirements">
                  <SignUpCardPasswordRequirement met={hasMinimumLength}>
                    At least 8 characters
                  </SignUpCardPasswordRequirement>
                  <SignUpCardPasswordRequirement met={hasNumberOrSymbol}>
                    One number or symbol
                  </SignUpCardPasswordRequirement>
                </SignUpCardPasswordGuide>
                {status === "error" ? (
                  <SignUpCardFieldMessage>
                    Meet both password requirements and try again.
                  </SignUpCardFieldMessage>
                ) : null}
              </SignUpCardField>
              <SignUpCardConsent>
                <SignUpCardCheckbox name="terms" required />
                <span>
                  I agree to the <a href="#terms">Terms</a> and{" "}
                  <a href="#privacy">Privacy Policy</a>.
                </span>
              </SignUpCardConsent>
              <SignUpCardConsentMessage>
                Accept the Terms and Privacy Policy to create your account.
              </SignUpCardConsentMessage>
              <SignUpCardError>
                We could not create your account. Review the password and try again.
              </SignUpCardError>
              <SignUpCardSubmit>
                {status === "error" ? "Try again" : "Create account"}
              </SignUpCardSubmit>
            </SignUpCardFields>
          </SignUpCardBody>
        )}

        <SignUpCardFooter>
          Already have an account? <a href="#sign-in">Sign in</a>
        </SignUpCardFooter>
      </SignUpCard>
    </div>
  );
}
`,
    accessibility: [
      "The form is labelled by its composed heading and keeps native submit behavior.",
      "Every account field has a programmatic label and browser autocomplete purpose.",
      "Password requirements include visible met and not-met text in addition to icons.",
      "Terms consent uses a required checkbox (aria-required) and remains consumer-authored.",
      "Submitting disables duplicate provider, field, consent, and submit actions.",
      "Verification feedback uses a polite status while errors use assertive alerts.",
      "Card, split, and compact variants preserve the same form and keyboard contract.",
    ],
  },
  {
    id: "password-recovery",
    keywords: ["forgot", "password", "reset", "auth", "recuperar", "senha"],
    name: "Password Recovery",
    category: "Authentication",
    description: "A controlled recovery workflow with card, split, and compact variants.",
    icon: KeyRound,
    usage: `"use client";

import { type FormEvent, useEffect, useRef, useState } from "react";
import {
  PasswordRecovery,
  PasswordRecoveryAction,
  PasswordRecoveryActions,
  PasswordRecoveryAside,
  PasswordRecoveryDescription,
  PasswordRecoveryError,
  PasswordRecoveryField,
  PasswordRecoveryFieldMessage,
  PasswordRecoveryFields,
  PasswordRecoveryFooter,
  PasswordRecoveryHeader,
  PasswordRecoveryInput,
  PasswordRecoveryLabel,
  PasswordRecoveryMain,
  PasswordRecoveryPasswordGuide,
  PasswordRecoveryPasswordRequirement,
  PasswordRecoveryProgress,
  PasswordRecoveryProgressItem,
  PasswordRecoveryStage,
  type PasswordRecoveryStatus,
  PasswordRecoveryStatus as PasswordRecoveryStatusMessage,
  type PasswordRecoveryStep,
  PasswordRecoverySubmit,
  PasswordRecoveryTitle,
  type PasswordRecoveryVariant,
} from "@/components/ui/uai/password-recovery";

export function PasswordRecoveryPreview({
  variant = "card",
}: {
  variant?: PasswordRecoveryVariant;
}) {
  const [step, setStep] = useState<PasswordRecoveryStep>("request");
  const [status, setStatus] = useState<PasswordRecoveryStatus>("idle");
  const [password, setPassword] = useState("Preview123!");
  const [confirmation, setConfirmation] = useState("Preview123!");
  const timerRef = useRef<number | null>(null);
  const passwordValid = password.length >= 8 && /[\\d\\W]/.test(password);
  const passwordsMatch = password === confirmation;

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  function moveTo(nextStep: PasswordRecoveryStep) {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setStatus("idle");
    setStep(nextStep);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setStatus("submitting");

    timerRef.current = window.setTimeout(() => {
      if (step === "reset") {
        setStatus(passwordValid && passwordsMatch ? "idle" : "error");
        if (passwordValid && passwordsMatch) setStep("success");
        return;
      }

      setStatus("idle");
      setStep("sent");
    }, 800);
  }

  const progress = {
    account: step === "request" ? "current" : "complete",
    email:
      step === "sent" || step === "expired"
        ? "current"
        : step === "request"
          ? "upcoming"
          : "complete",
    password: step === "reset" ? "current" : step === "success" ? "complete" : "upcoming",
  } as const;

  const heading = {
    request: "Recover your account",
    sent: "Check your inbox",
    reset: "Choose a new password",
    expired: "Reset link expired",
    success: "Password updated",
  }[step];

  const description = {
    request: "Enter the email you use for this workspace.",
    sent: "The next step is available from your recovery email.",
    reset: "Use a password you have not used for this account before.",
    expired: "Request a fresh link to continue securely.",
    success: "Your account is ready for you to sign in again.",
  }[step];

  return (
    <div
      className={
        variant === "split"
          ? "w-full max-w-[680px]"
          : variant === "compact"
            ? "w-full max-w-[320px]"
            : "w-full max-w-[400px]"
      }
    >
      <PasswordRecovery variant={variant} step={step} status={status} onSubmit={handleSubmit}>
        <PasswordRecoveryAside>
          <strong>Reset securely</strong>
          <p>Three clear steps keep the recovery path visible.</p>
          <PasswordRecoveryProgress aria-label="Recovery progress">
            <PasswordRecoveryProgressItem state={progress.account}>
              Find account
            </PasswordRecoveryProgressItem>
            <PasswordRecoveryProgressItem state={progress.email}>
              Check email
            </PasswordRecoveryProgressItem>
            <PasswordRecoveryProgressItem state={progress.password}>
              New password
            </PasswordRecoveryProgressItem>
          </PasswordRecoveryProgress>
        </PasswordRecoveryAside>

        <PasswordRecoveryMain>
          <PasswordRecoveryHeader>
            <PasswordRecoveryTitle>{heading}</PasswordRecoveryTitle>
            <PasswordRecoveryDescription>{description}</PasswordRecoveryDescription>
          </PasswordRecoveryHeader>

          <PasswordRecoveryStage when="request">
            <PasswordRecoveryFields>
              <PasswordRecoveryField>
                <PasswordRecoveryLabel>Work email</PasswordRecoveryLabel>
                <PasswordRecoveryInput
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue="hello@acme.co"
                  required
                />
                <PasswordRecoveryFieldMessage>
                  We will not reveal whether an account matches this email.
                </PasswordRecoveryFieldMessage>
              </PasswordRecoveryField>
              <PasswordRecoveryError>
                We could not send the reset link. Check your connection and try again.
              </PasswordRecoveryError>
              <PasswordRecoverySubmit />
            </PasswordRecoveryFields>
          </PasswordRecoveryStage>

          <PasswordRecoveryStage when="sent">
            <PasswordRecoveryStatusMessage tone="sent">
              <span>
                If an account matches <strong>hello@acme.co</strong>, its reset link is on the way.
              </span>
            </PasswordRecoveryStatusMessage>
            <PasswordRecoveryActions>
              <PasswordRecoveryAction onClick={() => moveTo("reset")}>
                Open preview reset link
              </PasswordRecoveryAction>
              <PasswordRecoveryAction onClick={() => moveTo("expired")}>
                Preview expired link
              </PasswordRecoveryAction>
              <PasswordRecoveryAction onClick={() => moveTo("request")}>
                Use another email
              </PasswordRecoveryAction>
            </PasswordRecoveryActions>
          </PasswordRecoveryStage>

          <PasswordRecoveryStage when="reset">
            <PasswordRecoveryFields>
              <PasswordRecoveryField invalid={status === "error" && !passwordValid}>
                <PasswordRecoveryLabel>New password</PasswordRecoveryLabel>
                <PasswordRecoveryInput
                  name="password"
                  revealable
                  autoComplete="new-password"
                  aria-describedby="preview-reset-password-requirements"
                  value={password}
                  onChange={(event) => {
                    setPassword(event.currentTarget.value);
                    if (status === "error") setStatus("idle");
                  }}
                  required
                />
                <PasswordRecoveryPasswordGuide id="preview-reset-password-requirements">
                  <PasswordRecoveryPasswordRequirement met={password.length >= 8}>
                    At least 8 characters
                  </PasswordRecoveryPasswordRequirement>
                  <PasswordRecoveryPasswordRequirement met={/[\\d\\W]/.test(password)}>
                    One number or symbol
                  </PasswordRecoveryPasswordRequirement>
                </PasswordRecoveryPasswordGuide>
              </PasswordRecoveryField>
              <PasswordRecoveryField invalid={status === "error" && !passwordsMatch}>
                <PasswordRecoveryLabel>Confirm new password</PasswordRecoveryLabel>
                <PasswordRecoveryInput
                  name="confirmation"
                  revealable
                  autoComplete="new-password"
                  value={confirmation}
                  onChange={(event) => {
                    setConfirmation(event.currentTarget.value);
                    if (status === "error") setStatus("idle");
                  }}
                  required
                />
                {status === "error" && !passwordsMatch ? (
                  <PasswordRecoveryFieldMessage>
                    Enter the same password in both fields.
                  </PasswordRecoveryFieldMessage>
                ) : null}
              </PasswordRecoveryField>
              <PasswordRecoveryError>Review the new password and try again.</PasswordRecoveryError>
              <PasswordRecoverySubmit />
            </PasswordRecoveryFields>
          </PasswordRecoveryStage>

          <PasswordRecoveryStage when="expired">
            <PasswordRecoveryStatusMessage tone="expired">
              This reset link has expired. Request a fresh link to continue.
            </PasswordRecoveryStatusMessage>
            <PasswordRecoverySubmit />
          </PasswordRecoveryStage>

          <PasswordRecoveryStage when="success">
            <PasswordRecoveryStatusMessage tone="success">
              Your password has been updated. You can sign in with it now.
            </PasswordRecoveryStatusMessage>
            <PasswordRecoveryActions>
              <PasswordRecoveryAction onClick={() => moveTo("request")}>
                Start over
              </PasswordRecoveryAction>
            </PasswordRecoveryActions>
          </PasswordRecoveryStage>

          <PasswordRecoveryFooter>
            Remembered it? <a href="#sign-in">Back to sign in</a>
          </PasswordRecoveryFooter>
        </PasswordRecoveryMain>
      </PasswordRecovery>
    </div>
  );
}
`,
    accessibility: [
      "The controlled step renders only the active recovery stage.",
      "Request feedback avoids revealing whether an account exists for the submitted email.",
      "Submitting exposes busy state and disables fields, actions, and duplicate submission.",
      "New-password guidance and validation remain programmatically associated with the field.",
      "Expired links use an assertive alert; sent and success states use polite status messages.",
      "Recovery progress includes complete, current, and upcoming text in addition to icons.",
      "Card, split, and compact variants preserve the same form and keyboard contract.",
    ],
  },
  {
    id: "coupon-field",
    keywords: ["promo", "code", "discount", "voucher", "cupom"],
    name: "Coupon Field",
    category: "Commerce",
    description: "A checkout-safe discount field with rounded, pill, and compact variants.",
    icon: TicketPercent,
    usage: `"use client";

import { useEffect, useRef, useState } from "react";
import {
  CouponField,
  CouponFieldApply,
  CouponFieldControl,
  CouponFieldFeedback,
  CouponFieldInput,
  CouponFieldLabel,
  CouponFieldMessage,
  CouponFieldRemove,
  type CouponFieldStatus,
  type CouponFieldVariant,
} from "@/components/ui/uai/coupon-field";

export function CouponFieldPreview({ variant = "rounded" }: { variant?: CouponFieldVariant }) {
  const [status, setStatus] = useState<CouponFieldStatus>("applied");
  const [appliedCode, setAppliedCode] = useState<string | undefined>("WELCOME20");
  const [draft, setDraft] = useState("WELCOME20");
  const timerRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    },
    [],
  );

  const applyCoupon = (code: string) => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setDraft(code);
    setStatus("applying");
    timerRef.current = window.setTimeout(() => {
      const normalizedCode = code.toUpperCase();
      if (normalizedCode === "WELCOME20" || normalizedCode === "SAVE20") {
        setDraft(normalizedCode);
        setAppliedCode(normalizedCode);
        setStatus("applied");
        return;
      }

      setStatus("error");
    }, 700);
  };

  const removeCoupon = () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
    setAppliedCode(undefined);
    setStatus("idle");
  };

  const feedback =
    status === "applying"
      ? "Checking this code…"
      : status === "error"
        ? \`\${draft.trim().toUpperCase() || "This code"} wasn’t recognized. Check it and try again.\${appliedCode ? \` \${appliedCode} still applies.\` : ""}\`
        : status === "applied"
          ? \`\${appliedCode} applied · 20% off this order\`
          : "Add a code before you check out.";

  return (
    <div className={variant === "compact" ? "w-full max-w-[320px]" : "w-full max-w-[380px]"}>
      <div className="mb-5 flex items-baseline justify-between border-b border-[color-mix(in_oklab,var(--uai-border)_60%,transparent)] pb-3">
        <h2 className="text-sm leading-5 font-medium">Order summary</h2>
        <span className="text-[12px] text-[var(--uai-muted)]">2 items</span>
      </div>

      <CouponField
        variant={variant}
        status={status}
        appliedCode={appliedCode}
        value={draft}
        onValueChange={setDraft}
        onApply={applyCoupon}
      >
        <CouponFieldLabel>Discount code</CouponFieldLabel>
        <CouponFieldControl>
          <CouponFieldInput />
          <CouponFieldApply />
        </CouponFieldControl>
        <CouponFieldFeedback>
          <CouponFieldMessage>{feedback}</CouponFieldMessage>
          <CouponFieldRemove onClick={removeCoupon} />
        </CouponFieldFeedback>
      </CouponField>

      <dl className="mt-5 space-y-2 border-t border-[color-mix(in_oklab,var(--uai-border)_60%,transparent)] pt-4 text-[12px] leading-4 tabular-nums">
        <div className="flex justify-between text-[var(--uai-muted)]">
          <dt>Subtotal</dt>
          <dd>$90.00</dd>
        </div>
        {appliedCode ? (
          <div className="flex justify-between text-[var(--uai-success)]">
            <dt>Discount</dt>
            <dd>−$18.00</dd>
          </div>
        ) : null}
        <div className="flex justify-between pt-1 text-sm font-medium">
          <dt>Total</dt>
          <dd>{appliedCode ? "$72.00" : "$90.00"}</dd>
        </div>
      </dl>
    </div>
  );
}
`,
    accessibility: [
      "The visible label is programmatically associated with the input.",
      "Enter applies a valid draft without introducing a nested form.",
      "Applying disables duplicate submissions and exposes busy state.",
      "Success and error feedback use the matching live-region urgency.",
      "Invalid state is communicated through text, icon, border, and aria-invalid.",
      "Apply, Replace, and Remove name the action that will happen.",
    ],
  },
  {
    id: "quantity-picker",
    keywords: ["stepper", "counter", "number", "input", "quantity", "quantidade"],
    name: "Quantity Picker",
    category: "Commerce",
    description: "A limit-aware stepper with direct input and rounded, pill, and compact variants.",
    icon: PackagePlus,
    usage: `"use client";

import { useState } from "react";
import {
  QuantityPicker,
  QuantityPickerControl,
  QuantityPickerDecrease,
  QuantityPickerIncrease,
  QuantityPickerInput,
  QuantityPickerLabel,
  QuantityPickerMessage,
  type QuantityPickerVariant,
} from "@/components/ui/uai/quantity-picker";

export function QuantityPickerPreview({
  variant = "rounded",
}: {
  variant?: QuantityPickerVariant;
}) {
  const [quantity, setQuantity] = useState(2);
  const atLimit = quantity === 5;

  return (
    <article className="w-full max-w-[380px]">
      <div className="border-b border-[color-mix(in_oklab,var(--uai-border)_60%,transparent)] pb-4">
        <div className="flex items-start justify-between gap-6">
          <div className="min-w-0">
            <h2 className="text-sm leading-5 font-medium">Everyday Tote</h2>
            <p className="mt-0.5 text-[12px] leading-4 text-[var(--uai-muted)]">
              Natural canvas · One size
            </p>
          </div>
          <p className="shrink-0 text-sm leading-5 font-medium tabular-nums">$48.00</p>
        </div>
        <p className="mt-3 text-[12px] leading-4 text-[var(--uai-muted)]">
          Ships in 1–2 business days
        </p>
      </div>

      <div className="mt-5 flex items-end justify-between gap-6">
        <QuantityPicker
          variant={variant}
          value={quantity}
          onValueChange={setQuantity}
          min={1}
          max={5}
        >
          <QuantityPickerLabel>Quantity for Everyday Tote</QuantityPickerLabel>
          <QuantityPickerControl>
            <QuantityPickerDecrease />
            <QuantityPickerInput />
            <QuantityPickerIncrease />
          </QuantityPickerControl>
          <QuantityPickerMessage tone={atLimit ? "warning" : "muted"} role="status">
            {atLimit ? "Limit reached · 5 available" : "5 available · max per order"}
          </QuantityPickerMessage>
        </QuantityPicker>

        <div className="shrink-0 pb-5 text-right tabular-nums">
          <span className="block text-[0.72rem] leading-4 text-[var(--uai-muted)]">Line total</span>
          <strong className="mt-0.5 block text-base leading-5 font-semibold tracking-[-0.02em]">
            \${(quantity * 48).toFixed(2)}
          </strong>
        </div>
      </div>
    </article>
  );
}
`,
    accessibility: [
      "The visible product-specific label is associated with the numeric input.",
      "Increase and Decrease use native buttons with explicit accessible names.",
      "Minimum and maximum values disable the action that cannot proceed.",
      "Direct input commits on blur or Enter, while Escape restores the current value.",
      "Stock feedback is referenced by the input and can be announced by the consumer.",
      "Rounded, pill, and compact variants preserve the same keyboard contract.",
    ],
  },
  {
    id: "cart-item",
    keywords: ["cart", "line", "item", "basket", "carrinho"],
    name: "Cart Item",
    category: "Commerce",
    description: "A composable cart line with card, plain, and compact variants.",
    icon: ShoppingCart,
    usage: `"use client";

import { ShoppingBag } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  CartItem,
  CartItemActions,
  CartItemAvailability,
  CartItemContent,
  CartItemDescription,
  CartItemHeader,
  CartItemMedia,
  CartItemOption,
  CartItemOptions,
  CartItemPrice,
  CartItemRemove,
  CartItemTitle,
  type CartItemVariant,
} from "@/components/ui/uai/cart-item";
import {
  QuantityPicker,
  QuantityPickerControl,
  QuantityPickerDecrease,
  QuantityPickerIncrease,
  QuantityPickerInput,
  QuantityPickerLabel,
  QuantityPickerMessage,
  type QuantityPickerVariant,
} from "@/components/ui/uai/quantity-picker";

const cartItemQuantityVariant: Record<CartItemVariant, QuantityPickerVariant> = {
  card: "rounded",
  plain: "pill",
  compact: "compact",
};

export function CartItemPreview({ variant = "card" }: { variant?: CartItemVariant }) {
  const [quantity, setQuantity] = useState(2);
  const [removing, setRemoving] = useState(false);
  const removeTimerRef = useRef<number | null>(null);
  const atLimit = quantity === 5;

  useEffect(() => {
    return () => {
      if (removeTimerRef.current) window.clearTimeout(removeTimerRef.current);
    };
  }, []);

  function removeItem() {
    if (removeTimerRef.current) window.clearTimeout(removeTimerRef.current);
    setRemoving(true);
    removeTimerRef.current = window.setTimeout(() => setRemoving(false), 900);
  }

  return (
    <div className={variant === "compact" ? "w-full max-w-[360px]" : "w-full max-w-[480px]"}>
      <CartItem variant={variant}>
        <CartItemMedia role="img" aria-label="Natural canvas Everyday Tote">
          <div className="flex size-full items-center justify-center text-[var(--uai-muted)]">
            <ShoppingBag className="size-8" strokeWidth={1.35} aria-hidden="true" />
          </div>
        </CartItemMedia>
        <CartItemContent>
          <CartItemHeader>
            <div className="min-w-0">
              <CartItemTitle>Everyday Tote</CartItemTitle>
              <CartItemDescription>Heavyweight natural canvas</CartItemDescription>
            </div>
            <CartItemPrice>\${(quantity * 48).toFixed(2)}</CartItemPrice>
          </CartItemHeader>
          <CartItemOptions>
            <CartItemOption label="Color">Natural</CartItemOption>
            <CartItemOption label="Size">One size</CartItemOption>
          </CartItemOptions>
          <CartItemAvailability tone={atLimit ? "low" : "available"} role="status">
            {atLimit ? "Order limit reached · 5 available" : "In stock · ships in 1–2 days"}
          </CartItemAvailability>
          <CartItemActions>
            <QuantityPicker
              variant={cartItemQuantityVariant[variant]}
              value={quantity}
              onValueChange={setQuantity}
              min={1}
              max={5}
            >
              <QuantityPickerLabel>Quantity for Everyday Tote</QuantityPickerLabel>
              <QuantityPickerControl>
                <QuantityPickerDecrease />
                <QuantityPickerInput />
                <QuantityPickerIncrease />
              </QuantityPickerControl>
              <QuantityPickerMessage className="sr-only">Maximum 5 per order</QuantityPickerMessage>
            </QuantityPicker>
            <CartItemRemove removing={removing} onClick={removeItem} />
          </CartItemActions>
        </CartItemContent>
      </CartItem>
    </div>
  );
}
`,
    accessibility: [
      "The cart line is labelled by its composed product title.",
      "Product options retain description-list semantics.",
      "Availability is written in text and may be announced as a live status.",
      "Quantity keeps its product-specific label and limit behavior.",
      "Remove is a native button with controlled busy and disabled states.",
      "Card, plain, and compact variants preserve the same semantic contract.",
    ],
  },
  {
    id: "price-summary",
    keywords: ["order", "summary", "totals", "subtotal", "cart"],
    name: "Price Summary",
    category: "Commerce",
    description: "A composable order total with card, plain, and compact variants.",
    icon: ReceiptText,
    usage: `"use client";

import { useState } from "react";
import {
  PriceSummary,
  PriceSummaryCode,
  PriceSummaryDescription,
  PriceSummaryHeader,
  PriceSummaryItem,
  PriceSummaryList,
  PriceSummaryNote,
  PriceSummarySavings,
  PriceSummaryTitle,
  PriceSummaryTotal,
  type PriceSummaryVariant,
} from "@/components/ui/uai/price-summary";

const money = (cents: number) => \`$\${(cents / 100).toFixed(2)}\`;

export function PriceSummaryPreview({ variant = "card" }: { variant?: PriceSummaryVariant }) {
  const [code, setCode] = useState(true);
  const [express, setExpress] = useState(false);
  const [busy, setBusy] = useState(false);
  const subtotal = 12800;
  const discount = code ? 2000 : 0;
  const shipping = express ? 1500 : 0;
  const tax = Math.round((subtotal - discount + shipping) * 0.09);
  const total = subtotal - discount + shipping + tax;

  function toggleShipping() {
    setBusy(true);
    window.setTimeout(() => {
      setExpress(!express);
      setBusy(false);
    }, 900);
  }

  return (
    <div
      className={
        variant === "compact"
          ? "grid w-full max-w-[320px] gap-3"
          : "grid w-full max-w-[380px] gap-3"
      }
    >
      <PriceSummary variant={variant} aria-busy={busy}>
        <PriceSummaryHeader>
          <PriceSummaryTitle>Order summary</PriceSummaryTitle>
          <PriceSummaryDescription>
            3 items · {busy ? "Updating totals…" : "Ready to check out"}
          </PriceSummaryDescription>
        </PriceSummaryHeader>
        <PriceSummaryList>
          <PriceSummaryItem label="Subtotal">{money(subtotal)}</PriceSummaryItem>
          {code && (
            <PriceSummaryItem
              label={<PriceSummaryCode onRemove={() => setCode(false)}>WELCOME20</PriceSummaryCode>}
              tone="success"
            >
              −{money(discount)}
            </PriceSummaryItem>
          )}
          <PriceSummaryItem
            label={express ? "Express shipping" : "Shipping"}
            tone={shipping ? "default" : "success"}
            aria-busy={busy}
          >
            {shipping ? money(shipping) : "Free"}
          </PriceSummaryItem>
          <PriceSummaryItem label="Estimated tax" aria-busy={busy}>
            {money(tax)}
          </PriceSummaryItem>
          <PriceSummaryTotal hint="Includes estimated tax">{money(total)}</PriceSummaryTotal>
        </PriceSummaryList>
        <PriceSummarySavings>
          {code ? \`You’re saving \${money(discount)} on this order\` : null}
        </PriceSummarySavings>
        <PriceSummaryNote>
          Totals update before you pay. The final amount is confirmed at payment.
        </PriceSummaryNote>
      </PriceSummary>
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          disabled={busy}
          onClick={toggleShipping}
          className="h-7 cursor-pointer rounded-full border-0 bg-secondary px-3 text-[12.5px] font-medium text-secondary-foreground transition-[background-color,scale] duration-[120ms,140ms] ease-out enabled:hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] enabled:active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
        >
          {express ? "Use free shipping" : "Switch to express"}
        </button>
        {!code && (
          <button
            type="button"
            onClick={() => setCode(true)}
            className="h-7 cursor-pointer rounded-full border-0 bg-secondary px-3 text-[12.5px] font-medium text-secondary-foreground transition-[background-color,scale] duration-[120ms,140ms] ease-out hover:bg-[color-mix(in_oklab,var(--secondary)_85%,var(--foreground))] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Apply WELCOME20
          </button>
        )}
      </div>
    </div>
  );
}
`,
    accessibility: [
      "The root is labelled by the composed summary title.",
      "Line items and totals retain description-list semantics.",
      'Discounts and free shipping use explicit text in addition to color. The code chip\'s ✕ is a button named "Remove code WELCOME20".',
      'The total is the one polite live region, and it holds its announcement while the summary is busy recalculating. Pending amounts read "Updating".',
      "Tabular numerals keep changing amounts aligned and scannable.",
      "Long labels and localized currency values wrap without horizontal overflow.",
      "Card, plain, and compact variants preserve the same semantic structure.",
    ],
  },
  {
    id: "shipping-options",
    keywords: [
      "frete",
      "entrega",
      "cep",
      "delivery",
      "carrier",
      "pickup",
      "retirada",
      "express",
      "checkout",
    ],
    name: "Shipping Options",
    category: "Commerce",
    description:
      "Quote delivery by CEP and choose between carriers, pickup, and express, with list, cards, and compact variants.",
    icon: Truck,
    usage: `"use client";

import { Store, Truck, Zap } from "lucide-react";
import { useRef, useState } from "react";
import {
  ShippingOption,
  ShippingOptionDescription,
  ShippingOptionEstimate,
  ShippingOptionIcon,
  ShippingOptionLabel,
  ShippingOptionPrice,
  ShippingOptionReason,
  ShippingOptions,
  ShippingOptionsCep,
  ShippingOptionsEmpty,
  ShippingOptionsError,
  ShippingOptionsHint,
  ShippingOptionsList,
  ShippingOptionsRetry,
  type ShippingOptionsStatus,
  ShippingOptionsToggle,
  type ShippingOptionsVariant,
} from "@/components/ui/uai/shipping-options";

type Quote = {
  id: string;
  label: string;
  carrier: string;
  estimate: string;
  price: number;
  compareAt?: number;
  unavailable?: string;
};

const icons = { economica: Truck, padrao: Truck, expressa: Zap, retirada: Store };

/** Casa Aroeira ships from Belo Horizonte: a sample quote, resolved locally. */
function quoteFor(cep: string): Quote[] | "out-of-coverage" | "error" {
  if (cep === "00000000") return "error";
  if (/^(69|76|77|78)/.test(cep)) return "out-of-coverage";
  const local = cep.startsWith("3");
  return [
    {
      id: "economica",
      label: "Econômica",
      carrier: "Transportadora Serrana",
      estimate: local ? "4 a 6 dias úteis" : "6 a 9 dias úteis",
      price: local ? 0 : 21.9,
      compareAt: local ? 14.9 : undefined,
    },
    {
      id: "padrao",
      label: "Padrão",
      carrier: "Transportadora Serrana",
      estimate: local ? "2 a 3 dias úteis" : "3 a 5 dias úteis",
      price: local ? 18.9 : 34.9,
    },
    {
      id: "expressa",
      label: "Expressa",
      carrier: "Entrega própria",
      estimate: "Amanhã até 20h",
      price: 39.9,
      unavailable: local ? undefined : "Só para a Grande BH",
    },
    {
      id: "retirada",
      label: local ? "Retirar na loja" : "Retirar em ponto parceiro",
      carrier: local ? "Casa Aroeira Savassi" : "Ponto de retirada perto do CEP",
      estimate: local ? "Pronto em 2 horas" : "5 a 7 dias úteis",
      price: 0,
    },
  ];
}

const firstCep = "01310100";
const firstQuote = quoteFor(firstCep) as Quote[];

export function ShippingOptionsPreview({ variant = "list" }: { variant?: ShippingOptionsVariant }) {
  const [status, setStatus] = useState<ShippingOptionsStatus>("quoted");
  const [options, setOptions] = useState<Quote[]>(firstQuote);
  const [choice, setChoice] = useState("economica");
  const [cep, setCep] = useState(firstCep);
  const request = useRef(0);
  const failures = useRef(0);

  const quote = (next = cep) => {
    const id = ++request.current;
    setStatus("quoting");
    window.setTimeout(() => {
      if (id !== request.current) return;
      // The sample carrier fails once for 00000-000, then answers.
      const result = quoteFor(next);
      if (result === "error" && failures.current++ === 0) return setStatus("error");
      if (result === "out-of-coverage") return setStatus("out-of-coverage");
      const quoted = result === "error" ? (quoteFor(firstCep) as Quote[]) : result;
      const open = quoted.filter((option) => !option.unavailable);
      setOptions(quoted);
      setChoice((current) =>
        open.some((option) => option.id === current) ? current : (open[0]?.id ?? ""),
      );
      setStatus("quoted");
    }, 900);
  };

  return (
    <ShippingOptions
      variant={variant}
      status={status}
      value={choice}
      onValueChange={setChoice}
      name="frete"
    >
      <ShippingOptionsCep
        defaultValue={firstCep}
        onValueChange={(next) => {
          setCep(next);
          request.current += 1;
          setStatus("idle");
        }}
        onLookup={quote}
      />
      <ShippingOptionsHint>
        Informe o CEP para ver prazo e valor. Experimente 30130-110, 69900-000 ou 00000-000.
      </ShippingOptionsHint>
      <ShippingOptionsList skeletonRows={options.length}>
        {options.map((option) => {
          const Icon = icons[option.id as keyof typeof icons];
          return (
            <ShippingOption key={option.id} value={option.id} disabled={!!option.unavailable}>
              <ShippingOptionIcon>
                <Icon strokeWidth={1.75} />
              </ShippingOptionIcon>
              <ShippingOptionLabel>{option.label}</ShippingOptionLabel>
              <ShippingOptionEstimate>{option.estimate}</ShippingOptionEstimate>
              <ShippingOptionDescription>{option.carrier}</ShippingOptionDescription>
              <ShippingOptionReason>{option.unavailable}</ShippingOptionReason>
              <ShippingOptionPrice value={option.price} compareAt={option.compareAt} />
            </ShippingOption>
          );
        })}
      </ShippingOptionsList>
      <ShippingOptionsToggle />
      <ShippingOptionsEmpty>
        <p>Ainda não entregamos nessa região</p>
        <p>Estamos levando a Casa Aroeira para o Norte e o Centro-Oeste. Use outro CEP.</p>
      </ShippingOptionsEmpty>
      <ShippingOptionsError>
        <p>Não conseguimos calcular o frete</p>
        <p>A transportadora não respondeu. Seu CEP continua aqui.</p>
        <ShippingOptionsRetry onClick={() => quote()} />
      </ShippingOptionsError>
    </ShippingOptions>
  );
}
`,
    accessibility: [
      "The CEP is a labelled CEP Field; its lookup button spins and disables while the quote runs.",
      'Options are role="radio" buttons in a named radio group with one tab stop. Arrow keys, Home, and End move focus and selection together and skip unavailable options.',
      'Each option is named by its label and described by its price, estimate, carrier, and the reason when it is unavailable. Free delivery reads "Grátis", and a struck price reads "Antes".',
      'A polite status announces the quote ("3 opções de entrega. 1 indisponível."), the coverage and failure messages, and each new choice with its price and estimate.',
      "Quoting shows skeleton rows at the loaded geometry and marks the root aria-busy.",
      "Compact folds every option but the choice. The toggle exposes aria-expanded and aria-controls, arrow keys unfold the list, and Escape folds it back onto the choice.",
      "Retry keeps the CEP filled in and moves focus to it, since the button leaves with the error.",
    ],
  },
  {
    id: "order-status",
    keywords: ["tracking", "shipment", "delivery", "order"],
    name: "Order Status",
    category: "Commerce",
    description: "A composable fulfillment timeline with card, plain, and compact variants.",
    icon: PackageCheck,
    usage: `"use client";

import {
  OrderStatus,
  OrderStatusAction,
  OrderStatusActions,
  OrderStatusBadge,
  OrderStatusDescription,
  OrderStatusDetail,
  OrderStatusDetails,
  OrderStatusHeader,
  OrderStatusProgress,
  OrderStatusStep,
  OrderStatusStepDescription,
  OrderStatusStepTitle,
  OrderStatusTitle,
  type OrderStatusVariant,
} from "@/components/ui/uai/order-status";

export function OrderStatusPreview({ variant = "card" }: { variant?: OrderStatusVariant }) {
  return (
    <div className={variant === "compact" ? "w-full max-w-[320px]" : "w-full max-w-[380px]"}>
      <OrderStatus variant={variant}>
        <OrderStatusHeader>
          <div className="min-w-0">
            <OrderStatusTitle>Arriving Friday</OrderStatusTitle>
            <OrderStatusDescription>Order #UAI-2048 · 2 items</OrderStatusDescription>
          </div>
          <OrderStatusBadge tone="progress">In transit</OrderStatusBadge>
        </OrderStatusHeader>
        <OrderStatusProgress>
          <OrderStatusStep status="complete">
            <OrderStatusStepTitle>Order confirmed</OrderStatusStepTitle>
            <OrderStatusStepDescription>Aug 15 · 9:42 AM</OrderStatusStepDescription>
          </OrderStatusStep>
          <OrderStatusStep status="complete">
            <OrderStatusStepTitle>Shipped</OrderStatusStepTitle>
            <OrderStatusStepDescription>Aug 17 · Northstar Parcel</OrderStatusStepDescription>
          </OrderStatusStep>
          <OrderStatusStep status="current">
            <OrderStatusStepTitle>In transit</OrderStatusStepTitle>
            <OrderStatusStepDescription>
              Departed the regional facility in Austin, TX
            </OrderStatusStepDescription>
          </OrderStatusStep>
          <OrderStatusStep status="upcoming">
            <OrderStatusStepTitle>Delivered</OrderStatusStepTitle>
            <OrderStatusStepDescription>Expected Aug 21 by 8:00 PM</OrderStatusStepDescription>
          </OrderStatusStep>
        </OrderStatusProgress>
        <OrderStatusDetails>
          <OrderStatusDetail label="Carrier">Northstar Parcel</OrderStatusDetail>
          <OrderStatusDetail label="Tracking">NSP-2048-1182</OrderStatusDetail>
        </OrderStatusDetails>
        <OrderStatusActions>
          <OrderStatusAction href="https://example.com/track" emphasis="primary">
            Track package
          </OrderStatusAction>
          <OrderStatusAction href="https://example.com/help">Get help</OrderStatusAction>
        </OrderStatusActions>
      </OrderStatus>
    </div>
  );
}
`,
    accessibility: [
      "The root is labelled by the composed order status title.",
      "Fulfillment stages retain ordered-list semantics.",
      "The current stage exposes aria-current without relying on color.",
      "Complete, current, upcoming, and issue states include visible text labels.",
      "Tracking facts retain description-list semantics and wrap long values.",
      "Card, plain, and compact variants preserve the same semantic structure.",
    ],
  },
  {
    id: "app-header",
    keywords: ["navbar", "nav", "bar", "top", "header", "menu"],
    name: "App Header",
    category: "Navigation",
    description: "A responsive app bar with bar, floating, and compact variants.",
    icon: PanelTop,
    usage: `"use client";

import { Bell, Boxes } from "lucide-react";
import { useState } from "react";
import {
  AppHeader,
  AppHeaderAction,
  AppHeaderActions,
  AppHeaderBrand,
  AppHeaderMenuButton,
  AppHeaderNav,
  AppHeaderNavItem,
  AppHeaderOverflow,
  AppHeaderSearch,
  type AppHeaderVariant,
} from "@/components/ui/uai/app-header";

export function AppHeaderPreview({ variant = "bar" }: { variant?: AppHeaderVariant }) {
  const [open, setOpen] = useState(false);

  return (
    <div
      className={
        variant === "floating"
          ? "w-full max-w-[920px] px-3"
          : variant === "compact"
            ? "w-full max-w-[780px]"
            : "w-full max-w-[920px]"
      }
    >
      <AppHeader variant={variant} open={open} onOpenChange={setOpen}>
        <AppHeaderBrand href="#workspace">
          <span
            className="grid size-6 shrink-0 place-items-center rounded-[7px] bg-[var(--uai-text)] text-[var(--uai-surface)]"
            aria-hidden="true"
          >
            <Boxes className="size-3.5" strokeWidth={1.8} />
          </span>
          Atlas
        </AppHeaderBrand>

        <AppHeaderOverflow>
          <AppHeaderNav>
            <AppHeaderNavItem href="#overview" active>
              Overview
            </AppHeaderNavItem>
            <AppHeaderNavItem href="#projects">Projects</AppHeaderNavItem>
            <AppHeaderNavItem href="#reports">Reports</AppHeaderNavItem>
          </AppHeaderNav>
          <AppHeaderSearch placeholder="Search workspace" />
        </AppHeaderOverflow>

        <AppHeaderActions>
          <AppHeaderAction aria-label="Notifications">
            <Bell className="size-4" strokeWidth={1.8} aria-hidden="true" />
          </AppHeaderAction>
          <AppHeaderAction aria-label="AC, open account menu" emphasis="primary">
            AC
          </AppHeaderAction>
        </AppHeaderActions>
        <AppHeaderMenuButton />
      </AppHeader>
    </div>
  );
}
`,
    accessibility: [
      "The root uses the native banner landmark and navigation keeps list semantics.",
      "The active destination exposes aria-current without relying on color.",
      "Search has a persistent accessible label and remains consumer-controlled.",
      "The mobile menu button names its action and exposes expanded and controlled state.",
      "Account actions are native buttons with explicit accessible names.",
      "Bar, floating, and compact variants preserve the same navigation contract.",
    ],
  },
];
