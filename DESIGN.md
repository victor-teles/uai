---
name: Uai
description: A component workbench for source-owned components. Graphite surfaces with a lime site signal; installed components keep the blue accent.
colors:
  accent: "oklch(0.57 0.185 257)"
  accent-foreground: "oklch(1 0 0)"
  signal: "oklch(0.91 0.2 122)"
  signal-foreground: "oklch(0.2 0.02 122)"
  signal-ink-light: "oklch(0.5 0.13 128)"
  signal-ink-dark: "oklch(0.91 0.2 122)"
  canvas-light: "oklch(0.975 0.001 260)"
  surface-light: "oklch(1 0 0)"
  surface-raised-light: "oklch(0.94 0.003 260)"
  border-light: "oklch(0.915 0.003 260)"
  border-strong-light: "oklch(0.84 0.005 260)"
  text-light: "oklch(0.247 0.006 258)"
  muted-light: "oklch(0.43 0.01 260)"
  subtle-light: "oklch(0.52 0.01 260)"
  canvas-dark: "oklch(0.226 0.004 264)"
  surface-dark: "oklch(0.26 0.006 271)"
  surface-raised-dark: "oklch(0.293 0.006 271)"
  border-dark: "oklch(0.315 0.006 268)"
  border-strong-dark: "oklch(0.39 0.007 268)"
  text-dark: "oklch(0.964 0.002 248)"
  muted-dark: "oklch(0.79 0.008 261)"
  subtle-dark: "oklch(0.69 0.01 264)"
  success: "oklch(0.705 0.154 154)"
  warning: "oklch(0.746 0.156 56)"
  danger: "oklch(0.666 0.18 21)"
typography:
  display:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  title:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: 1.4
  emphasis:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
  navigation:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.78rem"
    fontWeight: 400
    lineHeight: 1.4
  caption:
    fontFamily: "Inter Variable, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.72rem"
    fontWeight: 400
    lineHeight: 1.4
  mono:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.72rem"
    fontWeight: 400
    lineHeight: 1
  code:
    fontFamily: "Geist Mono Variable, ui-monospace, monospace"
    fontSize: "0.74rem"
    fontWeight: 400
    lineHeight: 1.7
rounded:
  xs: "5px"
  sm: "6px"
  interactive: "7px"
  md: "8px"
  control: "8px"
  lg: "10px"
  xl: "12px"
  composer: "14px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  xxl: "32px"
components:
  nav-item-active:
    backgroundColor: "{colors.surface-raised-dark}"
    textColor: "{colors.text-dark}"
    rounded: "0"
    height: "28px"
  specimen:
    backgroundColor: "color-mix(in oklab, canvas 97%, text)"
    rounded: "0"
    minHeight: "480px"
  segmented-pill:
    backgroundColor: "color-mix(in oklab, surface-raised 65%, transparent)"
    rounded: "{rounded.pill}"
    height: "24px"
  segmented-thumb:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-foreground}"
    rounded: "{rounded.pill}"
  site-install:
    backgroundColor: "{colors.signal}"
    textColor: "{colors.signal-foreground}"
    rounded: "{rounded.pill}"
    height: "34px"
  primary-action:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.accent-foreground}"
    rounded: "{rounded.pill}"
    height: "30px"
  secondary-action:
    backgroundColor: "{colors.surface-raised-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.pill}"
    height: "30px"
  prompt-composer:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "6px"
  prompt-composer-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "4px"
  prompt-send:
    backgroundColor: "{colors.text-dark}"
    textColor: "{colors.surface-dark}"
    rounded: "{rounded.control}"
    height: "28px"
    width: "28px"
  prompt-send-compact:
    backgroundColor: "{colors.text-dark}"
    textColor: "{colors.surface-dark}"
    rounded: "{rounded.sm}"
    height: "24px"
    width: "24px"
  prompt-menu:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "4px"
  thinking:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
  approval-card:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "16px"
  approval-action:
    backgroundColor: "{colors.text-dark}"
    textColor: "{colors.surface-dark}"
    rounded: "{rounded.control}"
    height: "32px"
  task-list:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
  task-list-timeline:
    backgroundColor: "transparent"
    textColor: "{colors.text-dark}"
    rounded: "0px"
  task-list-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
  sign-in-card:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "20px"
  sign-in-card-split:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "24px"
  sign-in-card-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "14px"
  sign-up-card:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "20px"
  sign-up-card-split:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "24px"
  sign-up-card-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "14px"
  password-recovery:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "20px"
  password-recovery-split:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "0px"
  password-recovery-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "14px"
  coupon-field:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    height: "44px"
  coupon-field-pill:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.pill}"
    height: "44px"
  coupon-field-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    height: "34px"
  coupon-apply:
    backgroundColor: "{colors.text-dark}"
    textColor: "{colors.surface-dark}"
    rounded: "{rounded.lg}"
    height: "34px"
  quantity-picker:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    height: "44px"
  quantity-picker-pill:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.pill}"
    height: "44px"
  quantity-picker-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    height: "34px"
  cart-item:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "16px"
  cart-item-plain:
    backgroundColor: "transparent"
    textColor: "{colors.text-dark}"
    rounded: "0px"
    padding: "0px 0px 18px"
  cart-item-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "12px"
  price-summary:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "18px"
  price-summary-plain:
    backgroundColor: "transparent"
    textColor: "{colors.text-dark}"
    rounded: "0px"
    padding: "0px"
  price-summary-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "12px"
  order-status:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "18px"
  order-status-plain:
    backgroundColor: "transparent"
    textColor: "{colors.text-dark}"
    rounded: "0px"
    padding: "0px"
  order-status-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    padding: "12px"
  app-header-bar:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "0px"
    height: "56px"
    padding: "0px 16px"
  app-header-floating:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    height: "56px"
    padding: "8px"
  app-header-compact:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "4px 6px"
  install-command:
    backgroundColor: "color-mix(in oklab, canvas 97%, text)"
    textColor: "{colors.muted-dark}"
    rounded: "{rounded.lg}"
    height: "40px"
  command-palette:
    backgroundColor: "{colors.surface-dark}"
    textColor: "{colors.text-dark}"
    rounded: "{rounded.composer}"
    padding: "4px"
  highlighted-code:
    backgroundColor: "color-mix(in oklab, canvas 97%, text)"
    textColor: "{colors.text-dark}"
    typography: "{typography.code}"
    rounded: "{rounded.composer}"
---

# Design System: Uai

## Overview

**Creative North Star: "A component workbench"**

The site is laid out like a developer tool: a file tree on the left, a ruled canvas in the middle, and an inspector on the right. Graphite neutrals carry structure, Geist Mono carries the chrome, and one lime **signal** marks what is active or actionable on the site. The site does not borrow the layout of other component galleries; its identity comes from the workbench.

The distributed components keep their own language: warm graphite, soft medium-weight type, tonal surfaces before borders, pill controls, and a blue accent. The signal never reaches the shadcn tokens, so the specimen on the canvas looks exactly like the installed component.

**Key Characteristics:**

- A full-width shell: a 48px top bar, a 248px file-tree sidebar, and the page. Solid 1px hairlines divide the regions.
- The overview is the catalog: one search field that matches needs as well as names, a category filter, and a card with a thumbnail for every item, right under the intro.
- One URL per registry item (`/components/<id>`), numbered in reading order with previous and next links.
- Component pages pair a ruled canvas with crop marks and a sticky inspector holding the title, install command, anatomy, and accessibility checks. The variant switch floats over the bottom of the canvas.
- Lime is site-only: the brand tile, the install pill, the active variant, the active file marker, and focus. Installed components keep accent blue for their single primary action.
- Medium weight (500) carries emphasis. 600 is reserved for page titles and one headline per card. Never 700.
- Every registry item in the catalog (the site prints the live component and block counts) with live specimens, usage, installation, and accessibility notes.

## Colors

Warm graphite neutrals carry structure on both layers. The site adds a lime signal; distributed components use one accent blue for the primary action, links, and selection.

### Signal (site only)

- **Signal** (`oklch(0.91 0.2 122)` in both themes): Fills on the docs site only: the brand tile, the install pill, the segmented thumb, and the a11y check marks. Text on it is **Signal Foreground** (`oklch(0.2 0.02 122)`).
- **Signal Ink** (`oklch(0.5 0.13 128)` light, `oklch(0.91 0.2 122)` dark): The same hue for text and strokes: the active file marker, crop marks, the canvas `variant="…"` label, focus outlines, and text selection. Bright lime fails contrast as text on the light canvas, so light mode uses the darker olive.
- Signal lives in `--uai-signal*` site variables. It never feeds `--primary`, `--ring`, or the `uai-theme` registry item.

### Accent (distributed components)

- **Accent** (`oklch(0.57 0.185 257)` in both themes): Primary affirmative buttons (Approve, Continue, Save, Apply, Checkout), selected checkboxes and radios, links, and focus rings. White text on it meets AA.

### Neutral

- **Canvas** (`oklch(0.226 0.004 264)` dark, `oklch(0.975 0.001 260)` light): Page background. Specimens tint it 3% toward the text color.
- **Surface** (`oklch(0.26 0.006 271)`): Cards, panels, popovers, and the command palette.
- **Raised** (`oklch(0.293 0.006 271)`): Hover fills, chips, secondary buttons, selected rows, and the active nav item.
- **Border** (`oklch(0.315 0.006 268)`): Hairlines. Prefer tone and spacing first.
- **Border Strong** (`oklch(0.39 0.007 268)`): Focused fields, floating-menu outlines, idle send, and the segmented thumb ring.
- **Text** (`oklch(0.964 0.002 248)`): Headings and primary labels.
- **Muted** (`oklch(0.79 0.008 261)` dark, `oklch(0.43 0.01 260)` light): Body copy in dense surfaces and inactive navigation.
- **Subtle** (`oklch(0.69 0.01 264)` dark, `oklch(0.52 0.01 260)` light): Tertiary metadata only: numbers, timestamps, counts, captions, and placeholders.

### Status

- **Success** (`oklch(0.705 0.154 154)`), **Warning** (`oklch(0.746 0.156 56)`), **Danger** (`oklch(0.666 0.18 21)`). Fills (dots, bars, tints, borders, solid buttons) use these values.
- **Status ink**: the text form of each status color, for text, icons, badges, and links over the surface or a 14% tint of the same color. Each ink keeps its hue and chroma and only moves lightness to clear 4.5:1. Light: **Success Ink** `oklch(0.5 0.15 153)`, **Warning Ink** `oklch(0.54 0.16 55)`, **Danger Ink** `oklch(0.54 0.2 23)`, **Accent Ink** `oklch(0.485 0.185 257)`. Dark: `oklch(0.705 0.154 154)`, `oklch(0.746 0.156 56)`, `oklch(0.71 0.18 21)`, `oklch(0.72 0.185 257)`. Components read them as `text-success-ink`, `text-warning-ink`, `text-destructive-ink`, and `text-primary-ink`; never mix a status color toward the foreground for text. Badges use the ink as text over a 14% tint of the fill color, at 11.5px / 500 in a pill.

**The One Primary Rule.** A surface has at most one accent-filled action. Secondary actions use a Raised fill with no border.

**The Ink Send Rule.** Prompt Composer send uses Text on Surface when it can submit, and Border Strong when idle. Never accent.

### Primitives

Distributed components compose the consumer's shadcn primitives — `Button`, `Input`, `Textarea`, `Label`, `Select`, `Checkbox`, `RadioGroup`, `ToggleGroup`, `Dialog`, `AlertDialog`, `Sheet`, `DropdownMenu`, `Popover`, `Collapsible`, `Accordion`, `Tabs`, `Toggle`, `Table`, `Progress`, `Badge`, `Avatar`, `Skeleton`, `Separator`, `Breadcrumb` — instead of re-implementing them with native elements. The primitive owns base behavior and accessibility; the Uai part layers the rules in this document on top through `className`, so a pill button is a shadcn `Button` with Uai radius, height, and type. Native elements remain only where no primitive matches the semantics (description lists, step lists, calendar grids, drag handles), and where a primitive would break the part's contract: card surfaces stay sections because `Card` has no `asChild` and most parts have non-card variants, and Command Menu keeps its own listbox because cmdk cannot express its ARIA. See `plans/shadcn-primitives.md`.

### Theme tokens

Distributed components read the standard shadcn theme tokens, never `--uai-*` variables. The `uai-theme` registry item fills those tokens with the palette above, so installing it gives the Uai look, and a consumer who keeps their own shadcn theme gets components that match their app. Eight tokens extend the shadcn set: `subtle-foreground`, `border-strong`, `success`, `warning`, and the text inks `success-ink`, `warning-ink`, `destructive-ink`, and `primary-ink`.

| Uai role | Token | Example classes |
| --- | --- | --- |
| Canvas | `background` | `bg-background` |
| Surface | `card`, `popover` | `bg-card`, `bg-popover` |
| Raised | `muted`, `accent`, `secondary` | `bg-muted`, `hover:bg-accent`, `bg-secondary` |
| Border / Border Strong | `border`, `border-strong` | `border`, `border-border-strong` |
| Text | `foreground` | `text-foreground` |
| Muted | `muted-foreground` | `text-muted-foreground` |
| Subtle | `subtle-foreground` | `text-subtle-foreground` |
| Accent | `primary`, `ring` | `bg-primary text-primary-foreground` |
| Success / Warning / Danger | `success`, `warning`, `destructive` | `bg-success/14 text-success` |

The theme also ships `ease-out-quint`, the `shimmer-text` utility for live labels, and the `animate-skeleton-shimmer`, `animate-indeterminate`, `animate-ring-pulse`, `animate-grow-x`, `animate-grow-y`, and `animate-shake` animations. Entrances and pop-ins use `tw-animate-css`.

## Typography

**Sans:** Inter Variable (site). Distributed components inherit the consumer's sans font.  
**Mono:** Geist Mono Variable, for commands, code, numbers in the catalog, and shortcuts.

### Hierarchy

- **Display** (600, `1.75rem`, `-0.025em`): The overview headline only.
- **Title** (600, `1.375rem`, `-0.02em`): The component name at the top of the inspector, under a mono `component · 20/98` eyebrow. The Theming page title uses `1.25rem`.
- **Section** (600, `0.84rem`): Category headings on the overview and Theming sections. Workbench panel titles (Code example) use 500 at `0.78rem`.
- **Chrome** (Geist Mono, 400, 11–12px): The file tree, breadcrumbs, the canvas toolbar, inspector labels (lowercase), the anatomy tree, and segmented labels.
- **Body** (400, 13px / 18px): Descriptions and fields.
- **Emphasis** (500, 13px): Row titles, buttons, tabs, and labels.
- **Navigation** (400, 12.5px; 500 when active).
- **Caption** (400, 11–11.5px, Subtle): Group labels, metadata, and stage captions. Sentence case, no tracking.

## Layout

The desktop shell is full width. A sticky 48px top bar holds the brand tile, a mono breadcrumb (`forms / prompt-composer.tsx`, where the category links to the catalog filtered to it), the ⌘K search pill, and the theme toggle. Below it, a 248px sticky sidebar holds the file tree, and the page fills the rest.

Component pages are a workbench that fills the viewport like an editor: the workspace column on the left and a 316px inspector on the right. Each pane scrolls on its own; the page itself does not scroll on desktop.

- **Workspace:** A 36px mono toolbar (`canvas`, the current `variant="…"` in Signal Ink, the category), the ruled specimen with the floating variant switch, and a 320px bottom dock. The dock scrolls and holds the Code example panel, then the Manual installation panel. Panel heads stick to the top of the dock.
- **Inspector:** The header (eyebrow, title, description), then Install (with an "Install manually" link that jumps to the dock panel), Anatomy (Composes for blocks), and Accessibility sections, and the previous/next pager at the bottom.
- **Resizing:** The sidebar (200–420px), the inspector (260–560px), and the dock (120–960px, always leaving 200px of canvas) resize from handles on their edges. Sizes persist per browser.

The overview and Theming pages use a 1040px document column with 48px top padding: the overview intro, the catalog, a live scene, and "Best of Uai". The catalog comes first because the page's job is finding an item; the scene and the featured tiles follow it under a hairline.

The catalog is a search field, a row of category pills, a result count, and a grid of cards. With no filter the cards are grouped by category under Section headings, in the same order as the file tree. Choosing a category or typing a query replaces the groups with one flat list, ranked best match first for a query. The query and the category live in the URL (`/?category=forms&q=upload`), so a filtered catalog can be linked and reloaded. Only the search field sticks under the top bar while the grid scrolls.

The live scene ("One request, whole product") runs one request through four real components on a 600px ruled stage: Prompt Composer types "Charge order #4821 to Casa Aroeira with Pix" and sends, Thinking logs the lookup, Approval Card asks before the charge, and Pix Payment shows the QR code until it is paid, in a 10s cycle. The agent lane (400px) slides left in 300ms when the 360px checkout lane arrives; below a 760px stage there is one lane and checkout replaces the agent cards. Cards grow their row with grid rows in 300ms and pop in from 0.96 in 180ms; everything exits in 160ms. No single animation runs longer than 300ms. It starts after the stage has been at least 50% visible for 200ms, plays two cycles, and rests on the approved and paid frame with a Replay button. It pauses off screen, on a hidden tab, with its Pause button (WCAG 2.2.2), and while keyboard focus is inside it. A chapter pill (Prompt, Think, Approve, Pay) seeks. The components are `aria-hidden` and `inert`; an sr-only caption tells the story. With reduced motion it shows the rest frame, the pill switches between chapter stills, and there is no Pause button.

"Best of Uai" is eight featured tiles in a two-column bento (one column at 760px and below); Agent Run and Kanban Board span the row. Each tile is a ruled specimen of the real component above an icon, catalog number, name, category, and the one-line catalog description. The name is a stretched link to `/components/<id>` and the tile's only tab stop; the specimen is `aria-hidden` and `inert`, so nothing in a demo can take focus. A tile plays its signature interaction once when at least 60% of it is on screen, at most two at a time, pauses off screen or on a hidden tab, and rests on its final frame. Hover (fine pointers) or keyboard focus replays it after a 300ms dwell. Tiles fade up 6px in 240ms with a 40ms stagger capped at the sixth; hover raises the background, rings it with the strong border in 120ms, and steps the crop marks out 4px in 160ms; focus draws a 2px signal-ink outline; press scales the tile to 0.99 in 140ms. With reduced motion, every tile renders its final frame and nothing moves.

Below 1180px, the page scrolls as one document again and the inspector and dock handles hide. The inspector dissolves into the flow: title and Install come first, then the canvas, code, and manual installation, then Anatomy, Accessibility, and the pager. Below 900px, the sidebar becomes a full-screen drawer opened from a menu button in the top bar, its handle hides, and the breadcrumb and search label hide. The page never scrolls horizontally.

Navigation: ⌘K or `/` opens the command palette from anywhere. It supports arrow keys, Home, End, and Enter, and routes to the item's URL.

Search is one function shared by the palette and the catalog (`src/components/registry/search.ts`). It matches an item's name, id, category, description, and the `keywords` its catalog entry lists: the words people type for a need (`login`, `otp`, `pagamento`) that the name does not contain. Every word of the query must match. Case and accents are ignored, and an id typed without its hyphens (`datatable`) still matches. A name match ranks above a keyword match, which ranks above a category or description match.

## Elevation & Depth

Depth comes from tone. Cards are Surface on Canvas, and specimens are a 3% tint of Canvas. Lifted exceptions:

- **Floating menu / palette** (a 1px Border Strong ring plus `0 10px 28px` black at 42%): Popovers, composer menus, and the command palette.
- **Floating variant switch** (a 1px Border Strong ring plus `0 10px 28px` black at 28%, over an 88% Surface track with a 12px backdrop blur): The variant pill over the canvas.
- **Segmented thumb** (a Signal fill): The active pill. Flat, no ring.

## Shapes

- Site regions (sidebar, canvas, panels, inspector): square, divided by 1px hairlines. The overview showcase, cards, code blocks, and menus: 14px (12px compact).
- Rows, inputs, and nav items: 7–10px. Chips and tags: 5–6px.
- Buttons, badges, segmented controls, and the theme toggle: full pill.

## Motion

- Hover color and background: 120ms ease-out.
- Press: `scale(0.97)` (0.92–0.96 for icon buttons), 140ms `cubic-bezier(0.23, 1, 0.32, 1)`.
- Pop-in (menus, palette): from `scale(0.96)` and opacity 0, 180ms `cubic-bezier(0.16, 1, 0.3, 1)`, origin at the trigger.
- Expand: `grid-template-rows` 0fr → 1fr with opacity, 300ms `cubic-bezier(0.23, 1, 0.32, 1)`. Chevrons rotate in 180ms.
- Page enter: 4px fade-up, 280ms, for documents. The workbench fades in over 200ms without movement.
- File-tree folders rotate their chevron 90° in 160ms.
- Live labels (thinking, running, uploading) shimmer from Subtle to Text.
- Press transitions list `scale` (and chevrons `rotate`), never `transform`: Tailwind v4 `scale-*` and `rotate-*` write the standalone properties.
- State swaps settle instead of snapping: icon swaps crossfade with `scale(0.5)` and a 2px blur in 200ms; a newly finished status icon pops in from `scale(0.5)`; changed numbers tick up 3px with a fade in 200ms.
- Success ends in a success-tinted state with a check and a past-tense label (Applied, Verified, Saved), not a grey disabled button. Labels that change length share one grid cell so the control keeps its width.
- Dismissed banners and bars play a 150–160ms exit before they unmount; in-flow bars also collapse their row.
- A rejected code shakes 4px for 260ms. Segmented controls slide a measured thumb in 240ms. Horizontal scrollers fade 24px at any edge that hides content.
- Reduced motion removes transforms, pop-ins, and shimmers.

## Components

### File tree

- **Root files:** `overview` and `theming` sit above the folders.
- **Folders:** One per component category in alphabetical order, then one `blocks` folder that holds every block. Each is named in kebab case with a mono item count. Folders toggle open; the folder holding the current page opens on navigation. The catalog pills, the breadcrumb, and `llms.txt` use the same groups.
- **Files:** Each item by its id, in Geist Mono at 12px. Components use a file icon and blocks use a layout icon, with "(block)" for screen readers.
- **Active row:** Raised fill, Text color, and a 2px Signal Ink marker on the left edge. The list scrolls the active row to its center on navigation.
- **Search:** A Raised pill in the top bar with a mono "Search…" label and a ⌘K hint that opens the command palette. On phones the label is hidden from sight only, so it still names the icon-only button.

### Catalog

- **Search field:** 44px tall, 12px radius, Surface fill with a 1px Border ring, a 16px search icon, and 14px type. Focus swaps the ring to Border Strong and adds a 3px Signal Ink halo at 24%. A 28px round clear button appears once there is a query; Escape clears it too. The field sticks under the top bar on a blurred Canvas strip.
- **Category pills:** 30px pills in 13px type with a mono count: All, each component category, then Blocks. They are toggle buttons (`aria-pressed`) in a group labelled "Category". The chosen pill takes the Signal fill; the rest sit on Raised at 65%. Pills press to 0.96. At 640px and below they become one row that scrolls sideways to the screen edges.
- **Result count:** One `role="status"` line: the item count, "N items in Blocks" for a category, or "N results for “table”" for a query.
- **Cards:** A 16:10 ruled stage (12px radius, 16px grid, 1px Border ring) holding the item's thumbnail, then the name at 500 and a two-line Muted description. A mono Subtle tag follows the name when it adds something: the area of a block in the Blocks category, and the category (or "Block") in search results. The grid fills with 208px minimum columns, two columns at 640px and below. Hover rings the stage with Border Strong; press scales the card to 0.99. The whole card is one link.
- **Thumbnails:** `bun run thumbs:build` crops each share-image capture in `src/assets/og` to its drawn pixels and writes `public/thumbs/<id>-<theme>.webp` (git-ignored; `build` and `dev` run it). Both themes ship as lazy images and CSS shows the one for the current theme. They are decorative (`alt=""`): the name is the link text.
- **Empty state:** "Nothing matches “…”." with one line on what search covers, then pills for four known needs, "Search all categories" when a category is chosen, and "Clear search". It is never a dead end.

### Segmented pills

- **Shape:** Full pill track with 2px inset on a 65% Raised tint. The thumb slides with `transform` and `width` in 200ms `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Active state:** A Signal thumb with Signal Foreground text. Inactive labels are Muted mono.
- **Uses:** The variant switch, floating centered 16px above the bottom edge of the canvas on component pages and on the overview showcase. It is sticky, so it stays in reach while a tall specimen scrolls, and the specimen reserves 56px below its content so the pill never covers it at rest. The track scrolls horizontally when space runs out.

### Specimen

- **Canvas:** A 3% tint of Canvas ruled with a 24px grid of 55% Border lines. Signal Ink crop marks (12px) sit 14px inside each corner of the artboard. The stage inside is transparent.
- **Content:** The component centered on the artboard. An optional mono Subtle scene caption sits top-left, inside the crop marks. The floating variant switch sits bottom-center.
- **Panning:** The canvas is a viewport over the artboard, like a design tool. Drag any empty or non-interactive area (cursor `grab`, `grabbing` while moving), scroll with a wheel or trackpad, or focus the canvas and use the arrow keys (40px, 160px with Shift; Home recenters). Drags under 4px stay clicks, and pointer-downs on controls never pan. Scroll areas inside a component scroll first until they reach their edge. The grid, crop marks, and caption move with the artboard, which can pan until 40% of the viewport still overlaps it.
- **Zoom:** 25–400%, applied as a `scale` on the artboard, so component layout and menus behave exactly as at 100%. ⌘/Ctrl + wheel and trackpad pinch (Safari gesture events too) zoom about the pointer; the controls and keyboard zoom about the viewport center through the steps 25, 33, 50, 67, 75, 100, 125, 150, 200, 300, and 400%. Keyboard on the focused canvas: `+` and `-` step, `0` resets to 100%, `1` fits. Fit shrinks the whole artboard into view and never zooms past the content. The grid follows the zoom, halving or doubling its 24px unit so lines stay 12–48px apart on screen.
- **Canvas controls:** A floating pill bottom-right (top-right on phones, clear of the variant pill): Recenter (a Signal Ink locate icon, shown only once the view has moved), zoom out, the mono zoom percentage (resets to 100%), zoom in, and fit. 26px round buttons with Raised hover, matching the variant pill's 88% Surface, Border Strong ring, and shadow.
- **Recenter:** Centers the artboard at the current zoom; content taller than the viewport at 100% starts at its top edge instead. Clicking Recenter, double-clicking empty canvas, pressing Home, or switching variants recenters. Switching variants keeps the zoom.
- **Focus:** Tabbing to an offscreen control pans it into view; native scrolling of the viewport is converted into pan offset, so find-in-page and focus never leave the canvas scrolled out of sync.

### Resize handles

- **Shape:** A 9px hit area centered on the pane's 1px hairline, with a col-resize or row-resize cursor. The hairline turns Border Strong on hover and Signal Ink while dragging or focused (3px when focused).
- **Input:** Drag with a pointer, or focus the handle and use the arrow keys (16px, 64px with Shift), Home and End for the limits, and Enter or a double-click to reset.
- **Semantics:** A focusable `separator` with an accessible name, orientation, and current, minimum, and maximum values.
- **Behavior:** While dragging, the whole page keeps the resize cursor and text selection is off. Sizes are saved to `localStorage` and load after mount, so the server render always uses the defaults.

### Manual installation

- **Panel:** A dock panel with the target path (`components/ui/uai/<id>.tsx`, or `components/uai/<id>.tsx` for blocks) and a copy-source button in its sticky head.
- **Steps:** Numbered: install the npm packages (a copyable `bun add` command), add the Uai items it builds on (mono chips linking to each item's page, or Theming for `uai-theme` and `uai-utils`), then create the file and paste the highlighted source.
- **Loading:** The registry JSON loads when the panel nears the viewport, or right away when "Install manually" is used; the dock then aligns the panel to its top.

### Pão de queijo

A triple click on the brand serves pão de queijo: sixteen golden cheese breads arc out of the logo under gravity, spinning, and fall off-screen over about two seconds, while a caption pill reads "Pão de queijo quentinho, sô!". The layer never takes pointer input. Reduced motion keeps only the caption.

### Inspector

- **Sections:** Lowercase mono labels with an optional count on the right (`accessibility 6 checks`), separated by hairlines.
- **Install:** The install command as a Signal pill with a copy button. This is the one Signal fill per page that reads as an action.
- **Anatomy:** For components, the JSX nesting of the named parts from the usage example, drawn as a mono tree with Border Strong guides. For blocks, a Composes list of source files with part counts.
- **Accessibility:** The item's checks as a compact checklist with Success marks.
- **Pager:** Previous and next names with arrows, as pill links.

### Prompt Composer

Compact product chrome for writing, attaching, choosing a model, and sending. This is the visual authority for installed AI input, not the workbench prompt mock. Plus, model, and send stay the same across variants.

- **Rounded:** 14px card. Graphite Surface. 6px padding. Hairline border with no card shadow. 28px controls with 8px corners.
- **Pill:** Full pill on one line, 24px when the field expands or attachments appear. Same 28px controls with pill corners.
- **Ghost:** No fill, no shadow, transparent hairline at rest. For docks and custom shells. Focus and invalid restore a 14px hairline. 28px controls with 8px corners.
- **Compact:** 12px card, 4px padding, 24px controls with 6px corners. Field type is 12.5px / 16px. Model label is 11px. Use in sidebars.
- **Row:** One line of controls: ghost plus, textarea, 12px model label (11px in compact), ink send. When the prompt wraps, the textarea takes the full width and the controls move to a second row.
- **Plus:** Ghost control. No border. Hover uses Raised Graphite. Open state rotates the icon 45 degrees and keeps the raised fill.
- **Send:** Enabled and busy use Primary Ink fill with Graphite Surface glyph. Idle uses Border Strong fill with muted glyph. Press scale is `0.94`. Never accent.
- **Menu:** 14px radius, 4px padding, 280px max for sources and 176px for models. Visible 1px outline through box-shadow. Rows stack a 12.5px name over an 11.5px description. Raised Graphite marks hover and focus. Menus keep this size in compact.
- **Focus:** Stronger hairline on the card. Caret and text selection use Primary Ink. Ghost shows the hairline only while focused.
- **Error:** Danger border on the card. Keep the graphite surface, or the transparent ghost fill.
- **Busy:** The field turns read-only with `aria-busy` and keeps focus, so the next prompt can be typed as soon as the response ends. Send stays blocked.
- **Disabled:** Preserve structure and reduce the complete composer to 55% opacity.

### Thinking

An inspectable activity disclosure for live AI work and completed evidence. It describes
observable actions without presenting private chain-of-thought.

- **Surface:** Flat 14px Graphite Surface with one Hairline Border. Error changes the
  border to Danger; other states keep the neutral border.
- **Variants:** `card` is the surface above. `inline` drops the card chrome so the
  disclosure sits in a chat transcript; its activity hangs from a left hairline. `compact`
  uses a 12px card, tighter header padding, and a 24px status glyph for sidebars. All
  three keep the same disclosure, states, and live regions.
- **Header:** A compact status glyph, title, explicit state label, user-safe summary,
  total elapsed time, and disclosure chevron. The live title shimmers; the status reads as a tinted pill.
- **States:** Thinking uses restrained motion, Complete uses Success, and Error uses
  Danger. State meaning always appears in text as well as color and iconography.
- **Activity:** Expanded content is a chronological, divider-led list. Update, Tool,
  File, and Search entries pair a plain-language label with optional structured evidence
  and per-entry elapsed time. File paths and queries wrap inside the component.
- **Disclosure:** Users control expansion. Status updates do not collapse content or
  replace the activity history. New live entries use a polite activity log, and reduced
  motion removes the spinner.
- **Empty:** Live work waits for its first activity; completed and failed work explain
  when no activity was recorded.

### Approval Card

A human-in-the-loop checkpoint for consequential AI-proposed actions. It makes the
risk, evidence, affected resources, changes, and downstream impact understandable
before a person approves or rejects the action.

- **Surface:** Flat 14px Graphite Surface with a Hairline Border and no shadow.
  Critical risk changes the border to Danger. The card remains compact rather than
  becoming an oversized alert.
- **Risk:** Low, Medium, High, and Critical always appear as text with semantic
  iconography. Color reinforces meaning but never carries it alone.
- **Content:** Compact presents risk, action, consequence, and decisions. Detailed
  adds a divider-led description list composed from consumer-owned `ApprovalCardDetail`
  regions. Long names and evidence wrap within the card.
- **States:** Ready, Submitting, Approved, Rejected, and Error are controlled by the
  consumer. Submitting exposes busy state and disables duplicate decisions. Approved
  and Rejected are terminal results.
- **Critical confirmation:** Critical risk requires an explicit confirmation phrase.
  Approval stays disabled until the exact phrase matches; rejection remains available.
- **Actions:** Reject is a raised secondary pill with no border. Approve is an accent pill
  (danger when risk is critical). Both carry explicit labels; "Approving…" shimmers.
- **Error:** Preserve the action context and composed evidence, announce the failure,
  name the recovery, and keep the decision actions available for retry.
- **Preview variants:** Demonstrate Compact, Detailed, Critical, and Error scenarios.
  Decisions visibly progress through Submitting to their terminal result. Detailed
  preview stages grow with their content so evidence, actions, and the variant control
  are never clipped on mobile.

### Task List

An ordered progress surface for complete, active, and pending work without owning
task execution, persistence, or navigation.

- **Composition:** The root owns visual density and list chrome. Item, Title, and
  Description remain named regions, while each item owns its status and optional
  localized status label.
- **States:** Complete, Active, and Pending always include visible text. Complete mixes
  Success with Primary Ink for AA text contrast, Active uses Primary Ink, and Pending
  uses Muted Ink; color never carries meaning alone. The active item also exposes
  current-step semantics.
- **Variants:** Card is the 14px bordered default for project checklists. Timeline
  removes the container and connects circular markers for workflow progress. Compact
  uses a 12px surface and denser rows for sidebars and drawers.
- **Content:** Titles and descriptions wrap instead of truncating, so long or localized
  task names remain available. Status badges remain short and aligned to the trailing edge.
- **Motion:** Only the active marker spins, and reduced-motion preferences disable it.
  Static states do not animate.
- **Affordance:** Rows are read-only by default and do not show a chevron or imply an
  unavailable action. Consumers can compose links or controls into task content when needed.
- **Preview:** Demonstrate Card, Timeline, and Compact with the same release checklist
  so density and structure can be compared without changing the underlying state.

### Sign-in Card

A composed authentication form that keeps provider and credential paths coherent without
owning identity APIs, session persistence, routing, or account recovery.

- **Composition:** Header, Title, Description, Body, Providers, Provider, Divider, Fields,
  Field, Label, Input, Field Message, Options, Error, Submit, and Footer remain named
  replaceable regions. The root owns visual density, busy state, and accessibility IDs.
- **Variants:** Card uses a 14px bordered surface with 20px inset for dialogs and centered
  sign-in pages. Split uses the same surface with 24px inset and places providers beside
  credentials on wider screens, then returns to one column on mobile. Its divider uses the
  concise label `or` because both paths are already visible. Compact uses a 12px surface,
  14px inset, and 34px controls for embedded account prompts.
- **Providers and credentials:** Provider controls are native non-submit buttons. Email and
  password remain native inputs with programmatic labels, browser autocomplete, and consumer-
  owned validation. Password reveal exposes pressed state and never submits the form.
- **States:** Idle, Submitting, and Error are consumer-controlled. Submitting exposes form
  busy state and disables provider, field, reveal, and submit controls to prevent duplicate
  authentication work. Successful routing remains the application's responsibility.
- **Errors:** Global failures use an assertive alert and name recovery. Field errors use
  visible Danger text, border, `aria-invalid`, and an associated message; meaning never
  depends on color alone.
- **Preview:** Demonstrate Card, Split, and Compact with the same provider and credential
  content. The password `preview` completes the illustrative interaction; other values show
  recoverable error feedback.

### Sign-up Card

A composed account-creation form that keeps providers, identity fields, password guidance,
required consent, and verification handoff coherent without owning identity APIs, sessions,
email delivery, routing, or navigation.

- **Composition:** Header, Title, Description, Body, Providers, Provider, Divider, Fields,
  Field, Label, Input, Field Message, Password Guide, Password Requirement, Consent,
  Checkbox, Consent Message, Error, Submit, Verification, and Footer remain named replaceable regions. The
  root owns visual density, form busy state, and shared title and error IDs.
- **Variants:** Card uses a 14px bordered surface with 20px inset for account dialogs. Split
  uses the same surface with 24px inset and keeps provider and email paths visible side by
  side on wider screens, then returns to one column on mobile. Its divider uses the concise
  label `or`. Compact uses a 12px surface, 14px inset, and 34px controls for invitations and
  embedded onboarding.
- **Providers and fields:** Providers are native non-submit buttons. Name, email, and password
  remain native inputs with programmatic labels, browser autocomplete, and consumer-owned
  validation. Password reveal exposes pressed state and never submits the form.
- **Password guidance:** Requirements remain visible, state their met or unmet result in text
  for assistive technology, and are explicitly associated with the password input through
  `aria-describedby`. Error copy is associated separately so both references remain intact.
- **Consent:** Consent composes a native checkbox with visible terms and privacy links. The
  consuming application marks the checkbox required and owns the policy text and acceptance
  record; the component supplies layout, focus, disabled-state behavior, and the invalid
  state. Submitting without a required consent marks the visible checkbox invalid, shows the
  Consent Message beside it, and moves focus to the checkbox. Usage never pre-ticks consent.
- **States:** Idle, Submitting, Error, and Verification are consumer-controlled. Submitting
  exposes form busy state and disables providers, fields, consent, reveal, and submit controls
  to prevent duplicate account work. Verification replaces the form body with a polite status
  handoff and a consumer-owned recovery action.
- **Errors:** Global account-creation failures use an assertive alert. Field errors use visible
  Danger text, border, `aria-invalid`, and an associated message; meaning never depends on
  color alone.
- **Preview:** Demonstrate Card, Split, and Compact with the same provider, field, consent,
  and password-requirement content. A valid password advances to Verification; incomplete
  guidance demonstrates recoverable field and form errors without implying a real account.

### Password Recovery

A composed account-recovery workflow that keeps account lookup, email handoff, password
replacement, expired links, and completion feedback coherent without owning identity APIs,
email delivery, token validation, password persistence, routing, or navigation.

- **Composition:** Aside, Progress, Progress Item, Main, Header, Title, Description, Stage,
  Fields, Field, Label, Input, Field Message, Password Guide, Password Requirement, Error,
  Submit, Status, Actions, Action, and Footer remain named replaceable regions. The root owns
  the controlled step, visual variant, busy state, and shared title and error IDs.
- **Variants:** Card uses a 14px bordered surface with 20px inset for recovery dialogs. Split
  uses a two-region 14px surface: a raised progress rail and a 24px action panel on wider
  screens, returning to one column on mobile. Compact uses a 12px surface, 14px inset, and
  34px controls for account drawers and support prompts.
- **Workflow:** Request, Sent, Reset, Expired, and Success are consumer-controlled steps.
  Only the matching composed Stage renders. Idle, Submitting, and Error remain independent
  async states so the application can reflect backend work without changing the current step.
- **Privacy:** Sent copy must not confirm whether the submitted email belongs to an account.
  Email delivery, reset tokens, rate limits, account lookup, and navigation remain consumer-owned.
- **Passwords:** New-password inputs use browser autocomplete, optional reveal controls with
  pressed state, explicitly associated requirement guidance, and separately associated field
  errors so validation remains understandable without color.
- **Feedback:** Sent and Success use polite status announcements. Expired uses an assertive
  alert with a clear recovery action. Backend failures use the independent Error region.
  Submitting disables fields, reveal, action, and submit controls to prevent duplicate work.
- **Preview:** Demonstrate Card, Split, and Compact with the same email and recovery progress.
  The live specimen can request a link, open a reset form, preview expiry, validate the new
  password, and reach success without implying that a real email was sent.

### Coupon Field

A checkout-safe discount control for applying, replacing, and removing one coupon
without owning the surrounding checkout form or the commerce backend.

- **Composition:** The root owns the draft value, action rules, and accessibility IDs.
  Label, Control, Input, Apply, Feedback, Message, and Remove remain named replaceable regions.
- **Control:** A 14px Graphite Surface with a one-pixel Hairline Border and 4px inset.
  The text input and attached 34px action stay on one line and shrink without overflow.
- **Variants:** Rounded is the 14px default for checkout summaries. Pill uses a full
  capsule for promotional surfaces. Compact uses a 12px shell, 2px inset, and 28px
  controls for cart drawers. All three keep the same behavior and accessibility contract.
- **Actions:** Apply and Replace are accent pills with a quiet raised fill when disabled.
  Remove is a ghost pill beside feedback. "Checking this code…" shimmers.
- **States:** Idle, Applying, Applied, and Error are consumer-controlled. Applying
  exposes busy state and blocks duplicate work. Applied and Error keep the current
  coupon removable while a replacement is attempted.
- **Feedback:** Success uses a Success icon and polite status announcement. Error uses
  Danger border, icon, text, `aria-invalid`, and an assertive alert. Meaning never
  depends on color alone.
- **Checkout safety:** The component does not render a form. Enter applies a valid
  draft from the input, so the field can live inside an existing checkout form.
- **Preview:** Show a live order summary with `WELCOME20` applied. `SAVE20` is also
  accepted; other illustrative codes demonstrate recoverable error feedback. Switch
  Rounded, Pill, and Compact in one specimen without resetting coupon state.

### Quantity Picker

A limit-aware commerce control for changing one line item's quantity without owning
inventory checks, cart persistence, pricing, or the surrounding purchase form.

- **Composition:** The root owns the current value, direct-edit draft, limits, step
  behavior, and accessibility IDs. Label, Control, Decrease, Input, Increase, and
  Message remain named replaceable regions.
- **Control:** A 14px Graphite Surface with a one-pixel Hairline Border and 4px inset.
  The two raised 34px actions flank a centered tabular input and remain one compact row.
- **Variants:** Rounded is the 14px default for product details. Pill uses a full capsule
  shell and circular actions for cart lines. Compact uses a 12px shell, 2px inset, and
  28px actions for drawers. All three preserve the same behavior and keyboard contract.
- **Limits:** Minimum and maximum bounds disable only the action that cannot proceed.
  Direct input clamps to the configured range when it commits; invalid or empty drafts
  restore the current value.
- **Keyboard:** Enter commits direct input, Escape restores the current value, and native
  focus moves through Decrease, Input, and Increase. Every icon-only action has an
  explicit accessible name.
- **Focus:** Direct-input focus suppresses inherited outlines and strengthens only the
  shell. The stepper is a raised tonal fill with ghost buttons and no border.
- **Feedback:** Consumer-authored stock copy is associated with the input. Muted, Warning,
  and Danger tones reinforce meaning while the text and optional live-region role carry it.
- **Preview:** Demonstrate Rounded, Pill, and Compact on the same tote line. Quantity
  updates the canonical line total, while the stock message names the five-item limit.

### Cart Item

A composed commerce row that keeps product identity, selected options, availability,
quantity, price, and removal together without owning cart calculations or persistence.

- **Composition:** Media, Content, Header, Title, Description, Price, Options, Option,
  Availability, Actions, and Remove remain named replaceable regions. Quantity Picker
  is a registry dependency composed inside Actions instead of being reimplemented.
- **Layout:** Product media anchors a two-column row at 72px-96px. The content column
  keeps title and line price first, selected options and availability second, then
  quantity and removal after a Hairline Border. Long names and localized values wrap.
- **Variants:** Card uses a 14px bordered surface with 16px inset for full cart pages.
  Plain removes outer chrome and ends with a hairline for checkout review lists. Compact
  uses a 12px surface, 12px inset, 72px media, and tighter type for cart drawers. All
  three preserve the same semantic and keyboard contract.
- **Availability:** Available, Low, and Unavailable tones reinforce consumer-authored
  text. Meaning remains explicit in words and the consumer may opt into a live region.
- **Removal:** Remove is a native button and defaults to `type="button"`. Its controlled
  removing state disables duplicate actions, exposes `aria-busy`, and names the work in
  progress without removing the cart line before the application confirms persistence.
- **Preview:** Demonstrate Card, Plain, and Compact with the same tote, options, price,
  five-item limit, interactive quantity, and controlled removal feedback.

### Price Summary

A read-only order total that explains how subtotal, discounts, shipping, and taxes
produce the final amount without owning cart calculations or currency formatting.

- **Composition:** Header, Title, Description, List, Item, Total, and Note remain named
  replaceable regions. Consumers supply already-formatted labels and values; the component
  owns hierarchy, description-list semantics, and responsive alignment.
- **Rows:** Supporting amounts use 12px-12.5px type, tabular numerals, muted labels, and
  dotted leaders. The final amount sits after a stronger hairline and uses a larger,
  semibold tabular value. Discounts may use Success, but their label and signed value
  communicate meaning without color.
- **Variants:** Card uses a 14px bordered surface with 18px inset for checkout sidebars.
  Plain removes outer chrome for payment steps and existing panels. Compact uses a 12px
  surface, 12px inset, and tighter rhythm for cart drawers. All variants preserve the
  same content and semantic contract.
- **Overflow:** Long labels and localized formatted values wrap inside their column.
  Price rows never create page-level horizontal scrolling.
- **Codes and savings:** A discount code renders as a `PriceSummaryCode` chip in the
  item label (22px, 6px radius, muted fill, Geist Mono 11.5px 500, a 16px ✕ button named
  "Remove code …"). It pops in over 180ms and leaves over 120ms before `onRemove` runs.
  `PriceSummarySavings` states what the discounts save on a 30px success-tinted strip and
  expands or collapses with `grid-template-rows` over 300ms.
- **Recalculating:** `aria-busy` on an item swaps only that amount for a 12px skeleton at
  the previous width, and `aria-busy` on the root dims the total to 45%. The total is the
  one polite live region, and it announces once when busy clears. A note with
  `role="alert"` uses danger ink and keeps the previous total dimmed. Changed amounts tick
  through the shared `uai-number-tick` (only the changed characters move, 3px in 200ms).
- **Border:** Card and Compact use the full `--border` hairline, like every other card.
- **Preview:** Demonstrate Card, Plain, and Compact against the same realistic order so
  the switcher compares visual treatment rather than changing the data scenario.

### Shipping Options

A delivery quote by CEP and one choice among carriers, pickup, and express, without owning
carrier rates, coverage rules, or the quote request.

- **Composition:** Cep, Hint, List, Option, Icon, Label, Estimate, Description, Price,
  Reason, Toggle, Empty, Error, and Retry remain named replaceable regions. The CEP region
  composes CEP Field (a registry dependency) and follows the root: the compact field in
  Compact, the lookup spinner while quoting, and the success border once quoted. Consumers
  pass `status` (idle, quoting, quoted, out-of-coverage, error) and compose the options the
  quote returned; the root owns the choice, the roving tab stop, and a polite status.
- **Options:** Each option is a `role="radio"` button named by its label and described by
  its price, estimate, carrier, and reason. The label is 13/500 ink, the estimate 12px muted,
  and the carrier 12px subtle. Prices are 13/500 tabular BRL; zero reads "Grátis" in success
  ink, with the struck price in 11.5px subtle when the consumer passes `compareAt`. The radio
  dot is a 1.5px `subtle-foreground` ring that fills with ink, never the accent. Unavailable
  options keep their row, mute the label and price, dim the icon and dot to 55%, and show
  the reason in 12px muted text; arrow keys skip them.
- **Variants:** List is a 14px card of hairline rows (dot, 32px raised icon tile, label,
  estimate, and carrier, with the price on the right). Cards lays the options out as 12px
  tiles, two per row from a 360px container, with the icon and dot on top, the text
  stacked, and the price pinned to the bottom; tiles take a strong inset ring on hover, an
  ink ring when chosen, and press to 0.97. Compact is a 12px card of 10px rows at 12.5px
  type with no icon tile and the carrier kept for screen readers only; once an option is
  chosen it folds every other option away with `grid-template-rows` (300ms quint) and a
  ghost "Alterar entrega" pill unfolds them. Arrow keys unfold the list, choosing folds it
  back, and Escape folds it onto the choice.
- **States:** Idle is a raised 12px hint with a truck icon. Quoting swaps the options for
  skeleton rows at the loaded geometry (same areas, line heights, and tile; one row in
  Compact) with the shared shimmer, and marks the root busy. Out of coverage and a failed
  quote are 14px cards (12px in Compact) with a 32px icon tile, an ink title, and muted
  detail; the failure tile is danger-tinted and holds a secondary Retry pill that moves focus
  back to the CEP, which stays filled in. The polite status announces the quote ("3 opções
  de entrega. 1 indisponível."), the coverage or failure message, and each new choice with
  its price and estimate.
- **Motion:** Each state region opens with `grid-template-rows` from `@starting-style` in
  300ms quint, fades in over 200ms, and on exit fades in 150ms while it collapses, then
  unmounts. Options fade up 4px in 240ms as a quote lands, 40ms apart, with the sixth and
  later together. Reduced motion drops the height change, the rise, and the shimmer.
- **Preview:** An invented Belo Horizonte store, Casa Aroeira, quotes a São Paulo CEP where
  Expressa is unavailable. Any CEP starting with 3 adds same-day Expressa and store pickup,
  69900-000 is outside coverage, and 00000-000 fails once so Retry is visible.

### Order Status

A read-only fulfillment timeline that keeps order stages, carrier facts, and support
destinations visible without owning logistics data or polling behavior.

- **Composition:** Header, Title, Description, Badge, Progress, Step, Step Title, Step
  Description, Details, Detail, Actions, and Action remain named replaceable regions.
  Consumers compose fulfillment stages and supply links; the component owns hierarchy,
  ordered progress semantics, and responsive containment.
- **Progress:** Stages use a compact vertical track with 18px-22px outlined markers and
  a one-pixel connector. Complete, Current, Upcoming, and Needs attention appear as
  visible labels in addition to icon and color. Only Current exposes `aria-current="step"`.
- **Variants:** Card uses a 14px bordered surface with 18px inset for account pages.
  Plain removes outer chrome for confirmation layouts. Compact uses a 12px surface,
  12px inset, 18px markers, and tighter rhythm for drawers. All variants preserve the
  same content and semantic contract.
- **Facts and actions:** Carrier and tracking values use description-list semantics and
  wrap long identifiers. Primary and secondary links remain consumer-owned destinations
  with visible focus and 34px controls, reduced to 32px in Compact.
- **Preview:** Demonstrate Card, Plain, and Compact with the same in-transit order so the
  switcher compares visual treatment without implying live carrier data.

### App Header

A responsive application landmark that keeps product identity, primary navigation, search,
account actions, and mobile overflow together without owning routing or application data.

- **Composition:** Brand, Overflow, Nav, Nav Item, Search, Actions, Action, and Menu Button
  remain named replaceable regions. Consumers supply destinations, search handling, icons,
  and account-menu behavior; the root owns variant chrome and responsive disclosure state.
- **Navigation:** Primary destinations retain list semantics and the active destination uses
  `aria-current="page"`. Search uses a native search input with a persistent accessible label.
  Account controls are native buttons with explicit accessible names.
- **Responsive overflow:** At narrow widths, navigation and search move below the always-visible
  brand and account actions. The menu button exposes controlled and expanded state, and its
  action label changes between Open navigation and Close navigation.
- **Variants:** Bar is a 56px edge-to-edge application boundary with a bottom hairline.
  Floating is a 14px inset surface with restrained offset depth. Compact is a 44px, 12px
  surface with 28px controls for dense operations consoles. All preserve the same semantic
  and keyboard contract.
- **Preview:** Demonstrate Bar, Floating, and Compact with the same Atlas workspace navigation.
  The mobile preview keeps the overflow interactive so destinations and search remain reachable.

### Empty State

A composed blank-slate surface that explains why content is absent and offers a clear next
step without owning data detection, navigation, dialogs, or persistence.

- **Composition:** Media, Content, Header, Title, Description, Actions, Action, and Note remain
  named replaceable regions. The root owns labelling, placement chrome, and responsive
  containment; consumers own the empty condition, copy, icon meaning, and action behavior.
- **Hierarchy:** One quiet media tile leads into a concise title and practical explanation.
  Page may replace the tile with a large diagnostic code. The primary action follows
  immediately; supporting guidance stays visually subordinate. Long localized copy wraps
  inside a 52-character measure without truncation.
- **Variants:** Card uses a centered 14px bordered surface with generous inset for blank pages.
  Plain removes outer chrome for panels that already provide containment. Compact becomes a
  left-aligned 12px surface with a smaller media tile and 32px actions for sidebars and dense
  workspaces. Page becomes a transparent, wrapped full-page composition with 160px diagnostic
  media and 36px actions; it stacks naturally in narrow viewports. All variants preserve the
  same content and action contract.
- **Actions:** Primary actions are accent pills. Secondary actions are raised pills
  with no border. Buttons default to `type="button"`; destinations retain native anchor
  semantics. Empty State never invents navigation or async work.
- **Announcements:** Static empty content is not a live region by default. Consumers may add a
  status or alert role only when an empty state appears as the result of a user-triggered change.
  Decorative icons stay hidden; meaningful media keeps consumer-authored accessible text.
- **Preview:** Demonstrate Card, Plain, and Compact with the same project blank slate so the
  switcher compares placement. Page demonstrates a complete 404 recovery route with primary
  and secondary destinations.

### Install command

- **Shape:** 40px high with a 10px radius. The field uses the specimen tint with an inset Border ring.
- **Content:** Keep the command on one line and allow internal horizontal scrolling.
- **Action:** A 32px ghost copy button sits inside the field.

### Manual installation

- **Disclosure:** A "Manual installation" toggle under the CLI command expands with `grid-template-rows`. The closed body is inert.
- **Content:** Name the target file, load the actual source from the generated registry document, and provide a dedicated source-copy action.

### Command palette

- **Trigger:** ⌘K, Ctrl+K, `/`, or the top bar search button.
- **Shape:** 560px wide, 14px radius, Surface fill, floating-menu outline, and a pop-in over a 42% black backdrop.
- **Rows:** 36px rows with icon, name, a one-line Muted description that truncates, and the category in mono (blocks add "· Block"). The active row has a Raised fill and shows an Enter glyph. With no query the rows follow the reading order; with a query they are ranked best match first.
- **Empty state:** "Nothing matches “…”. Try a need instead of a name:" with pills for four known needs. The listbox is hidden while it is empty.
- **Semantics:** A native modal `<dialog>` holding a combobox input and a listbox. A visually hidden `role="status"` line announces the result count.

### Highlighted code

- **Renderer:** Use Fumadocs UI `DynamicCodeBlock` with Shiki TSX highlighting for the usage example and manual component source.
- **Type:** Use the code role (`0.74rem`, 1.7) and preserve token-level syntax color.
- **Overflow:** Contain scrolling inside the code region. Never allow highlighted code to widen the page.

## Do's and Don'ts

### Do:

- **Do** give every registry item its own URL and keep the sidebar, catalog, palette, and pager in one reading order.
- **Do** give every catalog entry `keywords` for the needs it answers, so search finds it by more than its name.
- **Do** keep the catalog limited to verified items; the site derives every count from the catalog.
- **Do** divide site regions with solid 1px hairlines and use tone, not boxes, inside them.
- **Do** float variant choice over the bottom of the canvas it drives, as a segmented pill.
- **Do** keep the lime signal on the site. Never route it into `--primary`, `--ring`, or the `uai-theme` item.
- **Do** use Signal Ink, not Signal, for lime text and strokes so they keep contrast in light mode.
- **Do** use highlighted TSX for both usage examples and manual source.
- **Do** reserve accent blue in distributed components for one primary action per surface, plus selection and links.
- **Do** use ink send, 14px composer corners, and 28px ghost controls on Prompt Composer. Use ghost for docks and compact for sidebars.
- **Do** give plus and model menus a visible rounded outline and a compact width.
- **Do** keep Thinking disclosure user-controlled and preserve its chronological activity history across status changes.
- **Do** keep Approval Card risk, content density, and async status as independent dimensions.
- **Do** require typed confirmation before a critical action can be approved.
- **Do** keep Task List status visible in text and preserve ordered-list semantics across variants.
- **Do** keep Sign-in Card authentication state consumer-controlled and preserve native form semantics.
- **Do** keep Sign-up Card account-creation and verification state consumer-controlled, preserve
  native form semantics, and explicitly associate password guidance with its input.
- **Do** keep Password Recovery steps and async state consumer-controlled, preserve native form
  semantics, and avoid revealing whether a submitted email belongs to an account.
- **Do** keep Coupon Field async state consumer-controlled and safe inside checkout forms.
- **Do** keep Quantity Picker inventory and cart persistence consumer-controlled.
- **Do** compose Quantity Picker inside Cart Item instead of duplicating its behavior.
- **Do** keep Cart Item pricing, inventory, and removal persistence consumer-controlled.
- **Do** keep Price Summary calculation-free: consumers supply formatted labels and values.
- **Do** keep Order Status presentation-only: consumers supply fulfillment stages, facts, and links.
- **Do** keep App Header routing, search results, notifications, and account menus consumer-owned.
- **Do** keep Empty State detection, copy, destinations, and action behavior consumer-owned.
- **Do** expose meaningful variants from the component root and demonstrate each one.
- **Do** draw unselected radio and checkbox rings in `subtle-foreground` (6.15:1 dark, 5.12:1 light on the canvas). `border-strong` (1.78:1 and 1.52:1) and the stock `border-input` miss the 3:1 non-text minimum; selected controls fill with the accent.

### Don't:

- **Don't** turn the overview into a marketing page; it is an index first, with the catalog right under the intro, then one live scene and a featured grid of real components, never mockups or new marketing copy.
- **Don't** add gradients, decorative illustrations, or large ambient shadows.
- **Don't** use weight 700, uppercase tracked labels, or bordered secondary buttons.
- **Don't** use fictional registry inventory to create density.
- **Don't** let command or code content create page-level horizontal overflow.
- **Don't** make closed disclosure content focusable or available to pointer interaction.
- **Don't** use mono for general prose.
- **Don't** paint Prompt Composer send with the accent.
- **Don't** give the ghost variant a card fill or drop shadow.
- **Don't** ship a square floating menu or a full-bleed slab over the preview.
- **Don't** present private chain-of-thought as Thinking activity; show only user-safe summaries and observable evidence.
- **Don't** hide approval risk in color alone or let a critical action bypass confirmation.
- **Don't** make Sign-in Card call an identity provider, store sessions, or navigate after success.
- **Don't** make Sign-up Card create identities, persist sessions or consent, send verification,
  or navigate after success.
- **Don't** make Password Recovery look up accounts, send email, validate reset tokens, persist
  passwords, or navigate after completion.
- **Don't** nest a form inside Coupon Field or hide coupon errors in color alone.
- **Don't** pass a product data object into Cart Item or let it calculate line totals.
- **Don't** make Price Summary calculate taxes, discounts, currency, or cart state.
- **Don't** make Order Status infer carrier events, poll logistics services, or hide stage meaning in color.
- **Don't** hide App Header navigation without an expanded menu control or replace link semantics with click handlers.
- **Don't** announce static Empty State content as a live region or make its media carry meaning without accessible text.
- **Don't** treat async states or preview scenarios as substitutes for visual variants.

## Beautiful UI polish pass

Every distributed item received the same polish pass. Where an older paragraph below
disagrees, these rules win.

- **Actions:** One accent pill per surface for the primary affirmative action. Secondary
  actions are raised pills with no border. Destructive confirms use solid danger. Icon
  controls are 28px ghosts with 8px corners. Prompt Composer send stays ink.
- **Status:** Tinted pills (14% tone fill, tone text, 11.5px / 500), optionally with a
  dot. Live labels (Thinking, Running, Uploading, Saving, Checking) shimmer.
- **Surfaces:** Tone before borders. Inner panels, wells, and code use Raised or Canvas
  insets. Outer cards keep a faint hairline. Rails and timelines use solid hairlines,
  not dotted ones.
- **Fields:** Canvas fill, Border Strong on focus, plus an accent focus ring, and a danger
  ring when invalid. Selected checkboxes, radios, range endpoints, and "today" use the
  accent.
- **Motion:** Sliding thumbs and indicators for tabs, toggles, and segmented controls.
  Fade-up with a stagger of 40ms or less for entering rows (first six only). Pop-in for
  menus and dialogs. `grid-template-rows` for expand.
- **Styling in source:** Every part is styled with Tailwind classes merged through `cn()`,
  so a consumer's `className` always wins. Variants use `cva`, every exported part has a
  `data-slot`, and hover, focus, state, container-query, and reduced-motion rules are
  Tailwind variants. No inline style objects or injected `<style>` blocks; `style` is
  only for runtime values such as progress widths. Every animation has a
  `motion-reduce` fallback.

## Forms and usability

Every form component uses the warm graphite tokens in light and dark themes, 13px field type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Most use no entrance animation; the moving parts of Password Field and Code Field (below) each have a reduced-motion path.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Form Field | outlined / filled / compact | Labels, descriptions, requirements, validation, and character counts. |
| Password Field | stacked / inline / compact | Reveal, a consumer-supplied requirement checklist, strength, a Caps Lock warning, and inline validation in one field. |
| Search Field | rounded / pill / compact | Clearable search with recent queries, loading, empty, and error feedback. |
| Code Field | cells / segmented / compact | One-time code cells over one real input: paste, SMS autofill, overwrite typing, Backspace and arrow movement, an invalid shake, and checking and verified states. |
| Filter Bar | toolbar / panel / compact | Composable filters, removable chips, result counts, and reset actions. |
| File Upload | dropzone / inline / compact | File selection and drag and drop with validation, progress, retry, and removal. |
| Date Range Picker | card / split / compact | Presets, date inputs, and a keyboard-navigable calendar for local date ranges. |
| Form Error Summary | card / plain / compact | A submission error summary with links that focus the matching fields. |
| Unsaved Changes Bar | bar / floating / compact | Persistent save and discard actions with busy, error, and page-exit warnings. |
| Step Indicator | horizontal / vertical / compact | Current, complete, optional, blocked, and error steps with explicit status text. |

Outlined fields have a 14px border; filled fields use the raised surface and compact fields reduce padding. Search uses a 14px shell, full pill, or 12px compact shell. Filter panels stack content over a raised surface; toolbars wrap controls in a horizontal row. Upload dropzones use a dashed 14px card with centered content; inline uses a horizontal row, and compact uses 12px corners. Date range Split places presets beside the calendar when space permits and wraps them above on narrow screens. Error text uses danger ink. Error summaries use a danger border and textual errors; Plain removes the card fill. Unsaved bars remain in flow and stick to their containing scroll region; Floating adds an inset and shadow. Step indicators wrap horizontally, stack vertically, or use compact pills. Horizontal descriptions wrap inside their column. Compact pills stay one line: the title truncates and the description is kept for assistive technology only.

Password Field keeps Form Field's label (13/500, a subtle "(required)" suffix), description, and error type, and wraps the input and the reveal toggle in one frame: a 38px outlined field with a 10px radius (32px and 8px in Compact) whose border turns `border-strong` on hover and focus, with the 3px primary 24% ring on focus-within and a danger 70% border when invalid. The reveal is a ghost 28px (24px in Compact) round toggle with `aria-pressed` and a fixed name; its eye icons swap from `scale(0.5)` with a 2px blur in 200ms, it presses to 0.94, and a click keeps focus and the caret in the input. Stacked puts a four-segment strength bar (4px, 4px gaps, the empty track in `border`) under the field with a "Strength" caption and the level word in its ink (danger for Too weak and Weak, warning for Fair, success for Good and Strong), then the full checklist: a 12px circle or a success check that pops from 0.5, in two columns once the field is 360px wide. Inline draws a 3px bar flush along the field's bottom edge that scales with the score, then one status line: the level word, "3 of 4 requirements met", and the next unmet requirement as a 6px muted chip. Compact drops the bar and the checklist for one status line: four 6px dots with the level word, and the next unmet requirement right-aligned. When every rule is met, inline and compact swap in a success "All requirements met". Requirement chips, the complete line, the Caps Lock warning (warning ink with a triangle icon), and the error enter in 200ms and leave in 150ms; reduced motion shows and hides them at once and keeps the color changes.

Code Field draws its cells over one transparent input (`autocomplete="one-time-code"`, `inputmode="numeric"` for digits), so paste, SMS autofill, and screen readers see a single field and the cells are `aria-hidden`. Cells is a row of separate 44×48 boxes with 10px corners and a resting 1px border that turns strong once filled; the active cell takes a primary border and a 3px primary 22% ring. Segmented joins each group into one 10px strip split by hairlines, with a 10px rule between groups (3–3 for a six-digit code), and marks the active cell with a primary 8% fill and a 2px inset primary ring. Compact is one 8px strip of 28px slots with 15px type; empty slots show a 4px dot. Digits are 20px / 500 tabular (15px compact). The next empty cell shows a 1px caret that pulses only with `motion-safe`. Typed characters fade in from `scale(0.96)` in 150ms. Invalid tints the cells danger, shakes the row 4px once in 260ms, and mounts an inline alert in danger ink; reduced motion keeps the tint and the message without the shake. Checking keeps focus, sets `aria-busy`, makes the input read-only, mutes the cells, and shimmers the status copy. Verified tints the cells success in a 35ms-per-cell wave (capped at the sixth) and pops a check beside the status. Keyboard focus outlines the whole row 4px out at ring 45%; pointer focus shows only the active cell.

Backend search, upload transport, saves, validation policy, routing, and wizard navigation remain consumer-owned. File validation covers file type, size, and count before handing files to the application. Date inputs, presets, and day buttons share local-date bounds. Calendar navigation supports arrows, Home/End, Page Up/Down, and Shift for year changes. Unsaved state enables native beforeunload warnings by default; app-router transitions require the consuming application’s blocker.

## Navigation and layout

All five navigation components use the the warm graphite tokens in light and dark themes, 13px / 18px type, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Command Menu animates its open, highlight, and filter moments (below); under reduced motion it keeps opacity and colour changes only.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| App Sidebar | panel / inset / compact | Nested navigation, collapsed mode, mobile disclosure, and active states. |
| Breadcrumb Trail | chevron / slash / contained | Hierarchy with label truncation, collapsed levels, and a compact back-link fallback. |
| Page Tabs | underline / pill / segmented | APG tabs with counts, page actions, and horizontal overflow. |
| Command Menu | panel / floating / compact | Combobox search over grouped commands with arrows, Home/End, Enter, and Escape. |
| Split Pane | card / flush / inset | A window splitter with keyboard resizing, pointer dragging, and saved proportions. |

App Sidebar Panel uses a bordered 14px card; Inset drops the border onto the raised surface and marks the active row with an outlined surface fill; Compact uses a 12px card, 28px rows, and 24px icon controls. Expanded width is 248px (216px compact) and collapsed width is 60px (48px compact). Active rows use primary ink at weight 550 on the raised surface. Breadcrumb separators use the strong border color; Contained wraps the trail in a 12px raised pill. Labels truncate at 160px by default. Page Tabs Underline uses a 2px ink indicator on a hairline; Pill fills the selected tab with ink; Segmented places the tab list in a 12px raised track with an outlined surface segment for the selected tab. Counts use 11px tabular figures. Command Menu Panel and Compact use bordered 14px and 12px cards; Floating drops the border for the floating shadow (a strong-border ring plus `0 10px 28px` black at 42%). The input row is 48px (40px compact) with a muted search icon, 13.5px type, and an `esc` key hint. Rows are 36px (28px compact), 13px 500 muted-foreground that turns foreground when active; one shared accent highlight slides to the active row in 160ms quint (100ms under key repeat) and flashes deeper at `scale(0.99)` for 120ms when a command runs. Matched query characters turn foreground through the CSS Custom Highlight API. Shortcuts are 11px mono on a 6% foreground chip in muted-foreground. Disabled rows are subtle with the reason on the right. A palette opened after first paint (or Floating, always) pops in from `scale(0.96)` in 180ms `cubic-bezier(0.16, 1, 0.3, 1)` from the top. While filtering, surviving rows FLIP 200ms, new rows fade in 120ms, and the list height follows its content in 160ms (the approved E5 exception). The empty state echoes the query under a 32px muted search disc and keeps the consumer's hint; the optional footer lists ↑↓ ↵ esc in 11.5px subtle. Split Pane Card uses a bordered 14px card, Flush removes chrome, and Inset separates two 12px panes on the raised surface. The handle has a 12px hit area, a 1px line, and a 4×24px grip.

Routing, permissions, command execution, dialog placement, and global shortcuts remain consumer-owned. The sidebar and breadcrumb switch to their mobile forms with a media query that consumers can override. Split Pane persists proportions only when given a `storageKey`.

## Feedback and state

All six feedback components use the the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes; the dialog pop-in, `::backdrop`, and skeleton motion use `tw-animate-css`, `backdrop:` variants, and the theme animations, with `motion-reduce` overrides.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Status Banner | card / tinted / bar | Information, success, warning, and error states with optional actions and dismissal. |
| Progress Summary | card / inline / compact | Progress, elapsed time, remaining work, and cancellation. |
| Inline Feedback | text / pill / outlined | Pending, success, and error messages beside a local action in a polite live region. |
| Confirmation Dialog | centered / sheet / compact | A native modal that explains impact, with optional typed confirmation. |
| Activity Timeline | rail / card / compact | Events, actors, timestamps, metadata, and grouped dates. |
| Skeleton Group | shimmer / pulse / static | Composable placeholders that match page structure without layout shift. |

Status banners use a 14px card with a tinted icon circle, a tinted 14px surface (10% tone mixed into the surface, 5% for information), or a full-width bar with a tinted bottom hairline. Information uses the accent. Progress bars are 6px (4px compact) pills filled with primary ink, success when complete, danger on failure, and 45% opacity when paused or cancelled; the percentage uses tabular numerals. Inline feedback stays plain text, or wraps the message in a raised pill or an outlined pill; errors use danger ink. The confirmation dialog uses a 14px card (12px compact, 24px top corners for the bottom sheet), the visible floating outline `0 0 0 1px var(--uai-border-strong)` with an offset shadow, and a pop-in from `scale(0.96)` in 180ms `cubic-bezier(0.23, 1, 0.32, 1)`; the destructive action uses danger darkened with black, and turns `--uai-border-strong` while blocked. Timeline markers are 28px raised circles (16px compact) joined by a dotted hairline rail; Card wraps each date group in a 14px card. Skeleton shapes use the raised surface with a faint border inset, pill lines, 12px blocks, and 14px cards; shimmer and pulse stop under reduced motion, and Static never animates.

Banner copy, job control, the action behind inline feedback, the destructive operation, event data and formatting, and when to swap skeletons for content remain consumer-owned. Banners do not move focus after dismissal. Elapsed and remaining figures are consumer-formatted strings. Typed confirmation compares text exactly and resets when the dialog closes.

## Data display

All data display components use the warm graphite tokens in light and dark themes, 13px / 18px body type, tabular numerals for figures, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Emphasis comes from tone, weight 500, and accent for the one primary action. 
| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Data Table Toolbar | toolbar / stacked / compact | Search, filters, column visibility, export, and bulk actions for selected rows. |
| Data Table | card / plain / compact | Sortable, selectable, expandable rows with a sticky header, pagination, and loading, empty, and error states. |
| Metric Card | card / plain / compact | A value with comparison, trend, an optional scrubbable sparkline, and loading, error, and empty states. |
| Description List | inline / stacked / grid | Labeled facts with responsive alignment and optional actions. |
| Comparison Table | bordered / plain / compact | Compare plans or products with sticky labels and highlighted differences. |
| Kanban Board | board / plain / compact | Columns, cards, keyboard movement, and empty states. |
| Calendar View | card / plain / compact | Day, week, and month layouts with event overflow. |
| Audit Log | card / timeline / compact | Actors, actions, resources, timestamps, filters, and event details. |

Toolbars wrap controls in a 14px card; Stacked places search above the controls on the raised surface, and Compact uses a 12px card with 24px controls. The column panel is a floating menu: 14px corners, 4px padding, the strong-border outline, an offset shadow, and a 180ms pop-in from `scale(0.96)` that is skipped under reduced motion. Bulk actions appear on a tinted strip only while rows are selected. The strip lies over the filter row, so selecting a row never moves the table. Data Table composes the shadcn `table`, `checkbox`, `button`, and `skeleton` primitives. Card is a 14px card with a sticky 36px header row of 12px medium subtle labels over a hairline drawn as an inset shadow (borders vanish on sticky cells), and 44px rows split by hairlines; Plain drops the card and the dividers, uses 40px rows whose hover and selected fills have 8px rounded ends, and keeps the header on the canvas; Compact is a 12px card with 4px padding, 32px rows at 12px, and a tonal `muted` header band with 8px ends and 11.5px muted labels in place of the hairline. Rows set a tone that their cells paint: a 4% foreground hover, an 8% primary wash when selected (11% on hover), with only color changing, so selecting never moves a row. Checkboxes are 16px (14px compact) with a 24px hit area; select-all shows a mixed dash when some rows on the page are selected. Sortable headers are ghost pills: an up-down glyph at 55% until sorted, then an arrow that crossfades in and rotates 180° for descending in 200ms. The disclosure is a 28px ghost circle (24px compact) whose chevron turns 90° in 180ms; details open with the grid-rows collapse in 300ms into a 10px muted well that stays pinned to the visible width while a wide table scrolls. Loading renders skeleton rows with the same cells and heights, bars at 48–80% of each column that shimmer only with motion allowed, and the loaded rows then fade in over 200ms; sorting and filtering never replay an animation. Empty and error states center a title, a muted line, and one secondary pill in a full-width cell; the error adds a 28px destructive-tinted alert icon and a Retry. Pagination is a footer (hairline in Card and Compact) with a muted range, a subtle "Page 2 of 4", and 28px secondary circle buttons (24px compact) that stay focusable at 45% opacity at either end. Metric values are 28px semibold (20px in Compact) with an optional `<span data-unit>` at 15px 500 muted, and they tick through `uai-number-tick` when they change. Trends are 20px pills on a 14% tint that pair an arrow with text in success or danger ink, which is never the only signal. The description sits below the comparison without a hairline. `MetricCardChart` is an optional sparkline (56px, 36px in Compact) that bleeds to the card edges. It has a 1.75px line in the trend's sentiment color (neutral is muted at 70%), a 22%→0 area for positive or negative trends, and an end dot with a 7px halo. It draws in once with `animate-grow-x` over 480ms when 30% in view, and the area and dot follow. A fine pointer or ← → scrubs it: a dashed guide marks the point, the comparison line shows that point's label, and the card hairline turns strong. `aria-busy` on the card swaps every part for a skeleton at its real geometry. Description lists wrap values below labels on narrow widths without media queries; Grid uses 12px cells. Comparison tables keep row labels and headers sticky, mark the recommended column with an ink pill, and label highlighted rows "Differs" with an inset ink rule. Kanban columns are 266px (220px Compact) with a 45% muted-on-card tint in Board, divider rules in Plain, and 12px corners in Compact. Cards rest on a 1px border ring and a 2px shadow, take the strong ring on hover, and press to `scale(0.98)`. A pointer drag lifts a fixed overlay copy of the card from under the pointer (scale 1.03, a lift shadow, 180ms pop), leans it up to 3° with horizontal velocity, and leaves a ghost slot behind; a dashed accent insertion slot shows where it will land while neighbours FLIP out of the way in 200ms, and the drop settles the overlay onto the slot with a critically damped 300ms `linear()` spring. Keyboard pick-up uses the accent ring at `scale(1.02)` and −0.6°, and arrow moves FLIP the same way. A rejected move springs back and shakes. Counts tick 3px in 200ms. Reduced motion keeps the overlay at 92% opacity with the shadow only, and every jump is instant. Empty columns show a 62px dashed placeholder that becomes the insertion slot when a card is over it, growing to that card's height so the drop lands flush. The drag reads the board's CSS zoom (`currentCSSZoom`), so a zoomed board lifts, slides, and drops cards at their on-screen size. Calendar day cells mark today with an ink circle and collapse extra events into a "+N more" button; adjacent-month days use the canvas color. Audit events expand into a bordered description list; Timeline adds a hairline rail with dots.

Data fetching, filtering, sorting the rows, page size, export, selection, persistence of board order, event sources, and audit retention remain consumer-owned. Kanban order is a controlled map of column ids to card ids, and pointer dragging uses Pointer Events and the Web Animations API without a library. A move is rejected when `onValueChange` leaves a controlled `value` unchanged during the drop. Calendar dates are local calendar days with no timezone conversion; pass `today` to keep server and client output identical.

## Content and community

All content components use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Only the Reaction Bar picker, the Share Menu, and the Code Block copy confirmation animate, and all three skip the animation under reduced motion.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Author Card | card / inline / compact | Identity with an initials fallback, biography, profile links, and a follow toggle. |
| Comment | thread / card / compact | Nested replies, reactions, inline editing, moderation states, and timestamps. |
| Reaction Bar | pill / outlined / compact | Toggle reactions named with their counts, plus an add-reaction menu. |
| Share Menu | outlined / ghost / compact | Native sharing, copy-link feedback, and share channels in a floating menu. |
| Code Block | card / plain / terminal | A filename, language tabs, numbered lines with highlights, a wrap toggle, and copy feedback. |
| Changelog Entry | timeline / card / compact | Release date, version, categories, and linked changes. |

Author Card uses a bordered 14px card with a 48px avatar, an inline row with a 40px avatar and no chrome, or a 12px compact card with a 32px avatar and 24px controls. Avatars are raised circles with a hairline inset and 600-weight initials. Follow is an ink pill while unpressed and an outlined raised pill with a check while pressed; its label stays "Follow". Profile links are 28px raised pills. Comment Thread has no chrome and joins replies with a dotted strong-border rail; Card wraps each comment in a 14px bordered card; Compact uses 24px avatars and controls. Comment actions are ghost 28px pills. Save follows the send rule: ink on the surface when it can submit, `--uai-border-strong` when the draft is empty. Moderation notices are 12px muted text with an icon, and removed comments are italic. Reaction Bar Pill uses raised pills, Outlined uses hairline pills, and Compact uses 24px hairline pills; a selected reaction uses the surface with a 1px ink ring and 600-weight count in tabular figures. The add-reaction control is a ghost 28px circle. Share Menu Outlined uses a strong-border pill trigger, Ghost has no chrome until open, and Compact uses a 24px trigger with 8px corners; the trigger icon turns into a check for two seconds after a copy. The reaction picker and share menu follow the floating-menu rule: 14px corners, 4px padding, a visible outline, an offset shadow, and a pop-in from `scale(0.96)` in 180ms `cubic-bezier(0.23, 1, 0.32, 1)`; the focused item uses the raised surface. Code Block Card is a 14px bordered card with 4px padding: the header sits on the surface over a 10px canvas well that holds the code. Plain has no chrome; a bare header with icon-only controls sits above a 12px raised well. Terminal is a 14px bordered canvas block under a surface header led by a terminal icon, with no filename and no line numbers: commands carry a Subtle `$` prompt and output reads in Muted. Code is 12.5px / 20px monospace in Text. Line numbers are Subtle tabular figures drawn by a CSS counter with an empty text alternative, so they are never copied or read. Highlighted lines take a 6% Text tint, a 2px Muted inset rule, and Text numbers. Language tabs are 24px pills, Subtle until selected and Text on Raised after. Copy is a 28px Raised pill (a ghost pill in Terminal, a 28px ghost circle in Plain) whose label swaps in one grid cell between Copy, Copied (success tint and a check), and Failed (danger tint and a warning icon); the icon pops in from `scale(0.5)` in 200ms. Wrap lines is a 28px ghost circle that keeps the raised fill while pressed. Long lines scroll inside the focusable region, which fades 24px at any edge that hides code. Changelog Timeline places version and date in a 128px column beside a dotted rail and stacks below it on narrow widths; Card uses a 14px card and Compact a 12px card. Versions are monospace raised pills, and category badges are hairline pills with a 6px tone dot (success for added, warning for fixed, danger for security, muted for removed, ink for improved) beside a text label.

Follow persistence, comment storage, permissions, moderation policy, reaction counts, share destinations, link formatting, release content, and syntax highlighting remain consumer-owned. Code Block ships no highlighter: it renders plain text, or the pre-highlighted lines a consumer passes in, such as Shiki tokens. Reaction counts are passed in, including the current person's reaction. Native sharing appears only where `navigator.share` exists. Copy results are announced in a polite live region.

## Maps

All six map components use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes; only marker positions in previews, swatch colors, the color ramp, and the compass bearing use runtime `style` values. They are chrome for a map, not a map: Map Frame stacks the consumer's map surface under edge-anchored overlays, and every overlay keeps the map draggable around its own controls.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Map Frame | card / inset / compact | A labelled map region with a surface slot, a decorative placeholder basemap with loading and error states, six overlay positions with floating controls, and attribution. |
| Map Controls | stacked / bar / compact | Zoom in and out with limits, a compass that resets bearing, locate with idle, locating, active, and error states, and custom buttons. |
| Map Marker | pin / dot / label | Selectable places with tones, an icon, a caption or price, and a cluster count. |
| Map Legend | card / floating / compact | A titled list of layer symbols, values, visibility checkboxes, and a continuous color ramp. |
| Place Card | card / popup / compact | Media, name, category, rating, opening status, contact facts, close, and one primary action. |
| Route Summary | card / plain / compact | Travel modes, a stop rail, duration and totals, turn-by-turn steps, and actions. |

Map Frame Card uses 14px corners and a hairline ring, Inset has no chrome for full-bleed maps, and Compact uses 12px corners and tighter 8px overlay padding. The placeholder basemap is a street grid in card-colored strokes over the muted surface, with tinted parks in success and water in primary at low opacity; it is never interactive. Its `status="loading"` replaces the streets with a faint 32px border grid at 60% under a 1.6s shimmer sweep, a 120×10 skeleton bar, and 12px subtle “Loading map tiles…”, and lets clicks through to overlays; `status="error"` is a `role="alert"` block with “The map didn’t load” at 13/500, a 12.5px muted hint, and a 26px “Try again” pill on the card with a strong-border ring when `onRetry` is set. Map Controls placed in an overlay float: a 12px translucent popover surface (92% mix, 12px blur) with a strong-border ring and a `0 10px 28px` shadow at 12% light / 42% dark, 3px padding, 28px buttons with 8px corners, accent hover, and a hairline between grouped buttons. Consumers use the same surface for place chips and place popovers. Attribution is a 20px pill 8px from the corner (6px compact): 10.5/20 muted text on a 94% popover mix with a hairline ring, links underline on hover. Map Controls Stacked joins related buttons into 14px card columns with an offset shadow, Bar is one full pill with hairline-separated groups, and Compact uses 12px columns with 24px buttons; buttons are ghost and 32px, 28px, or 24px. Locate turns the icon to the accent while following, pulses while locating, and turns danger on error. The compass needle rotates with the bearing in 300ms `cubic-bezier(0.23, 1, 0.32, 1)`. Map Marker Pin is a 32px teardrop card with a strong-border ring, Dot is a 12px tone dot with a card halo, and Label is a 28px pill with a tail; a selected marker fills with its tone, a selected pin lifts 4px, and a selected dot adds a pulsing ring. Captions under pins and dots are 11.5px chips. Clusters are ink circles that grow at 10 and 100 places. Map Legend Card is a 14px hairline card, Floating is a translucent blurred card with the floating-menu outline and shadow, and Compact a 12px card at 12px type; hidden layers fade their swatch to 35% and their label to subtle. Place Card Card is a 320px card with 16:9 media and three actions, Popup is a 288px floating card with a tail that pops in from `scale(0.96)` in 180ms, and Compact a 256px 12px card. Opening status uses a 6px tone dot beside text in success, warning, or danger. Route Summary travel modes are a muted pill track with a raised card thumb; the stop rail is a dotted strong-border line from an ink ring origin through muted stops to an accent destination with a soft halo. Duration is 22px / 600 in tabular figures. Directions, Start, and other primary actions use the accent pill; secondary actions use the raised surface. All motion stops under reduced motion.

The map library, tiles, camera, geolocation, marker placement and clustering, layer styling, place data, routing, and attribution remain consumer-owned.

## Marketing and conversion

All six marketing components use the the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Only Product Gallery animates: the zoom transform and the fullscreen pop-in use Tailwind motion classes and stop under reduced motion.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Announcement Bar | bar / card / pill | A campaign message with actions, dismissal, and remembered dismissal. |
| Pricing Toggle | segmented / pill / compact | An APG radio group for billing periods with savings labels and per-period prices. |
| Testimonial Card | card / editorial / compact | A quote with the person, role, organization, and an optional proof link. |
| Product Gallery | stacked / side / compact | Thumbnail selection, zoom, and a native fullscreen dialog with required alt text. |
| Trust Panel | card / plain / compact | Customer logos, a rating with a text equivalent, and certification badges. |
| Newsletter Form | inline / stacked / card | Email signup with consent, validation, pending, success, duplicate, and error states. |

Announcement Bar uses the raised surface with a bottom hairline, a bordered 14px card, or a 24px-radius floating pill with the visible outline and a soft offset shadow; its label is an ink pill and its action is a 28px ink pill. Pricing Toggle places options in a 12px raised track with an outlined surface segment (Segmented), fills the selected option with ink inside a full pill (Pill), or shrinks to a 10px track with 24px options (Compact); savings labels tint `currentColor` so they read on both selected and idle options. Testimonial Card uses a bordered 14px card with 15px quote type, an editorial 20px quote beside a 2px strong rule, or a 12px compact card with 13px quote type; avatars are 36px raised circles (28px compact). Product Gallery uses a 4:3 raised viewport with 14px corners (12px compact) and 64px thumbnails (48px compact) whose selection is a 2px ink ring; Side moves thumbnails into a 72px column and stacks below 560px. Overlay controls are 28px surface circles with the strong outline. The fullscreen dialog follows the floating rule: 14px corners, 4px padding, the visible outline, an offset shadow, and a pop-in from `scale(0.96)` in 180ms `cubic-bezier(0.23, 1, 0.32, 1)`. Trust Panel leads with the proof: the title is 15px muted with the count in a `<b>` at 600 foreground, and the rating sits top-right as a 20px 600 numeral over partial stars (an 18% foreground track with a foreground fill clipped to the value, so 4.8 fills 96%; never a status color). Logos are monochrome 14.5px 600 marks in muted-foreground in one row between hairlines (no tiles; left-aligned without hairlines in Plain, 28px muted pills in Compact); a linked logo turns foreground in 120ms, and a logo image that fails to load falls back to the company name. Badges are 26px muted pills whose claim sits in a `<b>` at 500 foreground. The panel enters once at 30% visibility: logos fade up 4px in 240ms with a 40ms stagger capped at six, then the star fill wipes in over 480ms; with reduced motion everything renders at rest. Newsletter Form wraps the input and a 28px ink submit in a 14px shell (Inline and Card) or stacks a 36px field above a full-width button (Stacked); the submit turns `--uai-border-strong` while pending. Errors use danger ink; success uses success ink.

Campaign scheduling, billing logic and currency formatting, testimonial sourcing, media assets, the truth of trust claims, and email delivery remain consumer-owned. Announcement dismissal persists only when given a `storageKey`. Newsletter validation checks the email shape and consent; `onSubscribe` decides success, duplicate, or error.

## AI and automation

All six AI components use the the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Emphasis comes from tone, weight 500, and accent for the one primary action. Motion runs through the Web Animations API and is skipped under `prefers-reduced-motion`: the streaming caret, the response dots, and the tool spinner. The citation preview pops in and out through its open and closed state classes, also skipped under reduced motion.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Message | bubble / plain / compact | User, assistant, system, and tool messages with avatar, header, content, actions, and streaming state. |
| Voice Input | inline / pill / compact | Dictation for the composer: a live waveform with a timer, cancel and finish, and a wash on the words it added. |
| Citation | number / chip / underline | An inline marker that previews its source on hover, focus, or press and links to the destination. |
| Diff Review | unified / compact | An agent's proposed edits as a highlighted diff with per-change accept and reject, live counters, undo, and a multi-file summary. |
| Attachment | row / card / chip | File type or thumbnail, upload progress, failure with retry, and removal. |
| Tool Call | card / inline / compact | Queued, running, successful, and failed tool activity with an input and output disclosure. |
| Agent Question | card / inline / compact | One to five single or multiple choice questions with a recommended option, Something else, number keys, and an answered record. |
| Response Status | inline / pill / bar | Queued, streaming, stopped, complete, and failed responses with stop and retry. |
| Run Summary | card / plain / compact | Completed work with stats, changed artifacts, warnings, next steps, and actions. |
| Context Meter | bar / ring / compact | How full the context window is, a stacked breakdown, threshold warnings, and compaction with what it freed. |

Diff Review keeps the diff quiet: added lines tint success at 11% (8% dark) and removed lines destructive at 11%, changed words take a 28% (20% dark) highlight, and signs and line numbers use success and danger ink while context numbers stay subtle. The lines are drawn by `@pierre/diffs` (Shiki highlighting in its own shadow root), themed through its CSS custom properties so the tints, signs, numbers, 12/20 Geist Mono, and the card background come from the shadcn tokens in both schemes. Each file is a row in one 14px card with a chevron, a mono path (folder subtle, name 500), +/− counters that tick, and a muted "n changes" chip that pops to a success "Reviewed" or "Applied". Hunk headers are 28px `muted/60` mono rows whose 24px ghost accept and reject buttons fade in on hover or focus (always on touch and under reduced motion). Accepting washes the hunk success 14% for 160ms, rejecting dims it for 120ms, then it collapses by grid rows in 300ms quint into a 32px resolved row with a tile and an Undo pill that fades up 4px. Compact is a 400px file list with a status ring, counters, and a five-block bar, where each row expands its file inline. Stale files get a 10% warning row and keep Accept off. Parsing, applying, and stale detection stay consumer-owned; split view is a follow-up, and there is no virtualization (keep a review under about 200 lines).

Message Bubble places user messages in a raised 14px bubble aligned to the end; Plain keeps every role left-aligned without bubbles; Compact uses 24px avatars, 12px bubbles, and 24px actions. Assistant avatars are ink circles; other roles use the raised surface. Tool messages use a bordered mono card, and system messages use muted ink. Streaming shows a 7×14px ink caret that blinks once per second. Citation markers are 18px raised pills with tabular numerals that fill with ink while open; Chip shows a source label, and Underline adds a dotted strong-border underline to the claim, tinted while open. The source preview follows the floating-menu rule: 14px corners, 4px padding, the strong-border outline, an offset shadow, and a 180ms pop-in from `scale(0.96)`; the destination link sits on a raised 10px row. Attachment Row is a bordered 14px row with a 36px tile; Card is a 176px tile with a 96px thumbnail and floating controls; Chip is a 12px pill with a 24px tile and 24px controls. Progress is a 4px ink bar, and failed attachments take a danger-tinted border with error text in danger ink. Tool calls use a 14px card (12px compact) with a 28px raised status tile, a mono tool name, a muted summary, and raised mono payload blocks; Inline drops the card chrome and indents the payload under the name. Response Status Inline sits in text flow, Pill wraps it in a raised 999px pill, and Bar uses a bordered 14px row with actions at the end; Stop and Retry are 28px pills. Run summaries use a 14px card (12px compact) or no chrome in Plain, a 28px outcome tile, a hairline-divided stats grid with tabular figures, success, muted, and danger change markers, warning rows tinted 10% with warning color, and an ink primary action.

Agent Question is the “which one?” companion to Approval Card. Card is 420px with 16px padding; Inline drops the chrome and hangs from the left hairline like Thinking Inline; Compact is a 300px, 12px card with 7px rows and no descriptions. Option rows are 10px canvas rows with a 16px control, a 13/500 label, an optional 18px Recommended chip, a 12px subtle description, and a right-aligned key hint. Hover adds an inset strong-border ring; selected rows take the raised fill and an inset ink ring while the control fills with accent. Unselected radio and checkbox rings are 1.5px `subtle-foreground`, never strong border, because strong border is only 1.78:1 on the canvas. Step dots are 4px, and the current step is a 16px ink pill that grows with `scaleX`. Questions cross over with an 8px x shift in 200ms, Something else opens its input with grid rows in 300ms, and once answered the questions collapse with grid rows into a record with a success tile and a collapsed Q → A list. Continue is the single accent action; Back and Skip are raised pills. Answers, sending, and what the agent does next stay consumer-owned.

Context Meter keeps hue for state. Segments are tonal ink at 88, 62, 42, and 26% foreground with 2px card gaps on an 8px raised track, and the Free swatch is the raised track with a strong-border inset. The ring is 18px (14px in Compact) with a 2.5px stroke on a strong-border track; it turns warning at `warnAt` (0.8) and danger at `fullAt` (0.95), and a Nearing limit or Full badge always says the same in words. Ring is a 28px ghost trigger that sits in Prompt Composer actions and opens a 300px floating breakdown above it; Bar is a 340px card with a 24px numeral; Compact is a 24px pill that tints warning or danger as a whole. Segments grow with `scaleX` from the left, never width, in 300ms quint with a 40ms stagger, and threshold ticks are 1px strong-border marks 14px tall. While compacting, the conversation segment and the badge label shimmer; once compacted, a hatched success region (135° stripes, 30% success, 45% inset ring) shows what was freed, and an Undo pill appears only when the consumer can undo. Token counting, summarization, and undo stay consumer-owned.

Voice Input puts a 28px ghost mic (24px in Compact) in Prompt Composer actions with a ⌥ Space tooltip. While active, a card-colored recorder overlays the field and actions from the add button to the edge and reveals from the mic's x position with a 240ms clip-path pop (240ms quint to close). Inside, a recessed strip holds an 8px danger dot whose ring follows the level, a mono m:ss timer, and 64 bars of 3px with 2px gaps, newest on the right, the older half in subtle, behind a 24px left fade; bar heights are written through refs every frame, never React state. Cancel is a ghost ×, and Finish is an ink ✓ with 8px corners that drops to 45% while transcribing, when the bars ease flat and a shimmer “Transcribing” takes over. Pill is a floating 44px round mic that opens into a 320×44 pill with 32px round controls. Inserted words wash with primary 18% fading to 0 over 300ms behind the field text. Denied swaps in a danger-ink mic-off and a 55% danger border; denied and error add a danger-ink line under the composer, with Retry for error. Recording, permissions, transcription, and inserting the text stay consumer-owned; `useAudioLevel(stream)` is an optional Web Audio level reader.

Message transport, streaming, and copy text; source retrieval and link targets; upload transport and file validation; tool execution and payload formatting; cancellation and regeneration; and run data remain consumer-owned. Wrap conversations in a `role="log"` container. Citation previews are portalled below the marker (above it when only that side has room), shift to stay 16px inside the viewport, scale from the marker, and exit in 120ms. Hover opens a preview after the pointer rests for 150ms, so passing over a citation opens nothing; focus and press open it at once. It stays open while the pointer is on the claim, the marker, or the card, and for 300ms after leaving. Only one preview is open at a time. Response Status restores focus to the replacement action, or to itself, when the focused Stop or Retry action disappears.

## Marketing sites

The marketing blocks are full page sections, and the site header and footer around them, composed from Uai components. They use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Responsive layout uses Tailwind container-query variants (`@container`, `@max-[…]:`), so a block stacks to one column whenever its own container is narrow, not only on small viewports. Only the FAQ chevron animates, and it stops under reduced motion.

| Block | Layout variants | Composes | Interaction contract |
| --- | --- | --- | --- |
| Hero Section | split / centered / framed | Trust Panel | Positioning copy, primary and secondary actions, proof, and product media. |
| Site Header | bar / floating / centered | Announcement Bar | Brand, grouped navigation menus with hover intent and full keyboard support, a current-page link, one primary action, a scroll-condensed state, and a mobile sheet. |
| Feature Showcase | alternating / stacked / cards | Description List | Benefits with copy, media, and supporting facts. |
| Pricing Section | cards / joined / compact | Pricing Toggle | Plans, a billing-period radio group, included and excluded limits, and purchase actions. |
| Testimonials Section | grid / featured / wall | Testimonial Card | Customer stories with people, roles, organizations, and a rating summary. |
| FAQ Section | list / cards / split | Search Field | Search over questions and answers with disclosure buttons and an empty state. |
| Call to Action | banner / centered / split | Trust Panel badges | One goal, supporting copy, two action priorities, and reassurance. |
| Site Footer | columns / centered / minimal | Newsletter Form | Brand, link columns that become disclosures when narrow, newsletter sign-up, a language select, a light / dark / system radio group, legal links, and a status line. |
| Waitlist Section | split / centered / card | Newsletter Form | Qualification fields, consent, duplicate handling, and a focused confirmation. |
| Contact Section | split / stacked / card | Status Banner | Contact options, availability, a message form with inline field validation and pending, success, and error states, and expectations. |

Section headings scale with the container: hero titles use `clamp(30px, 4cqi + 10px, 42px)` / 1.06 (`clamp(30px, 4.6cqi - 2px, 42px)` once Split and Framed are in two columns, so the half-width title stays within three lines) at weight 500 with -0.035em tracking and balanced lines, and an `<em>` sets the second clause in muted ink (not italic). Section titles use `clamp(22px, 2.5cqi + 12px, 30px)`. The hero eyebrow is a 28px muted pill with a 20px tag (`<span data-tag>`) on the card surface; with `href` the whole pill is one link whose arrow moves 2px on hover. Hero proof is one row: a decorative 24px avatar stack, the count in `<b>`, a 1×16 hairline, and ink stars (never a status colour) with the rating. Hero text enters with a 6px fade-up in 300ms quint and a 40ms stagger; the media follows at 200ms (12px up from 98.5%, 300ms). The hero media is a chrome-less stage that resets text to start alignment (430px tall in Split and Framed, 16:9 up to 880px when centered), so composed media brings its own surfaces. Lead copy is 15px / 22px muted text (46ch in the hero). Primary actions are 36px ink pills with surface text; secondary actions are outlined surface pills in the hero and underlined text in the call to action. Other media frames are raised 14px figures at 4:3 (16:9 when centered or stacked). Split, Framed, Alternating, and the two-column waitlist, FAQ, and contact layouts switch to columns at a 720px container width (640px for the call to action). Framed heroes, banner and split calls to action, waitlist cards, and contact cards use 14px cards; the framed hero and banner use the raised surface. Pricing Cards are 14px cards with the featured plan ringed in ink; Joined draws one 14px frame with 1px hairline dividers and lifts the featured plan onto the raised surface; Compact uses 12px cards, 22px prices, and 28px actions. The featured badge is a 20px ink pill. Excluded limits use a minus icon in the strong border color. Testimonial Wall flows compact cards through CSS columns; Featured gives one editorial story the wider column. FAQ items sit on hairline dividers or in 14px cards; the empty state is a dashed 14px panel. The waitlist confirmation tints the surface with 8% success and a 35% success hairline, and its title uses success ink. Contact options are 12px tiles with 28px icon wells, and availability uses an 8px dot with a soft success halo beside text.

Site Header is page chrome, not app chrome: it never carries search or an account menu (that is App Header). The root is a sticky `<header>` and a container: from a 768px header the row shows its navs and secondary actions; below it a 32px (36px) ghost menu button opens the sheet and only the primary action stays. Bar is a full-width 56px row on the background with a 1px inset hairline; Floating is a 48px card pill inset 12px from the edges (up to 1040px) with a hairline ring, 16px start and 6px end padding so its 36px actions sit concentric; Centered is a 64px row with a 15px brand flanked by two navs that share the free width (the first ends 16px before the brand, the second starts 16px after it) and the actions at the end; below 768px the brand centers between the menu button at the start and the primary action. Scrolling past the announcement condenses the header in its nearest scrolling ancestor: Bar and Centered turn 80% translucent with a 12px backdrop blur (Centered gains its hairline only then), and the Floating pill lifts 6px, turns 85% translucent, and swaps the hairline for the floating shadow, in 300ms quint. An announcement placed in SiteHeaderAnnouncement scrolls away while the row stays pinned (the header sticks at minus the announcement's measured height). Nav items and menu triggers are 32px pills at 13/500 in muted ink that take the accent fill and ink on hover, while open, and for `aria-current="page"`; the trigger chevron is a 14px subtle icon that turns 180° in 180ms. Menu panels follow the floating-menu contract: 14px corners, 4px padding, the strong-border outline with the offset shadow, 8px below the row, a pop-in from `scale(0.96)` in 180ms quint from the trigger's corner and a 120ms exit; moving between open menus swaps the panels without motion. Groups are 232px columns with an 11.5px subtle label; links are 10px rows with a 28px raised icon tile, a 13/500 title, and a 12px muted description. Hover opens a menu after an 80ms rest and closes it 160ms after the pointer leaves, with an invisible strip bridging the gap to the panel. Actions are pills (32px in Bar, 36px otherwise): one accent primary, secondary on the raised fill without a border. The sheet comes from the end edge, 360px wide on the popover surface, fading in with a 24px slide in 240ms (160ms out); its menus are 44px disclosure rows that open with grid rows in 300ms, and its actions stack as 40px full-width pills at the foot.

Site Footer changes structure per variant. Columns is a 14px card with a hairline border and `clamp(20px, 4cqi, 40px)` padding: from a 640px container the brand and newsletter share the start column and the link columns span both rows beside them (`1fr` / `1.6fr`, at least 112px per column), with the legal row under a hairline; below 640px everything stacks and each column becomes a `Collapsible` disclosure, a 44px heading row with a chevron that turns 180° in 180ms, on hairline dividers. Collapsed links ease their rows to `0fr` and fade in 300ms quint, and `visibility` takes them out of focus and the accessibility tree once the collapse ends. Centered has no card: a top hairline, then the brand, one centered row of links, the newsletter at 400px, and a centered legal row. Minimal is one wrapping row on a top hairline: mark, links, preferences, and copyright. Column headings are 13/500 ink, links 13px muted (ink on hover and for `aria-current`) with 28px targets, the description 13/20 muted, and the copyright 12px subtle with tabular figures. Social links are 28px ghost pills. The language select is a 28px secondary pill with a globe icon and the current label, and opens the floating-menu contract. The theme switch is a hairline pill track of three 28px `toggleVariants` radio segments whose checked segment takes the secondary fill. The status line is an 8px dot with a 3px tinted halo beside 12px muted text. The newsletter field sits on the background inside the Columns card, and Subscribe is the surface’s single accent fill.

Copy, imagery, plans and prices, billing, testimonials, question content, signup storage, message delivery, and support hours remain consumer-owned. Blocks never fetch data. Pricing, waitlist, and contact state stays inside the block; applications receive the billing period, the signup, or the form data through callbacks.

## Application surfaces

All seven application blocks are product workflows composed from Uai components. They use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Each layout variant maps onto the variants of the components it composes, so a block changes as one unit. Layout reflows with `flex-wrap` and `auto-fit` grids instead of media queries: sidebars, asides, and filter columns wrap above the main column when space runs out. Apart from Settings Page's edited marker and invalid-field shake, the blocks add no motion of their own; dialogs and menus keep the motion of the components they compose.

| Block | Layout variants | Composes | Interaction contract |
| --- | --- | --- | --- |
| Dashboard Shell | split / inset / compact | App Sidebar, Breadcrumb Trail, Metric Card | Global navigation, page hierarchy, actions, key figures, and panels. |
| Settings Page | stacked / split / compact | Form Field, Unsaved Changes Bar, Confirmation Dialog | Grouped settings, edited markers, validation that sends focus to the fix, saving → saved / failed states, and a quiet danger zone. |
| Profile Page | sidebar / stacked / compact | Author Card, Description List, Activity Timeline | Identity, account actions, contact details, and recent activity. |
| Team Management | table / cards / compact | Data Table Toolbar, Confirmation Dialog, Empty State | Member search, invitations, roles, access status, and confirmed removal. |
| Notification Center | panel / page / compact | Page Tabs, Empty State | Date groups, read state, filters, per-item toggles, and bulk actions. |
| Billing Portal | overview / stacked / compact | Status Banner, Progress Summary, Description List, Confirmation Dialog | Plan, usage, payment method, invoices, alerts, and cancellation. |
| Search Results | list / sidebar / compact | Search Field, Filter Bar, Empty State, Skeleton Group | Query, filters, sort, ranked results, empty and loading states, and pagination. |

Page titles are 20px / 26px semibold with -0.015em tracking (16px in Compact); section and panel titles are 13–14px semibold. Page sections and panels are 14px bordered surface cards with 16–20px padding; Compact uses 12px cards, 12px padding, and 24px controls. Block actions are 28px pills: primary actions use ink with surface text, secondary actions use the surface with a strong-border outline, and destructive actions use danger ink. Dashboard Split places a panel sidebar beside a borderless main column; Inset sets an inset sidebar and a 14px main card on a 22px raised frame. Settings Page sets each group's title and description on one baseline outside its card (Split moves them into a 220px column beside the card, gap 28px), and the card holds the fields as 14×16px rows separated by hairlines (10×12px rows in a 12px card in Compact). Fields are 36px inputs on the page background with no resting outline; focus adds the strong hairline and a 3px 18% primary ring, and an invalid field takes a full danger hairline and an error that names the fix beside a 13px alert icon. Required is the default and isn't marked; optional fields get a 12px subtle "(optional)". A changed field shows an Edited marker (6px primary dot, 11.5px primary ink) that fades in and out in 160ms. The danger group uses the same surface as every other group: only its button carries danger, as a 30px pill with a 12% danger tint and danger ink, opening the typed confirmation. The Stacked save bar is a centered 44px floating pill on the popover surface with a muted count beside a warning dot; Save stays enabled while a field is invalid and pressing it focuses that field and shakes it once (no shake with reduced motion). Profile Sidebar keeps a 300px identity aside; Stacked places identity above the details grid. Team Table joins member rows into one 14px frame with 1px hairline gaps; Cards tiles members as 14px cards. Avatars are raised circles with a hairline inset and initials. Status pills are 20px strong-border hairlines. Unread notifications sit on the raised surface with an 8px ink dot and 550-weight titles; read items are transparent. Billing Overview tiles sections in an auto-fit grid and lets invoices span the row; prices are 28px tabular figures. Invoice tables scroll horizontally below 440px. Search results sit on hairline dividers; matched terms use a 12% ink tint at weight 550. The current page in pagination is an ink pill. Sidebar search places a 240px filter panel beside the results, and Compact hides result snippets.

Routing, data loading, persistence, permissions, saving, invitations, role changes, removal, notification delivery, payments, invoices, ranking, and remote search remain consumer-owned. Blocks never fetch data. The only state a block owns is local interaction: the read state of an uncontrolled notification item and the current page of an uncontrolled pagination.

## Data and operations

All seven operations blocks compose existing Uai components inside graphite chrome in light and dark themes, with 13px / 18px body type, tabular numerals for figures, and visible native keyboard focus. Block-owned regions (record lists, result and preview tables, the column mapping, the group-by and report option pills, and the bar chart) use Tailwind classes. Each block maps its layout variant onto the variants of the components it composes, so one switch keeps the whole surface consistent. Checked option pills are accent-tinted. Motion comes only from composed components (the confirmation dialog pop-in and the column menu) and stops under reduced motion.

| Block | Layout variants | Interaction contract |
| --- | --- | --- |
| Resource Manager | split / stacked / compact | Record list with arrow-key focus, an inspector, an edit form, archive, and confirmed deletion. |
| Data Explorer | workbench / stacked / compact | Saved views as tabs, a SQL query form, a scrollable results table, export, and a row-count status. |
| Import Workflow | wizard / sidebar / compact | File selection, labelled column mapping, validation banner, preview table, and import progress. |
| Approval Queue | grouped / board / compact | Queue totals, filters, a group-by radio group, and approval cards in labelled groups. |
| Audit Log Viewer | sidebar / stacked / compact | Filters with date presets beside or above expandable events, export, and a result count. |
| Incident Dashboard | overview / split / compact | Severity, a status banner, metrics, an update form, a timeline, impact, and responders. |
| Report Builder | sidebar / stacked / compact | Metric, dimension, visualization, and export-format pills; filters; a bar, column, or number canvas. |

Block titles are 18px semibold (15px compact) with a muted description. Block actions are 28px pills (24px compact): primary uses ink on the surface, secondary uses the strong-border outline. Split, Workbench, and Sidebar layouts place the secondary column beside the main one with flex wrap and stack it below on narrow widths without media queries. Panels, lists, query forms, and canvases use 14px cards (12px compact); settings and query forms sit on the raised surface. The inspected record and checked option pills use ink and the strong border rather than color. Result and preview tables use a raised header row, hairline row rules, and right-aligned tabular figures; invalid preview cells tint 10% danger and carry danger ink. Approval Queue Board turns groups into raised 14px columns. Severity dots pair danger, warning, or strong border with the written level. Report bars are 12px (8px compact) ink fills on a raised track; columns are 140px tall (96px compact).

Record persistence, query execution, file parsing and transport, decision handling, audit retention, incident data and paging, report queries, and export generation remain consumer-owned. Blocks keep only presentation state: the inspected record, the current import step, and the group-by choice, each controlled or uncontrolled.

## Authentication and onboarding blocks

All three onboarding blocks are account workflows composed from Uai components. They use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Responsive layout uses Tailwind container-query variants (`@container`, `@max-[…]:`), so a block stacks to one column whenever its own container is narrow. The blocks add no motion of their own.

| Block | Layout variants | Composes | Interaction contract |
| --- | --- | --- | --- |
| Code Verification | card / split / compact | Status Banner, Inline Feedback | Segmented one-time code with autofill, paste, and arrow and Backspace movement; invalid, expired, and verified states; a resend countdown; and alternate methods. |
| Onboarding Wizard | sidebar / stacked / compact | Step Indicator, Status Banner | Ordered steps with native and custom validation, optional steps, reachable earlier steps, a controllable current step for resuming, and a focused completion. |
| Workspace Setup | card / split / compact | Form Field, Status Banner, Description List (preview) | Name with a derived URL slug, an invitation list, initial settings as native choices, a live summary, and creation errors. |

Block titles are 20px / 26px semibold with -0.015em tracking (16px / 22px in Compact). Card and Split shells are 14px bordered surface cards; Compact uses a 12px card with 16px padding and 28px actions. Code boxes are 44×48px 12px-radius inputs with 20px semibold tabular figures (36×40px, 8px radius, 18px in Compact); empty boxes use the strong border, filled boxes an ink border, invalid boxes the danger border, and verifying boxes the raised surface. Code Split places the heading beside the form at a 640px container width and left-aligns the boxes. The resend action is an underlined text button that turns muted and shows `in m:ss` while the countdown runs. Alternate methods are 28px outlined pills above a hairline. Wizard Sidebar places a vertical Step Indicator in a 220px column at a 720px container width; Stacked uses the horizontal indicator; Compact uses its compact pills. Wizard footers sit on a hairline with Back pushed to the start; Skip is a muted text button. The wizard completion and the code and workspace confirmations tint the surface with success. Workspace Card and Compact separate sections with hairlines; Split draws each section as a 14px inset-hairline card and keeps a 280px sticky raised summary beside the form at a 760px container width. Invitations are 28px raised pills with a 28px remove control. Settings choices are 12px inset-hairline tiles with ink-accented native inputs.

Authentication, code delivery and checking, rate limits, persistence of wizard progress, workspace creation, URL availability, and invitation delivery remain consumer-owned. Blocks never fetch data. The only state a block owns is local interaction: entered code characters, the verification status and countdown, registered steps and the furthest reached step, and the workspace draft.

## Commerce blocks

All six commerce blocks are product workflows composed from Uai commerce, form, and feedback components. They use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes, and responsive layout uses Tailwind container-query variants (`@container`, `@max-[…]:`), so each block stacks to one column whenever its own container is narrow.
| Block | Layout variants | Composes | Interaction contract |
| --- | --- | --- | --- |
| Product Detail | split / stacked / compact | Product Gallery, Quantity Picker | Gallery, native radio option groups, availability status, compare-at price, a purchase form with a pending add-to-cart action, and delivery facts. |
| Product Listing | grid / sidebar / list | Filter Bar | Category links, filters, a live result count, sort and filter menu buttons whose radio menus open below the trigger, product cards with a stretched name link, and pagination links. |
| Cart Drawer | side / sheet / compact | Cart Item, Quantity Picker, Coupon Field, Price Summary | A native modal drawer with focus management, cart lines, quantities, a discount code, totals, checkout, and continue shopping. |
| Checkout | split / single / compact | Step Indicator, Price Summary, Status Banner | Ordered steps with inline field validation, entered values kept when a step is edited, edit and continue focus handoff, a payment slot, place order with pending and error states, and a confirmation. |
| Order Tracking | split / stacked / compact | Order Status, Description List | A delivery estimate, fulfillment progress, shipment events with an earlier-events disclosure, delivery details, and support links. |
| Subscription Management | split / stacked / compact | Pricing Toggle, Description List, Confirmation Dialog | Current plan and status, usage meters, a change-plan radio form with billing periods and a confirmed, pending, and announced plan change, payment facts, and confirmed cancellation. |

Block titles are 600 weight with -0.015em tracking: product and listing titles use `clamp(20px, 2cqi + 12px, 26px)`, and checkout, tracking, and subscription titles use 22px (18px in compact layouts). Panels and step sections are 14px cards on the surface with a 1px hairline (12px cards and 12px padding in compact layouts); the current checkout step raises its hairline to the strong border. Split layouts switch to two columns at a 720px container width (760px for checkout, sidebar listing, and subscription), and the checkout summary and listing sidebar stick to the top. Primary actions are ink pills: 44px for add to cart, 40px for checkout and drawer actions, 36px for plan changes, and 32px or 28px in compact layouts. Secondary actions are outlined surface pills or underlined text. Option values are 32px pills with a 20px swatch; the checked value rings in ink on the raised surface, and sold-out values stay visible at 50% opacity with a strike-through. Category and page links use the graphite pill selection. Availability and subscription status use an 8px or 6px colored dot beside text. Usage meters are 6px bars in ink that turn warning at 80%. The payment slot is a dashed 14px panel on the raised surface with a lock note. The checkout confirmation tints the surface with 8% success and a 35% success hairline. The cart drawer slides 24px in from the right edge (from the bottom for the sheet, with 24px top corners) over 220ms `cubic-bezier(0.23, 1, 0.32, 1)`; the drawer, the event disclosure chevron, and the pending spinners stop under reduced motion.

Products, prices, inventory, cart storage, discount validation, taxes, shipping rates, payment processing, order and shipment data, plan catalogs, and billing remain consumer-owned. Blocks never fetch data and never render card inputs: the checkout payment region is a slot for a payment provider's hosted fields. Blocks own only local interaction state — open drawers, the current checkout step, the selected plan and billing period, disclosure state, and pending flags — and hand form data, quantities, codes, plans, and order placement to callbacks.

## Content and community blocks

All six content and community blocks are reading and discussion surfaces composed from Uai components. They use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Article Page, Documentation Page, and Public Profile use Tailwind container-query variants, so their columns stack whenever their own container is narrow; Changelog Page, Comment Thread, and Community Feed reflow with `flex-wrap` and `auto-fill` grids. Each layout variant maps onto the variants of the components it composes. The blocks add no motion of their own; the share menu and reaction picker keep the pop-in of the components they compose, and it stops under reduced motion.

| Block | Layout variants | Composes | Interaction contract |
| --- | --- | --- | --- |
| Article Page | centered / sidebar / compact | Author Card, Share Menu | Category, title, byline, reading time, a text size radio group, sharing, content, and related reading. |
| Documentation Page | columns / stacked / compact | App Sidebar, Breadcrumb Trail | Site navigation, an in-page table of contents with the current section, page actions, linkable sections, and a pager. |
| Changelog Page | timeline / cards / compact | Changelog Entry, Filter Bar, Empty State | Releases grouped by month, category and product area selects, a match count, reset, and an empty result. |
| Comment Thread | threaded / cards / compact | Comment, Reaction Bar | Sort order, a composer, nested replies, reactions, and visible, hidden, flagged, and removed states. |
| Community Feed | list / cards / compact | Author Card, Reaction Bar, Empty State | Filter pills, posts with authors, tags, reactions, and reply counts, an empty state, and numbered pagination. |
| Public Profile | sidebar / banner / compact | Author Card, Activity Timeline | Identity, links, follow toggle, follower counts, pinned work, and recent activity. |

Page titles are 28px / 34px semibold with -0.015em tracking (20px in Compact); the article title scales with `clamp(26px, 3cqi + 12px, 36px)` at -0.02em. Lead copy is 15px / 22px muted text (46ch in the hero). Article content reads at 14px / 22px, 16px / 26px, or 18px / 30px from the text size control, capped at 68ch; documentation prose is 14px / 22px with raised inline code and 12px code blocks. Headers sit on a dotted strong-border rule. Text size and sort controls are raised 999px tracks with a surface thumb ringed by the strong border; feed filters are 28px pills, ink when selected. Article Sidebar places a 240px related-reading card beside the content at 760px; Documentation Columns places a 220px inset sidebar, the content, and a 180px table of contents at 980px, and moves the contents above the article between 720px and 980px. The current table of contents link uses ink text and a 1px ink rule over a hairline track. Releases, posts, comments, profile sections, and pager links are 14px cards (12px in Compact); List and Threaded variants drop the card for dotted dividers or spacing. Public Profile Sidebar keeps a 280px sticky aside; Banner sets the identity below a tinted cover band, `clamp(48px, 8cqi, 80px)` tall. Counts are 16px tabular semibold values over 12px muted labels. Composer send buttons are 28px ink circles that fall back to the strong border while empty.

Content storage, rendering of rich text, moderation policy, routing, search indexing, follower data, and sharing destinations remain consumer-owned. Blocks never fetch data and never sort or filter arrays themselves; they own the text size, active section, filter, sort, and page selections, each controlled or uncontrolled, and hide filtered releases from their own props.

## AI and automation blocks

All four AI blocks compose the AI components (Message, Citation, Attachment, Tool Call, Response Status, Run Summary, Prompt Composer, Thinking, Approval Card, Task List, and Progress Summary) into complete agent surfaces. They use the warm graphite tokens in light and dark themes, 13px / 18px body type, visible keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Responsive layout uses Tailwind container-query variants (`@container`, `@max-[…]:`), so a block stacks to one column whenever its own container is narrow. Each layout variant maps onto the variants of the components it composes, so one switch changes the whole surface. Send stays ink; approve and other primary actions are accent pills. Live states shimmer and entering rows fade up.

| Block | Layout variants | Composes | Interaction contract |
| --- | --- | --- | --- |
| Conversation Thread | chat / document / compact | Message, Citation, Response Status, Prompt Composer | A scrollable message log that stays pinned to the newest turn, cited claims, a response status with Stop and Retry, a composer, and a source list. |
| Research Session | split / stacked / compact | Progress Summary, Task List, Thinking, Citation, Response Status | Overall progress, a research plan, a search activity log, a cited synthesis, and the sources read. |
| File Analysis | split / stacked / compact | Attachment, Progress Summary, Citation | Analysed files with per-file extraction progress and retry, overall extraction status, and findings that cite a page or cell. |
| Agent Run | split / stacked / compact | Thinking, Tool Call, Task List, Approval Card, Run Summary, Response Status | A run status, an activity log of thinking and tool calls, task progress, blocking approvals, and the final summary. |

Block titles are 18px / 24px semibold with -0.01em tracking (15px / 20px in Compact), with a muted description. Panels are 14px bordered surface cards with 16px padding (12px cards and 12px padding in Compact); Agent Run sections are unframed and use 12px muted 550-weight headings because their contents already carry card chrome. Conversation Chat uses bubble messages, number citations, a pill status, and the rounded composer; Document uses plain messages, underlined citations, and an inline status; Compact uses compact messages, an inline status, and the compact composer. The log caps at 520px (360px compact) and scrolls inside the block. Conversation sources sit in a 220–260px column beside the thread at a 760px container width; Research Split and Agent Run Split place a second column beside the main one at 760px; File Analysis Split places files beside findings at 720px. Source rows use an 18px raised index pill that matches the citation number. Research Split shows the plan as a timeline task list, Stacked as a card list with chip citations and a bar status, and Compact as a compact list. File Analysis Split lists files as rows, Stacked as 176px cards, and Compact as chips. Findings are 10px raised tiles (8px compact) with an 8px tone dot and a written label: Note uses the strong border, Review uses warning, and Risk uses danger with label text in danger ink. Agent Run Split and Stacked use card tool calls, detailed approvals, and a card summary; Compact uses compact tool calls, compact approvals, a compact summary, and a pill status.

Model calls, streaming transport, search, retrieval, file parsing and extraction, tool execution, approval handling, cancellation, regeneration, and run data remain consumer-owned. Blocks never fetch data. The only state a block owns is the log's pinned scroll position; message, status, task, approval, and summary state come from props.

## Brazil

The Brazil category holds product chrome for Brazilian sites and apps: tax documents, postal codes, Pix, boletos, and card installments. Every component uses the warm graphite tokens in light and dark themes, 13px / 18px field type, visible native keyboard focus, and consumer-composed content. Visual values live in the distributed source as Tailwind classes. Default copy is Brazilian Portuguese and every default string can be replaced through children or props. Amounts use `Intl.NumberFormat("pt-BR")` with tabular figures. The fields compose `Label` and `Input`, the lookup and copy actions compose `Button`, status chips compose `Badge`, installments compose `RadioGroup`, the BolePix switch is a radio group of `toggleVariants` segments, and Payment Method Picker is a radio group of `role="radio"` buttons whose tabs segments are `toggleVariants`.

| Component | Visual variants | Interaction contract |
| --- | --- | --- |
| Document Field | rounded / pill / compact | CPF and CNPJ masking, check-digit validation, alphanumeric CNPJ, a detected-type chip, and a linked error. |
| CEP Field | rounded / pill / compact | CEP masking, a lookup that runs once per complete code, loading, not-found, and error messages, and the resolved address. |
| Brazilian Phone Field | prefix / plain / split | Mobile and landline masking with a stable caret, paste in any common format, DDD validation against the numbering plan, an inline error, and the E.164 value for the consumer and a hidden input. |
| Pix Payment | card / plain / compact | Amount, QR code, copy-and-paste code with copy feedback, an expiry countdown, numbered steps, and pending, paid, and expired states. |
| Boleto Payment | card / plain / compact | Amount, an ITF-25 barcode drawn from the code, the linha digitável in five groups with copy feedback, due-date urgency derived from `dueDate` and `now`, an optional BolePix tab, and pending, due-today, paid, overdue, and cancelled states. |
| Installment Picker | list / tiles / compact | Radio options with the installment count, amount, and interest terms or total. |
| Payment Method Picker | cards / list / tabs | One choice among methods such as Pix, card, and boleto: each option carries a label, description, discount badge, total with the struck price, and the reason when it is unavailable, and only the chosen method's panel renders its consumer content. |
| Pix Automático | card / plain / compact | Recurring-Pix authorization: terms, QR Code or bank-app confirmation with a searchable bank picker, a live waiting state that names the bank with a countdown, and review, awaiting, active, declined, expired, and cancelled states with the next charges. |

Document Field and CEP Field follow Coupon Field: a 14px bordered control (a full pill in Pill, a 12px control with 28px rows in Compact), a strong border on hover and focus with a 3px primary halo, a success-tinted border when the number is valid, and a destructive border when it is not. The detected document type is a raised 22px pill; the valid and invalid icons pop in from `scale(0.96)` in 180ms. CEP Lookup is a secondary pill with a search icon that turns into a spinner, the loading message shimmers, and the resolved address fades down into a raised 12px block whose first line is ink. Pix Payment Card is a 14px card with 20px padding, Plain has no chrome, and Compact is a 12px card with a 128px QR tile and a 20px amount. The amount is 28px semibold. The QR tile stays white with a hairline ring in both themes so cameras can read it; paid and expired states blur the code and show a check or a timer caption. Copy is the single accent pill on the surface and turns into a check for two seconds. The status badge is a tinted pill: warning with a pulsing dot while pending, success when paid, and muted when expired. The countdown turns warning in the last minute. Steps use 18px raised numerals. Boleto Payment shares Pix Payment's card, badge, and copy language: Card is a 14px card with 20px padding at a 408px reference width, Plain has no chrome, and Compact is a 12px card with 14px padding, a 20px amount, a one-row well with a Copiar pill, and no barcode unless `showBarcode` is set. The barcode tile stays white with a hairline ring in both themes, and its bars are SVG rects computed from the 44-digit code (no image, no library). The linha digitável sits in a 12px canvas well in Geist Mono 13/20 and always breaks after the third group; hovering a group gives it the raised fill. Copy turns the pill success-tinted with a check for two seconds and keeps its width, while the five groups tint success 14% in a 30ms stagger, hold 600ms, and fade over 240ms with their text staying ink (success-ink on that wash is 4.34:1 in light). Due today turns the date warning-ink. Paid and cancelled blur the barcode to 22% with a 2px blur, pop a caption from 0.96, strike the digits, and disable copy. Boleto | Pix is a muted pill track with a sliding thumb (240ms quint), and the panels swap with `grid-template-rows` (300ms) and a 4px fade-up. Installment List is a 14px card with hairline rows, Tiles uses 148px minimum tiles with a strong-border ring on hover and an ink ring when selected, and Compact uses a 12px card with 10px rows. The unselected radio is a 1.5px `subtle-foreground` ring, the selected row uses the raised fill, the radio fills with the accent, and interest-free terms are success-tinted pills that keep their text.

Brazilian Phone Field shares the Document Field control: a 14px bordered frame on the card surface, a strong border on hover and focus with a 3px primary halo, a success-tinted border once the number is valid, and a destructive border with a 16% destructive halo when it is not. The variants change structure. Prefix puts a fixed adornment before the national number: a 20×14 flag in the flag's own green (#009C3B), yellow (#FFDF00), and blue (#002776), an approved exception to the token rule recorded in `quality/premium-exceptions.json`, with a 3px radius and a 10% foreground hairline, then "+55" at 13/500 muted, closed by a 16px hairline. Plain is the national number alone. Split is two frames 8px apart: a 64px DDD cell with centered digits, and the number. The number is 13/18 at 500 with tabular figures and a 0.01em track; placeholders are subtle. The detected kind is a raised 22px pill, "Celular" or "Fixo", with the DDD's state in subtle ink, popping from 0.96 in 180ms and leaving in 150ms. The description and the error share one grid cell under the field, so the error never pushes the layout: the description fades to 0 in 120ms while the alert (12px danger ink with a 14px alert icon) fades in and rises 4px in 200ms, and it fades out in 150ms when the number is fixed. Reduced motion swaps both instantly. In Split only the cell at fault turns destructive.

Payment Method Picker is the hinge of a Brazilian checkout and changes structure per variant. Cards lays the methods out as equal tiles in one row from a 440px container (a stack of 12px rows below it, so no tile is ever left alone) with the panel below; each tile is a 12px card with a hairline inset ring, a strong ring on hover, and an ink ring when chosen, with a 32px raised icon tile, the label at 13/500, a 12px muted description, a success-tinted discount pill, and the total at 13/500 with the struck price in 11.5px subtle (above the total in tiles, so every tile's total shares one baseline). List is a 14px card of hairline rows (dot, icon tile, label and badge, description, total on the right) and opens the chosen method's panel under its own row with 14px padding. Tabs is a 14px card whose header is a muted 11px track with a card thumb that slides in 240ms quint (a 12% foreground thumb in dark); each segment shows the icon (from a 400px container), the label at 12.5/500, and the total in 11.5px, and the panel is the card's body with 16px padding. Description and badge stay in the description for screen readers in Tabs. The radio dot is a 1.5px `subtle-foreground` ring that fills with ink, not the accent, so the panel's own primary action stays the surface's single accent fill. Unavailable methods keep their label in muted ink, dim the icon and dot to 55%, and show the reason in 12px muted text (11px in Tabs, in place of the total). Switching methods collapses the old panel and opens the new one with `grid-template-rows` in 300ms quint, so the height follows the content; the incoming content fades in 200ms while rising 4px and the outgoing fades out in 150ms and unmounts after the collapse. Reduced motion drops the height and rise and keeps the opacity crossfade. Press scales tiles and tabs to 0.97; list rows only change tone.

Tax data, address APIs such as ViaCEP, Pix charge creation, payment confirmation, card processing, and interest calculation remain consumer-owned. Boleto registration, the BolePix charge, and payment confirmation are consumer-owned too. The QR image comes from the payment provider. Pass `now` to Pix Payment and Boleto Payment so the server and client render the same countdown and due state.

Pix Automático Card is a 380px, 14px card with 20px padding; Plain has no chrome; Compact is a 320px, 12px card with 14px padding, a 28px avatar, a 20px amount, and the notice behind an info button. The header pairs a 32px initials avatar with the product and recipient, and the status badge is a tinted pill: muted with a repeat icon in review, warning with a pulsing dot while awaiting, success when active, danger when declined, and muted when expired or cancelled. Terms are a right-aligned description list, and the max-amount notice is a raised 10px row: the payer sets any maximum in the bank app, so the component never asks for one. The method switch is a raised two-option segment whose thumb slides in 240ms, and Autorizar Pix Automático is the single full-width 36px accent pill. Sending the request collapses the review with grid rows in 300ms; the QR panel fades up 4px with the white tile popping from 0.96, or the phone tile pulses its primary ring while the title shimmers. Active pops a success tile from 0.5 and lays the next charges on a hairline timeline whose first knob fills with the accent and is marked Próxima. A decline tints the card border 40% danger and shakes the badge once. Recurrence setup, the BCB journeys, and every charge date stay consumer-owned.

The Pix Automático bank picker is a step swap inside the card: tapping No app do banco (or Space on it) replaces the terms with the bank step in the same grid cell, locked to the terms' height with a 340px floor (300px in Compact), while the header stays. The terms leave 8px left in 160ms and the step comes in from 8px right in 240ms after 60ms; reduced motion swaps instantly. The step has a ghost back chevron, "Escolha seu banco" at 13/500 with a 12px subtle line (hidden in Compact), a 36px search field on the canvas with a 10px radius (32px and 8px in Compact), and a single-column list that scrolls inside the step with a 28px fade only when it overflows. Rows are 44px with a 10px radius (40px and 8px in Compact, 44px on coarse pointers): a 28px monogram tile, the bank name at 13/500, and a 16px subtle ring that becomes an accent disc with a check, popping from 0.5 in 180ms. The selected row is a 6% accent mix, hover is muted, and the keyboard's active row gets a 2px inset accent outline. Monogram tiles take one of four opaque tones (muted, or a 12% primary, success, or warning mix with its ink) from a hash of the bank id, never a brand color; consumer logos sit on a white tile. Disabled rows are subtle at 400 with a grayscale tile and their reason on the right. Matches are marked with a 20% accent mix. The footer pairs "Não achou seu banco? · Usar QR Code" with the full-width accent pill "Enviar para o app {banco}". Once a bank is chosen, the terms show it under the method segment in a 44px hairline row with a Trocar pill, and Autorizar sends right away; with No app do banco and no bank, the pill reads Escolher banco. Waiting names the bank in its title and body, and a 24px monogram badge with a 2px card ring pops onto the phone tile's corner.

### Brazil blocks

| Block | Layout variants | Interaction contract |
| --- | --- | --- |
| Address Form | stacked / split / compact | The delivery address from the CEP: a lookup cascade fills Rua, Bairro, Cidade, and UF, marks what it filled, and moves focus to Número; partial, not-found, and error results fall back to manual entry. |
| Checkout Brasil | stepped / accordion / split | Identificação, Entrega, Pagamento, and Confirmação with step-level inline validation, focus on each step heading, one CEP for the address and the shipping quote, and a live summary with coupon, shipping, and Pix discount lines. |

Address Form is a `fieldset` that nests inside the consumer's checkout form, so it never renders a form of its own. It composes CEP Field (rounded, or compact in Compact) and Form Field (outlined, or compact), plus `Select` for UF, `Checkbox` for "Sem número", and `Button` for the actions. Stacked is a 440px, 14px card with 20px padding and the board's grid: CEP at 260px with a "Não sei meu CEP" link beside it; Rua full width; Número at 120px beside Complemento; Bairro; Cidade beside a 76px UF. Split puts an "Entregar em" summary (a 12px muted well that composes the address live, plus a consumer slot such as the delivery estimate) to the right of the form once its container reaches 720px, and stacks below that. Compact is a 340px, 12px card with 32px fields, 8px corners, placeholders, and `sr-only` labels, and its primary is "Salvar endereço". Labels are 12px medium muted; the title is 14px semibold, the one 600 on the card.

While the lookup runs, the CEP pill reads "Buscando" with a spinner, the message shimmers, and the fields the CEP will replace show a skeleton bar that shimmers (`animate-skeleton-shimmer`, static with reduced motion) and set `aria-busy` without being disabled. On a found address the CEP border turns success 55% and a check pops in from `scale(0.5)` in 200ms; Rua, Bairro, Cidade, and UF then fill 40ms apart (the S1 stagger cap). Each value fades in on a primary 16% wash with a primary 40% border, and 120ms later the wash eases down to the resting marker (primary 5% over the background) in 400ms. Filled text fields show a 12px subtle spark at the right; the spark is decorative and the field's description says "Preenchido pelo CEP". Editing a field drops its marker, and a new CEP refills only the fields nobody typed into. Focus moves to Número 250ms after the cascade starts, or to Rua on partial and not-found results, only while focus is still in the CEP field. Not found tints the CEP border danger, fades in the message in 180ms, and shakes the control 4px once (260ms). Reduced motion fills every field at once with the resting marker: no wash, no fade, no shake. Required fields (Rua, Número unless "Sem número" is checked, Cidade, UF) use native constraint validation, so the consumer's form doesn't submit, and the first attempt reveals Form Field's linked inline errors.

The CEP lookup itself stays consumer-owned: `onLookup(cep)` calls your API (the usage shows ViaCEP's `https://viacep.com.br/ws/<cep>/json/`), and `lookupStatus` with `lookupResult` drives the block.

Checkout Brasil composes Document Field, Phone Field, Form Field, Address Form, Shipping Options, Payment Method Picker, Installment Picker, Pix Payment, Boleto Payment, Coupon Field, Price Summary, and Step Indicator, and changes none of them. Each step is a 14px card with 20px padding and a `noValidate` form, so Continuar runs the step's checks and shows Form Field's linked inline errors (never the browser bubble), then focuses the first invalid field. The step heading is 14px medium with a 20px marker: a number on foreground when current, a success 14% disc with a check when done. A reopened step keeps its check, and the steps after it keep theirs. Stepped is a 560px column with the ruled Step Indicator above one open step and the summary below; below 480px only the current stage keeps its name, so the row never wraps. Accordion is a 600px stack where finished steps fold to one line with a 12.5px muted summary and a secondary "Alterar" pill, opening and closing with grid rows in 300ms (instant with reduced motion). Split puts the header and the compact pill progress across the top and, from 760px, a 320px sticky summary beside the form column with 56px thumbnails; below that, the summary becomes a 14px disclosure above the steps that shows the total while folded. Shipping Options uses list, compact, and cards, and Payment Method Picker uses cards, list, and tabs, for Stepped, Accordion, and Split. Continuar and Finalizar pedido are the step's single accent pill; Voltar and Alterar are secondary pills without a border. The pending label "Processando…" shares the idle label's grid cell, so the pill keeps its width. Confirmation replaces the steps with a card tinted with a success 35% border: a check heading, "Pedido nº", and Pix Payment (QR, copia e cola, countdown) or Boleto Payment, both Plain.
