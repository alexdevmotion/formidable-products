# Formidable Products Design System

## 1. Atmosphere & Identity

A calm, night-ready founder workspace for making the final collaboration decision. The visual signature is a segmented runway: it shows a project’s remaining distance without turning the board into a dashboard. Near-black tonal layers create depth; muted plum is reserved for commitment and the green status signal tells members where help is needed.

The FF monogram uses two offset, open F forms: one for the founder and one for the product. It stays neutral in static identity contexts; action plum remains reserved for interactive states.

## 2. Color

### Palette

| Role | Token | Light | Dark | Usage |
| --- | --- | --- | --- | --- |
| Surface/primary | `--background` | `#161417` | `#161417` | Page canvas |
| Surface/secondary | `--surface` | `#1d1a1e` | `#1d1a1e` | Cards and form panels |
| Surface/elevated | `--surface-raised` | `#252127` | `#252127` | Sheets, popovers, toast |
| Text/primary | `--foreground` | `#f3eff2` | `#f3eff2` | Copy and headings |
| Text/secondary | `--muted-foreground` | `#b3abb2` | `#b3abb2` | Supporting copy and metadata |
| Border/default | `--border` | `#38323a` | `#38323a` | Dividers and controls |
| Accent/primary | `--primary` | `#aea5e8` | `#aea5e8` | Primary actions, focus, selected controls |
| Accent/ink | `--primary-foreground` | `#211d28` | `#211d28` | Text on primary surfaces |
| Status/success | `--success` | `#75d9a5` | `#75d9a5` | Open-project state |
| Status/warning | `--warning` | `#e2b978` | `#e2b978` | Matched state |
| Status/destructive | `--destructive` | `#ee9b9b` | `#ee9b9b` | Destructive actions and errors |

### Rules

- Use CSS variables only. Plum signals an action, selection, or keyboard focus; it never decorates static identity or background art. Green is reserved for the open-project state.
- State color is always paired with text or a label; color never carries meaning alone.

## 3. Typography

| Level | Size | Weight | Line Height | Usage |
| --- | --- | --- | --- | --- |
| Display | `clamp(2.25rem, 5vw, 4.25rem)` | 700 | 1.02 | Landing and board titles |
| Heading | `1.25rem` | 700 | 1.15 | Section and card titles |
| Body | `1rem` | 400 | 1.55 | Default copy |
| Lead | `1.05rem` | 400 | 1.55 | Explanatory copy |
| Metadata | `0.78rem`–`0.85rem` | 400–600 | 1.55 | Footer, badges, and status labels |

- Display: `Bricolage Grotesque`, system sans-serif.
- Metadata: `IBM Plex Mono`, monospace.
- Body: system UI sans-serif with tabular numerals for counts and progress.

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

### Sheet

- **Structure**: native `dialog`, close control, header, scrollable body, action footer.
- **Variants**: right side on wide screens; bottom sheet on small screens.
- **States**: open, closing, keyboard Escape, click outside.
- **Accessibility**: native modal behavior, a visible close control, semantic heading.

### Toast

- **Structure**: fixed polite live region with an icon-free status message and dismiss control.
- **States**: success, error, informational, disappearing.
- **Motion**: translate/opacity entry from the bottom-right; no document flow participation.

### Project card

- **Structure**: status row, title and pitch, segmented runway, role chips, compensation metadata.
- **States**: default, hover, focus, empty board.
- **Layout**: intrinsic responsive grid using `minmax(min(18rem, 100%), 1fr)`.

## 6. Motion & Interaction

- Micro interactions: 140ms cubic-bezier(0.16, 1, 0.3, 1).
- Sheet and toast: 220ms cubic-bezier(0.16, 1, 0.3, 1).
- All motion uses transform and opacity; `prefers-reduced-motion` eliminates non-essential movement.

## 7. Depth & Surface

**Strategy: mixed.** Tonal surface steps establish hierarchy. A restrained tinted shadow is reserved for transient layers like sheets and toasts; persistent cards use a whisper border and no drop shadow.

## 8. Accessibility Constraints & Accepted Debt

### Constraints

- Target WCAG 2.2 AA contrast, visible focus outlines, 40px minimum touch targets, and keyboard-reachable links and controls.
- Respect `prefers-reduced-motion`; each dialog is closable with Escape and a clear button.
- Status changes use a polite live region and never reflow the primary task surface.

### Accepted Debt

| Item | Location | Why accepted | Owner / Exit |
| --- | --- | --- | --- |
| None | N/A | No accepted accessibility or design debt. | N/A |
