"use client";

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
