import { until } from "lit/directives/until.js";

// Only the icon picker and documents containing icons need this bundle. Resolving
// from the generated module keeps authored names out of URLs and the global icon registry.
const urls = new Map<string, Promise<string>>();

export function iconSource(name: unknown) {
  if (typeof name !== "string" || !/^[a-z0-9-]+$/.test(name)) return "";
  let url = urls.get(name);
  if (!url) {
    url = import("../assets/shoelace-icons").then(({ icons }) =>
      Object.hasOwn(icons, name) ? "data:image/svg+xml," + encodeURIComponent(icons[name]) : ""
    );
    urls.set(name, url);
  }
  return until(url, "");
}
