# DESIGN.md

## Yoru Design System

This document outlines the design conventions used in Yoru's React components. It serves as a reference for consistent UI development and should be updated as the design evolves.

---

## Layout & Structure

- **Flexbox**: All major containers use flex layouts (`flex`, `flex-col`, `flex-row`) for alignment and stacking.
- **Alignment**: Use `items-center` for vertical centering and `justify-center` for horizontal centering where appropriate.
- **Overflow**: Scrollable areas use `overflow-y-scroll` and hide scrollbars with `scrollbar-none`.

---

## Spacing

- **Padding**:
  - Main containers: `p-2` (ExplorerEntries), `py-4` (HomeHeader header), `py-2 px-4` (HomeHeader label), `p-1.5` (buttons).
  - The padding inconsistency between HomeHeader's buttons (`p-1.5`) and its label (`py-2 px-4`) is intentional. This is to subtly highlight the main location and username@hostname label.
- **Gap**:
  - Between flex items: `gap-2` (HomeHeader), `gap-4` (ErrorModal main), `gap-1` (ErrorModal text).
  - The gap inconsistencies in ErrorModal are used to group the error heading and error text (`gap-1`) and separate the large error icon (`gap-4`).

---

## Visual Style

- **Backgrounds**:
  - Use the palette defined in `src/App.css`: `obsidian` (`#090d16`) for the app background, `slate-dark` (`#121826`) for surfaces, `ice` (`#f1f5f9`) for text, and `cobalt` (`#3b6bff`) / `cyan-glow` (`#22d3ee`) for accents.
  - Use `bg-ice/5` for frosted surfaces.
  - Keep full-screen modal overlays distinct with a dark scrim (`bg-neutral-950/50`).
- **Borders**:
  - Use subtle palette-tinted borders: `border-ice/5 border`.
- **Shadows**:
  - Use `shadow-2xl` for elevated elements (buttons, central labels in HomeHeader).
- **Blur**:
  - Apply `backdrop-blur-lg` to frosted surfaces and dropdowns; the modal scrim also uses blur.
- **Border Radius**:
  - Use `rounded-md` for buttons and central containers.

---

## Typography

- **Font**:
  - Use `font-mono` for technical strings (e.g., user/host in HomeHeader).
  - Use `font-bold` for headings and important labels.
- **Text Color**:
  - Use ice tones for primary text and `text-ice/70` for secondary/error details.
  - Use cobalt and cyan-glow for primary and highlighted accents.

---

Last updated: 2026-12-20
