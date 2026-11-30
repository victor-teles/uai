# Component and block ideas

Uai is a general-purpose registry for websites and web applications. AI patterns are one category, not the catalog's sole focus.

Components should solve one reusable interaction contract. Blocks should combine components into complete sections or product workflows.

A checked entry is in the registry. An unchecked entry is not built yet; _queued_ means it is already in `backlog/ideas.yml`.

## Current registry

- [x] **Prompt Composer** — Compose prompts, attachments, model selection, and submission states.
- [x] **Thinking** — Disclose live activity and completed evidence without exposing private reasoning.
- [x] **Approval Card** — Present risk, evidence, impact, and typed confirmation before an action.
- [x] **Empty State** — Explain a blank slate and present clear next actions across card, plain, compact, and full-page 404 variants.
- [x] **Task List** — Show complete, active, and pending work across card, timeline, and compact variants.
- [x] **Sign-in Card** — Combine providers, credentials, recovery, errors, and loading across card, split, and compact variants.
- [x] **Sign-up Card** — Combine account fields, consent, password guidance, verification, and loading across card, split, and compact variants.
- [x] **Password Recovery** — Cover request, email sent, reset, expired, and success across card, split, and compact variants.
- [x] **Coupon Field** — Apply, replace, and remove discount codes with clear feedback across rounded, pill, and compact variants.
- [x] **Quantity Picker** — Change quantities with limits, direct input, stock feedback, and rounded, pill, and compact variants.
- [x] **Cart Item** — Combine product options, quantity, availability, price, and removal across card, plain, and compact variants.
- [x] **Price Summary** — Explain subtotal, discounts, shipping, taxes, and total across card, plain, and compact variants.
- [x] **Order Status** — Show fulfillment stages, dates, tracking, and support actions across card, plain, and compact variants.
- [x] **App Header** — Combine navigation, account actions, search, and responsive overflow across bar, floating, and compact variants.

## Component ideas

### Navigation and layout

- [x] **App Sidebar** — Support nested navigation, collapsed mode, mobile disclosure, and active states.
- [x] **Breadcrumb Trail** — Show hierarchy with truncation and a compact mobile fallback.
- [x] **Page Tabs** — Combine primary tabs, counts, actions, and horizontal overflow.
- [x] **Command Menu** — Search and run grouped actions with complete keyboard navigation.
- [x] **Split Pane** — Resize two content regions with keyboard controls and saved proportions.
- [ ] **Workspace Switcher** — Switch organizations from a searchable popover with plan badges, recent items, and a create action.
- [ ] **Tree View** — Browse nested items with full keyboard support, lazy children, selection, and inline rename.

### Forms and usability

- [x] **Form Field** — Combine labels, descriptions, requirements, validation, and character counts.
- [x] **Search Field** — Support clear, loading, recent, empty, and error states.
- [x] **Filter Bar** — Compose filters, active chips, result counts, and reset actions.
- [x] **File Upload** — Support drag and drop, progress, validation, retry, and removal.
- [x] **Date Range Picker** — Select presets and custom ranges with accessible calendar navigation.
- [x] **Form Error Summary** — Link submission errors to the matching fields.
- [x] **Unsaved Changes Bar** — Keep save, discard, and navigation-warning actions visible.
- [x] **Step Indicator** — Show current, complete, optional, blocked, and error steps.
- [ ] **Time Picker** — Enter a time by hour and minute segments with 12- or 24-hour mode, steps, and bounds. _Queued._
- [ ] **Rating Input** — Rate with stars or a score as a radio group, with hover preview and a read-only mode. _Queued._
- [ ] **Tag Input** — Add and remove free-form tags inside a field, rejecting duplicates with a message. _Queued._
- [x] **Password Field** — Combine reveal, a requirement checklist, strength, and a caps-lock warning in one field.
- [x] **Code Field** — Enter a one-time code across cells with paste, autofill, and an invalid shake.
- [ ] **Choice Cards** — Select one or several options shown as cards with descriptions, badges, and disabled reasons.
- [ ] **Inline Edit** — Edit a value in place with save, cancel, pending, and error recovery.
- [ ] **Secret Field** — Reveal, copy, and rotate a key with masked display, show-once creation, and last-used metadata.
- [ ] **Draft Recovery** — Offer to restore or discard a saved draft, showing when it was saved and what it covers.

### Feedback and state

- [x] **Status Banner** — Present information, success, warning, and error states with optional actions.
- [x] **Progress Summary** — Combine progress, elapsed time, remaining work, and cancellation.
- [x] **Inline Feedback** — Confirm or reject a local action without interrupting the workflow.
- [x] **Confirmation Dialog** — Explain impact before destructive or difficult-to-reverse actions.
- [x] **Activity Timeline** — Present events, actors, timestamps, metadata, and grouped dates.
- [x] **Skeleton Group** — Match common page structures without causing layout shifts.
- [ ] **Undo Toast** — Confirm a reversible action with a countdown, one-tap undo, and stacking.
- [ ] **Feature Tour** — Point at interface elements in sequence with progress, skip, and resume.

### Data display

- [x] **Data Table Toolbar** — Combine search, filters, columns, export, and bulk actions.
- [x] **Metric Card** — Present a value, comparison, trend, and supporting context.
- [x] **Description List** — Display labeled facts with responsive alignment and optional actions.
- [x] **Comparison Table** — Compare plans or products with sticky labels and highlighted differences.
- [x] **Kanban Board** — Support columns, cards, keyboard movement, and empty states.
- [x] **Calendar View** — Present day, week, and month layouts with event overflow.
- [x] **Audit Log** — Show actors, actions, resources, timestamps, filters, and event details.
- [x] **Data Table** — Render sortable, selectable, expandable rows with a sticky header, pagination, and loading, empty, and error states.
- [ ] **Chart Panel** — Plot a time series with a hover crosshair, legend toggles, a range switch, and period comparison.
- [ ] **Permission Matrix** — Edit roles against permissions with tri-state cells, inherited values, and row and column bulk toggles.
- [ ] **Usage Meter** — Show consumption against a plan limit with warning thresholds, overage, a reset date, and an upgrade action.
- [ ] **Clipboard Grid** — Paste rectangular data, validate individual cells, and undo the last paste as one action.

### Marketing and conversion

- [x] **Announcement Bar** — Present a campaign message with actions, dismissal, and persistence.
- [x] **Pricing Toggle** — Switch billing periods while preserving price context and savings labels.
- [x] **Testimonial Card** — Present a quote, person, role, organization, and optional proof link.
- [x] **Product Gallery** — Combine media selection, zoom, fullscreen viewing, and alt text.
- [x] **Trust Panel** — Group customer logos, ratings, certifications, or security evidence.
- [x] **Newsletter Form** — Handle consent, validation, submission, success, and duplicate-email states.
- [ ] **Cookie Consent** — Present consent categories with equal accept and reject actions, a preferences panel, and a remembered choice.
- [ ] **Comparison Slider** — Compare two images with a draggable divider, arrow-key steps, and slider semantics.
- [ ] **Countdown Timer** — Count down to a launch or offer end with tabular digits, a time-zone label, and an expired state.
- [ ] **Media Embed** — Show a poster with duration and load the video player only on click, with a consent note and a dialog option.

### Commerce components

- [ ] **Shipping Options** — Quote delivery by postal code and choose between carriers, pickup, and express with price, estimate, and unavailable states.
- [ ] **Delivery Slot Picker** — Select a date and time window with capacity, price, and recovery when the selection expires.
- [ ] **Price Tag** — Show price, compare-at price, discount, and an installment line in one locale-aware unit.
- [ ] **Variant Picker** — Select color, size, and other options with sold-out, low-stock, and cross-option availability.

### Content and community components

- [x] **Author Card** — Present identity, biography, links, and follow actions.
- [x] **Comment** — Support replies, reactions, editing, moderation, and timestamps.
- [x] **Reaction Bar** — Present counts and selected states without hiding accessible labels.
- [x] **Share Menu** — Combine native sharing, copy-link feedback, and channel actions.
- [x] **Changelog Entry** — Present a release date, version, categories, and linked changes.
- [x] **Code Block** — Show highlighted code with a filename, line highlights, language tabs, a wrap toggle, and copy feedback.
- [ ] **Comment Composer** — Grow with the text, suggest people on "@", and show pending, failed, and retry states for a post.
- [ ] **Poll** — Collect one vote, then show result bars with percentages and voted and closed states.
- [ ] **Inline Annotation** — Attach and reopen a discussion from a text selection, with an accessible list of anchors.
- [ ] **Version Switcher** — Switch documentation versions while keeping the current page, and say where readers land when it is missing.

### AI and automation components

- [x] **Message** — Render user, assistant, system, and tool messages with replaceable content.
- [x] **Citation** — Connect an inline claim to a source preview and destination.
- [x] **Attachment** — Show file type, upload progress, failure, preview, and removal.
- [x] **Tool Call** — Present queued, running, successful, and failed tool activity.
- [x] **Response Status** — Show queued, streaming, stopped, complete, and failed responses.
- [x] **Run Summary** — Summarize completed work, changed artifacts, warnings, and next actions.
- [x] **Agent Question** — Let an agent ask for a decision with single or multiple choice, a recommended option, and a record of the answers.
- [x] **Context Meter** — Show how full a model's context window is, with a breakdown, threshold warnings, and compaction.
- [x] **Diff Review** — Review an agent's edits with per-change accept and reject, live counters, undo, and a multi-file summary.
- [x] **Voice Input** — Dictate into the composer with a live waveform, timer, cancel, and finish.
- [ ] **Response Body** — Render streamed markdown with a caret, stable tables and lists, and batched live announcements.
- [ ] **Prompt Suggestions** — Offer starter prompts and follow-up chips that fill or send the composer.
- [ ] **Mention Menu** — Attach files, people, and sources from an "@" typeahead inside the composer, shown as removable tokens.
- [ ] **Model Picker** — Choose a model with capability tags, context size, cost tier, and a reasoning-effort setting.
- [ ] **Response Feedback** — Capture a thumbs rating, reason chips, an optional comment, and a sent state on a message.
- [ ] **Terminal Output** — Stream command output with ANSI color, exit status, elapsed time, follow-tail, and truncation.
- [ ] **Plan Review** — Present an agent's proposed steps for editing, reordering, removal, and approval before the run starts.
- [ ] **Branch Picker** — Switch between sibling replies while keeping the active branch and showing its position.
- [ ] **Agent Checkpoint** — Preview what restoring a checkpoint rolls back, then confirm and show the result.

### Map components

- [x] **Map Frame** — Host any map library, anchor overlays to its edges, and show a placeholder basemap.
- [x] **Map Controls** — Group zoom, compass, locate, and custom camera buttons.
- [x] **Map Marker** — Present selectable pins, dots, and price labels, plus cluster counts.
- [x] **Map Legend** — Explain layer symbols and color ramps, and toggle layer visibility.
- [x] **Place Card** — Present a place's rating, opening status, contact facts, and actions.
- [x] **Route Summary** — Combine travel modes, stops, totals, and turn-by-turn steps.
- [ ] **Map Layers Menu** — Switch basemap style and overlays from a popover with thumbnails and toggles.
- [ ] **Service Area Check** — Resolve an address to eligible, outside coverage, or needs refinement, with the result in text beside the map.

### Brazil components

- [x] **Document Field** — Mask and validate CPF and CNPJ, including the alphanumeric CNPJ.
- [x] **CEP Field** — Mask a CEP, look up the address, and report loading and failure.
- [x] **Pix Payment** — Present a Pix charge with QR code, copy-and-paste code, countdown, and status.
- [x] **Installment Picker** — Choose card installments with amounts, interest terms, and totals.
- [x] **Boleto Payment** — Present a boleto with the linha digitável, copy, a drawn barcode, due-date urgency, and a Pix tab.
- [x] **Pix Automático** — Authorize recurring Pix with clear terms, QR code or bank app, a waiting state, and the next charges.
- [ ] **Nota Fiscal Summary** — Summarize an issued NF-e or NFS-e with number, issuer, total, chave de acesso, and DANFE and XML links. _Queued._
- [ ] **Brazilian Phone Field** — Mask mobile and landline numbers, validate the DDD, and expose the value in E.164. _Queued._
- [ ] **Holiday Calendar** — Mark feriados on a month calendar and count business days from data the consumer supplies. _Queued._
- [ ] **Money Field** — Type an amount cents-first with the `R$ 0,00` mask, a currency prefix, limits, and inline range feedback.
- [ ] **Pix Key Field** — Detect a Pix key as CPF, CNPJ, phone, e-mail, or random key, then mask and validate it.
- [ ] **Payment Method Picker** — Choose between Pix, card, and boleto with per-method discount, installments, and the matching panel.
- [ ] **Bank Picker** — Search and select a bank with a recent choice, disabled reasons, and loading, empty, and error states.
- [ ] **Fiscal Recipient Fields** — Switch between individual and company billing details, keeping legal name, document, and inscrição estadual.
- [ ] **WhatsApp Button** — Open a WhatsApp chat with a prefilled message, business hours, and an offline fallback.

## Block ideas

### Marketing sites

- [x] **Hero Section** — Combine positioning, primary action, supporting proof, and product media.
- [x] **Feature Showcase** — Explain benefits through alternating copy, media, and supporting details.
- [x] **Pricing Section** — Compare plans, billing periods, limits, and purchase actions.
- [x] **Testimonials Section** — Present credible customer stories with roles and organizations.
- [x] **FAQ Section** — Group searchable questions with accessible disclosure controls.
- [x] **Call to Action** — Close a page with one goal, supporting copy, and reassurance.
- [x] **Waitlist Section** — Collect interest with qualification fields, consent, and confirmation.
- [x] **Contact Section** — Combine contact options, availability, form states, and expectations.
- [ ] **Site Header** — Combine brand, grouped navigation menus, a primary action, a mobile sheet, and a slot for the announcement bar.
- [ ] **Site Footer** — Group link columns, newsletter sign-up, language and theme controls, and legal links.
- [ ] **Customer Story** — Present a case study with result metrics, pull quotes, company facts, and related stories.
- [ ] **Savings Estimator** — Calculate and explain savings from editable assumptions with a shareable, currency-aware result.

### Authentication and onboarding

- [x] **Sign-in Card** — Combine credentials, providers, recovery, errors, and loading states.
- [x] **Sign-up Card** — Combine account fields, consent, password guidance, and verification.
- [x] **Password Recovery** — Cover request, email sent, reset, expired, and success states.
- [x] **Code Verification** — Support one-time codes, resend timing, errors, and alternate methods.
- [x] **Onboarding Wizard** — Guide setup through resumable steps with validation and progress.
- [x] **Workspace Setup** — Create a workspace, invite teammates, and choose initial settings.
- [ ] **Two-Factor Setup** — Enrol an authenticator with a QR code, manual key, code check, and recovery codes.
- [ ] **Account Security** — Review password, two-factor, passkeys, and active sessions, and revoke a session.
- [ ] **Invite Acceptance** — Accept a workspace invite with inviter, role, account choice, and expired or revoked states.
- [ ] **Getting Started Checklist** — Track first-run tasks with progress, deep links, dismissal, and completion.

### Application surfaces

- [x] **Dashboard Shell** — Combine global navigation, page hierarchy, actions, and responsive layout.
- [x] **Settings Page** — Organize settings, save states, validation, and dangerous actions.
- [x] **Profile Page** — Combine identity, activity, contact details, and account actions.
- [x] **Team Management** — Manage members, roles, invitations, access, and removal.
- [x] **Notification Center** — Group updates by date with read state and bulk actions.
- [x] **Billing Portal** — Present plan, usage, invoices, payment methods, and cancellation.
- [x] **Search Results** — Combine query controls, filters, ranking, empty states, and pagination.
- [ ] **API Keys** — Create, scope, rotate, and revoke keys with show-once secrets and last-used activity.
- [ ] **Roles and Permissions** — Define custom roles, review a permission diff before saving, and see affected members.
- [ ] **Integrations Directory** — Connect, configure, and disconnect third-party apps with sync status and error recovery.
- [ ] **Notification Preferences** — Choose delivery channels per event, disclose inherited settings, and save with per-channel errors.

### Data and operations

- [x] **Resource Manager** — List, create, inspect, edit, archive, and delete domain records.
- [x] **Data Explorer** — Combine a query surface, results, saved views, and export actions.
- [x] **Import Workflow** — Cover file selection, column mapping, validation, preview, and completion.
- [x] **Approval Queue** — Group pending decisions by risk, age, owner, and impact.
- [x] **Audit Log Viewer** — Combine filters, events, details, and export controls.
- [x] **Incident Dashboard** — Present status, impact, timeline, responders, and updates.
- [x] **Report Builder** — Select metrics, dimensions, filters, visualization, and export format.
- [ ] **Job Monitor** — Track background jobs with status, duration, retries, and a log drawer.
- [ ] **Settlement Reconciliation** — Match expected charges to provider settlements, review discrepancies, and record manual resolutions.

### Commerce blocks

- [x] **Product Detail** — Combine gallery, options, availability, price, delivery, and purchase actions.
- [x] **Product Listing** — Combine categories, filters, sorting, result counts, and pagination.
- [x] **Cart Drawer** — Review items, quantities, discounts, totals, and checkout actions.
- [x] **Checkout** — Guide contact, delivery, payment, review, and confirmation.
- [x] **Order Tracking** — Present status, shipment events, delivery estimates, and support.
- [x] **Subscription Management** — Change plans, usage limits, payment, renewal, and cancellation.
- [ ] **Store Locator** — Search by postal code or place, list nearby stores with distance and hours, and keep the list, map, and pickup choice in sync.
- [ ] **Order History** — List past orders with status, filters, reorder, and invoice download.
- [ ] **Return Request** — Pick items from an order, give a reason, choose refund or exchange, and get a label with status.
- [ ] **Delivery Map** — Follow a courier with live position, route, remaining stops, estimate, and contact actions.

### Content and community blocks

- [x] **Article Page** — Combine metadata, reading controls, content, sharing, and related articles.
- [x] **Documentation Page** — Combine navigation, table of contents, content, and page actions.
- [x] **Changelog Page** — Group releases by date, version, category, and product area.
- [x] **Comment Thread** — Support nested replies, reactions, sorting, and moderation.
- [x] **Community Feed** — Combine posts, authors, reactions, filters, and pagination.
- [x] **Public Profile** — Present identity, work, links, followers, and recent activity.
- [ ] **Blog Index** — Combine a featured post, category filters, a post grid with authors, and pagination.
- [ ] **Public Roadmap** — Group planned, in-progress, and shipped items with votes, filters, and an idea form.
- [ ] **Moderation Queue** — Review reported posts with their conversation, assign an outcome, and undo reversible actions.

### AI and automation blocks

- [x] **Conversation Thread** — Combine messages, sources, response states, and Prompt Composer.
- [x] **Research Session** — Combine a research plan, search activity, sources, and synthesis.
- [x] **File Analysis** — Combine attachments, extraction status, findings, and citations.
- [x] **Agent Run** — Combine activity, tasks, approvals, and a final summary.
- [ ] **Coding Agent Session** — Combine a composer with Context Meter and Voice Input, a live run, Agent Question, and Diff Review.
- [ ] **Conversation List** — Browse chats grouped by date with search, rename, pin, archive, and delete with undo.
- [ ] **Artifact Panel** — Open generated documents or code beside the thread with preview and source tabs, versions, copy, and download.
- [ ] **Voice Session** — Run a live voice conversation with speaking and listening states, captions, mute, hold, and end.
- [ ] **Automation Builder** — Define a trigger, conditions, and agent actions, then test-run and schedule them.
- [ ] **Evaluation Workbench** — Compare two outputs for the same input, record a rubric judgment, and move to the next case.

### Brazil blocks

- [x] **Address Form** — Fill a Brazilian delivery address from the CEP, then land focus on Número, in stacked, split, and compact layouts.
- [ ] **Checkout Brasil** — Guide CPF or CNPJ, address by CEP, shipping, payment by Pix, card, or boleto, and a confirmation that holds the Pix code.
- [ ] **Extrato** — List Pix, boleto, and TED entries by day with a running balance in BRL, filters, and a receipt drawer.

## Improvement opportunities

From a visual and micro-interaction review of every registry item on 2026-11-29. Each item was
checked in dark and light at 1440px and 412px, at rest and in use, against
`quality/premium-rubric.md`; IDs such as E3 and P4 are rows in that rubric. Check an entry when
it is fixed. Items that are not listed had no findings.

### Fix first

Defects a user sees or feels, in rough order of harm.

- [x] **Citation** — The source popover opens away from its trigger and is clipped on mobile and inside Conversation Thread.
- [x] **Prompt Composer** — Sending drops keyboard focus, and it never returns to the field.
- [x] **Checkout** — Editing a finished step reopens an empty form, and validation is the browser's native bubble.
- [x] **Subscription Management** — Change plan applies at once with no confirmation, pending state, or announcement.
- [x] **Code Verification** — An expired code tells the user to resend while Resend is still disabled.
- [x] **Sign-up Card** — Submitting with Terms unchecked shows nothing, and the usage example pre-ticks consent.
- [x] **Step Indicator** — Horizontal descriptions run into the next step, and compact text overflows its pill.
- [x] **Voice Input** — In the pill variant the error text is drawn under the mic, and errors are not announced.
- [x] **Pix Payment** — The expired icon renders at about 104px instead of 28px.
- [x] **Audit Log Viewer** — The Stacked filter bar breaks into a tall slab with floating controls.
- [x] **Pricing Section** — The billing toggle sits left of a centered header in every variant.
- [x] **Public Profile** — The banner band cuts through the role line and the Follow button.
- [x] **Data Table Toolbar** — Selecting a row mounts the bulk bar above the table and moves the row under the pointer.
- [x] **Quantity Picker** — A typed `2.5` is accepted with a step of 1.
- [x] **Product Listing** — The Glaze select opens a stock menu that covers the next control.
- [x] **File Analysis** — The failed-file message is cut exactly where the recovery instruction is.
- [x] **Map Frame** — At 412px the place popup covers the locate control and takes its taps.
- [x] **Billing Portal** — "Update card" on the failed-payment alert only closes the alert.
- [x] **Contact Section** and **Resource Manager** — Required-field errors are the browser's native bubble.

### Registry-wide patterns

Each of these repeats across categories. Fix the pattern once, then sweep.

- [ ] **Keep focus when a control goes away** — Pressing a control that unmounts or disables itself drops focus to the page body. Use `aria-disabled` while pending, and move focus to the next target on removal. Agent Question, Response Status, and Onboarding Wizard already do this.
- [ ] **Give everything that enters an exit** — Chips, rows, field errors, clear buttons, popovers, and dismissed alerts pop in and vanish in one frame, and the content below jumps (E3).
- [ ] **Shorten floating-layer exits** — Menus, selects, and dialogs exit in 180ms, the same as they enter. Exit in 150ms (E3).
- [ ] **Hold button width across labels** — "Apply" to "Applying…", "Copy" to "Copied", and "Save changes" to "Saving…" resize the button and move its neighbors (P4). Stack the labels in one grid cell, as Pix Payment does.
- [ ] **Animate surface height on state change** — Cards snap between heights when a step, error, or result changes. Use the grid-rows collapse that Thinking uses (E6).
- [ ] **Keep stock easings out** — The stock `Button` transition, tw-animate's default `ease`, and bare `transition-colors` reach computed styles where the lint cannot see them. `animate-in duration-*` also sets a transition duration, so add `transition-none` where no transition is intended (E4, E5).
- [ ] **Make usage examples installable** — Many preview files, which are the copyable usage, read `var(--uai-*)` that `uai-theme` does not define, and use inline styles, raw buttons, native selects and checkboxes, or `<strong>`. Each case points at a missing part.
- [ ] **Remove demo scaffolding from usage** — "Open preview reset link", test digits, and in-specimen state switches read as part of the item.
- [ ] **Design the validation** — Use inline field errors with `aria-invalid` instead of `reportValidity()` and the native bubble (L4).
- [ ] **Show loading and error options** — Most data blocks preview an empty state but no loading or failed state (L1).
- [ ] **Wire the preview actions** — Buttons such as Save, Share, Export, Start, and pagination do nothing or resolve silently (X3, L8).
- [ ] **Give copy one contract** — Swap the label in one cell, announce it, and reset it. Description List, Profile Page, Documentation Page, and Share Menu each differ.
- [ ] **Announce quiet changes** — Counts, selection, locate state, and found addresses change with no live region (L5).
- [ ] **Let consumers translate built-in copy** — Status words, upload messages, pending labels, and summary sentences are hard-coded in English.
- [ ] **Extend small targets to 24px** — Standalone text links are 15–18px tall, chip removes are 16–22px, and native checkboxes are 13–14px (P8).
- [ ] **Tick numbers that change** — Totals and quantities snap while badges and subscription prices already animate (E7).
- [ ] **Stop stagger replaying** — Sorting, filtering, and regrouping rerun the entrance on rows that stay (S2).
- [ ] **Check contrast in every variant** — Misses sit in non-default variants that axe does not visit: plain in light, and the Map Marker label (C1, C4). In light, `muted` on `background` is nearly invisible as a surface.
- [ ] **Settle the block title size** — Most blocks use an 18px title, which is outside the type scale (V3). Move titles to 16 or 20, or add 18 to the rubric.
- [ ] **Make variants structural** — Several "compact" and "pill" variants are the default with 4px less padding or a different radius (V9).
- [ ] **Avoid orphaned grid cells** — Auto-fit grids leave one card alone on a second row at common widths.

### AI and automation

- [ ] **Citation** — Close the gap before punctuation; let long chips break.
- [ ] **Prompt Composer** — Shorten the menu exit; name the easing on the plus button and card border; mount the pending spinner only while busy.
- [ ] **Voice Input** — Count inserted words without a textarea; name the easing on the label, recorder, and word wash.
- [ ] **Diff Review** — Replace the stock button transition with the press transition; fix the footer when only a stale change remains; keep focus after accepting all; show the keyboard shortcuts.
- [ ] **Agent Question** — Animate the card height between steps; hide keyboard hints on touch; draw one ring for "Something else"; make Suggested a scenario instead of a variant.
- [ ] **Attachment** — Give rows an exit and move focus on Retry and Remove; extend chip actions to 24px.
- [ ] **Context Meter** — Move focus between Compact now and Undo; clear the stale status and fix its sentence; reserve the hint row height; make ring and compact structurally distinct.
- [ ] **Message** — Give the light user bubble a visible surface; add a pressed state to the action; announce a failed copy.
- [ ] **Response Status** — Add a detail slot for the failure reason.
- [ ] **Run Summary** — Give plain stat tiles a visible surface in light; link changed files and color the added and removed counts.
- [ ] **Tool Call** — Add a cancelled status; add press feedback to the disclosure row.
- [ ] **Thinking** — Wrap query chips without breaking mid-word; name the easing on the border; add an optional header action for Retry.
- [ ] **Approval Card** — Hold the button width for "Approving…"; collapse the actions row instead of dropping the card height.
- [ ] **Empty State** — Left-align and shrink the 404 numeral on mobile.
- [ ] **Agent Run** — Finish the thinking row before the first tool; add a stopped state; move focus to the summary action when the run ends.
- [ ] **Conversation Thread** — Script a second answer; extend source-link targets.
- [ ] **File Analysis** — Hide the bar and "Uploading" for queued files; keep focus after Analyze again; show a partial state when one file fails.
- [ ] **Research Session** — Widen the Plan column in split; use plain child variants inside section cards; show the real completed count after Stop.

### Forms and usability

- [ ] **Date Range Picker** — Add press feedback to days; preview the range on hover and focus; localize the summary and week start; add a popover trigger part.
- [ ] **File Upload** — Add a row exit and keep focus on remove; hold row height when an upload completes; ship a placeable, dismissible errors part; show size, percent, and failure reason.
- [ ] **Filter Bar** — Add a chip exit and keep focus on remove and Reset; align "Reset filters" in the panel variant; ship select and toggle parts with the Uai menu contract.
- [ ] **Form Error Summary** — Fix the unexplained list indent; keep the summary until the next submit; extend link targets.
- [ ] **Form Field** — Put the count on the description row; give the error an exit; add prefix and suffix slots; make outlined and filled differ in structure.
- [ ] **Search Field** — Reserve the trailing slot and the Recent row; shimmer "Searching…"; show loading then a result count in the preview.
- [ ] **Step Indicator** — Stack cleanly on mobile; consider numbered, clickable completed steps.
- [ ] **Unsaved Changes Bar** — Hold the Save width; play the exit on Discard; keep focus through saving.

### Authentication and onboarding

- [ ] **Sign-in Card** — Keep focus through submit; ship link and checkbox parts with focus rules; animate the error height; expose the pending label and a success state; avoid copy that confirms an account exists.
- [ ] **Sign-up Card** — Animate the move to verification; balance the split layout.
- [ ] **Password Recovery** — Move focus to each step's heading; replace markers that read as a checkbox and radios; remove the meta header and demo controls from usage.
- [ ] **Code Verification** — Give resting cells a border; reserve the banner row; fix the ragged alternatives row; move demo digits out of the copy.
- [ ] **Onboarding Wizard** — Show designed required-field errors; animate card height; show the current step above the form on mobile.
- [ ] **Workspace Setup** — Mark the URL field invalid when taken; separate the checkbox from the radio cards; add a chip exit; hold the submit width; accept the valid addresses from a batch.

### Feedback and state

- [ ] **Activity Timeline** — Size compact icons to 14px; add empty and load-more parts.
- [ ] **Confirmation Dialog** — Shorten the exit; submit the typed confirmation on Enter; add pending and error states and a non-destructive tone; fill the width on the mobile sheet.
- [ ] **Inline Feedback** — Add the exit; vary more than the chip between variants; gate press while disabled.
- [ ] **Progress Summary** — Preview error, paused, and indeterminate with Retry and Resume parts; make inline distinct from card.
- [ ] **Skeleton Group** — Match the skeleton to the loaded geometry and crossfade; separate motion mode from layout variants; run one sweep across the group.
- [ ] **Status Banner** — Keep the banner mounted in usage so its exit plays; move focus after Dismiss; collapse the card and tinted variants too.

### Navigation and layout

- [ ] **App Sidebar** — Stack the mobile preview; animate submenus with grid rows; give the mobile disclosure an exit; use tooltips on the collapsed rail; separate Panel and Inset in dark.
- [ ] **Breadcrumb Trail** — Let the current page take the free width; allow collapsing after expanding; move the 220ms entrance to a token.
- [ ] **Command Menu** — Show focus on the inline panel's input; go from Retry to skeleton to results; ship a dialog wrapper.
- [ ] **Page Tabs** — Use `Button` for the preview actions; move the panel fade to a token.
- [ ] **Split Pane** — Reset on double-click; stack on narrow containers; press with `scale` on the named curve.
- [ ] **App Header** — Stop the compact search clipping its placeholder; keep the accent off the avatar; close the mobile menu on Escape with an exit; wire the account menu and nav.

### Data display

- [ ] **Audit Log** — Use the shadcn select for the category; transition the list on filter.
- [ ] **Calendar View** — Drop the repeated day number and time prefix in week view; extend event chips to 24px; default to an agenda on narrow screens.
- [ ] **Comparison Table** — Separate Bordered from Plain; use the accent once when highlighting differences; keep labels sticky and signal more plans on mobile.
- [ ] **Data Table Toolbar** — Wire search, filter, columns, and export; skip the bulk bar's exit fade under reduced motion.
- [ ] **Description List** — Ship a copy part that owns the label, announcement, and reset.
- [ ] **Kanban Board** — Add a failed load or rejected move state; remove the trailing divider in plain.
- [ ] **Metric Card** — Ship an action part for Retry; match error and empty heights to data cards.

### Application surfaces

- [ ] **Billing Portal** — Stop the shimmer on static usage; add hover and download to invoices; collapse the alert smoothly; announce cancellation and offer undo.
- [ ] **Dashboard Shell** — Step the metric grid from two to four columns; keep the delta badge beside its label; fix the inset breadcrumb wrap and compact truncation.
- [ ] **Notification Center** — Give read rows an exit; announce count changes; make compact denser.
- [ ] **Profile Page** — Hold the Copy width, announce it, and reset it; stop the email breaking mid-word; confirm Deactivate.
- [ ] **Search Results** — Stop the stagger replaying on sort; add loading and error options; offer "Include FAQs" only when it changes the result.
- [ ] **Settings Page** — Give the floating bar's message a fixed minimum width.
- [ ] **Team Management** — Add a row exit and keep focus on remove; focus the field on an invite error and clear it on input; drop the stagger delay on inserted rows; preview pending and failed invites.

### Data and operations

- [ ] **Approval Queue** — Ship a chip part or compose Filter Bar; stop the entrance replaying on regroup; show Submitting and ask for a reject reason; give Board real lanes.
- [ ] **Audit Log Viewer** — Use the shadcn select; confirm export on the button; validate an inverted range.
- [ ] **Data Explorer** — Add loading and error states for queries; confirm Save view and Export; make column headers sortable.
- [ ] **Import Workflow** — Move focus to the panel title when the import starts; give the file row an exit; allow Cancel while importing.
- [ ] **Incident Dashboard** — Balance the Overview columns; align the metric row; keep focus after posting; post on Cmd or Ctrl plus Enter.
- [ ] **Report Builder** — Give values a fixed tabular column; confirm Save and Export; use the accent once; remove the duplicate refunds control.
- [ ] **Resource Manager** — Keep focus on edit, save, and delete; mark the selected row with `aria-current`; give rows an exit; fix "1 active contracts".

### Commerce

- [ ] **Coupon Field** — Hold the Apply width; move focus to the input on Remove; extend the compact Remove target.
- [ ] **Quantity Picker** — Commit arrow keys; use `aria-disabled` at the maximum; strengthen input focus; explain clamping.
- [ ] **Cart Item** — Align Remove with the stepper; hold the width for "Removing…"; add a removed state with undo; hide the redundant quantity label.
- [ ] **Price Summary** — Keep focus after removing a code; collapse the code row with the savings bar.
- [ ] **Order Status** — Hide the per-step state label visually in compact.
- [ ] **Cart Drawer** — Give the empty state a next action; hide the badge at zero; shorten the exit; bring the 40px actions to the control scale.
- [ ] **Checkout** — Keep a finished step marked complete after an earlier step is edited; return focus after a declined payment; animate step growth; fix the progress wrap on mobile.
- [ ] **Order Tracking** — Match the nested Order Status border to its sibling panels.
- [ ] **Product Detail** — Fill the gallery instead of letterboxing; give Save a pressed state; keep focus during "Adding…".
- [ ] **Product Listing** — Make pagination and categories work; reconcile result counts with page counts; use distinct product imagery.
- [ ] **Subscription Management** — Avoid the lone third plan; shorten the dialog exit.

### Brazil

- [ ] **Boleto Payment** — Hide the settle time, PDF, and Pix switch when cancelled; add a hover tone to Baixar PDF.
- [ ] **CEP Field** — Announce the found address; respond to an incomplete CEP; reserve space for the address; make the error copy stand alone.
- [ ] **Installment Picker** — Avoid the lone last tile; add a tone prop for the discount line; write "5% de desconto à vista".
- [ ] **Pix Automático** — Stop "No app do banco" truncating in compact; use the pop curve on the info popover; show a neutral action while a search hides the selected bank.
- [ ] **Pix Payment** — Offer a new code when expired; hide the payment steps once paid or expired.
- [ ] **Address Form** — Give the UF error room; shorten the select exit; add pending and success to submit; keep visible labels in compact.

### Maps

- [ ] **Map Controls** — Announce the locate state; use tooltips instead of `title`; wire layers and fullscreen; make the group one toolbar stop.
- [ ] **Map Frame** — Separate card from inset; keep a selected popup off neighbouring markers; respond to "Search this area".
- [ ] **Map Legend** — Wrap long labels instead of truncating; name the easing on the label.
- [ ] **Place Card** — Return focus on Close; give the popup a role and Escape; add the exit; give Save and Share a state; fit the popup on mobile.
- [ ] **Route Summary** — Add units to the mode tabs; use a neutral tone for good traffic news; switch the steps with the mode; confirm Start and Send to phone.

### Marketing and conversion

- [ ] **Announcement Bar** — Skip the row collapse under reduced motion; move focus after Dismiss; fade out in 150ms.
- [ ] **Newsletter Form** — Reserve the success icon slot; use one signal for a duplicate email; shimmer the pending label.
- [ ] **Pricing Toggle** — Make pill structurally distinct from segmented.
- [ ] **Product Gallery** — Make Compact distinct from Stacked; leave zoom on Escape; separate Close from Next in fullscreen; use a matched product shoot.
- [ ] **Trust Panel** — Left-align the rating on mobile.
- [ ] **Call to Action** — Give the light banner and the dark reassurance chips a visible surface.
- [ ] **Contact Section** — Move focus to the success receipt, then to the first field; put the form before the channel cards on mobile; mark optional fields instead of required ones.
- [ ] **FAQ Section** — Show one empty message; expand in 300ms on the named curve; announce the result count; add press feedback to the question trigger.
- [ ] **Feature Showcase** — Give each feature its own product moment; stop the stat label wrapping; avoid the lone third card.
- [ ] **Hero Section** — Stop the floating card slicing a row title in the preview; raise the contrast of the "Routing" badge in dark, which fails the axe check intermittently.
- [ ] **Testimonials Section** — Avoid the near-empty second row in grid.
- [ ] **Waitlist Section** — Replace the inherited newsletter copy; validate the qualification fields; use one field style; keep focus after "Add another email".

### Content and community

- [ ] **Author Card** — Change the label to "Following"; distinguish the count chip from link chips.
- [ ] **Comment** — Add the avatar ring.
- [ ] **Reaction Bar** — Separate Pill from Outlined in dark; add an exit and keep focus when a count reaches zero.
- [ ] **Share Menu** — Confirm the copy visibly, and show a failed copy with a retry.
- [ ] **Changelog Page** — Open the filter select from its trigger; keep focus after Reset; put version, date, and area on one line on mobile.
- [ ] **Comment Thread** — Grow the composer with its text; add an inline reply composer; animate a new comment in; support a pending and failed post.
- [ ] **Community Feed** — Add hover feedback to post titles; pin card footers; add loading and error parts; announce page changes.
- [ ] **Documentation Page** — Align the breadcrumb with the title.
- [ ] **Public Profile** — Keep stats inside the identity card in Sidebar; update the follower count on Follow.

## Suggested first batch

- [x] Build **Form Field** and **Filter Bar** as the next general foundations.
- [x] Build **Hero Section**, **Pricing Section**, and **FAQ Section** for marketing sites.
- [x] Build **Dashboard Shell**, **Settings Page**, and **Team Management** for applications.
- [x] Build **Product Detail** and **Cart Drawer** for commerce.
- [ ] Keep AI components as a supported category instead of the default roadmap.

## Suggested next batch

- [x] Clear the **Fix first** list before adding items.
- [ ] Sweep the three patterns that repeat most: focus on removal, missing exits, and button width across labels.
- [ ] Build **Data Table** and **Code Block**, which several existing blocks hand-roll today.
- [ ] Extract **Password Field**, **Code Field**, and **Bank Picker** from the blocks that already contain them.
- [ ] Build **Shipping Options** and **Payment Method Picker**, then compose **Checkout Brasil** from the Brazil items.
- [ ] Build **Coding Agent Session** to show Diff Review, Agent Question, Context Meter, and Voice Input together.
- [ ] Build **Site Header** and **Site Footer** to frame the marketing blocks.
