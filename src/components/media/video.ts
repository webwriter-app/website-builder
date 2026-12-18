import { html } from "lit";
import { mediaSettings } from "./media-settings";
import type { BuilderComponent } from "../builder-component";

/**
 * Small default placeholder video (MDN demo, can be replaced later)
 */
const PLACEHOLDER_VIDEO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4";

export const VideoComponent: BuilderComponent = {
  type: "video",
  label: (msg) => msg("Video"),
  group: "media",

  defaultData: {
    src: PLACEHOLDER_VIDEO,
  },

  render(data) {
    const src = data?.src || PLACEHOLDER_VIDEO;
    const alt = data?.alt ?? "";
    const width = data?.width ?? "auto";
    const height = data?.height ?? "auto";
    const objectFit = data?.["object-fit"] ?? "contain";
    const opacity = data?.opacity ?? 1;
    const borderRadius = data?.["border-radius"] ?? "0";

    return html`
      <style>
        .resizable {
          display: inline-block;
          resize: both;
          overflow: hidden;
          border: 1px solid #ccc;
          min-width: 160px;
          min-height: 120px;
          width: 320px;
          height: 180px;
        }

        .resizable video {
          width: 100%;
          height: 100%;
          object-fit: contain;
          display: block;
          pointer-events: none;
        }
      </style>

      <div class="resizable">
        <video
          src=${src}
          controls
          alt=${alt}
          style="
          display: block;
          width: ${width};
          height: ${height};
          object-fit: contain;
          pointer-events: none;
          object-fit: ${objectFit};
          opacity: ${opacity};
          border-radius: ${borderRadius};
        "
        ></video>
      </div>
    `;
  },

  bindings: (msg) => [
    {
      key: "src",
      label: msg("Video URL"),
      kind: "attr",
      target: "video",
      name: "src",
      placeholder: `https://… ${msg("or")} data:video/…`,
    },
    {
      key: "alt",
      label: msg("Alt Text"),
      kind: "attr",
      target: "video",
      name: "alt",
      placeholder: msg("Describe the video (accessibility)"),
    },
    {
      key: "width",
      label: msg("Width"),
      kind: "style",
      target: "video",
      name: "width",
      placeholder: `${msg("e.g.")} 300px`,
    },
    {
      key: "height",
      label: msg("Height"),
      kind: "style",
      target: "video",
      name: "height",
      placeholder: `${msg("e.g.")} 200px`,
    },
    {
      key: "object-fit",
      label: msg("Object Fit"),
      kind: "style",
      target: "video",
      name: "object-fit",
      placeholder: `${msg("e.g.")} contain, cover, fill`,
    },
    {
      key: "opacity",
      label: msg("Opacity"),
      kind: "style",
      target: "video",
      name: "opacity",
      placeholder: `${msg("e.g.")} 0.5`,
    },
    {
      key: "border-radius",
      label: msg("Border Radius"),
      kind: "style",
      target: "video",
      name: "border-radius",
      placeholder: `${msg("e.g.")} 8px`,
    },
  ],

  settings: (ctx, msg) => mediaSettings(
    ctx, msg, "video", msg("Video"), msg("Upload Video"), { src: PLACEHOLDER_VIDEO },
  ),
};
