# Formidable Products Design System

## 1. Atmosphere & Identity

Digital Heritage combines Romanian color memory and geometric craft logic with a restrained cyberpunk interface language. Deep-space black is the default canvas, with a warm parchment daylight mode available from the navigation. Nearly-finished products move through a fragmented archive grid: offset nodes, interrupted signal paths, and stepped geometry connect the product to the shared Formidable family without reproducing literal folk motifs or textile layouts.

The FF monogram uses two offset, open F forms inside an incomplete signal frame: an ivory F for the founder and a yellow F for the product. An asymmetric red path, cyan side signals, and isolated data nodes connect it to the shared system. Geist is the interface face, Geist Mono carries labels and data, Geist Pixel Circle carries headings, and Geist Pixel Square carries decorative pattern language.

## 2. Color

### Palette

| Role | Token | Value | Usage |
| --- | --- | --- | --- |
| Surface/primary | `--background` | `#050510` | Deep-space page canvas |
| Surface/secondary | `--surface` | `#0f0f1f` | Cards and form panels |
| Surface/elevated | `--surface-raised` | `#1a1a2e` | Sheets, popovers, dropdown menus, toast |
| Text/primary | `--foreground` | `#f0f0f5` | Copy and headings |
| Text/secondary | `--muted-foreground` | `#9090a0` | Supporting copy and metadata |
| Border/default | `--border` | `#252535` | Dividers and controls |
| Accent/primary | `--primary` | `#ffd900` | Primary actions, focus, and launch progress |
| Heritage | `--secondary` | `#c41e3a` | Archive fragments and heritage signals |
| Cyber | `--cyber` | `#00f0ff` | Future-facing information accents |
| Status/success | `--success` | `#64f2b8` | Open-project state |
| Status/destructive | `--destructive` | `#ef4444` | Destructive actions and errors |

### Rules

- Use CSS variables only. Yellow signals action, selection, progress, or keyboard focus. Romanian red belongs to sparse archive fragments and exceptional secondary emphasis; cyan belongs to future-facing information states. Mint remains reserved for the open-project state.
- State color is always paired with text or a label; color never carries meaning alone.
- Dark mode remains the default. The navigation switch stores an explicit light/dark choice locally and applies it before styles load to avoid a flash of the wrong palette.
- Light mode uses `#faf8f0` parchment surfaces, `#003399` EU blue as its primary, darker status signals, and shadow for elevation. Dark mode uses tonal space-black surfaces and restrained glow.

## 3. Typography

| Level | Size | Weight | Line Height | Usage |
| --- | --- | --- | --- | --- |
| Display | `clamp(2.25rem, 5vw, 4.25rem)` | 700 | 1.02 | Landing and board titles |
| Heading | `1.25rem` | 700 | 1.15 | Section and card titles |
| Body | `1rem` | 400 | 1.55 | Default copy |
| Lead | `1.05rem` | 400 | 1.55 | Explanatory copy |
| Metadata | `0.78rem`–`0.85rem` | 400–600 | 1.55 | Footer, badges, and status labels |

- Display: `Geist Pixel Circle`, with font synthesis disabled.
- Decorative patterns: `Geist Pixel Square`.
- Metadata: `Geist Mono`, monospace.
- Body: `Geist`, system sans-serif, with tabular numerals for counts and progress.

## 4. Spacing & Layout

- Base unit: 4px.
- Main content: 1200px maximum, with responsive 16px–48px horizontal gutters.
- Compact inline clusters use 4px–12px gaps; controls use 16px–24px; major page sections use 48px and above.
- The shell uses a sticky top bar and document scrolling. Sheets own their own internal scroll.

## 5. Components

### App shell

- **Structure**: skip link, sticky top bar, document main, quiet footer, and a live toast region.
- **States**: current navigation, mobile sheet open/closed, toast entering/leaving.
- **Accessibility**: keyboard-reachable navigation, dialog focus management from the native platform, polite live-region status updates.
- **Motion**: transform and opacity only; disabled for reduced-motion.
- **Layout**: document owns scrolling; a sheet has one internal scroll body.

### Button and control

- **Variants**: primary, secondary, ghost, destructive.
- **States**: default, hover, active, focus, disabled, and pending by native browser submission.
- **Spacing**: 12px horizontal control padding, 40px minimum target height.
- **Accessibility**: visible focus ring and labels on every input.

### Compensation toggle group

- **Structure**: a fieldset of native checkboxes rendered as a shadcn-style multi-select toggle group; each option shows a compact checked indicator.
- **States**: resting, hover, selected (primary-tinted), and keyboard focus.
- **Accessibility**: native checkbox semantics and form values are retained; the visual toggle receives the checkbox focus ring and meets the 40px touch-target minimum.

### Launch timeline slider

- **Structure**: a stepped native range input with a live label and endpoint labels, mapping a short practical runway to a longer-term horizon.
- **States**: default, hover, keyboard focus, and each named timeline step.
- **Accessibility**: the slider exposes its current readable label through `aria-valuetext`; the submitted index is mapped to that same label server-side.

### Sheet

- **Structure**: native `dialog`, close control, header, scrollable body, action footer.
- **Variants**: right side on wide screens; bottom sheet on small screens.
- **States**: open, closing, keyboard Escape, click outside.
- **Accessibility**: native modal behavior, a visible close control, semantic heading.

### Toast

- **Structure**: fixed polite live region with an icon-free status message and dismiss control.
- **States**: success, error, informational, disappearing.
- **Motion**: translate/opacity entry from the bottom-right; no document flow participation.

### Filter bar and select

- **Structure**: always-visible control strip on the board — search field with icon, three select dropdowns (missing role, compensation, status), no-JS Apply button, and a Clear link when filters are active.
- **Select**: a native `select` progressively enhanced into a shadcn-style trigger + popover listbox (`role="listbox"`/`role="option"`, check mark on the selected option). Choosing an option submits the GET form immediately; with JS disabled the native select plus Apply button does the same job.
- **Accessibility**: trigger exposes `aria-haspopup`/`aria-expanded`; Arrow/Home/End move the active option, Enter/Space select, Escape and outside click close.

### Project card

- **Structure**: status row, title and pitch, segmented runway, role chips, compensation metadata.
- **States**: default, hover, focus, empty board.
- **Layout**: compact intrinsic grid using `auto-fill, minmax(min(15.5rem, 100%), 1fr)` — three to four cards per row at desktop widths; pitch clamps to two lines.

## 6. Motion & Interaction

- Micro interactions: 140–200ms cubic-bezier(0.16, 1, 0.3, 1) (ease-out-expo). Exits run faster than entrances.
- Sheet, toast, and dropdown menu: 160–220ms of the same curve.
- Signature state animation: the launch path lights up — the yellow/blue fill scales in from the left (600ms) and the threshold marker switches on after it (240ms, delayed). It conveys progress, not decoration.
- Entrances are fast and stateful: content rises 0.5rem over 300–360ms with at most 150ms of stagger; no slow page-load choreography.
- Cross-page navigation uses MPA view transitions (`@view-transition`) with a 120–160ms crossfade.
- Navigation current/hover state is a primary-color underline that scales in from the left.
- All motion uses transform and opacity; `prefers-reduced-motion` eliminates non-essential movement.

## 7. Depth & Surface

**Strategy: mixed.** Tonal surface steps establish hierarchy. A restrained yellow or blue glow is reserved for active and transient layers; persistent cards use crisp borders and irregular signal rails rather than soft glass effects.

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- Target WCAG 2.2 AA contrast, visible focus outlines, 40px minimum touch targets, and keyboard-reachable links and controls.
- Respect `prefers-reduced-motion`; each dialog is closable with Escape and a clear button.
- Status changes use a polite live region and never reflow the primary task surface.

### Accepted Debt

| Item | Location | Why accepted | Owner / Exit |
| --- | --- | --- | --- |
| None | N/A | No accepted accessibility or design debt. | N/A |
