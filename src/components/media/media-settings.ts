import type { MsgFn } from "@lit/localize";
import { checkFileSize } from "@webwriter/widget/messages/shared";
import { html } from "lit";
import { guard } from "lit/directives/guard.js";
import { ref } from "lit/directives/ref.js";
import type { ComponentSettingsCtx } from "../builder-component";

type MediaKind = "image" | "audio" | "video";
const maxPixels = 16_000_000;
// The sidebar and student drawer may both show the same component.
const pending = new WeakMap<object, symbol>();

function clearError(input: HTMLInputElement) {
  input.setCustomValidity("");
  input.removeAttribute("aria-invalid");
}

function readDataUrl(file: File) {
  return new Promise<string | null>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  });
}

function acceptsMedia(doc: Document, kind: MediaKind, src: string) {
  return new Promise<boolean>((resolve) => {
    if (kind === "image") {
      const image = doc.createElement("img");
      image.onerror = () => resolve(false);
      image.onload = () => {
        const pixels = image.naturalWidth * image.naturalHeight;
        resolve(pixels > 0 && pixels <= maxPixels);
      };
      image.src = src;
    } else {
      // Both audio and video can load in a video element. Check for an actual video track.
      const media = doc.createElement("video");
      media.preload = "metadata";
      media.onerror = () => resolve(false);
      media.onloadedmetadata = () => resolve((media.videoWidth > 0) === (kind === "video"));
      media.src = src;
    }
  });
}

export function mediaSettings(
  { data, setData }: ComponentSettingsCtx, msg: MsgFn, kind: MediaKind,
  title: string, label: string, placeholder: Record<string, unknown>,
) {
  // Keep the focused input in place, but drop pending reads on rebinding or removal.
  const bind = guard([data], () => ref(element => {
    if (element) clearError(element as HTMLInputElement);
    else pending.delete(data);
  }));

  const change = async (event: Event) => {
    const input = event.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    clearError(input);
    if (!file) return;
    input.value = "";
    const pick = Symbol();
    pending.set(data, pick);
    const current = () => input.isConnected && pending.get(data) === pick;
    const invalid = (message: string) => {
      if (!current()) return;
      input.setCustomValidity(message);
      input.setAttribute("aria-invalid", "true");
      input.reportValidity();
    };

    try {
      await checkFileSize(input, file, 8);
    } catch (error) {
      return invalid((error as Error).message);
    }
    if (!current()) return;
    const src = file.type.startsWith(kind + "/") && file.size ? await readDataUrl(file).catch(() => null) : null;
    if (!current()) return;
    if (!src || !await acceptsMedia(input.ownerDocument, kind, src)) {
      const expected = kind === "image" ? `${input.accept}, ≤ ${maxPixels / 1e6} MP` : input.accept;
      return invalid(`${msg("This file could not be read. Please try again or choose a different file.")} ${label} (${expected})`);
    }
    if (current()) setData({ src });
  };

  return html`
    <div style="margin-top: 1rem">
      <h2 style="margin-top: 0">${title}</h2>
      <label class="setting-row" style="display:block">
        <span style="display:block;font-size:var(--sl-input-label-font-size-medium);color:var(--sl-color-neutral-700);margin-bottom:0.25rem">
          ${label}
        </span>
        <input ${bind} type="file" accept=${kind + "/*"} @change=${change}
          style="display:block;width:100%;box-sizing:border-box" />
      </label>
      <div class="setting-row">
        <sl-button size="small" variant="default" @click=${() => {
          pending.delete(data);
          setData(placeholder);
        }}>${msg("Reset to placeholder")}</sl-button>
      </div>
    </div>
  `;
}
