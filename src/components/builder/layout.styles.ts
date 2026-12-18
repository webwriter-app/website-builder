import { css } from "lit";

export const layoutStyles = css`
  .editor {
    display: flex;
    flex-direction: column;
    flex: 1;
    height: 100%;
    min-width: 0;
  }

  .layout {
    display: flex;
    flex-direction: column;
    flex: 1;
    height: 100%;
    min-width: 0;
    min-height: 0;
    outline: none;
  }

  .layout-row {
    display: flex;
    flex: 1;
    min-height: 0;
    min-width: 0;
  }

  .layout-row.code-open {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(320px, 520px);
    gap: 0.75rem;
    padding: 0.75rem;
    box-sizing: border-box;
  }

  .layout-row.code-open .editor {
    overflow: hidden;
    isolation: isolate;
  }

  .layout-row.code-open .canvas {
    overflow: hidden;
  }

  @container (max-width: 700px) {
    .layout-row.code-open {
      display: flex;
      gap: 0;
      padding: 0;
    }

    .layout-row.code-open .editor {
      display: none;
    }

    .layout-row.code-open .code-panel {
      border: 0;
      border-radius: 0;
      width: 100%;
    }
  }

  /* ── Touch action bar ──────────────────────────────────────────────── */
  /* Only shown on devices whose primary input is touch (no hardware keyboard) */

  .touch-toolbar {
    display: none;
  }

  @media (pointer: coarse) {
    .touch-toolbar {
      display: flex;
      flex: 0 0 auto;
      align-items: center;
      justify-content: center;
      gap: var(--sl-spacing-x-small);
      padding: var(--sl-spacing-x-small);
      margin: var(--sl-spacing-x-small);
      border: 1px solid var(--sl-color-neutral-300);
      border-radius: var(--sl-border-radius-medium);
      background: var(--sl-color-neutral-0);
      z-index: 600;
    }
  }

  .touch-toolbar-btn {
    display: flex;
  }

  .canvas {
    flex: 1;
    min-height: 0;
    padding: 1rem;
    overflow: visible;
    position: relative;
    min-width: 0;
    border: 2px dashed var(--sl-color-neutral-300);
    box-sizing: border-box;
    transition: border-color 200ms ease;
    touch-action: manipulation;
  }

  .canvas.has-nodes {
    border-color: transparent;
  }

  /* Keep image alternatives readable when a remote image cannot load. */
  @supports (color: contrast-color(white)) {
    .canvas img, .canvas .drop-zone {
      color: contrast-color(var(--canvas-background, white));
    }
  }

  :host(:fullscreen) .canvas {
    overflow: hidden;
    background: var(--sl-color-neutral-0);
    border: 1px solid var(--sl-color-neutral-200);
    border-radius: 12px;
  }

  :host(:fullscreen) .canvas.has-nodes {
    border-color: var(--sl-color-neutral-200);
  }

  .drop-zone {
    width: 100%;
    height: 100%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    color: #64748b;
    letter-spacing: 0.01em;
    pointer-events: none;
    user-select: none;
  }

  .builder-element {
    user-select: none;
    -webkit-user-select: none;
    /* Keeps iOS from opening its selection/image callout on the drag hold */
    -webkit-touch-callout: none;
    outline: none;
  }

  .builder-element.selected {
    outline: 2px solid var(--ww-theme-accent-1, var(--sl-color-primary-600));
    outline-offset: 2px;
  }

  /* Keyboard focus: a dashed ring that stays visible next to the solid selection ring */
  .builder-element:focus-visible {
    outline: 2px dashed var(--ww-theme-accent-1, var(--sl-color-primary-600));
    outline-offset: 4px;
  }

  .builder-element.is-container:focus-visible {
    outline: none;
  }

  .builder-element.is-container:focus-visible > .drag-shell {
    outline: 2px dashed var(--ww-theme-accent-1, var(--sl-color-primary-600));
    outline-offset: 5px;
  }

  .grid-overlay {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    background-size: var(--grid-size, 20px) var(--grid-size, 20px);
    background-image:
      linear-gradient(to right, rgba(0, 0, 0, 0.1) 1px, transparent 1px),
      linear-gradient(to bottom, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
  }

  .freeform-root {
    position: relative;
    width: 100%;
    height: 100%;
  }

  .flow-root {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: auto;
  }

  /* Inline nodes of a flow page share a line, also inside a flow container, as in the generated CSS (".page--flow .el--inline") */
  .flow-item[data-display="inline"],
  .flow-root .nested-item[data-display="inline"] {
    display: inline-block;
    margin: 0;
  }

  .flow-item[data-display="block"] {
    display: block;
    margin: 0.5rem 0;
  }

  .flex-root {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: auto;
    display: flex;
  }

  .grid-root {
    position: relative;
    width: 100%;
    height: 100%;
    overflow: auto;
    display: grid;
  }

  .view-controls {
    position: absolute;
    right: 14px;
    bottom: 14px;
    z-index: 20;
    display: flex;
    gap: var(--sl-spacing-x-small);
    border-radius: 999px;
  }

  .view-controls sl-icon {
    font-size: 1.25em;
  }

  .view-controls sl-button::part(base) {
    border-radius: 999px;
    box-shadow: 0 10px 24px rgba(0, 0, 0, 0.16);
  }

  /* ── Nested containers ─────────────────────────────────────────────── */

  .nested-container {
    width: 100%;
    min-height: 48px;
  }

  .container-empty-hint {
    padding: 8px 12px;
    font-size: 0.75rem;
    color: var(--sl-color-neutral-400);
    border: 1px dashed var(--sl-color-neutral-300);
    border-radius: 6px;
    text-align: center;
  }

  /* Container: no outline by default; solid ring only when selected */
  .builder-element.is-container > .drag-shell {
    border-radius: 6px;
  }

  .builder-element.is-container.selected > .drag-shell {
    outline: 2px solid var(--ww-theme-accent-1, var(--sl-color-primary-600));
    outline-offset: 3px;
  }

  /* ── Nested items ──────────────────────────────────────────────────── */

  .nested-item {
    cursor: pointer;
  }

  .nested-item.drillable:hover:not(.selected) {
    outline: 1px dashed var(--sl-color-primary-300);
    outline-offset: 1px;
    border-radius: 3px;
  }

  /* ── Group toolbar ─────────────────────────────────────────────────── */

  .group-toolbar {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 8px;
    background: var(--sl-color-primary-50);
    border: 1px solid rgba(0, 0, 0, 0.1);
    border-radius: 8px;
    margin-top: 6px;
    margin-bottom: 0;
    height: 32px;
  }

  .group-count {
    font-size: 0.78rem;
    font-weight: 600;
    color: #1565c0;
    white-space: nowrap;
  }

  .group-template-select {
    font-size: 0.78rem;
    border-radius: 6px;
    border: 1px solid var(--sl-color-neutral-300);
    padding: 2px 4px;
    background: white;
    flex: 1;
    min-width: 0;
    font-family: "Geist", "Geist Sans", ui-sans-serif, system-ui, sans-serif;
    font-weight: 600;
  }

  .group-btn {
    font-size: 0.78rem;
    min-height: 24px;
    padding: 2px 8px;
    border-radius: 6px;
    border: 1px solid var(--sl-color-primary-400);
    background: #1565c0;
    color: white;
    cursor: pointer;
    white-space: nowrap;
  }

  .group-btn--cancel {
    background: transparent;
    color: var(--sl-color-neutral-600);
    border-color: var(--sl-color-neutral-300);
  }

  /* Overriding Shoelace internals to shrink the select */
  .group-template-select::part(combobox) {
    height: 24px;
    width: 130px;
    min-height: unset;
    padding-top: 0;
    padding-bottom: 0;
  }

  .group-template-select::part(display-input) {
  font-family: "Geist", "Geist Sans", ui-sans-serif, system-ui, sans-serif;
  font-size: 0.78rem;
  font-weight: 600;
}

  /* ── Layers panel ──────────────────────────────────────────────────── */

  .layer-row {
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 4px 6px;
    min-height: 28px;
    border-radius: 6px;
    cursor: pointer;
    font-size: 0.82rem;
  }

  .layer-row:hover {
    background: var(--sl-color-neutral-50);
  }

  .layer-row:focus-visible,
  .layer-z-btn:focus-visible,
  .group-btn:focus-visible,
  .toolbar-icon-btn:focus-visible,
  .toolbar-toggle:focus-visible,
  .layout-dropdown-btn:focus-visible,
  .layout-dropdown-item:focus-visible,
  .code-tab:focus-visible,
  .code-body:focus-visible,
  .group-template-select:focus-visible {
    outline: 2px solid var(--ww-theme-accent-1, var(--sl-color-primary-600));
    outline-offset: 2px;
  }

  .layer-row--selected {
    background: var(--sl-color-primary-50);
  }

  .layer-glyph {
    font-size: 0.8rem;
    width: 18px;
    text-align: center;
  }

  .layer-label {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .layer-z-controls {
    display: flex;
    align-items: center;
    gap: 2px;
  }

  .layer-z-btn {
    font-size: 0.65rem;
    background: none;
    border: 1px solid var(--sl-color-neutral-200);
    border-radius: 4px;
    padding: 0 3px;
    min-width: 24px;
    min-height: 24px;
    cursor: pointer;
    line-height: 1.4;
    color: inherit;
  }

  .layer-z-val {
    font-size: 0.72rem;
    min-width: 16px;
    text-align: center;
  }

  /* ── Touch ─────────────────────────────────────────────────────────── */

  @media (pointer: coarse) {
    .touch-toolbar-btn::part(base),
    .view-controls sl-button::part(base) {
      min-width: 44px;
      min-height: 44px;
      align-items: center;
    }

    .layer-row {
      min-height: 44px;
    }

    .layer-z-btn,
    .group-btn {
      min-width: 44px;
      min-height: 44px;
    }

    .group-toolbar {
      height: auto;
      flex-wrap: wrap;
    }

    .code-tab,
    .code-header sl-icon-button::part(base) {
      min-width: 44px;
      min-height: 44px;
      box-sizing: border-box;
    }
  }

  /* ── Narrow containers ─────────────────────────────────────────────── */

  /* Freeform nodes keep their authored position; below this width the page scrolls inside the canvas */
  @container (max-width: 900px) {
    .freeform-root {
      overflow: auto;
    }
  }

  @container (max-width: 520px) {
    .canvas {
      padding: 0.5rem;
    }

    .grid-root, .flex-root, .flow-root {
      hyphens: auto;
      overflow-wrap: anywhere;
    }

    .canvas:has(.floating-toolbar-wrap) {
      padding-top: 4rem;
    }

    .canvas:has(.view-controls) {
      padding-bottom: 4rem;
    }

    .group-toolbar {
      height: auto;
      flex-wrap: wrap;
    }

    .group-template-select::part(combobox) {
      width: 100px;
    }

    .view-controls {
      right: 8px;
      bottom: 8px;
    }

    .touch-toolbar {
      flex-wrap: wrap;
    }
  }

  /* ── Print ─────────────────────────────────────────────────────────── */

  .print-note {
    display: none;
  }

  @media print {
    :host {
      height: auto;
      min-height: 0;
      max-width: none;
      overflow: visible;
      border-color: #999;
      break-inside: avoid;
    }

    /* Freeform nodes are placed absolutely and need a fixed canvas height */
    .layout[data-mode="freeform"] {
      height: 850px;
    }

    /* Freeform pages are placed for a 768px canvas; narrower paper scales them down */
    .freeform-root {
      zoom: min(1, calc(100cqw / 768px));
    }

    .layout-row.code-open {
      display: flex;
      padding: 0;
    }

    .layout-row.code-open .editor {
      display: block;
    }

    .code-panel,
    .floating-toolbar-wrap,
    .view-controls,
    .touch-toolbar,
    .grid-overlay,
    .layout-row > .settings,
    #builder-settings,
    sl-drawer,
    .drop-zone,
    .container-empty-hint {
      display: none !important;
    }

    .canvas {
      border: 0;
      overflow: visible;
      print-color-adjust: exact;
      -webkit-print-color-adjust: exact;
    }

    .flow-root,
    .flex-root,
    .grid-root {
      overflow: visible;
      height: auto;
    }

    .builder-element,
    .builder-element.selected,
    .builder-element.is-container.selected > .drag-shell {
      outline: none;
    }

    .builder-element {
      break-inside: avoid;
    }

    .print-note {
      display: block;
      margin: 0;
      padding: 1rem;
      border: 1px dashed currentColor;
    }
  }
`;
