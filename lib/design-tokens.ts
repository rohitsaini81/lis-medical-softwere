/**
 * LabFlow Design System — Typed Design Tokens (Phase 1, Part 1.2)
 *
 * Single TypeScript source of truth mirroring CSS custom properties in app/globals.css.
 * Used by UI primitives, data visualizations, print/PDF report layouts, and status mappings.
 */

export const COLOR_TOKENS = {
  surface: {
    canvas: "#f8fafc",
    default: "#ffffff",
    subtle: "#f1f5f9",
    hover: "#f8fafc",
    active: "#eef2f6",
    overlay: "rgb(15 23 42 / 0.45)",
  },
  text: {
    primary: "#0f172a",
    secondary: "#334155",
    muted: "#64748b",
    subtle: "#94a3b8",
    inverse: "#ffffff",
  },
  border: {
    default: "#e2e8f0",
    subtle: "#f1f5f9",
    strong: "#cbd5e1",
  },
  accent: {
    primary: "#0f766e",
    primaryHover: "#115e59",
    primaryActive: "#134e4a",
    primarySubtle: "#f0fdfa",
    primaryMuted: "#ccfbf1",
    primaryForeground: "#ffffff",
    secondary: "#0369a1",
    secondaryHover: "#075985",
    secondarySubtle: "#f0f9ff",
  },
  status: {
    success: {
      solid: "#16a34a",
      text: "#15803d",
      bg: "#f0fdf4",
      border: "#bbf7d0",
    },
    warning: {
      solid: "#d97706",
      text: "#b45309",
      bg: "#fffbeb",
      border: "#fde68a",
    },
    danger: {
      solid: "#dc2626",
      text: "#b91c1c",
      bg: "#fef2f2",
      border: "#fecaca",
    },
    info: {
      solid: "#0284c7",
      text: "#0369a1",
      bg: "#f0f9ff",
      border: "#bae6fd",
    },
    stat: {
      solid: "#be123c",
      text: "#9f1239",
      bg: "#fff1f2",
      border: "#fecdd3",
    },
    neutral: {
      solid: "#64748b",
      text: "#475569",
      bg: "#f1f5f9",
      border: "#e2e8f0",
    },
  },
} as const;

export const TYPOGRAPHY_TOKENS = {
  fontFamily: {
    sans: '"Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
    mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", monospace',
  },
  scale: {
    "2xs": { fontSize: "0.6875rem", lineHeight: "1rem", px: 11 },     // Micro badges, keyboard hints
    xs: { fontSize: "0.75rem", lineHeight: "1.125rem", px: 12 },    // Table headers, metadata, labels
    sm: { fontSize: "0.875rem", lineHeight: "1.25rem", px: 14 },    // Default body, inputs, table cells
    base: { fontSize: "1rem", lineHeight: "1.5rem", px: 16 },       // Card titles, prominent copy
    lg: { fontSize: "1.125rem", lineHeight: "1.625rem", px: 18 },   // Section headings
    xl: { fontSize: "1.25rem", lineHeight: "1.75rem", px: 20 },     // Page titles
    "2xl": { fontSize: "1.5rem", lineHeight: "2rem", px: 24 },      // KPI summary figures
  },
  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
} as const;

export const SPACING_TOKENS = {
  gridUnitPx: 4,
  scale: {
    0: "0px",
    1: "0.25rem",  // 4px
    2: "0.5rem",   // 8px
    3: "0.75rem",  // 12px
    4: "1rem",     // 16px
    5: "1.25rem",  // 20px
    6: "1.5rem",   // 24px
    8: "2rem",     // 32px
    10: "2.5rem",  // 40px
    12: "3rem",    // 48px
    16: "4rem",    // 64px
  },
  layout: {
    sidebarWidth: "16rem",           // 256px
    sidebarCollapsedWidth: "4rem",   // 64px
    topbarHeight: "3.5rem",          // 56px
    pagePaddingXMobile: "1rem",      // 16px
    pagePaddingXDesktop: "1.5rem",   // 24px
    pagePaddingY: "1.25rem",         // 20px
    sectionGap: "1.25rem",           // 20px
    cardPaddingCompact: "1rem",      // 16px
    cardPaddingDefault: "1.25rem",   // 20px
    contentMaxWidth: "90rem",        // 1440px
  },
} as const;

export const RADIUS_TOKENS = {
  none: "0px",
  xs: "0.25rem",   // 4px — micro tags, checkboxes, kbd
  sm: "0.375rem",  // 6px — buttons, inputs, selects, dropdown rows
  md: "0.5rem",    // 8px — cards, tables, panels, popovers
  lg: "0.625rem",  // 10px — dialogs, modals, drawers
  full: "9999px",  // status dots, avatars, pill badges
} as const;

export const SHADOW_TOKENS = {
  none: "none",
  xs: "0 1px 2px 0 rgb(15 23 42 / 0.04)",
  sm: "0 1px 3px 0 rgb(15 23 42 / 0.06), 0 1px 2px -1px rgb(15 23 42 / 0.04)",
  md: "0 4px 12px -2px rgb(15 23 42 / 0.08), 0 2px 4px -2px rgb(15 23 42 / 0.04)",
  lg: "0 12px 28px -4px rgb(15 23 42 / 0.12), 0 4px 10px -2px rgb(15 23 42 / 0.05)",
  focus: "0 0 0 3px rgb(15 118 110 / 0.18)",
  focusDanger: "0 0 0 3px rgb(220 38 38 / 0.18)",
} as const;

export const COMPONENT_SIZE_TOKENS = {
  controlHeight: {
    sm: "2rem",      // 32px — compact toolbars, table filters
    md: "2.25rem",   // 36px — standard buttons, inputs, selects
    lg: "2.5rem",    // 40px — primary form inputs, modal CTAs
  },
  tableRowHeight: {
    compact: "2.25rem", // 36px — dense work queues & result entry
    default: "2.75rem", // 44px — standard tables
    relaxed: "3.25rem", // 52px — multi-line patient/order rows
  },
  iconSize: {
    xs: 14,
    sm: 16,
    md: 18,
    lg: 20,
    xl: 24,
  },
} as const;

export const BREAKPOINT_TOKENS = {
  sm: { px: 640, rem: "40rem", target: "Mobile landscape" },
  md: { px: 768, rem: "48rem", target: "Tablets" },
  lg: { px: 1024, rem: "64rem", target: "Small laptops / sidebar collapse threshold" },
  xl: { px: 1280, rem: "80rem", target: "Primary desktop laboratory workstations" },
  "2xl": { px: 1536, rem: "96rem", target: "Wide diagnostic monitors" },
} as const;

export const DESIGN_TOKENS = {
  colors: COLOR_TOKENS,
  typography: TYPOGRAPHY_TOKENS,
  spacing: SPACING_TOKENS,
  radius: RADIUS_TOKENS,
  shadows: SHADOW_TOKENS,
  componentSizes: COMPONENT_SIZE_TOKENS,
  breakpoints: BREAKPOINT_TOKENS,
} as const;

export type StatusTone = keyof typeof COLOR_TOKENS.status;
export type ControlSize = keyof typeof COMPONENT_SIZE_TOKENS.controlHeight;
export type TableDensity = keyof typeof COMPONENT_SIZE_TOKENS.tableRowHeight;
