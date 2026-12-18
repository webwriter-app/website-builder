import { msg as defaultMsg, type MsgFn } from "@lit/localize";

/**
 * How the canvas (or a container) arranges its nodes: "freeform" places each node at its
 * `pos`, "flow" lays them out in `order` as block or inline boxes, "flex" and "grid" use the
 * flex or grid settings. Containers apply styles for "flex" and "grid" only. The data block
 * format is in `schemas/builder-state.schema.json`.
 */
export type LayoutMode = "freeform" | "flow" | "flex" | "grid";

/** Placement of a node in a grid: at the top level in grid layout, or inside a grid container. `area` wins over the numbers. */
export type GridPlacement = {
  area?: string;
  colStart?: number;
  colSpan?: number;
  rowStart?: number;
  rowSpan?: number;
  justifySelf?: "start" | "center" | "end" | "stretch";
  alignSelf?: "start" | "center" | "end" | "stretch";
};

/** Per-child overrides when the parent container is flex */
export type FlexItemSettings = {
  flexGrow?: number;
  flexShrink?: number;
  flexBasis?: string;
  alignSelf?: "auto" | "flex-start" | "center" | "flex-end" | "stretch" | "baseline";
};

/** A placed component or container, as the data block stores it. */
export type BuilderNode = {
  /** Unique in the whole tree. */
  id: string;
  /** A key of `ComponentRegistry` ("h1", "paragraph", "image", …), or "container" with `isContainer`. */
  type: string;
  /** The component's settings, such as `content`, `color` or `src`; `{}` for a container. Documents may leave it out. */
  data: Record<string, unknown>;

  /** Freeform layout: pixels from the top left of the canvas. */
  pos?: { x: number; y: number };
  /** Freeform layout: stacking order. */
  zIndex?: number;

  /** Position among its siblings in flow, flex and grid layout and inside containers. */
  order?: number;
  /** Flow layout: "inline" nodes share a line with neighbouring inline nodes, at the top level and in flow containers, on the canvas as in the generated HTML. */
  display?: "block" | "inline";

  /** Overrides for a child of a flex container. */
  flexItem?: FlexItemSettings;
  /** Placement in grid layout or in a grid container. Dragging changes only `order`, so a node with `colStart` and `rowStart` keeps its cell. */
  grid?: GridPlacement;

  /** The nodes of a container. */
  children?: BuilderNode[];
  /** Marks a container; the canvas draws a node of type "container" only with this set. */
  isContainer?: boolean;
  /** Layout of a container's children (default "flex"); "flow" adds no styles, so block children stack and inline children share a line on a flow page. */
  containerLayout?: LayoutMode;
  containerFlexSettings?: FlexSettings;
  containerGridSettings?: GridSettings;
  // breakpoints removed
};

export type CodeTab = "html" | "css" | "combined";

/** Flex layout of the canvas or a container. */
export type FlexSettings = {
  direction?: "row" | "column";
  /** A `justify-content` value, such as "flex-start", "center" or "space-between". */
  justify?: string;
  /** An `align-items` value, such as "stretch", "center" or "baseline". */
  align?: string;
  /** A CSS length, such as "12px". */
  gap?: string;
  wrap?: "nowrap" | "wrap";
};

/** Grid layout of the canvas or a container. */
export type GridSettings = {
  /** A `grid-template-columns` value, such as "repeat(3, 1fr)" or "1fr 280px". */
  columns?: string;
  /** A `grid-auto-rows` value, such as "auto" or "160px". */
  rows?: string;
  /** A CSS length, such as "12px". */
  gap?: string;
  autoFlow?: "row" | "column" | "row dense" | "column dense";
  justifyItems?: "start" | "center" | "end" | "stretch";
  alignItems?: "start" | "center" | "end" | "stretch";
};

export const defaultFlexSettings = (): FlexSettings => ({
  direction: "row",
  justify: "flex-start",
  align: "stretch",
  gap: "12px",
  wrap: "nowrap",
});

export const defaultGridSettings = (): GridSettings => ({
  columns: "repeat(3, 1fr)",
  rows: "auto",
  gap: "12px",
  autoFlow: "row",
  justifyItems: "stretch",
  alignItems: "start",
});

// ── Container templates — only surfaced inside the group toolbar ──────────────

export type ContainerTemplate = {
  id: string;
  label: string;
  description: string;
  containerLayout: LayoutMode;
  containerFlexSettings?: FlexSettings;
  containerGridSettings?: GridSettings;
};

/** An icon-only control needs a name in the canvas and text in the simplified HTML export. */
export function iconButtonLabel(icon: string, msg: MsgFn = defaultMsg): string {
  switch (icon) {
    case "geo-alt": return msg("Location");
    case "gear": return msg("Settings");
    case "skip-start-fill": return msg("Previous track");
    case "play-circle-fill": return msg("Play");
    case "skip-end-fill": return msg("Next track");
    case "volume-up-fill": return msg("Volume");
    default: return icon.replace(/-fill$/, "").replaceAll("-", " ").trim() || msg("Button");
  }
}

export const getContainerTemplates = (msg: MsgFn): ContainerTemplate[] => [
  {
    id: "two-column",
    label: msg("Two Columns"),
    description: msg("Equal-width side-by-side columns"),
    containerLayout: "flex",
    containerFlexSettings: { direction: "row", justify: "flex-start", align: "stretch", gap: "16px", wrap: "wrap" },
  },
  {
    id: "hero-sidebar",
    label: msg("Hero + Sidebar"),
    description: msg("Wide main area with a narrow sidebar"),
    containerLayout: "grid",
    containerGridSettings: { columns: "1fr 280px", rows: "auto", gap: "16px", autoFlow: "row", justifyItems: "stretch", alignItems: "start" },
  },
  {
    id: "card-grid",
    label: msg("Card Grid"),
    description: msg("Responsive 3-column card layout"),
    containerLayout: "grid",
    containerGridSettings: { columns: "repeat(3, 1fr)", rows: "auto", gap: "16px", autoFlow: "row", justifyItems: "stretch", alignItems: "start" },
  },
  {
    id: "centered-stack",
    label: msg("Centered Stack"),
    description: msg("Vertically stacked, centered items"),
    containerLayout: "flex",
    containerFlexSettings: { direction: "column", justify: "flex-start", align: "center", gap: "12px", wrap: "nowrap" },
  },
];