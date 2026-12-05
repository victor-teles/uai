import { expect, test } from "bun:test";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  NewsletterFormField,
  NewsletterFormInput,
  NewsletterFormLabel,
  NewsletterFormMessage,
  NewsletterFormSubmit,
} from "@/components/ui/uai/newsletter-form";
import {
  SITE_FOOTER_VARIANTS,
  SiteFooter,
  SiteFooterBrand,
  SiteFooterColumn,
  SiteFooterColumnLinks,
  SiteFooterColumns,
  SiteFooterColumnTitle,
  SiteFooterControls,
  SiteFooterCopyright,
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
  SiteFooterThemeOption,
  SiteFooterThemeSwitch,
  type SiteFooterVariant,
} from "@/registry/uai/blocks/site-footer";

function Fixture({
  variant,
  onTheme,
  onLanguage,
  onSubscribe = () => "success",
}: {
  variant?: SiteFooterVariant;
  onTheme?: (theme: SiteFooterTheme) => void;
  onLanguage?: (language: string) => void;
  onSubscribe?: () => "success";
}) {
  return (
    <SiteFooter variant={variant}>
      <SiteFooterBrand>
        <SiteFooterLogo href="/">Ferrow</SiteFooterLogo>
        <SiteFooterSocial aria-label="Ferrow elsewhere">
          <SiteFooterSocialLink href="#forum" label="Ferrow community forum">
            <svg aria-hidden="true" />
          </SiteFooterSocialLink>
        </SiteFooterSocial>
      </SiteFooterBrand>
      <SiteFooterNewsletter onSubscribe={onSubscribe}>
        <NewsletterFormLabel>Monthly route report</NewsletterFormLabel>
        <NewsletterFormField>
          <NewsletterFormInput />
          <NewsletterFormSubmit>Subscribe</NewsletterFormSubmit>
        </NewsletterFormField>
        <NewsletterFormMessage />
      </SiteFooterNewsletter>
      <SiteFooterColumns>
        <SiteFooterColumn>
          <SiteFooterColumnTitle>Product</SiteFooterColumnTitle>
          <SiteFooterColumnLinks>
            <SiteFooterLink href="#routes">Routes</SiteFooterLink>
            <SiteFooterLink href="#pricing" aria-current="page">
              Pricing
            </SiteFooterLink>
          </SiteFooterColumnLinks>
        </SiteFooterColumn>
        <SiteFooterColumn defaultOpen>
          <SiteFooterColumnTitle>Company</SiteFooterColumnTitle>
          <SiteFooterColumnLinks>
            <SiteFooterLink href="#about">About</SiteFooterLink>
          </SiteFooterColumnLinks>
        </SiteFooterColumn>
      </SiteFooterColumns>
      <SiteFooterLegal>
        <SiteFooterCopyright>© 2026 Ferrow Labs</SiteFooterCopyright>
        <SiteFooterNav aria-label="Legal">
          <SiteFooterLink href="#privacy">Privacy</SiteFooterLink>
        </SiteFooterNav>
        <SiteFooterStatus href="#status">All systems normal</SiteFooterStatus>
        <SiteFooterControls>
          <SiteFooterLanguage defaultValue="en" onValueChange={onLanguage}>
            <SiteFooterLanguageOption value="en">English</SiteFooterLanguageOption>
            <SiteFooterLanguageOption value="pt-BR" lang="pt-BR">
              Português (Brasil)
            </SiteFooterLanguageOption>
          </SiteFooterLanguage>
          <SiteFooterThemeSwitch onValueChange={onTheme} />
        </SiteFooterControls>
      </SiteFooterLegal>
    </SiteFooter>
  );
}

test("is a footer whose link groups are named navigation landmarks", () => {
  render(<Fixture />);
  const footer = screen.getByRole("contentinfo");
  expect(footer.dataset.variant).toBe("columns");
  const product = within(footer).getByRole("navigation", { name: /Product/ });
  expect(within(product).getAllByRole("listitem")).toHaveLength(2);
  expect(within(product).getByText("Pricing").getAttribute("aria-current")).toBe("page");
  within(footer).getByRole("navigation", { name: /Company/ });
  within(footer).getByRole("navigation", { name: "Legal" });
  const social = within(footer).getByRole("list", { name: "Ferrow elsewhere" });
  expect(within(social).getByRole("link").getAttribute("aria-label")).toBe(
    "Ferrow community forum",
  );
  const status = within(footer).getByRole("link", { name: "All systems normal" });
  expect(status.dataset.tone).toBe("operational");
  expect(status.querySelector("[aria-hidden=true]")).not.toBeNull();
});

test("column headings hold disclosure buttons wired to their links", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const heading = screen.getByRole("heading", { level: 2, name: /Product/ });
  const trigger = within(heading).getByRole("button");
  const links = document.getElementById(trigger.getAttribute("aria-controls") ?? "");
  expect(links?.dataset.slot).toBe("site-footer-column-links");
  expect(trigger.getAttribute("aria-expanded")).toBe("false");
  expect(links?.parentElement?.parentElement?.dataset.state).toBe("closed");
  await user.click(trigger);
  expect(trigger.getAttribute("aria-expanded")).toBe("true");
  expect(links?.parentElement?.parentElement?.dataset.state).toBe("open");
  const company = within(screen.getByRole("heading", { level: 2, name: /Company/ })).getByRole(
    "button",
  );
  expect(company.getAttribute("aria-expanded")).toBe("true");
});

test("the theme switch is a radio group with one tab stop that reports changes", async () => {
  const user = userEvent.setup();
  const changes: SiteFooterTheme[] = [];
  render(<Fixture onTheme={(theme) => changes.push(theme)} />);
  const group = screen.getByRole("radiogroup", { name: "Theme" });
  const radios = within(group).getAllByRole("radio");
  expect(radios.map((radio) => radio.getAttribute("aria-label"))).toEqual([
    "Light",
    "Dark",
    "System",
  ]);
  const system = within(group).getByRole("radio", { name: "System" });
  expect(system.getAttribute("aria-checked")).toBe("true");
  expect(radios.map((radio) => radio.tabIndex)).toEqual([-1, -1, 0]);
  expect(system.className).toContain("rounded-full");

  system.focus();
  await user.keyboard("{ArrowRight}");
  const light = within(group).getByRole("radio", { name: "Light" });
  expect(document.activeElement).toBe(light);
  expect(light.getAttribute("aria-checked")).toBe("true");
  await user.keyboard("{End}");
  await user.click(within(group).getByRole("radio", { name: "Dark" }));
  expect(changes).toEqual(["light", "system", "dark"]);
});

test("the language select shows the current label and reports the choice", async () => {
  const user = userEvent.setup();
  const changes: string[] = [];
  render(<Fixture onLanguage={(language) => changes.push(language)} />);
  const select = screen.getByRole("combobox", { name: "Language" });
  expect(select.textContent).toBe("English");
  await user.click(select);
  await user.click(screen.getByRole("option", { name: "Português (Brasil)" }));
  expect(changes).toEqual(["pt-BR"]);
  expect(screen.getByRole("combobox", { name: "Language" }).textContent).toBe("Português (Brasil)");
});

test("the newsletter is a Newsletter Form inside the footer", async () => {
  const user = userEvent.setup();
  render(<Fixture />);
  const footer = screen.getByRole("contentinfo");
  const form = footer.querySelector("form");
  expect(form?.dataset.slot).toBe("site-footer-newsletter");
  expect(form?.dataset.variant).toBe("inline");
  await user.type(within(footer).getByLabelText("Monthly route report"), "ana@example.com");
  await user.click(within(footer).getByRole("button", { name: "Subscribe" }));
  expect(await within(footer).findByText(/You’re subscribed/)).toBeTruthy();
});

test("a theme switch without its current value keeps the first option tabbable", () => {
  render(
    <SiteFooter>
      <SiteFooterThemeSwitch aria-label="Appearance">
        <SiteFooterThemeOption value="light" aria-label="Claro" />
        <SiteFooterThemeOption value="dark" aria-label="Escuro" />
      </SiteFooterThemeSwitch>
    </SiteFooter>,
  );
  const radios = within(screen.getByRole("radiogroup", { name: "Appearance" })).getAllByRole(
    "radio",
  );
  expect(radios.map((radio) => radio.tabIndex)).toEqual([0, -1]);
});

test("a status without a link keeps its attributes", () => {
  render(
    <SiteFooter>
      <SiteFooterStatus id="status" title="Updated 2 minutes ago">
        All systems normal
      </SiteFooterStatus>
    </SiteFooter>,
  );
  const status = screen.getByText("All systems normal");
  expect(status.id).toBe("status");
  expect(status.getAttribute("title")).toBe("Updated 2 minutes ago");
});

test("renders every variant, accepts custom theme options, and guards its parts", () => {
  for (const variant of SITE_FOOTER_VARIANTS) {
    const view = render(<Fixture variant={variant} />);
    expect(view.container.querySelector("footer")?.dataset.variant).toBe(variant);
    view.unmount();
  }
  const view = render(
    <SiteFooter>
      <SiteFooterThemeSwitch defaultValue="dark" aria-label="Appearance">
        <SiteFooterThemeOption value="light" aria-label="Claro" />
        <SiteFooterThemeOption value="dark" aria-label="Escuro" />
      </SiteFooterThemeSwitch>
    </SiteFooter>,
  );
  const group = screen.getByRole("radiogroup", { name: "Appearance" });
  expect(within(group).getByRole("radio", { name: "Escuro" }).getAttribute("aria-checked")).toBe(
    "true",
  );
  view.unmount();
  expect(() => render(<SiteFooterBrand />)).toThrow(
    "SiteFooterBrand must be used within SiteFooter",
  );
  expect(() =>
    render(
      <SiteFooter>
        <SiteFooterColumnTitle>Product</SiteFooterColumnTitle>
      </SiteFooter>,
    ),
  ).toThrow("SiteFooterColumnTitle must be used within SiteFooterColumn");
  expect(() => render(<SiteFooterThemeOption value="light" />)).toThrow(
    "SiteFooterThemeOption must be used within SiteFooterThemeSwitch",
  );
});
