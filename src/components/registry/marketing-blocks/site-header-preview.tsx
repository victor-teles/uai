"use client";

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
