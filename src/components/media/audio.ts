import { html } from "lit";
import { mediaSettings } from "./media-settings";
import type { BuilderComponent } from "../builder-component";

const PLACEHOLDER_AUDIO =
  "https://interactive-examples.mdn.mozilla.net/media/cc0-audio/t-rex-roar.mp3";

export const AudioComponent: BuilderComponent = {
  type: "audio",
  label: (msg) => msg("Audio"),
  group: "media",

  defaultData: {
    src: PLACEHOLDER_AUDIO,
  },

  render(data) {
    const src = data?.src || PLACEHOLDER_AUDIO;

    return html`
      <style>
        .audio-wrap {
          display: inline-block;
          border: 1px solid #ccc;
          border-radius: 6px;
          padding: 0.5rem;
          background: white;
          width: 320px;
          user-select: none;
        }

        audio {
          width: 100%;
          display: block;
        }
      </style>

      <div class="audio-wrap">
        <audio src=${src} controls></audio>
      </div>
    `;
  },

  // Generic sidebar field
  bindings: (msg) => [
    {
      key: "src",
      label: msg("Audio URL"),
      kind: "attr",
      target: "audio",
      name: "src",
      placeholder: `https://… ${msg("or")} data:audio/…`,
    },
  ],

  settings: (ctx, msg) => mediaSettings(
    ctx, msg, "audio", msg("Audio"), msg("Upload Audio"), { src: PLACEHOLDER_AUDIO },
  ),
};
