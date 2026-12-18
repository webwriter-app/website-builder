/// <reference types="mocha" />
import "mocha/mocha.js";
import { assert } from "chai";
import { getMochaConfig } from "@webwriter/build/test";
import "../src/widgets/webwriter-website-builder";
import { block, cleanup, data, frame, mount, setMode, stage, until } from "./helpers";
import { moveNodeInOrder } from "../src/model/layout";
import { iconButtonLabel } from "../src/model/types";
import validState from "./fixtures/website-builder.json";
import invalidState from "./fixtures/not-a-builder-file.json";

mocha.setup(getMochaConfig());

const keyEvent = (type: string, key: string) => new KeyboardEvent(type, { key, bubbles: true, composed: true, cancelable: true });

describe("<webwriter-website-builder>", function () {
  this.timeout(30000);
  afterEach(cleanup);

  describe("data block", function () {
    it("read mode applies the data block", async function () {
      const w = await mount(false);
      const expected = data(w).orderedNodes.length;
      await until(() => w.shadowRoot!.querySelector(".flex-root"), "the flex layout");
      assert.equal(w.layoutMode, "flex");
      assert.equal(w.shadowRoot!.querySelectorAll(".flex-root > .flow-item").length, expected, "top-level node count");
    });

    it("a change writes the block and keeps unknown keys, in edit mode", async function () {
      const w = await mount(true, s => s.replace('{"layoutMode"', '{"custom":{"keep":true},"layoutMode"'));
      const before = data(w).orderedNodes.length;
      assert.isTrue(data(w).custom?.keep === true, "the unknown key is in the block to begin with");
      w.selectNodeId(w.orderedNodes[0].id);
      w.deleteSelectedNode();
      await until(() => data(w).orderedNodes.length === before - 1, "the block to lose a node");
      assert.isTrue(data(w).custom?.keep === true, "the unknown key was lost");
      assert.equal(block(w).getAttribute("slot"), "data", "the block lost its slot");
      assert.equal(document.querySelectorAll("webwriter-website-builder > script").length, 1, "more than one block");
    });

    it("a change in read mode is written too", async function () {
      const w = await mount(false);
      w.updateNode(w.orderedNodes[0].id, { display: "inline" });
      await until(() => data(w).orderedNodes[0].display === "inline", "the block to follow");
    });

    it("an external change of the block is applied", async function () {
      const w = await mount(true);
      const next = { layoutMode: "freeform", freeformNodes: [
        { id: "a", type: "label", data: { content: "A" }, pos: { x: 10, y: 10 }, order: 0, display: "block" },
        { id: "b", type: "label", data: { content: "B" }, pos: { x: 40, y: 40 }, order: 1, display: "block" }], orderedNodes: [] };
      block(w).textContent = JSON.stringify(next);
      await until(() => w.shadowRoot!.querySelectorAll(".freeform-root > .builder-element").length === 2, "two freeform nodes");
      assert.equal(w.layoutMode, "freeform");
      // The applied state is not written back as a change of its own.
      const text = block(w).textContent;
      await w.updateComplete; await frame(); await frame();
      assert.equal(block(w).textContent, text, "the block was rewritten after it was applied");
    });

    it("removing the block restores the default state", async function () {
      const w = await mount(true);
      block(w).remove();
      await until(() => w.shadowRoot!.querySelector(".drop-zone"), "the empty canvas");
      assert.equal(w.layoutMode, "freeform");
    });

    it("a legacy block with nodes is read", async function () {
      const w = await mount(false, s => s.replace(/"orderedNodes":/, '"nodes":'));
      await until(() => w.shadowRoot!.querySelector(".flex-root > .flow-item"), "legacy nodes rendered");
    });
  });

  describe("modes", function () {
    it("edit mode shows the settings dialog and follows a mode change", async function () {
      const w = await mount(false);
      assert.isNotOk(w.shadowRoot!.querySelector("#builder-settings"), "dialog in read mode");
      assert.isTrue(w.isStudentMode() && !w.isAuthorMode(), "read mode answers");
      setMode(w, true);
      await until(() => w.shadowRoot!.querySelector("#builder-settings"), "the dialog after the switch");
      assert.isTrue(w.isAuthorMode() && !w.isStudentMode(), "edit mode answers");
      setMode(w, false);
      await until(() => !w.shadowRoot!.querySelector("#builder-settings"), "the dialog to go");
    });

    it("student mode keeps delete blocked, author mode may delete", async function () {
      const w = await mount(false);
      const press = () => w.shadowRoot!.querySelector(".layout")!.dispatchEvent(keyEvent("keydown", "Delete"));
      w.selectNodeId(w.orderedNodes[0].id);
      const n = w.orderedNodes.length;
      press();
      assert.equal(w.orderedNodes.length, n, "deleted in student mode");
      setMode(w, true);
      await until(() => w.isAuthorMode(), "edit mode");
      press();
      assert.equal(w.orderedNodes.length, n - 1, "not deleted in author mode");
    });

    it("the student sidebar resets the canvas only when students may delete", async function () {
      const w = await mount(false, s => s.replace('{"layoutMode"', '{"showSidebarInStudent":true,"layoutMode"'));
      const reset = () => [...w.shadowRoot!.querySelectorAll(".settings sl-button")].find(b => /Reset Canvas/.test(b.textContent ?? ""));
      await until(() => w.shadowRoot!.querySelector(".settings"), "the student sidebar");
      assert.isNotOk(reset(), "Reset Canvas although students may not delete");
      const n = w.orderedNodes.length;
      const original = window.confirm;
      window.confirm = () => true;
      try {
        await w._confirmReset();
        assert.equal(w.orderedNodes.length, n, "reset in student mode");
        w.allowDeleteInStudent = true;
        await until(() => reset(), "Reset Canvas once students may delete");
        await w._confirmReset();
        assert.equal(w.orderedNodes.length, 0, "not reset although students may delete");
      } finally {
        window.confirm = original;
      }
    });

    it("grid layout shows the page grid settings, in the settings dialog and the student sidebar", async function () {
      const w = await mount(true, s => s.replace('{"layoutMode":"flex"', '{"showSidebarInStudent":true,"layoutMode":"grid"'));
      const columns = () => [...w.shadowRoot!.querySelectorAll(".settings code")].some(c => c.textContent === "grid-template-columns");
      await until(() => w.shadowRoot!.querySelector("#builder-settings .settings"), "the settings dialog");
      assert.equal(w.layoutMode, "grid");
      assert.isTrue(columns(), "no grid settings for the author");
      setMode(w, false);
      await until(() => !w.shadowRoot!.querySelector("#builder-settings") && w.shadowRoot!.querySelector(".settings"), "the student sidebar");
      assert.isTrue(columns(), "no grid settings in the student sidebar");
    });
  });

  describe("keyboard", function () {
    it("keys reach the widget only from inside, and stop with its removal", async function () {
      const w = await mount(false);
      const layout = w.shadowRoot!.querySelector(".layout")!;
      const key = (type: string, k: string, target: EventTarget = layout) => target.dispatchEvent(keyEvent(type, k));
      w.selectNodeId(w.orderedNodes[0].id);
      key("keydown", "g"); await w.updateComplete;
      assert.isOk(w.shadowRoot!.querySelector(".grid-overlay"), "grid overlay while G is held");
      key("keyup", "g"); await w.updateComplete;
      assert.isNotOk(w.shadowRoot!.querySelector(".grid-overlay"), "grid overlay after G is released");
      key("keydown", "Escape");
      assert.isNotOk(w.selectedNodeId, "Escape clears the selection");
      w.selectNodeId(w.orderedNodes[0].id);
      key("keydown", "Escape", document.body);
      assert.isOk(w.selectedNodeId, "a key from the page leaves the widget alone");
      w.remove();
      key("keydown", "g", document.body); await w.updateComplete;
      assert.isNotOk(w.gridKeyPressed, "no key after the widget left the document");
    });
  });

  describe("keyboard and pointer input", function () {
    const nodes = (w: Element) => [...w.shadowRoot!.querySelectorAll<HTMLElement>(".flex-root > .flow-item")];
    const labels = async (w: any) => {
      const list = ["A", "B", "C"].map((t, i) => ({ id: "n" + i, type: "label", data: { content: t }, order: i, display: "block" }));
      block(w).textContent = JSON.stringify({ layoutMode: "flex", freeformNodes: [], orderedNodes: list });
      await until(() => nodes(w).length === 3, "three nodes");
    };

    it("placed elements are tab stops with a name, and Enter selects them", async function () {
      const w = await mount(false);
      await labels(w);
      const first = nodes(w)[0];
      assert.equal(first.getAttribute("tabindex"), "0", "tab stop");
      assert.isAbove(first.getAttribute("aria-label")!.length, 0, "accessible name");
      first.dispatchEvent(keyEvent("keydown", "Enter"));
      assert.equal(w.selectedNodeId, first.dataset.nodeId, "Enter selects");
      await w.updateComplete;
      assert.equal(first.getAttribute("aria-current"), "true");
      w.clearSelection();
      first.dispatchEvent(keyEvent("keydown", " "));
      assert.equal(w.selectedNodeId, first.dataset.nodeId, "Space selects");
    });

    it("Alt with an arrow key moves the selection one place in ordered layouts", async function () {
      const w = await mount(false);
      await labels(w);
      const ids = () => nodes(w).map(n => n.dataset.nodeId);
      const before = ids();
      assert.isAbove(before.length, 1);
      w.selectNodeId(before[0]!);
      const press = (key: string, alt = true) => w.shadowRoot!.querySelector(".layout")!.dispatchEvent(
        new KeyboardEvent("keydown", { key, altKey: alt, bubbles: true, composed: true, cancelable: true }));
      press("ArrowDown"); await w.updateComplete;
      assert.deepEqual(ids().slice(0, 2), [before[1], before[0]], "moved later");
      press("ArrowUp"); await w.updateComplete;
      assert.deepEqual(ids(), before, "moved earlier again");
      press("ArrowUp"); await w.updateComplete;
      assert.deepEqual(ids(), before, "the first node stays first");
    });

    it("moveNodeInOrder reaches nested lists and refuses the ends", function () {
      const leaf = (id: string, order: number) => ({ id, type: "label", data: {}, order });
      const tree = [{ ...leaf("c", 0), isContainer: true, children: [leaf("x", 0), leaf("y", 1)] }, leaf("z", 1)];
      const next = moveNodeInOrder(tree, "x", 1)!;
      assert.equal(next[0].children!.find(n => n.id === "x")!.order, 1);
      assert.isNull(moveNodeInOrder(tree, "y", 1), "last stays last");
      assert.isNull(moveNodeInOrder(tree, "missing", 1));
    });

    it("a touch pointer selects an element, and Escape closes the add menu first", async function () {
      const w = await mount(false);
      await labels(w);
      const target = nodes(w)[1];
      target.dispatchEvent(new PointerEvent("pointerdown", { pointerType: "touch", pointerId: 7, isPrimary: true, bubbles: true, composed: true, clientX: 20, clientY: 20 }));
      window.dispatchEvent(new PointerEvent("pointerup", { pointerType: "touch", pointerId: 7, bubbles: true }));
      assert.equal(w.selectedNodeId, target.dataset.nodeId, "touch selects");
      w.toolbarOpen = true;
      await w.updateComplete;
      w.shadowRoot!.querySelector(".layout")!.dispatchEvent(keyEvent("keydown", "Escape"));
      assert.isFalse(w.toolbarOpen, "menu closed");
      assert.equal(w.selectedNodeId, target.dataset.nodeId, "selection stays");
    });
  });

  describe("flow layout", function () {
    const node = (w: Element, id: string) => w.shadowRoot!.querySelector<HTMLElement>(`[data-node-id="${id}"]`)!;
    // Three inline links, in a flow container or at the top level, and a block after them
    const showFlow = async (w: any, inContainer: boolean) => {
      const links = ["A", "B", "C"].map((label, i) => ({ id: "l" + i, type: "link", data: { label, href: "#" }, order: i, display: "inline" }));
      const after = { id: "p", type: "paragraph", data: { content: "Below" }, display: "block" };
      const orderedNodes = inContainer
        ? [{ id: "c", type: "container", data: {}, isContainer: true, containerLayout: "flow", children: links, order: 0, display: "block" }, { ...after, order: 1 }]
        : [...links, { ...after, order: 3 }];
      block(w).textContent = JSON.stringify({ layoutMode: "flow", freeformNodes: [], orderedNodes });
      await until(() => node(w, "l2") && node(w, "p"), "the flow nodes");
      await w.updateComplete;
    };

    for (const inContainer of [false, true]) {
      it(`inline nodes share a line${inContainer ? " in a flow container" : ""}, as in the generated CSS`, async function () {
        const w = await mount(false);
        await showFlow(w, inContainer);
        const [a, b, c, p] = ["l0", "l1", "l2", "p"].map(id => node(w, id).getBoundingClientRect());
        assert.closeTo(b.top, a.top, 1, "B on the line of A");
        assert.closeTo(c.top, a.top, 1, "C on the line of A");
        assert.isAtLeast(b.left, a.right - 1, "B after A");
        assert.isAtLeast(c.left, b.right - 1, "C after B");
        assert.isAtLeast(p.top, a.bottom - 1, "the block starts below the line");
      });
    }

    // Presses a node in its middle and moves the pointer to x, y over a few frames; returns the release
    const dragTo = async (w: Element, id: string, x: number, y: number) => {
      const r = node(w, id).getBoundingClientRect();
      const startX = r.left + r.width / 2, startY = r.top + r.height / 2;
      const pointer = (type: string, px: number, py: number) => new PointerEvent(type, { pointerType: "mouse", pointerId: 5, isPrimary: true, button: 0, buttons: 1, bubbles: true, composed: true, clientX: px, clientY: py });
      node(w, id).dispatchEvent(pointer("pointerdown", startX, startY));
      for (let i = 1; i <= 6; i++) { window.dispatchEvent(pointer("pointermove", startX + (x - startX) * i / 6, startY + (y - startY) * i / 6)); await frame(); await frame(); }
      return () => window.dispatchEvent(pointer("pointerup", x, y));
    };
    const order = (w: Element) => data(w).orderedNodes.slice().sort((m: any, n: any) => m.order - n.order).map((n: any) => n.id);

    it("dragging an inline node along its line moves it within the line", async function () {
      const w = await mount(true);
      await showFlow(w, false);
      const from = node(w, "l2").getBoundingClientRect(), to = node(w, "l0").getBoundingClientRect();
      const release = await dragTo(w, "l2", to.left + 2, from.top + from.height / 2);
      const placeholder = w.shadowRoot!.querySelector<HTMLElement>(".drag-placeholder");
      assert.isOk(placeholder, "a placeholder while dragging");
      assert.closeTo(placeholder!.getBoundingClientRect().top, to.top, 1, "the placeholder stays on the line");
      release();
      await until(() => order(w)[0] === "l2", "C to move first");
      assert.deepEqual(order(w), ["l2", "l0", "l1", "p"]);
    });

    it("on a line of mixed heights, dragging counts the whole height of the line", async function () {
      const w = await mount(true);
      const inline = (id: string, type: string, data: object, order: number) => ({ id, type, data, order, display: "inline" });
      block(w).textContent = JSON.stringify({ layoutMode: "flow", freeformNodes: [], orderedNodes: [
        inline("b", "button", { label: "Go" }, 0), inline("l0", "link", { label: "A", href: "#" }, 1), inline("l1", "link", { label: "B", href: "#" }, 2),
        inline("t", "h1", { content: "Tall" }, 3), { id: "p", type: "paragraph", data: { content: "Below" }, order: 4, display: "block" }] });
      await until(() => node(w, "t") && node(w, "p"), "the flow nodes");
      await w.updateComplete;
      const t = node(w, "t").getBoundingClientRect(), l1 = node(w, "l1").getBoundingClientRect();
      assert.isBelow(t.top, l1.top - 5, "the heading is taller than the links");
      // At the end of the line, above the links
      (await dragTo(w, "l1", t.right - 3, t.top + 3))();
      await until(() => order(w)[3] === "l1", "B to move to the end of the line");
      assert.deepEqual(order(w), ["b", "l0", "t", "l1", "p"]);
    });

    it("dragging along a line follows a right-to-left document", async function () {
      stage.dir = "rtl";
      const w = await mount(true);
      await showFlow(w, false);
      const a = node(w, "l0").getBoundingClientRect(), c = node(w, "l2").getBoundingClientRect();
      assert.isBelow(c.left, a.left, "the line runs from right to left");
      (await dragTo(w, "l2", a.right - 2, a.top + a.height / 2))();
      await until(() => order(w)[0] === "l2", "C to move first");
      assert.deepEqual(order(w), ["l2", "l0", "l1", "p"]);
    });
  });

  describe("media uploads", function () {
    const image = (size: number) => new File([
      `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}"></svg>`,
    ], "picture.svg", { type: "image/svg+xml" });

    async function picker(type: string) {
      const w = await mount(true);
      w.setActiveNodes(["first", "second"].map((id, order) => ({
        id, type, order, data: { src: "data:,original", alt: "Preserved" },
      })));
      w.selectNodeId("first");
      await w.updateComplete;
      const input = w.shadowRoot!.querySelector<HTMLInputElement>('input[type="file"]')!;
      input.addEventListener("invalid", event => event.preventDefault());
      const choose = (file: File) => {
        const files = new DataTransfer();
        files.items.add(file);
        input.files = files.files;
        input.dispatchEvent(new Event("change", { bubbles: true }));
      };
      return { w, input, choose };
    }

    for (const kind of ["image", "audio", "video"]) {
      it(`labels the ${kind} picker and rejects oversized or mislabeled files without changing the source`, async function () {
        const { w, input, choose } = await picker(kind);
        assert.equal(input.accept, kind + "/*");
        assert.match(input.labels![0].textContent!.trim(), new RegExp("Upload " + kind, "i"));
        const type = { type: kind + "/" + (kind === "image" ? "png" : "mp4") };
        const oversize = new File(["small"], "too-large", type);
        Object.defineProperty(oversize, "size", { value: 8 * 1024 * 1024 + 1 });
        const read = FileReader.prototype.readAsDataURL;
        let reads = 0;
        FileReader.prototype.readAsDataURL = function (file) { reads++; read.call(this, file); };
        try {
          choose(oversize);
          await until(() => input.validationMessage.includes("8 MiB"), "the size limit");
          assert.equal(reads, 0);
        } finally { FileReader.prototype.readAsDataURL = read; }
        choose(new File(["not media"], "bad", type));
        await until(() => input.validity.customError, "content error");
        assert.include(input.validationMessage, input.accept);
        assert.equal(w.activeNodes[0].data.src, "data:,original");
      });
    }

    it("checks image pixels and recovers after a rejected selection", async function () {
      const { w, input, choose } = await picker("image");
      choose(image(4001));
      await until(() => input.validationMessage.includes("16 MP"), "the pixel limit");
      assert.equal(w.activeNodes[0].data.src, "data:,original");
      choose(image(2));
      assert.isTrue(input.validity.valid);
      await until(() => String(data(w).orderedNodes[0].data.src).startsWith("data:image/svg+xml"), "embedded image");
      assert.equal(w.activeNodes[0].data.alt, "Preserved");
      assert.isTrue(input.isConnected, "preserve keyboard focus by keeping the same control");
      assert.equal(input.value, "");
    });

    it("ignores an earlier image read after a new pick or a selection change", async function () {
      const { w, input, choose } = await picker("image");
      const read = FileReader.prototype.readAsDataURL;
      const pending: (() => Promise<void>)[] = [];
      FileReader.prototype.readAsDataURL = function (file) {
        pending.push(() => new Promise(resolve => {
          this.addEventListener("loadend", () => resolve());
          read.call(this, file);
        }));
      };
      try {
        choose(image(1));
        await until(() => pending.length === 1, "first read");
        choose(image(2));
        await until(() => pending.length === 2, "second read");
        await pending[0]();
        await frame();
        assert.equal(w.activeNodes[0].data.src, "data:,original");
        w.selectNodeId("second");
        await w.updateComplete;
        await pending[1]();
        await frame();
        choose(image(3));
        await until(() => pending.length === 3, "third read");
        w.remove();
        assert.isFalse(input.isConnected);
        stage.append(w);
        await w.updateComplete;
        await pending[2]();
        await frame();
        assert.isTrue(w.activeNodes.every(node => node.data.src === "data:,original"));
      } finally { FileReader.prototype.readAsDataURL = read; }
    });
  });

  describe("presentation", function () {
    it("follows the document theme", async function () {
      stage.style.cssText = "--ww-text-color: rgb(10, 20, 30); --ww-font-family: Georgia, serif; --ww-theme-accent-1: rgb(200, 50, 60)";
      const w = await mount(false);
      const cs = getComputedStyle(w);
      assert.equal(cs.color, "rgb(10, 20, 30)");
      assert.match(cs.fontFamily, /Georgia/);
      w.selectNodeId(w.orderedNodes[0].id);
      await w.updateComplete;
      const selected = w.shadowRoot!.querySelector<HTMLElement>(".builder-element.selected")!;
      assert.equal(getComputedStyle(selected).outlineColor, "rgb(200, 50, 60)", "selection ring uses the accent");
      w.toolbarOpen = false; await w.updateComplete;
      const toggle = w.shadowRoot!.querySelector<HTMLElement>(".toolbar-toggle")!;
      assert.equal(getComputedStyle(toggle).backgroundColor, "rgb(200, 50, 60)", "toolbar uses the accent");
      stage.style.cssText = "";
    });

    it("keeps the starter page clear of the toolbars at 300 pixels", async function () {
      stage.style.width = "300px";
      try {
        const w = await mount(true);
        const root = w.shadowRoot!;
        const box = (selector: string) => root.querySelector(selector)!.getBoundingClientRect();
        const page = root.querySelector<HTMLElement>(".flex-root")!;
        assert.isAtMost(page.scrollWidth, page.clientWidth + 1);
        assert.isAtMost(box(".floating-toolbar-wrap").bottom, box(".flex-root").top);
        assert.isAtLeast(box(".view-controls").top, box(".flex-root").bottom);
        for (const control of root.querySelectorAll(".btn-wrap, .link-wrap, .layout-dropdown-btn, .toolbar-toggle")) {
          const { width, height } = control.getBoundingClientRect();
          assert.isAtLeast(Math.min(width, height), 24);
        }
      } finally {
        stage.style.width = "";
      }
    });

    it("keeps wide authored content reachable by scrolling the page", async function () {
      const w = await mount(false);
      const width = w.clientWidth + 200;
      const paragraph = { id: "wide", type: "paragraph", order: 0, data: { content: "Body", width: width + "px" } };
      block(w).textContent = JSON.stringify({ layoutMode: "flow", orderedNodes: [paragraph] });
      const page = await until(() => w.shadowRoot!.querySelector(".flow-root"), "a page with a fixed-width paragraph");
      assert.isAtLeast(page.scrollWidth, width);
      assert.isAtMost(w.scrollWidth, w.clientWidth + 1);
    });

    it("names icon-only controls and supplies text in the icon-free HTML export", async function () {
      const w = await mount(false);
      const icons = ["geo-alt", "gear", "skip-start-fill", "play-circle-fill", "skip-end-fill", "volume-up-fill", "cloud-sun"];
      const labels = ["Location", "Settings", "Previous track", "Play", "Next track", "Volume", "cloud sun"];
      const orderedNodes = icons.map((icon, order) => ({
        id: "b" + order, type: "button", order, data: { icon, label: "", borderless: true },
      }));
      orderedNodes.push({ id: "text", type: "button", order: icons.length, data: { icon: "gear", label: "My choices", borderless: false } });
      const state = JSON.stringify({ layoutMode: "flow", orderedNodes });
      block(w).textContent = state;
      await until(() => w.shadowRoot!.querySelector('[data-node-id="text"]'), "the named button");
      const buttons = [...w.shadowRoot!.querySelectorAll<HTMLButtonElement>(".btn-wrap")];
      assert.deepEqual(buttons.slice(0, -1).map(b => b.getAttribute("aria-label")), labels);
      assert.isFalse(buttons.at(-1)!.hasAttribute("aria-label"), "use the visible label");
      for (const button of buttons.slice(0, icons.length)) {
        const icon = button.querySelector("sl-icon") as HTMLElement & { src: string };
        await until(() => icon.src?.startsWith("data:image/svg+xml"), "a bundled icon");
        await until(() => icon.shadowRoot?.querySelector("svg"), "offline icon is displayed");
      }
      const file = w.exportHtml();
      const doc = new DOMParser().parseFromString(await file.text(), "text/html");
      assert.deepEqual([...doc.querySelectorAll("button")].map(b => b.textContent), [...labels, "My choices"]);
      assert.equal(block(w).textContent, state, "rendering leaves authored icons and labels intact");
    });

    it("keeps the host within 300 and 2100 pixels and exposes parts", async function () {
      const w = await mount(false);
      stage.style.width = "200px";
      assert.isAtLeast(w.getBoundingClientRect().width, 300, "minimum width");
      stage.style.width = "3000px";
      assert.isAtMost(w.getBoundingClientRect().width, 2102, "maximum width");
      stage.style.width = "";
      assert.isOk(w.shadowRoot!.querySelector(".canvas[part~=canvas]"), "canvas part");
    });

    it("an empty canvas has a print note", async function () {
      const w = await mount(false);
      block(w).textContent = JSON.stringify({ layoutMode: "flex", freeformNodes: [], orderedNodes: [] });
      await until(() => w.shadowRoot!.querySelector(".drop-zone"), "the empty canvas");
      assert.isOk(w.shadowRoot!.querySelector(".print-note"));
      assert.equal(getComputedStyle(w.shadowRoot!.querySelector(".print-note")!).display, "none", "hidden on screen");
    });
  });

  describe("localization", function () {
    it("the language follows lang, for the widget and for the icon picker", async function () {
      const w = await mount(true);
      const hint = () => w.shadowRoot!.querySelector("#builder-settings kbd")?.parentElement?.textContent ?? "";
      assert.match(hint(), /Hold/, "English first");
      const picker = document.createElement("ww-icon-picker", { customElementRegistry: (w as any).registry }) as any;
      w.shadowRoot!.querySelector(".layout")!.append(picker);
      await picker.updateComplete;
      const label = () => picker.shadowRoot.querySelector("sl-button, button")?.textContent.trim() ?? "";
      const english = label();
      assert.isAbove(english.length, 0, "picker has a label");
      let events = 0; w.addEventListener("optionschange", () => events++);
      w.setAttribute("lang", "de");
      await until(() => /gedrückt halten/.test(hint()), "German hint");
      await until(() => label() !== english, "German picker label");
      assert.isAbove(events, 0, "no optionschange after the language change");
      assert.equal(w.localize.getLocale(), "de");
      assert.equal(iconButtonLabel("skip-start-fill", w.msg), "Vorheriger Titel");
      assert.equal(iconButtonLabel("play-circle-fill", w.msg), "Wiedergabe");
      w.setAttribute("lang", "en");
      await until(() => /Hold/.test(hint()), "English again");
      await until(() => label() === english, "English picker label");
    });

    it("inherited lang from an ancestor is used", async function () {
      stage.setAttribute("lang", "de");
      const w = await mount(true);
      await until(() => /gedrückt halten/.test(w.shadowRoot!.querySelector("#builder-settings kbd")?.parentElement?.textContent ?? ""), "German from the ancestor");
    });
  });

  describe("conversions and signals", function () {
    const asFile = (value: unknown) => new File([JSON.stringify(value)], "state.json", { type: "application/json" });

    it("declares the formats it implements", async function () {
      const w = await mount(false) as any;
      for (const key of ["importJson", "exportJson", "exportHtml"]) {
        assert.property(w.options, key);
        assert.isFunction(w[key], key);
      }
    });

    it("exports the page as an HTML document", async function () {
      const w = await mount(false) as any;
      const file: File = await w.exportHtml();
      assert.equal(file.type, "text/html");
      assert.match(file.name, /\.html$/);
      const text = await file.text();
      assert.include(text, "<!doctype html>");
      assert.include(text, "page--flex");
      assert.include(text, "<style>");
    });

    it("imports a valid file only when the apply function runs", async function () {
      const w = await mount(true) as any;
      const before = w.orderedNodes.length;
      const apply = await w.importJson([asFile(validState)]);
      assert.equal(w.orderedNodes.length, before, "changed before apply");
      apply();
      assert.equal(w.layoutMode, "flow");
      assert.equal(w.orderedNodes.length, 2);
      assert.equal(w.canvasBackground, "#ffeedd");
      await until(() => data(w).orderedNodes.length === 2, "the block to follow the import");
    });

    it("refuses a file that is not a builder file", async function () {
      const w = await mount(true) as any;
      const before = w.orderedNodes.length;
      for (const bad of [invalidState, [1, 2], { orderedNodes: [{ id: 3 }] }]) {
        let message = "";
        try { await w.importJson([asFile(bad)]); } catch (error) { message = (error as Error).message; }
        assert.isAbove(message.length, 0, JSON.stringify(bad));
      }
      let text = "";
      try { await w.importJson([new File(["{nope"], "x.json")]); } catch (error) { text = (error as Error).message; }
      assert.isAbove(text.length, 0, "invalid JSON");
      assert.equal(w.orderedNodes.length, before, "the widget changed");
    });

    it("export then import gives the same state", async function () {
      const w = await mount(true) as any;
      const file: File = await w.exportJson();
      assert.equal(file.type, "application/json");
      const exported = await file.text();
      const state = JSON.parse(exported);
      const apply = await w.importJson([file]);
      w.setActiveNodes([]);
      w.layoutMode = "grid";
      apply();
      assert.deepEqual(JSON.parse(w._serializeState()), state);
    });

    it("publishes the generated markup as a signal", async function () {
      const w = await mount(true) as any;
      assert.hasAllKeys(w.signals, ["html"]);
      assert.equal(w.signals.html.shape, "string");
      await until(() => w.signals.html.signal.get().includes("page--flex"), "the html signal");
      assert.isString(w.signals.html.signal.get());
      assert.strictEqual(w.signals.html.signal, w.signals.html.signal, "stable instance");
      w.setActiveNodes([]);
      await until(() => !w.signals.html.signal.get().includes('class="el"'), "the signal to follow a change");
    });

    it("the html signal is empty while disconnected and returns on reconnect", async function () {
      const w = await mount(true) as any;
      const signal = w.signals.html.signal;
      await until(() => signal.get().includes("page--flex"), "the html signal");
      const parent = w.parentElement as HTMLElement;
      w.remove();
      assert.equal(signal.get(), "");
      parent.append(w);
      await until(() => signal.get().includes("page--flex"), "the signal after reconnecting");
      assert.strictEqual(w.signals.html.signal, signal, "stable instance");
    });

    it("exports the page with the language of the host", async function () {
      stage.setAttribute("lang", "de");
      const w = await mount(false) as any;
      const text = await (await w.exportHtml()).text();
      assert.include(text, '<html lang="de">');
    });
  });
});

mocha.run();
