import {
  BadgeDollarSign,
  CircleHelp,
  Contact,
  LayoutList,
  ListPlus,
  MessagesSquare,
  MousePointerClick,
  PanelBottom,
  PanelsTopLeft,
  PanelTop,
} from "lucide-react";
import type { RegistryCatalogItem } from "../catalog";

export type MarketingBlocksItemId =
  | "hero-section"
  | "site-header"
  | "feature-showcase"
  | "pricing-section"
  | "testimonials-section"
  | "faq-section"
  | "call-to-action"
  | "site-footer"
  | "waitlist-section"
  | "contact-section";

export const marketingBlocksCatalog: readonly RegistryCatalogItem[] = [
  {
    id: "hero-section",
    keywords: ["landing", "hero", "header", "banner"],
    name: "Hero Section",
    category: "Marketing",
    icon: PanelsTopLeft,
    description: "Positioning, a primary action, supporting proof, and product media.",
    usage: `"use client";

import { FileText, Mail, Phone, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  HeroSection,
  HeroSectionAction,
  HeroSectionActions,
  HeroSectionContent,
  HeroSectionDescription,
  HeroSectionEyebrow,
  HeroSectionMedia,
  HeroSectionProof,
  HeroSectionTitle,
  type HeroSectionVariant,
} from "@/components/uai/hero-section";
import { Badge } from "@/components/ui/badge";
import { TaskList, TaskListItem, TaskListTitle } from "@/components/ui/uai/task-list";
import { TrustPanelRating, TrustPanelTitle } from "@/components/ui/uai/trust-panel";

const requests = [
  {
    icon: Mail,
    name: "Leaking water heater",
    from: "Ana Lima · Savassi · “Water under the tank since 6 am”",
    time: "07:42",
  },
  {
    icon: Phone,
    name: "No heat upstairs",
    from: "Voicemail · Funcionários · 0:48",
    time: "07:31",
    badge: "Crew en route",
    tone: "success",
  },
  {
    icon: FileText,
    name: "Quote for 3 AC units",
    from: "Web form · Lourdes · Commercial",
    time: "07:18",
    badge: "Assigned · Rui",
  },
  {
    icon: Mail,
    name: "Reschedule Thursday visit",
    from: "Paulo Reis · Anchieta",
    time: "07:02",
    badge: "Replied",
    tone: "success",
  },
];
const steps = [
  "Matched “water heater” to Plumbing",
  "North crew is 9 min from Savassi",
  "Texted Ana an arrival window",
];
const avatars = [
  { initials: "M", color: "oklch(0.62 0.12 250)" },
  { initials: "J", color: "oklch(0.62 0.12 160)" },
  { initials: "A", color: "oklch(0.66 0.13 60)" },
  { initials: "T", color: "oklch(0.6 0.14 20)" },
];

/** One routing beat when the media is 30% in view: card at 600ms, steps at 900/1150/1400ms. */
function useRoutingBeat() {
  const ref = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setBeat(4);
    const timers: number[] = [];
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        observer.disconnect();
        [600, 900, 1150, 1400].forEach((at, index) => {
          timers.push(window.setTimeout(() => setBeat(index + 1), at));
        });
      },
      { threshold: 0.3 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      for (const timer of timers) window.clearTimeout(timer);
    };
  }, []);
  return { ref, beat };
}

export function HeroSectionPreview({ variant = "split" }: { variant?: HeroSectionVariant }) {
  const { ref, beat } = useRoutingBeat();
  const routed = beat >= 4;

  return (
    <HeroSection variant={variant}>
      <HeroSectionContent>
        <HeroSectionEyebrow href="#inbox">
          <span data-tag>
            New<span className="sr-only">:</span>
          </span>
          Shared inbox for field teams
        </HeroSectionEyebrow>
        <HeroSectionTitle>
          Every customer request, routed <em>before the first coffee.</em>
        </HeroSectionTitle>
        <HeroSectionDescription>
          Ferrow sorts email, forms, and voicemail into one queue, assigns the right crew, and tells
          customers when someone is on the way.
        </HeroSectionDescription>
        <HeroSectionActions>
          <HeroSectionAction href="#start-trial">Start a 14-day trial</HeroSectionAction>
          <HeroSectionAction href="#tour" priority="secondary">
            <Play aria-hidden="true" className="size-3.5" strokeWidth={2} />
            Watch the 2-min tour
          </HeroSectionAction>
        </HeroSectionActions>
        <HeroSectionProof>
          <span data-avatars aria-hidden="true">
            {avatars.map((avatar) => (
              <span key={avatar.initials} style={{ background: avatar.color, color: "white" }}>
                {avatar.initials}
              </span>
            ))}
          </span>
          <TrustPanelTitle>
            <b>1,900</b> service teams
          </TrustPanelTitle>
          <TrustPanelRating value={4.7}>from 860 reviews</TrustPanelRating>
        </HeroSectionProof>
      </HeroSectionContent>
      <HeroSectionMedia aria-hidden="true">
        <div ref={ref} className="absolute inset-0">
          {/* Framed already pads the media; elsewhere the card keeps a gutter on its outer edge
              instead of running into the canvas edge. */}
          <div
            className={\`absolute top-[30px] bottom-[70px] left-6 overflow-hidden rounded-[14px] bg-card text-[13px]/[18px] shadow-[0_0_0_1px_var(--border),0_24px_48px_-24px_oklch(0_0_0/0.35)] \${variant === "framed" ? "right-0" : "right-6"}\`}
          >
            <div className="flex h-10 items-center gap-2 border-b px-3.5">
              <span className="font-medium">Inbox</span>
              <span className="text-muted-foreground">· 12 open</span>
              <span className="ml-auto flex rounded-full bg-muted p-0.5 text-[11.5px]/4 text-muted-foreground">
                <span className="rounded-full bg-card px-2.5 py-1 font-medium text-foreground shadow-[0_0_0_1px_var(--border)]">
                  Unassigned
                </span>
                <span className="px-2.5 py-1">Mine</span>
                <span className="px-2.5 py-1">All</span>
              </span>
            </div>
            {requests.map((request, index) => {
              const Icon = request.icon;
              const first = index === 0;
              return (
                <div
                  key={request.name}
                  className={\`grid grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-3 border-b px-3.5 py-3 \${first ? "bg-muted/50" : ""}\`}
                >
                  <span className="grid size-7 place-items-center rounded-lg bg-muted text-muted-foreground">
                    <Icon className="size-3.5" strokeWidth={1.75} />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate font-medium">{request.name}</span>
                    <span className="block truncate text-[12px]/4 text-muted-foreground">
                      {request.from}
                    </span>
                  </span>
                  <span className="grid justify-items-end gap-1">
                    {first ? (
                      <Badge
                        key={routed ? "routing" : "new"}
                        variant="secondary"
                        className="rounded-full border-0 bg-primary/14 text-[11.5px] text-primary-ink animate-in fade-in-0 duration-200 ease-out-quint motion-reduce:animate-none"
                      >
                        {routed ? "Routing" : "New"}
                      </Badge>
                    ) : (
                      <Badge
                        variant="secondary"
                        className={\`rounded-full border-0 text-[11.5px] \${request.tone === "success" ? "bg-success/14 text-success-ink" : "bg-muted text-muted-foreground"}\`}
                      >
                        {request.badge}
                      </Badge>
                    )}
                    <span className="text-[11.5px]/4 text-muted-foreground tabular-nums">
                      {request.time}
                    </span>
                  </span>
                </div>
              );
            })}
          </div>
          {beat >= 1 && (
            <div className="absolute bottom-0 left-0 w-[min(300px,85%)] origin-bottom-left rounded-[14px] bg-popover p-1 text-[12.5px]/[18px] shadow-[0_0_0_1px_var(--border-strong),0_18px_40px_-16px_oklch(0_0_0/0.45)] animate-in fade-in-0 zoom-in-96 duration-180 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:animate-none">
              <div className="flex items-center justify-between px-2.5 pt-2 pb-1">
                <span className={routed ? "font-medium" : "font-medium shimmer-text"}>
                  {routed ? "Routed request" : "Routing request"}
                </span>
                <span className="font-mono text-[11.5px] text-muted-foreground tabular-nums">
                  {routed ? "2.1s" : \`\${(beat * 0.5).toFixed(1)}s\`}
                </span>
              </div>
              <TaskList
                variant="compact"
                className="border-0 bg-transparent divide-y-0 [&_[data-slot=badge]]:hidden"
              >
                {steps.map((step, index) => (
                  <TaskListItem
                    key={step}
                    status={beat >= index + 2 || routed ? "complete" : "pending"}
                    className="min-h-0 grid-cols-[20px_minmax(0,1fr)] px-2.5 py-1.5"
                  >
                    <TaskListTitle className="font-normal">
                      {index === 2 && !routed ? "Texting Ana an arrival window…" : step}
                    </TaskListTitle>
                  </TaskListItem>
                ))}
              </TaskList>
            </div>
          )}
        </div>
      </HeroSectionMedia>
    </HeroSection>
  );
}
`,
    accessibility: [
      "The section is labelled by its heading, which renders as the page h1; use one hero per page.",
      "Actions are real links with visible text; the primary and secondary styles never rely on color alone.",
      "Proof renders as a Trust Panel, so ratings keep their text equivalent and logos keep their names.",
      'Media is consumer-owned: give meaningful artwork role="img" and a label, or hide decorative art.',
    ],
  },
  {
    id: "site-header",
    keywords: ["navbar", "navigation", "menu", "mega menu", "header", "topbar", "nav"],
    name: "Site Header",
    category: "Marketing",
    icon: PanelTop,
    description:
      "Brand, grouped navigation menus, a primary action, a mobile sheet, and a place for an announcement.",
    usage: `"use client";

import {
  BookOpen,
  Building2,
  CalendarClock,
  Droplets,
  Inbox,
  MessageSquareText,
  Newspaper,
  Plug,
  Route,
  Users,
  Wrench,
  Zap,
} from "lucide-react";
import {
  SiteHeader,
  SiteHeaderAction,
  SiteHeaderActions,
  SiteHeaderAnnouncement,
  SiteHeaderBrand,
  SiteHeaderLink,
  SiteHeaderMenu,
  SiteHeaderMenuContent,
  SiteHeaderMenuGroup,
  SiteHeaderMenuLabel,
  SiteHeaderMenuLink,
  SiteHeaderMenuLinkDescription,
  SiteHeaderMenuLinkIcon,
  SiteHeaderMenuLinkTitle,
  SiteHeaderMenuTrigger,
  SiteHeaderNav,
  SiteHeaderRow,
  SiteHeaderSheet,
  SiteHeaderSheetTrigger,
  type SiteHeaderVariant,
} from "@/components/uai/site-header";
import {
  AnnouncementBar,
  AnnouncementBarAction,
  AnnouncementBarLabel,
  AnnouncementBarMessage,
} from "@/components/ui/uai/announcement-bar";

function MenuLink({
  href,
  icon: Icon,
  title,
  description,
}: {
  href: string;
  icon: typeof Inbox;
  title: string;
  description: string;
}) {
  return (
    <SiteHeaderMenuLink href={href}>
      <SiteHeaderMenuLinkIcon>
        <Icon strokeWidth={1.75} />
      </SiteHeaderMenuLinkIcon>
      <SiteHeaderMenuLinkTitle>{title}</SiteHeaderMenuLinkTitle>
      <SiteHeaderMenuLinkDescription>{description}</SiteHeaderMenuLinkDescription>
    </SiteHeaderMenuLink>
  );
}

function ProductMenu() {
  return (
    <SiteHeaderMenu value="product">
      <SiteHeaderMenuTrigger>Product</SiteHeaderMenuTrigger>
      <SiteHeaderMenuContent>
        <SiteHeaderMenuGroup>
          <SiteHeaderMenuLabel>Platform</SiteHeaderMenuLabel>
          <MenuLink
            href="#inbox"
            icon={Inbox}
            title="Shared inbox"
            description="Email, forms, and voicemail in one queue"
          />
          <MenuLink
            href="#routing"
            icon={Route}
            title="Routing"
            description="Send each request to the nearest crew"
          />
          <MenuLink
            href="#updates"
            icon={MessageSquareText}
            title="Customer updates"
            description="Arrival windows by text, sent for you"
          />
        </SiteHeaderMenuGroup>
        <SiteHeaderMenuGroup>
          <SiteHeaderMenuLabel>Connect</SiteHeaderMenuLabel>
          <MenuLink
            href="#scheduling"
            icon={CalendarClock}
            title="Scheduling"
            description="Two-way sync with Google and Outlook"
          />
          <MenuLink
            href="#integrations"
            icon={Plug}
            title="Integrations"
            description="Accounting, CRMs, and parts suppliers"
          />
        </SiteHeaderMenuGroup>
      </SiteHeaderMenuContent>
    </SiteHeaderMenu>
  );
}

function SolutionsMenu() {
  return (
    <SiteHeaderMenu value="solutions">
      <SiteHeaderMenuTrigger>Solutions</SiteHeaderMenuTrigger>
      <SiteHeaderMenuContent>
        <SiteHeaderMenuGroup>
          <SiteHeaderMenuLabel>By trade</SiteHeaderMenuLabel>
          <MenuLink
            href="#plumbing"
            icon={Droplets}
            title="Plumbing and HVAC"
            description="Emergency calls first, quotes after"
          />
          <MenuLink
            href="#electrical"
            icon={Zap}
            title="Electrical"
            description="Permits and inspections on every job"
          />
          <MenuLink
            href="#repairs"
            icon={Wrench}
            title="Home repairs"
            description="Small jobs batched into one route"
          />
        </SiteHeaderMenuGroup>
        <SiteHeaderMenuGroup>
          <SiteHeaderMenuLabel>By size</SiteHeaderMenuLabel>
          <MenuLink
            href="#small-teams"
            icon={Users}
            title="Small teams"
            description="Two to ten technicians"
          />
          <MenuLink
            href="#branches"
            icon={Building2}
            title="Multi-branch"
            description="One inbox across every location"
          />
        </SiteHeaderMenuGroup>
      </SiteHeaderMenuContent>
    </SiteHeaderMenu>
  );
}

function ResourcesMenu({ align }: { align?: "start" | "end" }) {
  return (
    <SiteHeaderMenu value="resources">
      <SiteHeaderMenuTrigger>Resources</SiteHeaderMenuTrigger>
      <SiteHeaderMenuContent align={align}>
        <SiteHeaderMenuGroup>
          <MenuLink
            href="#guides"
            icon={BookOpen}
            title="Guides"
            description="Set up routing in an afternoon"
          />
          <MenuLink
            href="#changelog"
            icon={Newspaper}
            title="Changelog"
            description="What shipped this month"
          />
        </SiteHeaderMenuGroup>
      </SiteHeaderMenuContent>
    </SiteHeaderMenu>
  );
}

function Brand() {
  return (
    <SiteHeaderBrand href="#home">
      <svg viewBox="0 0 20 20" aria-hidden="true" fill="none">
        <rect width="20" height="20" rx="6" fill="currentColor" />
        <path d="M6 14V6h8M6 10h5.5" stroke="var(--background)" strokeWidth="2" />
      </svg>
      Ferrow
    </SiteHeaderBrand>
  );
}

function Actions() {
  return (
    <SiteHeaderActions>
      <SiteHeaderAction href="#sign-in" priority="secondary">
        Sign in
      </SiteHeaderAction>
      <SiteHeaderAction href="#trial">Start free trial</SiteHeaderAction>
    </SiteHeaderActions>
  );
}

export function SiteHeaderPreview({
  variant = "bar",
  defaultValue = null,
}: {
  variant?: SiteHeaderVariant;
  defaultValue?: string | null;
}) {
  const centered = variant === "centered";

  return (
    <SiteHeader variant={variant} defaultValue={defaultValue}>
      {centered ? (
        <SiteHeaderAnnouncement className="flex justify-center bg-background px-4 pt-3">
          <AnnouncementBar variant="pill">
            <AnnouncementBarLabel>New</AnnouncementBarLabel>
            <AnnouncementBarMessage>
              Ferrow now routes WhatsApp messages too.
            </AnnouncementBarMessage>
            <AnnouncementBarAction href="#whatsapp">See how</AnnouncementBarAction>
          </AnnouncementBar>
        </SiteHeaderAnnouncement>
      ) : null}
      <SiteHeaderRow>
        <Brand />
        {centered ? (
          <>
            <SiteHeaderNav aria-label="Product">
              <ProductMenu />
              <SolutionsMenu />
            </SiteHeaderNav>
            <SiteHeaderNav aria-label="Company">
              <ResourcesMenu align="end" />
              <SiteHeaderLink href="#pricing" active>
                Pricing
              </SiteHeaderLink>
            </SiteHeaderNav>
          </>
        ) : (
          <SiteHeaderNav>
            <ProductMenu />
            <SolutionsMenu />
            <ResourcesMenu />
            <SiteHeaderLink href="#pricing" active>
              Pricing
            </SiteHeaderLink>
          </SiteHeaderNav>
        )}
        <Actions />
        <SiteHeaderSheetTrigger />
        <SiteHeaderSheet>
          <SiteHeaderNav>
            <ProductMenu />
            <SolutionsMenu />
            <ResourcesMenu />
            <SiteHeaderLink href="#pricing" active>
              Pricing
            </SiteHeaderLink>
          </SiteHeaderNav>
          <SiteHeaderActions>
            <SiteHeaderAction href="#trial">Start free trial</SiteHeaderAction>
            <SiteHeaderAction href="#sign-in" priority="secondary">
              Sign in
            </SiteHeaderAction>
          </SiteHeaderActions>
        </SiteHeaderSheet>
      </SiteHeaderRow>
    </SiteHeader>
  );
}
`,
    accessibility: [
      "Renders a <header> with labelled <nav> landmarks; split navigation in Centered uses two navs with distinct labels.",
      "Menu triggers are buttons with aria-expanded and aria-controls; Enter, Space, and ArrowDown open them, arrow keys, Home, and End move between links, and Escape closes the menu and returns focus to its trigger.",
      "Hover opens a menu only after the pointer rests, and a menu opened by keyboard or click stays open while focus is inside it.",
      'The current page link carries aria-current="page", and its fill is not the only signal.',
      "The mobile sheet is a modal dialog named by its title; Escape, the close button, and following any link close it, and focus returns to the menu button.",
    ],
  },
  {
    id: "feature-showcase",
    keywords: ["features", "landing", "benefits"],
    name: "Feature Showcase",
    category: "Marketing",
    icon: LayoutList,
    description: "Benefits as alternating copy and media with supporting details.",
    usage: `import {
  FeatureShowcase,
  FeatureShowcaseContent,
  FeatureShowcaseDescription,
  FeatureShowcaseDetails,
  FeatureShowcaseHeader,
  FeatureShowcaseItem,
  FeatureShowcaseItemDescription,
  FeatureShowcaseItemTitle,
  FeatureShowcaseLabel,
  FeatureShowcaseList,
  FeatureShowcaseMedia,
  FeatureShowcaseTitle,
  type FeatureShowcaseVariant,
} from "@/components/uai/feature-showcase";
import {
  DescriptionListDetails,
  DescriptionListItem,
  DescriptionListTerm,
} from "@/components/ui/uai/description-list";

const features = [
  {
    label: "Routing",
    title: "Requests reach the right crew on their own",
    description:
      "Rules read the address, trade, and urgency of each request, then assign it to whoever is closest and free.",
    detail: ["Median assignment", "under 2 minutes"],
    bars: [72, 48, 60],
  },
  {
    label: "Scheduling",
    title: "A calendar that respects travel time",
    description:
      "Visits are spaced by real driving distance, so dispatchers stop double-booking the far side of town.",
    detail: ["Drive time saved", "41 minutes a day"],
    bars: [40, 80, 56],
  },
  {
    label: "Updates",
    title: "Customers know when someone is on the way",
    description:
      "Arrival windows go out by text and email, and replies land back in the same conversation.",
    detail: ["Fewer “where are you” calls", "38% drop"],
    bars: [64, 36, 76],
  },
];

export function FeatureShowcasePreview({
  variant = "alternating",
}: {
  variant?: FeatureShowcaseVariant;
}) {
  return (
    <FeatureShowcase variant={variant}>
      <FeatureShowcaseHeader>
        <FeatureShowcaseTitle>Less dispatching, more finished jobs</FeatureShowcaseTitle>
        <FeatureShowcaseDescription>
          Three parts of the day that Ferrow takes off a coordinator’s desk.
        </FeatureShowcaseDescription>
      </FeatureShowcaseHeader>
      <FeatureShowcaseList>
        {features.map((feature) => (
          <FeatureShowcaseItem key={feature.label}>
            <FeatureShowcaseContent>
              <FeatureShowcaseLabel>{feature.label}</FeatureShowcaseLabel>
              <FeatureShowcaseItemTitle>{feature.title}</FeatureShowcaseItemTitle>
              <FeatureShowcaseItemDescription>{feature.description}</FeatureShowcaseItemDescription>
              <FeatureShowcaseDetails>
                <DescriptionListItem>
                  <DescriptionListTerm>{feature.detail[0]}</DescriptionListTerm>
                  <DescriptionListDetails>{feature.detail[1]}</DescriptionListDetails>
                </DescriptionListItem>
              </FeatureShowcaseDetails>
            </FeatureShowcaseContent>
            <FeatureShowcaseMedia>
              <svg
                aria-hidden="true"
                viewBox="0 0 160 120"
                width="100%"
                height="100%"
                preserveAspectRatio="xMidYMid slice"
                style={{ display: "block" }}
              >
                <rect
                  x="16"
                  y="16"
                  width="128"
                  height="88"
                  rx="8"
                  fill="var(--uai-surface-raised)"
                />
                {feature.bars.map((width, index) => (
                  <rect
                    key={width}
                    x="28"
                    y={32 + index * 22}
                    width={width}
                    height="10"
                    rx="5"
                    fill={index === 0 ? "var(--uai-text)" : "var(--uai-border-strong)"}
                  />
                ))}
              </svg>
            </FeatureShowcaseMedia>
          </FeatureShowcaseItem>
        ))}
      </FeatureShowcaseList>
    </FeatureShowcase>
  );
}
`,
    accessibility: [
      "Features are list items under a labelled section, each with an h3 heading.",
      "Alternating rows reorder only visually; reading order stays copy first, then media.",
      "Supporting details render as a Description List, so terms and values keep their pairing.",
    ],
  },
  {
    id: "pricing-section",
    keywords: ["pricing", "plans", "landing", "precos"],
    name: "Pricing Section",
    category: "Marketing",
    icon: BadgeDollarSign,
    description: "Plans, billing periods, limits, and purchase actions in one section.",
    usage: `"use client";

import { useState } from "react";
import {
  PricingSection,
  PricingSectionDescription,
  PricingSectionFootnote,
  PricingSectionHeader,
  PricingSectionPlan,
  PricingSectionPlanAction,
  PricingSectionPlanBadge,
  PricingSectionPlanDescription,
  PricingSectionPlanFeature,
  PricingSectionPlanFeatures,
  PricingSectionPlanName,
  PricingSectionPlanPeriod,
  PricingSectionPlanPrice,
  PricingSectionPlans,
  PricingSectionTitle,
  type PricingSectionVariant,
} from "@/components/uai/pricing-section";
import {
  PricingToggleList,
  PricingToggleOption,
  PricingTogglePrice,
  PricingToggleSavings,
} from "@/components/ui/uai/pricing-toggle";

const plans = [
  {
    name: "Crew",
    monthly: 18,
    yearly: 15,
    note: "For one team answering its own requests.",
    features: [
      { label: "Up to 5 seats", included: true },
      { label: "2 shared inboxes", included: true },
      { label: "Text arrival updates", included: true },
      { label: "Routing rules", included: false },
    ],
  },
  {
    name: "Operations",
    monthly: 32,
    yearly: 26,
    note: "For dispatchers coordinating several crews.",
    featured: true,
    features: [
      { label: "Up to 50 seats", included: true },
      { label: "Unlimited inboxes", included: true },
      { label: "Routing rules and travel-time scheduling", included: true },
      { label: "Single sign-on", included: false },
    ],
  },
  {
    name: "Enterprise",
    monthly: 54,
    yearly: 45,
    note: "For regional companies with audit needs.",
    features: [
      { label: "Unlimited seats", included: true },
      { label: "Single sign-on and SCIM", included: true },
      { label: "Audit log retention for 2 years", included: true },
      { label: "Named support manager", included: true },
    ],
  },
];

export function PricingSectionPreview({ variant = "cards" }: { variant?: PricingSectionVariant }) {
  const [period, setPeriod] = useState("yearly");
  return (
    <PricingSection variant={variant} value={period} onValueChange={setPeriod}>
      <PricingSectionHeader>
        <PricingSectionTitle>Pay for the crews you dispatch</PricingSectionTitle>
        <PricingSectionDescription>
          Every plan includes the shared inbox and customer updates. Change plans at any time.
        </PricingSectionDescription>
        <PricingToggleList aria-label="Billing period">
          <PricingToggleOption value="monthly">Monthly</PricingToggleOption>
          <PricingToggleOption value="yearly">
            Yearly <PricingToggleSavings>Save 18%</PricingToggleSavings>
          </PricingToggleOption>
        </PricingToggleList>
      </PricingSectionHeader>
      <PricingSectionPlans>
        {plans.map((plan) => (
          <PricingSectionPlan key={plan.name} featured={plan.featured}>
            <PricingSectionPlanName>
              {plan.name}
              {plan.featured ? (
                <PricingSectionPlanBadge>Most popular</PricingSectionPlanBadge>
              ) : null}
            </PricingSectionPlanName>
            <PricingSectionPlanPrice>
              <PricingTogglePrice period="monthly">\${plan.monthly}</PricingTogglePrice>
              <PricingTogglePrice period="yearly">\${plan.yearly}</PricingTogglePrice>
              <PricingSectionPlanPeriod>per seat / month</PricingSectionPlanPeriod>
            </PricingSectionPlanPrice>
            <PricingSectionPlanDescription>{plan.note}</PricingSectionPlanDescription>
            <PricingSectionPlanFeatures>
              {plan.features.map((feature) => (
                <PricingSectionPlanFeature key={feature.label} included={feature.included}>
                  {feature.label}
                </PricingSectionPlanFeature>
              ))}
            </PricingSectionPlanFeatures>
            <PricingSectionPlanAction href={\`#checkout-\${plan.name.toLowerCase()}\`}>
              {plan.name === "Enterprise" ? "Talk to sales" : \`Choose \${plan.name}\`}
            </PricingSectionPlanAction>
          </PricingSectionPlan>
        ))}
      </PricingSectionPlans>
      <PricingSectionFootnote>
        Prices in US dollars, before tax. Yearly plans are billed once and renew annually.
      </PricingSectionFootnote>
    </PricingSection>
  );
}
`,
    accessibility: [
      "The billing period is an APG radio group from Pricing Toggle with arrow, Home, and End keys.",
      "Each plan is a list item named by its plan heading; the featured plan also says so in text.",
      "Excluded limits use a minus icon plus hidden “Not included” text, so they never depend on the icon.",
    ],
  },
  {
    id: "testimonials-section",
    keywords: ["reviews", "social", "proof", "quotes"],
    name: "Testimonials Section",
    category: "Marketing",
    icon: MessagesSquare,
    description: "Customer stories with people, roles, organizations, and a rating summary.",
    usage: `import {
  TestimonialsSection,
  TestimonialsSectionDescription,
  TestimonialsSectionHeader,
  TestimonialsSectionItem,
  TestimonialsSectionList,
  TestimonialsSectionSummary,
  TestimonialsSectionTitle,
  type TestimonialsSectionVariant,
} from "@/components/uai/testimonials-section";
import {
  TestimonialCardAuthor,
  TestimonialCardAvatar,
  TestimonialCardName,
  TestimonialCardOrganization,
  TestimonialCardProof,
  TestimonialCardQuote,
  TestimonialCardRole,
} from "@/components/ui/uai/testimonial-card";
import { TrustPanelRating } from "@/components/ui/uai/trust-panel";

const stories = [
  {
    quote:
      "We used to lose a morning a week to phone tag. Now the crew lead sees the job, the address, and the photos before leaving the yard.",
    name: "Odile Marchetti",
    initials: "OM",
    role: "Operations Director",
    organization: "Harrowgate Plumbing Co.",
    proof: "#harrowgate-story",
    featured: true,
  },
  {
    quote: "Arrival texts cut our inbound calls by a third in the first month.",
    name: "Kwame Asante",
    initials: "KA",
    role: "Dispatch Lead",
    organization: "Northfield Electric",
  },
  {
    quote:
      "Setup took an afternoon. The routing rules were the first thing our coordinators trusted.",
    name: "Ines Varga",
    initials: "IV",
    role: "Office Manager",
    organization: "Larkspur Landscaping",
  },
  {
    quote: "Our technicians finally stopped driving across town twice in one day.",
    name: "Tomas Reyes",
    initials: "TR",
    role: "Field Supervisor",
    organization: "Calder HVAC Services",
  },
];

export function TestimonialsSectionPreview({
  variant = "grid",
}: {
  variant?: TestimonialsSectionVariant;
}) {
  return (
    <TestimonialsSection variant={variant}>
      <TestimonialsSectionHeader>
        <TestimonialsSectionTitle>
          Service teams that stopped chasing requests
        </TestimonialsSectionTitle>
        <TestimonialsSectionDescription>
          Stories from coordinators and crew leads who moved their day into Ferrow.
        </TestimonialsSectionDescription>
      </TestimonialsSectionHeader>
      <TestimonialsSectionList>
        {stories.map((story) => (
          <TestimonialsSectionItem key={story.name} featured={story.featured}>
            <TestimonialCardQuote>
              <p style={{ margin: 0 }}>“{story.quote}”</p>
            </TestimonialCardQuote>
            <TestimonialCardAuthor>
              <TestimonialCardAvatar>{story.initials}</TestimonialCardAvatar>
              <TestimonialCardName>{story.name}</TestimonialCardName>
              <TestimonialCardRole>{story.role}</TestimonialCardRole>
              <TestimonialCardOrganization>{story.organization}</TestimonialCardOrganization>
            </TestimonialCardAuthor>
            {story.proof ? (
              <TestimonialCardProof href={story.proof}>Read the full story</TestimonialCardProof>
            ) : null}
          </TestimonialsSectionItem>
        ))}
      </TestimonialsSectionList>
      <TestimonialsSectionSummary>
        <TrustPanelRating value={4.7}>from 860 reviews by service teams</TrustPanelRating>
      </TestimonialsSectionSummary>
    </TestimonialsSection>
  );
}
`,
    accessibility: [
      "Stories are list items that render Testimonial Cards, with quotes in blockquote and attribution in figcaption.",
      "The Featured layout changes size and column only; every story keeps the same reading order.",
      "Use a rating summary with its text equivalent instead of stars alone.",
    ],
  },
  {
    id: "faq-section",
    keywords: ["faq", "accordion", "questions"],
    name: "FAQ Section",
    category: "Marketing",
    icon: CircleHelp,
    description: "Searchable questions with accessible disclosure answers.",
    usage: `import {
  FaqSection,
  FaqSectionAnswer,
  FaqSectionDescription,
  FaqSectionEmpty,
  FaqSectionHeader,
  FaqSectionItem,
  FaqSectionList,
  FaqSectionQuestion,
  FaqSectionSearch,
  FaqSectionTitle,
  type FaqSectionVariant,
} from "@/components/uai/faq-section";
import {
  SearchFieldClear,
  SearchFieldControl,
  SearchFieldInput,
  SearchFieldLabel,
  SearchFieldMessage,
} from "@/components/ui/uai/search-field";

const questions = [
  {
    question: "Can we keep our existing phone number?",
    answer:
      "Yes. Forward calls and voicemail to your Ferrow number, or port the number over in about five business days.",
  },
  {
    question: "How does billing work when crews change size?",
    answer:
      "You pay for active seats. Adding someone mid-cycle is prorated, and removed seats are credited on the next invoice.",
  },
  {
    question: "Do customers need to install an app?",
    answer:
      "No. Arrival windows and replies work over text message and email, so customers use what they already have.",
  },
  {
    question: "Where is our data stored?",
    answer:
      "Customer records are stored in the region you choose at signup, encrypted at rest, and backed up every hour.",
  },
  {
    question: "Can we import jobs from a spreadsheet?",
    answer:
      "Upload a CSV with addresses and dates. Ferrow matches columns automatically and shows a preview before importing.",
  },
];

export function FaqSectionPreview({ variant = "list" }: { variant?: FaqSectionVariant }) {
  return (
    <FaqSection variant={variant}>
      <FaqSectionHeader>
        <FaqSectionTitle>Questions before you switch</FaqSectionTitle>
        <FaqSectionDescription>
          Search the answers, or write to support@ferrow.example for anything we missed.
        </FaqSectionDescription>
      </FaqSectionHeader>
      <FaqSectionSearch>
        <SearchFieldLabel style={{ fontWeight: 550 }}>Search questions</SearchFieldLabel>
        <SearchFieldControl>
          <SearchFieldInput placeholder="Try “billing” or “phone”" />
          <SearchFieldClear />
        </SearchFieldControl>
        <SearchFieldMessage />
      </FaqSectionSearch>
      <FaqSectionList>
        {questions.map((item, index) => (
          <FaqSectionItem key={item.question} defaultOpen={index === 0}>
            <FaqSectionQuestion>{item.question}</FaqSectionQuestion>
            <FaqSectionAnswer>
              <p style={{ margin: 0 }}>{item.answer}</p>
            </FaqSectionAnswer>
          </FaqSectionItem>
        ))}
      </FaqSectionList>
      <FaqSectionEmpty>
        <p style={{ margin: 0 }}>No questions match that search.</p>
        <a href="#contact" style={{ color: "var(--uai-text)", fontWeight: 550 }}>
          Ask the support team
        </a>
      </FaqSectionEmpty>
    </FaqSection>
  );
}
`,
    accessibility: [
      "Each question is an h3 button with aria-expanded and aria-controls pointing at its answer.",
      "Search filters by question and answer text; the Search Field status announces when nothing matches.",
      "Escape clears the search, and filtered-out questions are hidden from assistive technology.",
    ],
  },
  {
    id: "call-to-action",
    keywords: ["cta", "banner", "landing"],
    name: "Call to Action",
    category: "Marketing",
    icon: MousePointerClick,
    description: "Close a page with one goal, supporting copy, and reassurance.",
    usage: `import {
  CallToAction,
  CallToActionAction,
  CallToActionActions,
  CallToActionContent,
  CallToActionDescription,
  CallToActionReassurance,
  CallToActionReassuranceItem,
  CallToActionTitle,
  type CallToActionVariant,
} from "@/components/uai/call-to-action";

export function CallToActionPreview({ variant = "banner" }: { variant?: CallToActionVariant }) {
  return (
    <CallToAction variant={variant}>
      <CallToActionContent>
        <CallToActionTitle>Route tomorrow’s requests with Ferrow</CallToActionTitle>
        <CallToActionDescription>
          Connect your inbox in ten minutes. Your first week of jobs imports automatically.
        </CallToActionDescription>
      </CallToActionContent>
      <CallToActionActions>
        <CallToActionAction href="#start-trial">Start a 14-day trial</CallToActionAction>
        <CallToActionAction href="#demo" priority="secondary">
          Book a 20-minute demo
        </CallToActionAction>
      </CallToActionActions>
      <CallToActionReassurance aria-label="Trial terms">
        <CallToActionReassuranceItem>No card required</CallToActionReassuranceItem>
        <CallToActionReassuranceItem>Cancel from settings</CallToActionReassuranceItem>
        <CallToActionReassuranceItem>Keep your data if you leave</CallToActionReassuranceItem>
      </CallToActionReassurance>
    </CallToAction>
  );
}
`,
    accessibility: [
      "The section is labelled by its heading, and actions are links with descriptive text.",
      "The secondary action is underlined text, so the two priorities differ without relying on color.",
      "Reassurance is a list of Trust Panel badges; name it with aria-label.",
    ],
  },
  {
    id: "site-footer",
    keywords: [
      "footer",
      "sitemap",
      "links",
      "legal",
      "copyright",
      "newsletter",
      "language",
      "dark mode",
      "rodapé",
    ],
    name: "Site Footer",
    category: "Marketing",
    icon: PanelBottom,
    description:
      "Close a site with link columns, newsletter sign-up, language and theme controls, and legal links.",
    usage: `"use client";

import { CirclePlay, MessagesSquare, Rss } from "lucide-react";
import { useState } from "react";
import {
  SiteFooter,
  SiteFooterBrand,
  SiteFooterColumn,
  SiteFooterColumnLinks,
  SiteFooterColumns,
  SiteFooterColumnTitle,
  SiteFooterControls,
  SiteFooterCopyright,
  SiteFooterDescription,
  SiteFooterLanguage,
  SiteFooterLanguageOption,
  SiteFooterLegal,
  SiteFooterLink,
  SiteFooterLogo,
  SiteFooterNav,
  SiteFooterNewsletter,
  SiteFooterSocial,
  SiteFooterSocialLink,
  SiteFooterStatus,
  type SiteFooterTheme,
  SiteFooterThemeSwitch,
  type SiteFooterVariant,
} from "@/components/uai/site-footer";
import {
  NewsletterFormField,
  NewsletterFormInput,
  NewsletterFormLabel,
  NewsletterFormMessage,
  NewsletterFormSubmit,
  type NewsletterSubmission,
} from "@/components/ui/uai/newsletter-form";

const subscribers = new Set(["ana@example.com"]);

async function subscribe({ email }: NewsletterSubmission) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  if (subscribers.has(email.toLowerCase())) return "duplicate" as const;
  subscribers.add(email.toLowerCase());
  return "success" as const;
}

function FerrowMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect width="24" height="24" rx="7" fill="currentColor" />
      <path
        d="M7 16.5c2.5 0 2.5-9 5-9s2.5 9 5 9"
        className="stroke-background"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Logo() {
  return (
    <SiteFooterLogo href="#home">
      <FerrowMark />
      Ferrow
    </SiteFooterLogo>
  );
}

function Preferences() {
  const [language, setLanguage] = useState("en");
  // Apply the theme with your provider, for example next-themes' setTheme.
  const [theme, setTheme] = useState<SiteFooterTheme>("system");
  return (
    <SiteFooterControls>
      <SiteFooterLanguage value={language} onValueChange={setLanguage}>
        <SiteFooterLanguageOption value="en">English</SiteFooterLanguageOption>
        <SiteFooterLanguageOption value="pt-BR" lang="pt-BR">
          Português (Brasil)
        </SiteFooterLanguageOption>
        <SiteFooterLanguageOption value="es" lang="es">
          Español
        </SiteFooterLanguageOption>
      </SiteFooterLanguage>
      <SiteFooterThemeSwitch value={theme} onValueChange={setTheme} />
    </SiteFooterControls>
  );
}

function Newsletter() {
  return (
    <SiteFooterNewsletter onSubscribe={subscribe}>
      <NewsletterFormLabel>The route report, once a month</NewsletterFormLabel>
      <NewsletterFormField>
        <NewsletterFormInput placeholder="you@company.com" />
        <NewsletterFormSubmit>Subscribe</NewsletterFormSubmit>
      </NewsletterFormField>
      <NewsletterFormMessage>New routing features and one crew story.</NewsletterFormMessage>
    </SiteFooterNewsletter>
  );
}

function LegalLinks() {
  return (
    <SiteFooterNav aria-label="Legal">
      <SiteFooterLink href="#privacy">Privacy</SiteFooterLink>
      <SiteFooterLink href="#terms">Terms</SiteFooterLink>
      <SiteFooterLink href="#cookies">Cookie settings</SiteFooterLink>
    </SiteFooterNav>
  );
}

export function SiteFooterPreview({ variant = "columns" }: { variant?: SiteFooterVariant }) {
  if (variant === "minimal") {
    return (
      <SiteFooter variant="minimal">
        <SiteFooterBrand>
          <Logo />
        </SiteFooterBrand>
        <SiteFooterNav aria-label="Footer">
          <SiteFooterLink href="#pricing">Pricing</SiteFooterLink>
          <SiteFooterLink href="#changelog">Changelog</SiteFooterLink>
          <SiteFooterLink href="#help">Help center</SiteFooterLink>
          <SiteFooterLink href="#privacy">Privacy</SiteFooterLink>
        </SiteFooterNav>
        <Preferences />
        <SiteFooterCopyright>© 2026 Ferrow Labs</SiteFooterCopyright>
      </SiteFooter>
    );
  }

  const brand = (
    <SiteFooterBrand>
      <Logo />
      <SiteFooterDescription>
        Dispatch and route planning for field-service crews of five to fifty.
      </SiteFooterDescription>
      <SiteFooterSocial aria-label="Ferrow elsewhere">
        <SiteFooterSocialLink href="#community" label="Ferrow community forum">
          <MessagesSquare strokeWidth={1.75} aria-hidden="true" />
        </SiteFooterSocialLink>
        <SiteFooterSocialLink href="#videos" label="Ferrow video tutorials">
          <CirclePlay strokeWidth={1.75} aria-hidden="true" />
        </SiteFooterSocialLink>
        <SiteFooterSocialLink href="#feed" label="Ferrow release feed (RSS)">
          <Rss strokeWidth={1.75} aria-hidden="true" />
        </SiteFooterSocialLink>
      </SiteFooterSocial>
    </SiteFooterBrand>
  );

  if (variant === "centered") {
    return (
      <SiteFooter variant="centered">
        {brand}
        <SiteFooterNav aria-label="Footer">
          <SiteFooterLink href="#routes">Routes</SiteFooterLink>
          <SiteFooterLink href="#pricing">Pricing</SiteFooterLink>
          <SiteFooterLink href="#customers">Customers</SiteFooterLink>
          <SiteFooterLink href="#changelog">Changelog</SiteFooterLink>
          <SiteFooterLink href="#help">Help center</SiteFooterLink>
          <SiteFooterLink href="#careers">Careers</SiteFooterLink>
        </SiteFooterNav>
        <Newsletter />
        <SiteFooterLegal>
          <Preferences />
          <SiteFooterCopyright>© 2026 Ferrow Labs</SiteFooterCopyright>
          <LegalLinks />
          <SiteFooterStatus href="#status">All systems normal</SiteFooterStatus>
        </SiteFooterLegal>
      </SiteFooter>
    );
  }

  return (
    <SiteFooter variant="columns">
      {brand}
      <Newsletter />
      <SiteFooterColumns>
        <SiteFooterColumn>
          <SiteFooterColumnTitle>Product</SiteFooterColumnTitle>
          <SiteFooterColumnLinks>
            <SiteFooterLink href="#routes">Routes</SiteFooterLink>
            <SiteFooterLink href="#dispatch">Dispatch board</SiteFooterLink>
            <SiteFooterLink href="#crew-app">Crew app</SiteFooterLink>
            <SiteFooterLink href="#pricing">Pricing</SiteFooterLink>
            <SiteFooterLink href="#changelog">Changelog</SiteFooterLink>
          </SiteFooterColumnLinks>
        </SiteFooterColumn>
        <SiteFooterColumn>
          <SiteFooterColumnTitle>Resources</SiteFooterColumnTitle>
          <SiteFooterColumnLinks>
            <SiteFooterLink href="#help">Help center</SiteFooterLink>
            <SiteFooterLink href="#guides">Routing guides</SiteFooterLink>
            <SiteFooterLink href="#api">API reference</SiteFooterLink>
            <SiteFooterLink href="#community">Community</SiteFooterLink>
          </SiteFooterColumnLinks>
        </SiteFooterColumn>
        <SiteFooterColumn>
          <SiteFooterColumnTitle>Company</SiteFooterColumnTitle>
          <SiteFooterColumnLinks>
            <SiteFooterLink href="#about">About</SiteFooterLink>
            <SiteFooterLink href="#customers">Customers</SiteFooterLink>
            <SiteFooterLink href="#careers">Careers</SiteFooterLink>
            <SiteFooterLink href="#contact">Contact sales</SiteFooterLink>
          </SiteFooterColumnLinks>
        </SiteFooterColumn>
      </SiteFooterColumns>
      <SiteFooterLegal>
        <SiteFooterCopyright>© 2026 Ferrow Labs</SiteFooterCopyright>
        <LegalLinks />
        <SiteFooterStatus href="#status">All systems normal</SiteFooterStatus>
        <Preferences />
      </SiteFooterLegal>
    </SiteFooter>
  );
}
`,
    accessibility: [
      "The footer is one landmark; every link group is a navigation landmark named by its column heading or an aria-label.",
      "Below 640px each column heading holds a disclosure button with aria-expanded and aria-controls; collapsed links leave the tab order and the accessibility tree.",
      "The theme switch is a radio group with one tab stop: arrow keys, Home, and End move focus and selection together, and each icon segment has a name.",
      "The language select names itself Language and shows the current language as its value; options carry their own lang.",
      "Social links are named by label, their icons are decorative, and the status dot sits beside text that states the status.",
    ],
  },
  {
    id: "waitlist-section",
    keywords: ["waitlist", "signup", "early", "access"],
    name: "Waitlist Section",
    category: "Marketing",
    icon: ListPlus,
    description: "Collect interest with qualification fields, consent, and confirmation.",
    usage: `"use client";

import {
  WaitlistSection,
  WaitlistSectionConfirmation,
  WaitlistSectionConfirmationTitle,
  WaitlistSectionContent,
  WaitlistSectionDescription,
  WaitlistSectionEmail,
  WaitlistSectionForm,
  WaitlistSectionHighlight,
  WaitlistSectionHighlights,
  WaitlistSectionQualification,
  WaitlistSectionQualificationLegend,
  WaitlistSectionRestart,
  WaitlistSectionTitle,
  type WaitlistSectionVariant,
} from "@/components/uai/waitlist-section";
import { FormField, FormFieldInput, FormFieldLabel } from "@/components/ui/uai/form-field";
import {
  NewsletterFormConsent,
  NewsletterFormField,
  NewsletterFormInput,
  NewsletterFormLabel,
  NewsletterFormMessage,
  NewsletterFormSubmit,
  type NewsletterSubmission,
} from "@/components/ui/uai/newsletter-form";

const waitlist = new Set(["ana@example.com"]);

async function join({ email }: NewsletterSubmission) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  if (email.endsWith("@fail.test")) return "error" as const;
  if (waitlist.has(email.toLowerCase())) return "duplicate" as const;
  waitlist.add(email.toLowerCase());
  return "success" as const;
}

export function WaitlistSectionPreview({
  variant = "split",
}: {
  variant?: WaitlistSectionVariant;
}) {
  return (
    <WaitlistSection variant={variant}>
      <WaitlistSectionContent>
        <WaitlistSectionTitle>Join the Ferrow Routes beta</WaitlistSectionTitle>
        <WaitlistSectionDescription>
          Route planning for crews with more than ten stops a day. We are inviting teams in small
          groups through November.
        </WaitlistSectionDescription>
        <WaitlistSectionHighlights>
          <WaitlistSectionHighlight>Invites go out every Tuesday</WaitlistSectionHighlight>
          <WaitlistSectionHighlight>Free during the beta, no card needed</WaitlistSectionHighlight>
        </WaitlistSectionHighlights>
      </WaitlistSectionContent>
      <WaitlistSectionForm onSubscribe={join}>
        <WaitlistSectionQualification>
          <WaitlistSectionQualificationLegend>About your team</WaitlistSectionQualificationLegend>
          <FormField variant="compact">
            <FormFieldLabel>Company</FormFieldLabel>
            <FormFieldInput
              name="company"
              autoComplete="organization"
              placeholder="Larkspur Landscaping"
            />
          </FormField>
          <FormField variant="compact">
            <FormFieldLabel>Crews on the road each day</FormFieldLabel>
            <FormFieldInput name="crews" inputMode="numeric" placeholder="6" />
          </FormField>
        </WaitlistSectionQualification>
        <NewsletterFormLabel>Work email</NewsletterFormLabel>
        <NewsletterFormField>
          <NewsletterFormInput placeholder="you@company.com" />
          <NewsletterFormSubmit pendingLabel="Joining…">Join the waitlist</NewsletterFormSubmit>
        </NewsletterFormField>
        <NewsletterFormConsent>
          Email me about my invite and beta updates. Unsubscribe from any message.
        </NewsletterFormConsent>
        <NewsletterFormMessage
          messages={{ duplicate: "This email is already on the waitlist. Watch for your invite." }}
        >
          Try ana@example.com to see the already-joined state.
        </NewsletterFormMessage>
      </WaitlistSectionForm>
      <WaitlistSectionConfirmation>
        <WaitlistSectionConfirmationTitle>You’re on the list</WaitlistSectionConfirmationTitle>
        <p style={{ margin: 0, color: "var(--uai-muted)" }}>
          We sent a confirmation to <WaitlistSectionEmail />. Expect your invite within three weeks.
        </p>
        <WaitlistSectionRestart>Add another email</WaitlistSectionRestart>
      </WaitlistSectionConfirmation>
    </WaitlistSection>
  );
}
`,
    accessibility: [
      "Qualification fields sit in a fieldset with a legend, and every input has a visible label.",
      "Email and consent validation come from Newsletter Form and are announced in its status message.",
      "After a successful signup, focus moves to the confirmation status so the result is announced.",
    ],
  },
  {
    id: "contact-section",
    keywords: ["contact", "form", "support"],
    name: "Contact Section",
    category: "Marketing",
    icon: Contact,
    description: "Contact options, availability, a message form with its states, and expectations.",
    usage: `"use client";

import { Headset, Mail, MessagesSquare } from "lucide-react";
import {
  ContactSection,
  ContactSectionAvailability,
  ContactSectionDescription,
  ContactSectionDetails,
  ContactSectionError,
  ContactSectionExpectation,
  ContactSectionExpectations,
  ContactSectionField,
  ContactSectionFieldError,
  ContactSectionFields,
  ContactSectionForm,
  ContactSectionHeader,
  ContactSectionOption,
  ContactSectionOptionDetail,
  ContactSectionOptionIcon,
  ContactSectionOptionLink,
  ContactSectionOptions,
  ContactSectionOptionTitle,
  ContactSectionReset,
  ContactSectionSubmit,
  ContactSectionSuccess,
  ContactSectionTitle,
  type ContactSectionVariant,
} from "@/components/uai/contact-section";
import { FormFieldInput, FormFieldLabel, FormFieldTextarea } from "@/components/ui/uai/form-field";
import { StatusBannerDescription, StatusBannerTitle } from "@/components/ui/uai/status-banner";

async function send(data: FormData) {
  await new Promise((resolve) => setTimeout(resolve, 700));
  return String(data.get("email")).endsWith("@fail.test")
    ? ("error" as const)
    : ("success" as const);
}

export function ContactSectionPreview({ variant = "split" }: { variant?: ContactSectionVariant }) {
  return (
    <ContactSection variant={variant}>
      <ContactSectionDetails>
        <ContactSectionHeader>
          <ContactSectionTitle>Talk to the Ferrow team</ContactSectionTitle>
          <ContactSectionDescription>
            Questions about plans, migrations, or a tricky dispatch setup. A person reads every
            message.
          </ContactSectionDescription>
        </ContactSectionHeader>
        <ContactSectionAvailability available>
          Support is online now · Monday to Friday, 7:00–19:00 CET
        </ContactSectionAvailability>
        <ContactSectionOptions>
          <ContactSectionOption>
            <ContactSectionOptionIcon>
              <Mail size={14} />
            </ContactSectionOptionIcon>
            <ContactSectionOptionTitle>Email</ContactSectionOptionTitle>
            <ContactSectionOptionDetail>Replies within one business day</ContactSectionOptionDetail>
            <ContactSectionOptionLink href="mailto:hello@ferrow.example">
              hello@ferrow.example
            </ContactSectionOptionLink>
          </ContactSectionOption>
          <ContactSectionOption>
            <ContactSectionOptionIcon>
              <Headset size={14} />
            </ContactSectionOptionIcon>
            <ContactSectionOptionTitle>Phone</ContactSectionOptionTitle>
            <ContactSectionOptionDetail>For urgent outages</ContactSectionOptionDetail>
            <ContactSectionOptionLink href="tel:+15550134200">
              +1 555 013 4200
            </ContactSectionOptionLink>
          </ContactSectionOption>
          <ContactSectionOption>
            <ContactSectionOptionIcon>
              <MessagesSquare size={14} />
            </ContactSectionOptionIcon>
            <ContactSectionOptionTitle>Community</ContactSectionOptionTitle>
            <ContactSectionOptionDetail>Ask other dispatchers</ContactSectionOptionDetail>
            <ContactSectionOptionLink href="#community">Open the forum</ContactSectionOptionLink>
          </ContactSectionOption>
        </ContactSectionOptions>
      </ContactSectionDetails>
      <ContactSectionForm onSend={send} aria-label="Send the team a message">
        <ContactSectionFields>
          <ContactSectionField required>
            <FormFieldLabel>Name</FormFieldLabel>
            <FormFieldInput name="name" autoComplete="name" />
            <ContactSectionFieldError />
          </ContactSectionField>
          <ContactSectionField required>
            <FormFieldLabel>Work email</FormFieldLabel>
            <FormFieldInput name="email" type="email" autoComplete="email" />
            <ContactSectionFieldError />
          </ContactSectionField>
          <ContactSectionField required>
            <FormFieldLabel>How can we help?</FormFieldLabel>
            <FormFieldTextarea name="message" rows={4} />
            <ContactSectionFieldError />
          </ContactSectionField>
          <ContactSectionExpectations aria-label="What happens next">
            <ContactSectionExpectation>
              A support specialist replies by email.
            </ContactSectionExpectation>
            <ContactSectionExpectation>
              Use an address ending in @fail.test to preview the error state.
            </ContactSectionExpectation>
          </ContactSectionExpectations>
          <ContactSectionSubmit>Send message</ContactSectionSubmit>
        </ContactSectionFields>
        <ContactSectionError>
          <StatusBannerTitle>Your message wasn’t sent</StatusBannerTitle>
          <StatusBannerDescription>
            Check your connection and try again. Your text is still in the form.
          </StatusBannerDescription>
        </ContactSectionError>
        <ContactSectionSuccess>
          <StatusBannerTitle>Message sent</StatusBannerTitle>
          <StatusBannerDescription>
            We’ll reply within one business day. A copy is on its way to your inbox.
          </StatusBannerDescription>
        </ContactSectionSuccess>
        <ContactSectionReset>Send another message</ContactSectionReset>
      </ContactSectionForm>
    </ContactSection>
  );
}
`,
    accessibility: [
      "Availability is stated in text; the status dot is decorative.",
      "Invalid fields get aria-invalid and an inline message tied by aria-describedby, and the first one takes focus; the submit stays focusable while pending with aria-disabled.",
      "Success and failure render as Status Banners: success is a polite status, failure is an alert.",
    ],
  },
];
