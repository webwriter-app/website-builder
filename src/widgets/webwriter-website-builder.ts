import { checkFileSize } from "@webwriter/widget/messages/shared";
import { sourceLocale, targetLocales } from "../../localization/generated/locale-codes.js";
import { LitElementWw, computed, signal } from "@webwriter/lit";
import { jsonData } from "@webwriter/lit/data";
import { localizer } from "@webwriter/lit/localize";
import { Permissions } from "@webwriter/lit/permissions";
import { Shortcuts } from "@webwriter/lit/shortcuts";
import { customElement, state } from "lit/decorators.js";
import { shoelaceScoped } from "../components/shoelace-imports";

import { builderStyles } from "../components/builder/builder.styles";
import { BuilderExporter } from "../model/exporter";
import { htmlFile, readStateFile, stateFile } from "../model/conversions";
import {
  mergeParsedState,
  parseBuilderState,
  serializeBuilderState,
  type BuilderStateFields,
} from "../model/state-io";
import {
  normalizeOrder,
  updateNodeById,
  deleteNodeById,
  findNodeById,
} from "../model/layout";
import {
  defaultFlexSettings,
  defaultGridSettings,
} from "../model/types";
import type SlDialog from "@shoelace-style/shoelace/dist/components/dialog/dialog.js";
import type {
  BuilderNode,
  FlexSettings,
  GridSettings,
  LayoutMode,
  CodeTab,
} from "../model/types";

// Controllers
import { DragController } from "../components/builder/drag-controller";
import { SelectionController } from "../components/builder/selection-controller";
import { KeyboardController } from "../components/builder/keyboard-controller";
import { LayoutController } from "../components/builder/layout-controller";

import { renderBuilder } from "../components/builder/render-widget";
import { isEditingWithin, isInteractive } from "../components/builder/dom-queries";
import { IconDialogHandlers } from "../components/builder/icon-dialog-handlers";

import { WwIconPicker } from "../components/builder/icon-picker";

// Contributors: to add a component that can be placed on the canvas, add a file implementing
// `BuilderComponent` under `src/components/` and register it under its type name (for example
// "h1") in `src/components/registry.ts`. The type is what the document stores for a placed node.

/**
 * A canvas for lessons on how web pages are laid out: students place headings, text, images,
 * media, icons, buttons, links and nested containers, switch between four CSS layouts (freeform
 * with absolute positions, flow, flex, grid) and read the HTML and CSS the page generates. Use
 * it to let students build, rearrange or complete a page; it is not a general HTML editor.
 * The page and what students may change are one JSON data block,
 * `<script type="application/json" slot="data">`, the widget's only child. Without it the
 * canvas starts empty in freeform layout.
 *
 * @data {schemas/builder-state.schema.json} - The page: its layout, the placed nodes, and what students may do.
 * @part canvas - The area the page is built on.
 * @part code - The panel with the generated HTML and CSS.
 * @cssprop --ww-text-color - Text color of the controls (WebWriter theme).
 * @cssprop --ww-font-family - Font of the controls (WebWriter theme); placed text keeps its own font.
 * @cssprop --ww-theme-accent-1 - Accent color of selection outlines and the toolbar (WebWriter theme).
 */
@customElement("webwriter-website-builder")
export class WebwriterWebsiteBuilder extends LitElementWw {
  static styles = builderStyles;

  static scopedElements = { ...shoelaceScoped, "ww-icon-picker": WwIconPicker };

  get options() {
    return {
      importJson: { type: "file" as const, accept: ".json", label: { _: "Import JSON", de: "JSON importieren" } },
      exportHtml: { type: "button" as const, label: { _: "Export HTML", de: "HTML exportieren" } },
      exportJson: { type: "button" as const, label: { _: "Export JSON", de: "JSON exportieren" } },
      configureBuilder: { type: "button" as const, label: this.msg("Builder settings") },
      // Keys of the canvas: hidden, they only run from the keyboard.
      cancel: { type: "button" as const, shortcut: "Escape", hidden: true },
      removeSelected: { type: "button" as const, shortcut: ["Delete", "Backspace"], hidden: true },
      nudgeUp: { type: "button" as const, shortcut: "ArrowUp", hidden: true },
      nudgeDown: { type: "button" as const, shortcut: "ArrowDown", hidden: true },
      nudgeLeft: { type: "button" as const, shortcut: "ArrowLeft", hidden: true },
      nudgeRight: { type: "button" as const, shortcut: "ArrowRight", hidden: true },
      moveEarlier: { type: "button" as const, shortcut: ["Alt+ArrowUp", "Alt+ArrowLeft"], hidden: true },
      moveLater: { type: "button" as const, shortcut: ["Alt+ArrowDown", "Alt+ArrowRight"], hidden: true },
    };
  }

  /** @internal Loads the translations of the widget's controls. */
  localize = localizer(this, {
    sourceLocale,
    targetLocales,
    load: (locale) => import(`../../localization/generated/${locale}.ts`),
    drawer: true,
  });
  /** @internal Translates a message of the widget's controls. */
  public readonly msg = this.localize.msg;

  #permissions = new Permissions(this);
  #shortcuts = new Shortcuts(this);

  /** @internal Handles all drag-and-drop logic */
  drag = new DragController(this);
  /** @internal Handles node selection, multi-select, drill-in (double-click), and canvas click */
  selection = new SelectionController(this);
  /** @internal Handles the held keys and the moves by key: grid, toolbar, interact, shift, nudge and reorder */
  keyboard = new KeyboardController(this);
  /** @internal Handles layout mode switching and global flex/grid settings */
  layout = new LayoutController(this);
  private exporter = new BuilderExporter();
  /** @internal Handles opening, scrolling and closing of the icon dialog */
  iconDialog = new IconDialogHandlers(this);

  // ─── Layout ──────────────────────────────────────────────────────────────
  /** @internal The selected layout mode (freeform, flow, flex or grid) */
  layoutMode: LayoutMode = "freeform";
  /** @internal The website element nodes for freeform layout */
  freeformNodes: BuilderNode[] = [];
  /** @internal The ordered website element nodes for flow, flex or grid layout */
  orderedNodes: BuilderNode[] = [];
  /** @internal Configuration of the flex layout */
  flexSettings: FlexSettings = defaultFlexSettings();
  /** @internal Configuration of the grid layout */
  gridSettings: GridSettings = defaultGridSettings();

  /** @internal Background color of the canvas, as an RGB hex code */
  canvasBackground: string = "#ffffff";

  // ─── Selection ───────────────────────────────────────────────────────────
  /** @internal The id of the selected node */
  selectedNodeId: string | null = null;
  /** @internal Set of all selected node ids */
  @state() accessor selectedIds: Set<string> = new Set();
  /** @internal The id of the focused container */
  @state() accessor focusedContainerId: string | null = null;

  // ─── Interaction keys ────────────────────────────────────────────────────
  /** @internal Whether shift is currently pressed */
  shiftPressed = false;
  /** @internal Whether the interact key ("A") is currently pressed */
  interactKeyPressed = false;
  /** @internal Whether the grid key ("G") is currently pressed */
  @state() accessor gridKeyPressed = false;
  /** @internal Whether the hide toolbar key ("T") is currently pressed */
  @state() accessor toolbarKeyHidden = false;
  /** @internal Whether the grid overlay should be shown all the time (`showGrid` in the data block) */
  @state() accessor showGrid = false;
  /** @internal The size of the overlay grid */
  gridSize = 20;

  // ─── Toolbar / palette UI state ──────────────────────────────────────────
  /** @internal Whether the toolbar is currently open */
  @state() accessor toolbarOpen = false;
  /** @internal Whether the layout dropdown is currently open */
  @state() accessor layoutDropdownOpen = false;
  /** @internal Whether the add button in the top right should be shown */
  showAddButton = true;
  /** @internal Whether the layout dropdown should be shown */
  showLayoutDropdown = true;
  /** @internal The id of the currently selected grouping template ("two-column", "hero-sidebar", "card-grid" or "centered-stack") */
  groupTemplateId = "two-column";

  // ─── Author visibility toggles ───────────────────────────────────────────
  /** @internal Which layout modes to show */
  @state() accessor visibleLayoutModes: Record<LayoutMode, boolean> = {
    freeform: true,
    flow: true,
    flex: true,
    grid: true,
  };
  /** @internal Which tabs the code panel offers */
  @state() accessor visibleCodeTabs: Record<CodeTab, boolean> = {
    combined: true,
    html: true,
    css: true,
  };

  // ─── Student mode toggles ────────────────────────────────────────────────
  /** @internal Whether component settings should be shown in student mode */
  @state() accessor showComponentSettingsInStudent = true;
  /** @internal Whether the sidebar (containing canvas settings) should be shown in student mode */
  @state() accessor showSidebarInStudent = false;
  /** @internal Whether the toolbar (to add more elements) should be shown in student mode */
  @state() accessor showToolbarInStudent = true;
  /** @internal Whether elements should be deletable in student mode */
  @state() accessor allowDeleteInStudent = false;

  // ─── All-components dialog ───────────────────────────────────────────────
  /** @internal Whether the components dialog is currently open */
  @state() accessor allComponentsDialogOpen = false;
  /** @internal The current components dialog search query */
  @state() accessor allComponentsQuery = "";

  // ─── Student drawer ───────────────────────────────────────────────────────
  /** @internal Whether the component settings drawer is open in student mode */
  @state() accessor _studentDrawerOpen = false;

  // ─── Code panel ──────────────────────────────────────────────────────────
  /** @internal Whether the code panel is open */
  @state() accessor _codePanelOpen = false;
  /** @internal The code tab the code panel shows */
  _codeTab: CodeTab = "html";
  private _wasFullscreen = false;

  // ─── Icon dialog ─────────────────────────────────────────────────────────
  /** @internal Whether the icon dialog is currently open */
  @state() accessor iconDialogOpen = false;
  /** @internal The currently selected icon's name */
  @state() accessor iconDraftName = "gear";
  /** @internal The selected color for the icon */
  @state() accessor iconDraftColor = "#0f172a";
  /** @internal Names of the icons the dialog offers, loaded when it first opens */
  @state() accessor iconNames: string[] = [];
  /** @internal The icon dialog search query */
  @state() accessor iconQuery = "";
  /** @internal How much pixels the icon scroller is currently scrolled down (scrollTop) */
  @state() accessor iconScrollTop = 0;
  /** @internal The clientHeight of the icon scroller */
  @state() accessor iconViewportH = 520;
  /** @internal The icon scroller HTML element (#ww-icon-scroller) */
  iconScroller: HTMLElement | null = null;
  /** @internal The element to dispatch icon result events from */
  iconDialogTarget: EventTarget | null = null;

  // Declared after the state fields: the first read of the block applies it to them.
  private _defaultSerialized = this._serializeState();
  private _lastSerialized = this._defaultSerialized;
  #data = jsonData<Record<string, unknown>>(this, {
    defaults: {},
    changed: (value) => this._blockChanged(value),
  });

  #version = signal(0);
  #versionCount = 0;
  #connected = signal(false);
  #publishedFor = "";
  readonly signals = {
    /** The HTML of the page as the code panel shows it, without the CSS; it follows every change. Not stored in the document; empty while the widget is not in one. */
    html: { signal: computed(() => (this.#version.get(), this.#connected.get() ? this._generateExport().html : "")), shape: "string", label: { _: "Page HTML" } },
  };

  #listeners?: AbortController;

  connectedCallback() {
    super.connectedCallback();
    this.#listeners = new AbortController();
    const { signal } = this.#listeners;

    this.addEventListener("ww-icon-picker-open", this.iconDialog.onPickerOpen, { signal });
    // Keys reach the widget only while the focus is inside it.
    this.addEventListener("keydown", this.keyboard.onKeyDown, { signal });
    this.addEventListener("keyup", this.keyboard.onKeyUp, { signal });
    this.addEventListener("focusout", this.keyboard.onFocusOut, { signal });
    window.addEventListener("blur", this.keyboard.onWindowBlur, { signal });
    this.ownerDocument.addEventListener("fullscreenchange", this._onFsChange, { signal });
    this.#connected.set(true);
  }

  updated(changed: Map<string, unknown>) {
    super.updated(changed);
    const next = this._serializeState();
    if (next !== this._lastSerialized) {
      this.#data.set(JSON.parse(next));
      this._lastSerialized = next;
    }
    if (next !== this.#publishedFor) {
      this.#publishedFor = next;
      this.#version.set(++this.#versionCount);
    }
  }

  disconnectedCallback() {
    this.drag.dispose();
    this.#listeners?.abort();
    this.#listeners = undefined;
    this.#connected.set(false);
    super.disconnectedCallback();
  }

  // ─── Actions ─────────────────────────────────────────────────────────────

  /** Opens the settings dialog of the author: canvas and layers, which layouts and code tabs are offered, and what students may do. */
  configureBuilder() {
    const dialog = this.renderRoot.querySelector<HTMLDialogElement>("#builder-settings");
    if (dialog && !dialog.open) dialog.showModal();
  }

  /** Escape: closes an open menu, leaves the focused container, otherwise clears the selection. */
  cancel() {
    if (this.layoutDropdownOpen || this.toolbarOpen) {
      this.layoutDropdownOpen = false;
      this.toolbarOpen = false;
      this.requestUpdate();
    } else if (this.focusedContainerId) {
      this.focusedContainerId = null;
    } else if (this.selectedNodeId || this.selectedIds.size) {
      this.clearSelection();
    } else {
      return false;
    }
  }

  /** Delete or Backspace: removes the selected node. */
  removeSelected() {
    if (!this.selectedNodeId) return false;
    if (this.isStudentMode() && !this.allowDeleteInStudent) return false;
    this.deleteSelectedNode();
  }

  /** Arrow Up: moves the selected node up by one pixel in freeform layout. */
  nudgeUp() { return this.keyboard.nudge(0, -1); }
  /** Arrow Down: moves the selected node down by one pixel in freeform layout. */
  nudgeDown() { return this.keyboard.nudge(0, 1); }
  /** Arrow Left: moves the selected node left by one pixel in freeform layout. */
  nudgeLeft() { return this.keyboard.nudge(-1, 0); }
  /** Arrow Right: moves the selected node right by one pixel in freeform layout. */
  nudgeRight() { return this.keyboard.nudge(1, 0); }
  /** Alt with Arrow Up or Left: moves the selected node one place earlier in flow, flex and grid layout. */
  moveEarlier() { return this.keyboard.move(-1); }
  /** Alt with Arrow Down or Right: moves the selected node one place later in flow, flex and grid layout. */
  moveLater() { return this.keyboard.move(1); }

  /** Exports the built page as a standalone HTML document. */
  exportHtml() {
    const { html, css } = this._generateExport();
    const lang = this.closest("[lang]")?.getAttribute("lang") || this.ownerDocument.documentElement.lang || "en";
    return htmlFile(html, css, lang);
  }

  /** Exports the whole builder state; `importJson` reads it back. */
  exportJson() {
    return stateFile(this._serializeState());
  }

  /** Reads a builder state file; the widget changes only when the returned function runs. */
  async importJson([file]: File[]) {
    // Leave room for an embedded 8 MiB media file encoded as a data URL.
    await checkFileSize(this, file, 12);
    const text = await readStateFile(file, this.msg("The file is not a website builder file."));
    return () => this._applyState(text);
  }

  /** Reapplies the state of the data block when it changes from outside: load, remote change, undo. */
  private _blockChanged(value: object) {
    this._applyState(this._defaultSerialized);
    this._applyState(JSON.stringify(value));
    this._lastSerialized = this._serializeState();
    this.requestUpdate();
  }
  // ─── Public node accessors (used by controllers) ─────────────────────────

  /** @internal The website element nodes depending on the current layout mode */
  get activeNodes(): BuilderNode[] {
    return this.layoutMode === "freeform"
      ? this.freeformNodes
      : this.orderedNodes;
  }

  /** @internal Set the freeform or ordered nodes array, depending on the current layout mode */
  setActiveNodes(next: BuilderNode[]) {
    if (this.layoutMode === "freeform") this.freeformNodes = next;
    else this.orderedNodes = next;
    this.requestUpdate();
  }

  /** @internal Sets the order attribute of each node to its position in the array */
  normalizeOrder() {
    this.setActiveNodes(normalizeOrder(this.activeNodes));
  }

  // ─── Selection helpers (used by controllers) ─────────────────────────────

  /** @internal Select a node based on its id */
  selectNodeId(id: string) {
    this.selectedNodeId = id;
    this._maybeOpenStudentDrawerOnSelect();
    this.requestUpdate();
  }

  /** @internal Clear the selection of nodes */
  clearSelection() {
    this.selectedNodeId = null;
    this.selectedIds = new Set();
    this.focusedContainerId = null;
    if (this.isStudentMode()) this._studentDrawerOpen = false;
    this.requestUpdate();
  }

  /** @internal Get the BuilderNode object of the selected node, if a node is selected */
  getSelectedNode(): BuilderNode | null {
    if (!this.selectedNodeId) return null;
    return findNodeById(this.activeNodes, this.selectedNodeId) ?? null;
  }

  /** @internal Update the node with given id using a (partial) BuilderNode object */
  updateNode(id: string, patch: Partial<BuilderNode>) {
    this.setActiveNodes(updateNodeById(this.activeNodes, id, patch));
  }

  /** @internal Delete the selected node */
  deleteSelectedNode() {
    const id = this.selectedNodeId;
    if (!id) return;
    const next = deleteNodeById(this.activeNodes, id);
    this.clearSelection();
    this.setActiveNodes(
      this.layoutMode !== "freeform" ? normalizeOrder(next) : next,
    );
  }

  /** Moves the focus to the first placed element, or to the add button on an empty canvas. */
  focus(options?: FocusOptions) {
    const target = this.renderRoot.querySelector<HTMLElement>(".builder-element, .toolbar-toggle");
    if (target) target.focus(options);
    else super.focus(options);
  }

  /** @internal Blur the active element */
  blurActive() {
    const root = this.renderRoot as ShadowRoot;
    (root.activeElement as HTMLElement | null)?.blur();
    const dae = this.ownerDocument.activeElement as HTMLElement | null;
    if (dae && dae !== this) dae.blur();
    // Keys reach the widget only while the focus is inside it.
    root.querySelector<HTMLElement>(".layout")?.focus({ preventScroll: true });
  }

  /** @internal Returns whether the focus is currently on an element that accepts typing text */
  isEditingWithinComponent(): boolean {
    return isEditingWithin(this);
  }

  /** @internal Returns whether the event target is an "interactive" element, that requires clicking for interaction */
  isInteractiveTarget(target: EventTarget | null): boolean {
    return isInteractive(target);
  }

  /** @internal Returns whether the interact key is pressed */
  allowInteractEvent(): boolean {
    return this.interactKeyPressed;
  }

  /** @internal Whether the widget is currently in author mode (contenteditable) */
  isAuthorMode() {
    return this.#permissions.editing;
  }
  /** @internal Whether the widget is currently in student mode */
  isStudentMode() {
    return !this.#permissions.editing;
  }

  // ─── Grid helpers (used by DragController) ───────────────────────────────

  /** @internal Get grid placement from pointer position */
  gridPlacementFromPointer(
    root: HTMLElement,
    clientX: number,
    clientY: number,
  ) {
    return this.layout.gridPlacementFromPointer(root, clientX, clientY);
  }

  // ─── Code tab visibility ──────────────────────────────────────────────────

  /** @internal Set visibility of the code tab */
  setCodeTabVisible(tab: CodeTab, visible: boolean) {
    const next = { ...this.visibleCodeTabs, [tab]: visible };
    if (!Object.values(next).some(Boolean)) return;
    this.visibleCodeTabs = next;
    if (!this.visibleCodeTabs[this._codeTab]) {
      const fallback = (Object.keys(this.visibleCodeTabs) as CodeTab[]).find(
        (t) => this.visibleCodeTabs[t],
      );
      if (fallback) this._codeTab = fallback;
    }
    this.requestUpdate();
  }

  // ─── All-components dialog ───────────────────────────────────────────────

  /** @internal Open the all components dialog */
  openAllComponentsDialog() {
    this.allComponentsQuery = "";
    this.allComponentsDialogOpen = true;
    this.updateComplete.then(() => {
      this.renderRoot.querySelector<SlDialog>("#ww-all-components-dialog")?.show();
    });
  }

  // ─── Fullscreen ──────────────────────────────────────────────────────────

  /** @internal Whether the widget is in fullscreen mode */
  get isFullscreen() {
    return this.ownerDocument.fullscreenElement === this;
  }

  /** @internal Enters or leaves fullscreen */
  async _toggleFullscreen() {
    const document = this.ownerDocument;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await this.requestFullscreen();
    } finally {
      this.requestUpdate();
    }
  }

  // ─── Canvas reset ────────────────────────────────────────────────────────

  /** @internal Asks for confirmation, then removes all nodes of the current layout; students only with `allowDeleteInStudent` */
  async _confirmReset() {
    if (this.isStudentMode() && !this.allowDeleteInStudent) return;
    const confirmed = confirm(
      this.msg("This will remove all elements from the canvas. Continue?"),
    );
    if (confirmed) this._resetCanvas();
  }

  private _resetCanvas() {
    this.setActiveNodes([]);
    this.clearSelection();
    this.requestUpdate();
  }

  // ─── Private student drawer ───────────────────────────────────────────────

  /** @internal Closes the component settings drawer of student mode */
  _closeStudentDrawer() {
    this._studentDrawerOpen = false;
    this.requestUpdate();
  }

  private _maybeOpenStudentDrawerOnSelect() {
    if (this.isStudentMode() && this.showComponentSettingsInStudent) {
      this._studentDrawerOpen = true;
    }
  }

  // ─── State serialisation ─────────────────────────────────────────────────

  private _stateFields(): BuilderStateFields {
    return {
      visibleLayoutModes: this.visibleLayoutModes,
      visibleCodeTabs: this.visibleCodeTabs,
      showComponentSettingsInStudent: this.showComponentSettingsInStudent,
      layoutMode: this.layoutMode,
      freeformNodes: this.freeformNodes,
      orderedNodes: this.orderedNodes,
      showSidebarInStudent: this.showSidebarInStudent,
      allowDeleteInStudent: this.allowDeleteInStudent,
      showAddButton: this.showAddButton,
      showLayoutDropdown: this.showLayoutDropdown,
      showToolbarInStudent: this.showToolbarInStudent,
      showGrid: this.showGrid,
      gridSize: this.gridSize,
      flexSettings: this.flexSettings,
      gridSettings: this.gridSettings,
      canvasBackground: this.canvasBackground,
    };
  }

  private _serializeState(): string {
    return serializeBuilderState(this._stateFields());
  }

  private _applyState(serialized: string) {
    const parsed = parseBuilderState(serialized);
    if (!parsed) return;
    Object.assign(this, mergeParsedState(parsed, this._stateFields()));
    this.clearSelection();
  }

  // ─── Code export ──────────────────────────────────────────────────────────

  /** @internal The generated HTML, CSS and both combined, for the code panel and the exports */
  _generateExport() {
    return this.exporter.generateExport({
      layoutMode: this.layoutMode,
      nodes: this.activeNodes,
      flexSettings: this.flexSettings,
      gridSettings: this.gridSettings,
    });
  }

  private _onFsChange = () => {
    const isFullscreen = this.isFullscreen;
    if (this._wasFullscreen && !isFullscreen) this._codePanelOpen = false;
    this._wasFullscreen = isFullscreen;
    this.requestUpdate();
  };

  /** @internal Opens or closes the code panel */
  _toggleCodePanel = () => {
    this._codePanelOpen = !this._codePanelOpen;
    this.requestUpdate();
  };

  /** @internal Closes the code panel */
  _closeCodePanel = () => {
    const wasOpen = this._codePanelOpen;
    this._codePanelOpen = false;
    if (wasOpen) this.requestUpdate();
  };

  render() {
    return renderBuilder(this);
  }
}
