<!-- webwriter:metadata:start -->
# Website Builder (`@webwriter/website-builder@2.3.0`)
[License: MIT](LICENSE) · Version 2.3.0 · `npm install @webwriter/website-builder`

Build and explore static websites with different layouts.
<!-- webwriter:metadata:end -->

<!-- webwriter:manual:start -->
Students see how a web page is put together: they place components on a canvas, switch between four CSS layouts and read the generated HTML and CSS in the code panel. Use it for lessons on page structure and CSS layout (normal flow, flexbox, grid, absolute positioning), or give students a page to rebuild, rearrange or complete. It is not a general HTML editor: only the component types of the data block schema exist, and there is no custom HTML or CSS.

### Writing a page
The schema of the data block describes every key. In short:

- Fill only the node list of `layoutMode`: `freeformNodes` (each node with `pos`) for freeform, `orderedNodes` (each node with `order`) for the other layouts.
- Build rows, columns and cards from nested containers. Nodes sit side by side in a flex container with `"direction":"row"`, or, in flow layout, as `"display":"inline"` nodes.
- The `…InStudent` keys, `visibleLayoutModes` and `visibleCodeTabs` decide what students may do. Students change `flexSettings` and `gridSettings` only with `showSidebarInStudent`, so set them for each layout students can switch to, such as `"wrap":"wrap"` to keep a flex row on the canvas.
- The canvas is often only about 700px wide. Give text no `width` or `height`, so that it wraps in the space it gets.

### Using it
Tab reaches each placed element, Enter or Space selects it (Shift adds to the selection) and Enter opens a selected container. Arrow keys nudge by one pixel in freeform layout, Alt with an arrow key moves one place in the other layouts, Delete removes, Escape closes menus, leaves a container or clears the selection. Hold G for the grid, T to hide the toolbar, A to use the elements (follow links, play audio, type in a textarea). Shift while dragging in freeform layout snaps to the grid. Touch devices get a bar for delete, grid and interact. In print, the controls are hidden and the canvas prints as it is.

The page exports as a standalone HTML document, and the whole state as `.json`, which imports again without loss. HTML cannot be imported.

### Limitations
Changes students make are written back to the data block; text typed into a textarea is not saved. The HTML export is simplified: it leaves out heading, paragraph and label fonts, the canvas background, image and video styling other than image width and height, divider sizes, and button and link icons. Icons only show where Shoelace is loaded, and media needs a public URL. Give headings a `font-size`: without one, the canvas draws every level at 2em and the export at the browser's size.
<!-- webwriter:manual:end -->

<!-- webwriter:reference:start -->
## Usage
Each widget is a custom element with a script and a stylesheet. From a CDN:

```html
<link href="https://cdn.jsdelivr.net/npm/@webwriter/website-builder/dist/widgets/webwriter-website-builder.css" rel="stylesheet">
<script type="module" src="https://cdn.jsdelivr.net/npm/@webwriter/website-builder/dist/widgets/webwriter-website-builder.js"></script>
<webwriter-website-builder></webwriter-website-builder>
```

With a bundler, run `npm install @webwriter/website-builder` and import `@webwriter/website-builder/widgets/webwriter-website-builder.js`.

## `WebwriterWebsiteBuilder` (`<webwriter-website-builder>`)

A canvas for lessons on how web pages are laid out: students place headings, text, images,
media, icons, buttons, links and nested containers, switch between four CSS layouts (freeform
with absolute positions, flow, flex, grid) and read the HTML and CSS the page generates. Use
it to let students build, rearrange or complete a page; it is not a general HTML editor.
The page and what students may change are one JSON data block,
`<script type="application/json" slot="data">`, the widget's only child. Without it the
canvas starts empty in freeform layout.

**Data block:** The page: its layout, the placed nodes, and what students may do.

<details>
<summary>JSON Schema</summary>

```json
{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "$id": "https://cdn.jsdelivr.net/npm/@webwriter/website-builder@2/schemas/builder-state.schema.json",
  "title": "Website builder state",
  "description": "Everything a <webwriter-website-builder> shows: the page layout, the placed nodes and what students may do. Every key is optional and a missing key takes its default. Unknown keys of nodes are kept; unknown top-level keys are dropped when the widget saves.",
  "type": "object",
  "properties": {
    "layoutMode": {
      "description": "How the page arranges its top-level nodes: \"freeform\" places each node at its pos (absolute positioning), \"flow\" is normal document flow, \"flex\" and \"grid\" use flexSettings or gridSettings. Freeform shows freeformNodes, the others show orderedNodes.",
      "enum": [
        "freeform",
        "flow",
        "flex",
        "grid"
      ],
      "default": "freeform"
    },
    "freeformNodes": {
      "description": "The nodes of freeform layout, each with pos. Switching to freeform converts orderedNodes when this list is empty.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/node"
      },
      "default": []
    },
    "orderedNodes": {
      "description": "The nodes of flow, flex and grid layout, sorted by order. Switching from freeform converts freeformNodes when this list is empty.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/node"
      },
      "default": []
    },
    "nodes": {
      "description": "Legacy name of orderedNodes, read only when orderedNodes is missing.",
      "type": "array",
      "items": {
        "$ref": "#/$defs/node"
      },
      "deprecated": true
    },
    "flexSettings": {
      "description": "The page's flex layout, used when layoutMode is \"flex\". Missing keys take their defaults.",
      "$ref": "#/$defs/flexSettings"
    },
    "gridSettings": {
      "description": "The page's grid layout, used when layoutMode is \"grid\". Missing keys take their defaults.",
      "$ref": "#/$defs/gridSettings"
    },
    "canvasBackground": {
      "description": "CSS color of the canvas, such as \"#121212\". The color picker shows only #rrggbb values. Not in the HTML export.",
      "type": "string",
      "default": "#ffffff"
    },
    "showGrid": {
      "description": "Shows the grid overlay all the time, not only while G is held.",
      "type": "boolean",
      "default": false
    },
    "gridSize": {
      "description": "Spacing of the grid overlay and of Shift-snapping in freeform layout, in pixels.",
      "type": "number",
      "exclusiveMinimum": 0,
      "default": 20
    },
    "visibleLayoutModes": {
      "description": "The layouts the layout menu offers, to the author too. A missing or false key hides that layout; keep the key of layoutMode true.",
      "type": "object",
      "properties": {
        "freeform": {
          "type": "boolean",
          "description": "Offer freeform layout."
        },
        "flow": {
          "type": "boolean",
          "description": "Offer flow layout."
        },
        "flex": {
          "type": "boolean",
          "description": "Offer flex layout."
        },
        "grid": {
          "type": "boolean",
          "description": "Offer grid layout."
        }
      },
      "default": {
        "freeform": true,
        "flow": true,
        "flex": true,
        "grid": true
      }
    },
    "visibleCodeTabs": {
      "description": "The tabs of the code panel. A missing or false key hides that tab. Keep html true: the panel opens on the HTML even when its tab is hidden. The HTML carries each node's own styles (colors, fonts, sizes) as style attributes; the CSS holds the page and container layout.",
      "type": "object",
      "properties": {
        "combined": {
          "type": "boolean",
          "description": "The HTML followed by the CSS."
        },
        "html": {
          "type": "boolean",
          "description": "The generated HTML."
        },
        "css": {
          "type": "boolean",
          "description": "The generated CSS."
        }
      },
      "default": {
        "combined": true,
        "html": true,
        "css": true
      }
    },
    "showToolbarInStudent": {
      "description": "Students may add components and switch layouts (one switch for both).",
      "type": "boolean",
      "default": true
    },
    "showComponentSettingsInStudent": {
      "description": "Students may edit the selected component in a drawer; for a container that includes its layout and an Ungroup button, which replaces the container with its children whatever allowDeleteInStudent says.",
      "type": "boolean",
      "default": true
    },
    "showSidebarInStudent": {
      "description": "Students get a panel with the canvas background, the flexSettings or gridSettings of the page and the component settings; with allowDeleteInStudent it also has Reset Canvas, which removes every node.",
      "type": "boolean",
      "default": false
    },
    "allowDeleteInStudent": {
      "description": "Students may delete nodes: with the Delete key, the touch bar and Reset Canvas in the sidebar.",
      "type": "boolean",
      "default": false
    },
    "showAddButton": {
      "description": "Author only (showToolbarInStudent decides for students): false hides the add button while authoring and no setting shows it again, so leave it out.",
      "type": "boolean",
      "default": true
    },
    "showLayoutDropdown": {
      "description": "Author only (showToolbarInStudent decides for students): false hides the layout menu while authoring and no setting shows it again, so leave it out.",
      "type": "boolean",
      "default": true
    }
  },
  "$defs": {
    "node": {
      "description": "A placed component, or a container of nodes.",
      "type": "object",
      "required": [
        "id",
        "type"
      ],
      "properties": {
        "id": {
          "description": "Unique in the whole state, containers included.",
          "type": "string"
        },
        "type": {
          "description": "The component, or \"container\". Nodes of other types are not drawn.",
          "enum": [
            "h1",
            "h2",
            "h3",
            "h4",
            "h5",
            "h6",
            "paragraph",
            "label",
            "textarea",
            "image",
            "video",
            "audio",
            "icon",
            "button",
            "link",
            "divider",
            "container"
          ]
        },
        "data": {
          "$ref": "#/$defs/data"
        },
        "order": {
          "description": "Position among its siblings in flow, flex and grid layout and inside containers, from 0 up.",
          "type": "number",
          "default": 0
        },
        "pos": {
          "description": "Freeform layout: the node's top left corner on the canvas. Give it on every node of freeformNodes.",
          "type": "object",
          "required": [
            "x",
            "y"
          ],
          "properties": {
            "x": {
              "type": "number",
              "description": "Pixels from the left edge."
            },
            "y": {
              "type": "number",
              "description": "Pixels from the top edge."
            }
          }
        },
        "zIndex": {
          "description": "Freeform layout: stacking order; higher is on top.",
          "type": "integer",
          "default": 0
        },
        "display": {
          "description": "Flow layout: \"inline\" nodes share a line with neighbouring inline nodes, at the top level and in flow containers; \"block\" nodes take a line of their own. No effect elsewhere.",
          "enum": [
            "block",
            "inline"
          ],
          "default": "block"
        },
        "grid": {
          "$ref": "#/$defs/gridPlacement"
        },
        "flexItem": {
          "$ref": "#/$defs/flexItem"
        },
        "isContainer": {
          "description": "Marks a container; a node of type \"container\" is drawn only with true.",
          "type": "boolean"
        },
        "containerLayout": {
          "description": "Container: how it arranges its children. \"flow\" adds no styles.",
          "enum": [
            "flow",
            "flex",
            "grid"
          ],
          "default": "flex"
        },
        "containerFlexSettings": {
          "description": "Container with containerLayout \"flex\". Give every key: the canvas fills missing ones with the defaults, the HTML export leaves them out.",
          "$ref": "#/$defs/flexSettings"
        },
        "containerGridSettings": {
          "description": "Container with containerLayout \"grid\". Give every key: the canvas fills missing ones with the defaults, the HTML export leaves them out.",
          "$ref": "#/$defs/gridSettings"
        },
        "children": {
          "description": "Container: its nodes, which may be containers too.",
          "type": "array",
          "items": {
            "$ref": "#/$defs/node"
          },
          "default": []
        }
      },
      "if": {
        "properties": {
          "type": {
            "const": "container"
          }
        },
        "required": [
          "type"
        ]
      },
      "then": {
        "required": [
          "isContainer"
        ],
        "properties": {
          "isContainer": {
            "const": true
          }
        }
      }
    },
    "data": {
      "description": "The component's content and style; {} or left out for a container. Each key applies to the types named; others are kept but ignored. CSS values are strings such as \"#1e293b\", \"700\", \"1.5rem\" or \"300px\".",
      "type": "object",
      "properties": {
        "content": {
          "type": "string",
          "description": "h1–h6, paragraph, label: the text, plain."
        },
        "color": {
          "type": "string",
          "description": "h1–h6, paragraph, label, textarea: text color (default \"#000000\"); icon: icon color (default \"#0f172a\")."
        },
        "font-weight": {
          "type": [
            "string",
            "number"
          ],
          "description": "h1–h6, paragraph, label, textarea: CSS font-weight.",
          "default": "normal"
        },
        "font-size": {
          "type": "string",
          "description": "h1–h6 (default \"2em\" for every level), paragraph, label, textarea (default \"1em\"): CSS font-size."
        },
        "font": {
          "type": "string",
          "description": "h1–h6, paragraph, label, textarea: CSS font-family list.",
          "default": "system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif"
        },
        "width": {
          "type": "string",
          "description": "CSS width of a paragraph or image (default \"auto\": a paragraph wraps in the space it gets, an image keeps its own size), a video (inside a 320 × 180 frame on the canvas), a textarea (default \"320px\") or a divider (default \"300px\"). Leave it out on text in columns and cards: fixed widths run past a narrow canvas."
        },
        "height": {
          "type": "string",
          "description": "CSS height of a paragraph or image (default \"auto\": as tall as the content), a video or a textarea (default \"40px\"); text that does not fit runs out of a fixed height. divider: line thickness (default \"1px\")."
        },
        "placeholder": {
          "type": "string",
          "description": "textarea: hint text in the empty box.",
          "default": "Enter text…"
        },
        "src": {
          "type": "string",
          "description": "image, video, audio: URL of the file (an .mp4 or .mp3 for media, not a video page), or the data URL of an uploaded file. The HTML export leaves out blob: URLs and data URLs over 8 KB."
        },
        "alt": {
          "type": "string",
          "description": "image: alternative text."
        },
        "object-fit": {
          "type": "string",
          "description": "image, video: CSS object-fit.",
          "examples": [
            "contain",
            "cover"
          ],
          "default": "contain"
        },
        "opacity": {
          "type": [
            "number",
            "string"
          ],
          "description": "image, video: from 0 (invisible) to 1.",
          "default": 1
        },
        "border-radius": {
          "type": "string",
          "description": "image, video: CSS border-radius.",
          "default": "0"
        },
        "name": {
          "type": "string",
          "description": "icon: a Bootstrap Icons 1.11.3 name, such as \"globe\", \"book\" or \"lightbulb\"; an unknown name shows nothing. The set has no icon for many subjects: use a general icon you know exists rather than guessing a name.",
          "default": "gear"
        },
        "size": {
          "type": "string",
          "description": "icon: CSS size.",
          "default": "32px"
        },
        "label": {
          "type": "string",
          "description": "button, link: the text (defaults \"Button\", \"Link\"). A button with \"\" shows only its icon."
        },
        "icon": {
          "type": "string",
          "description": "button, link: a Bootstrap Icons name before the text, or \"\" for none.",
          "default": ""
        },
        "iconColor": {
          "type": "string",
          "description": "button: CSS color of the icon.",
          "default": "#0f172a"
        },
        "labelColor": {
          "type": "string",
          "description": "button: CSS color of the text.",
          "default": "#0f172a"
        },
        "borderless": {
          "type": "boolean",
          "description": "button: no border, padding or background.",
          "default": false
        },
        "href": {
          "type": "string",
          "description": "link: the target URL; links open in a new tab.",
          "default": "#"
        }
      }
    },
    "flexSettings": {
      "description": "A flex layout.",
      "type": "object",
      "properties": {
        "direction": {
          "enum": [
            "row",
            "column"
          ],
          "description": "CSS flex-direction.",
          "default": "row"
        },
        "justify": {
          "type": "string",
          "description": "CSS justify-content; the menu offers flex-start, center, flex-end, space-between, space-around and space-evenly.",
          "default": "flex-start"
        },
        "align": {
          "type": "string",
          "description": "CSS align-items; the menu offers stretch, flex-start, center, flex-end and baseline.",
          "default": "stretch"
        },
        "wrap": {
          "enum": [
            "nowrap",
            "wrap"
          ],
          "description": "CSS flex-wrap.",
          "default": "nowrap"
        },
        "gap": {
          "type": "string",
          "description": "CSS gap.",
          "default": "12px"
        }
      }
    },
    "gridSettings": {
      "description": "A grid layout.",
      "type": "object",
      "properties": {
        "columns": {
          "type": "string",
          "description": "CSS grid-template-columns.",
          "examples": [
            "1fr 280px"
          ],
          "default": "repeat(3, 1fr)"
        },
        "rows": {
          "type": "string",
          "description": "CSS grid-auto-rows, the height of every row. The canvas has a fixed height, and in grid layout \"auto\" rows stretch to fill it; \"min-content\" keeps each row as tall as its content.",
          "examples": [
            "160px",
            "min-content"
          ],
          "default": "auto"
        },
        "gap": {
          "type": "string",
          "description": "CSS gap.",
          "default": "12px"
        },
        "autoFlow": {
          "enum": [
            "row",
            "column",
            "row dense",
            "column dense"
          ],
          "description": "CSS grid-auto-flow.",
          "default": "row"
        },
        "justifyItems": {
          "enum": [
            "start",
            "center",
            "end",
            "stretch"
          ],
          "description": "CSS justify-items.",
          "default": "stretch"
        },
        "alignItems": {
          "enum": [
            "start",
            "center",
            "end",
            "stretch"
          ],
          "description": "CSS align-items.",
          "default": "start"
        }
      }
    },
    "gridPlacement": {
      "description": "Placement in grid layout or in a grid container. Nodes without a start fill the free cells in order. Dragging changes only order, so a node with colStart and rowStart stays in its cell: leave both out of nodes students should rearrange by dragging (a full-width heading needs only colSpan).",
      "type": "object",
      "properties": {
        "colStart": {
          "type": "integer",
          "minimum": 1,
          "description": "First column line, from 1."
        },
        "colSpan": {
          "type": "integer",
          "minimum": 1,
          "description": "Number of columns.",
          "default": 1
        },
        "rowStart": {
          "type": "integer",
          "minimum": 1,
          "description": "First row line, from 1."
        },
        "rowSpan": {
          "type": "integer",
          "minimum": 1,
          "description": "Number of rows.",
          "default": 1
        },
        "area": {
          "type": "string",
          "description": "CSS grid-area, such as \"1 / 1 / 2 / 3\"; wins over the numbers. The grid defines no named areas."
        },
        "justifySelf": {
          "enum": [
            "start",
            "center",
            "end",
            "stretch"
          ],
          "description": "CSS justify-self."
        },
        "alignSelf": {
          "enum": [
            "start",
            "center",
            "end",
            "stretch"
          ],
          "description": "CSS align-self."
        }
      }
    },
    "flexItem": {
      "description": "Overrides for a child of a flex container (not for top-level nodes of flex layout).",
      "type": "object",
      "properties": {
        "flexGrow": {
          "type": "number",
          "minimum": 0,
          "description": "CSS flex-grow."
        },
        "flexShrink": {
          "type": "number",
          "minimum": 0,
          "description": "CSS flex-shrink."
        },
        "flexBasis": {
          "type": "string",
          "description": "CSS flex-basis, such as \"200px\"."
        },
        "alignSelf": {
          "enum": [
            "auto",
            "flex-start",
            "center",
            "flex-end",
            "stretch",
            "baseline"
          ],
          "description": "CSS align-self."
        }
      }
    }
  }
}
```

</details>

**Signals:**
- `html` (string): The HTML of the page as the code panel shows it, without the CSS; it follows every change. Not stored in the document; empty while the widget is not in one.

**CSS parts:**
- `canvas`: The area the page is built on.
- `code`: The panel with the generated HTML and CSS.

**CSS properties:**
- `--ww-text-color`: Text color of the controls (WebWriter theme).
- `--ww-font-family`: Font of the controls (WebWriter theme); placed text keeps its own font.
- `--ww-theme-accent-1`: Accent color of selection outlines and the toolbar (WebWriter theme).

**Methods:**
- `configureBuilder()`: Opens the settings dialog of the author: canvas and layers, which layouts and code tabs are offered, and what students may do.
- `cancel()`: Escape: closes an open menu, leaves the focused container, otherwise clears the selection.
- `removeSelected()`: Delete or Backspace: removes the selected node.
- `nudgeUp()`: Arrow Up: moves the selected node up by one pixel in freeform layout.
- `nudgeDown()`: Arrow Down: moves the selected node down by one pixel in freeform layout.
- `nudgeLeft()`: Arrow Left: moves the selected node left by one pixel in freeform layout.
- `nudgeRight()`: Arrow Right: moves the selected node right by one pixel in freeform layout.
- `moveEarlier()`: Alt with Arrow Up or Left: moves the selected node one place earlier in flow, flex and grid layout.
- `moveLater()`: Alt with Arrow Down or Right: moves the selected node one place later in flow, flex and grid layout.
- `exportHtml()`: Exports the built page as a standalone HTML document.
- `exportJson()`: Exports the whole builder state; `importJson` reads it back.
- `importJson([file])`: Reads a builder state file; the widget changes only when the returned function runs.
- `focus(options)`: Moves the focus to the first placed element, or to the add button on an empty canvas.

**Editing config:** `label: Website Builder`

## Examples
Markup from the package's snippets: the most complete example of each widget variant, and one from each snippet. `…` marks a data URL shortened to its media type. Copy the structure and attribute encoding, then replace the content.

<details>
<summary>Flexbox Starter: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"flex","orderedNodes":[{"id":"fls-c1","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"space-between","align":"center","wrap":"wrap","gap":"16px"},"children":[{"id":"fls-c1-left","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-start","align":"center","wrap":"wrap","gap":"4px"},"children":[{"id":"fls-c1-1","type":"label","data":{"content":"MyBrand","color":"#111827","font-weight":"800","font-size":"1.15rem"},"order":0},{"id":"fls-c1-2","type":"link","data":{"label":"Features","href":"#"},"order":1},{"id":"fls-c1-3","type":"link","data":{"label":"Pricing","href":"#"},"order":2}],"order":0},{"id":"fls-c1-5","type":"button","data":{"label":"Sign Up"},"order":1}],"order":0},{"id":"fls-d1","type":"divider","data":{"width":"100%","height":"1px"},"order":1},{"id":"fls-02","type":"label","data":{"content":"✦ NOW IN BETA","color":"#4f46e5","font-weight":"800","font-size":"0.72rem"},"order":2},{"id":"fls-03","type":"h1","data":{"content":"Build pages visually.","color":"#0f172a","font-weight":"800","font-size":"2.8rem"},"order":3},{"id":"fls-04","type":"paragraph","data":{"content":"Drag, drop, and arrange components without writing a single line of code.","color":"#4b5563","font-size":"1.05rem","width":"min(100%, 480px)"},"order":4},{"id":"fls-c2","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-end","align":"center","wrap":"wrap","gap":"12px"},"children":[{"id":"fls-c2-1","type":"button","data":{"label":"Start for free →"},"order":0},{"id":"fls-c2-2","type":"link","data":{"label":"Watch demo","href":"#","icon":"play-circle"},"order":1}],"order":5}],"flexSettings":{"direction":"column","gap":"14px"}}</script></webwriter-website-builder>
```

</details>

<details>
<summary>Flexbox Advanced: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"flex","orderedNodes":[{"id":"wa-c1","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"space-between","align":"center","wrap":"nowrap","gap":"12px"},"children":[{"id":"wa-c1-1","type":"label","data":{"content":"⛅ WeatherNow","color":"#1e293b","font-weight":"700","font-size":"1.1rem"},"order":0},{"id":"wa-c1-right","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-end","align":"center","wrap":"nowrap","gap":"4px"},"children":[{"id":"wa-c1-2","type":"button","data":{"label":"","icon":"geo-alt","iconColor":"#6366f1","borderless":true},"order":0},{"id":"wa-c1-3","type":"button","data":{"label":"","icon":"gear","iconColor":"#64748b","borderless":true},"order":1}],"order":1}],"order":0},{"id":"wa-d1","type":"divider","data":{"width":"100%","height":"1px"},"order":1},{"id":"wa-c2","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"space-between","align":"center","wrap":"wrap","gap":"24px"},"children":[{"id":"wa-c2-left","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"2px"},"children":[{"id":"wa-c2-l1","type":"label","data":{"content":"Berlin, DE","color":"#64748b","font-size":"0.9rem"},"order":0},{"id":"wa-c2-l2","type":"h1","data":{"content":"18°C","color":"#1e293b","font-weight":"800","font-size":"3rem"},"order":1},{"id":"wa-c2-l3","type":"paragraph","data":{"content":"Partly cloudy · Feels like 16°C","color":"#64748b","font-size":"0.9rem"},"order":2}],"order":0},{"id":"wa-c2-right","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"6px"},"children":[{"id":"wa-c2-r1","type":"icon","data":{"name":"cloud-sun","size":"64px","color":"#b45309"},"order":0},{"id":"wa-c2-r2","type":"label","data":{"content":"H: 22°  L: 13°","color":"#64748b","font-size":"0.85rem"},"order":1}],"order":1}],"order":2},{"id":"wa-d2","type":"divider","data":{"width":"100%","height":"1px"},"order":3},{"id":"wa-05","type":"label","data":{"content":"5-DAY FORECAST","color":"#64748b","font-weight":"700","font-size":"0.72rem"},"order":4},{"id":"wa-c4","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"space-between","align":"stretch","wrap":"nowrap","gap":"4px"},"children":[{"id":"wa-f1","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"2px"},"children":[{"id":"wa-f1d","type":"label","data":{"content":"Mon","color":"#64748b","font-size":"0.75rem"},"order":0},{"id":"wa-f1i","type":"icon","data":{"name":"sun","size":"22px","color":"#b45309"},"order":1},{"id":"wa-f1t","type":"label","data":{"content":"22°","color":"#1e293b","font-weight":"700","font-size":"0.95rem"},"order":2}],"order":0,"flexItem":{"flexGrow":1}},{"id":"wa-f2","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"2px"},"children":[{"id":"wa-f2d","type":"label","data":{"content":"Tue","color":"#64748b","font-size":"0.75rem"},"order":0},{"id":"wa-f2i","type":"icon","data":{"name":"cloud-rain","size":"22px","color":"#3b82f6"},"order":1},{"id":"wa-f2t","type":"label","data":{"content":"15°","color":"#1e293b","font-weight":"700","font-size":"0.95rem"},"order":2}],"order":1,"flexItem":{"flexGrow":1}},{"id":"wa-f3","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"2px"},"children":[{"id":"wa-f3d","type":"label","data":{"content":"Wed","color":"#64748b","font-size":"0.75rem"},"order":0},{"id":"wa-f3i","type":"icon","data":{"name":"cloud","size":"22px","color":"#64748b"},"order":1},{"id":"wa-f3t","type":"label","data":{"content":"17°","color":"#1e293b","font-weight":"700","font-size":"0.95rem"},"order":2}],"order":2,"flexItem":{"flexGrow":1}},{"id":"wa-f4","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"2px"},"children":[{"id":"wa-f4d","type":"label","data":{"content":"Thu","color":"#64748b","font-size":"0.75rem"},"order":0},{"id":"wa-f4i","type":"icon","data":{"name":"sun","size":"22px","color":"#b45309"},"order":1},{"id":"wa-f4t","type":"label","data":{"content":"24°","color":"#1e293b","font-weight":"700","font-size":"0.95rem"},"order":2}],"order":3,"flexItem":{"flexGrow":1}},{"id":"wa-f5","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"2px"},"children":[{"id":"wa-f5d","type":"label","data":{"content":"Fri","color":"#64748b","font-size":"0.75rem"},"order":0},{"id":"wa-f5i","type":"icon","data":{"name":"cloud-lightning-rain","size":"22px","color":"#8b5cf6"},"order":1},{"id":"wa-f5t","type":"label","data":{"content":"12°","color":"#1e293b","font-weight":"700","font-size":"0.95rem"},"order":2}],"order":4,"flexItem":{"flexGrow":1}}],"order":5}],"flexSettings":{"direction":"column","gap":"10px"}}</script></webwriter-website-builder>
```

</details>

<details>
<summary>CSS Grid Starter: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"grid","orderedNodes":[{"id":"gs-01","type":"label","data":{"content":"FEATURES","color":"#4f46e5","font-weight":"700","font-size":"0.75rem"},"order":0,"grid":{"area":"auto / 1 / auto / -1"}},{"id":"gs-02","type":"h2","data":{"content":"Everything you need","color":"#111827","font-weight":"800","font-size":"2rem"},"order":1,"grid":{"area":"auto / 1 / auto / -1"}},{"id":"gs-03","type":"paragraph","data":{"content":"A complete toolkit for building modern, responsive web pages without any code.","color":"#6b7280","font-size":"1rem","width":"min(100%, 480px)"},"order":2,"grid":{"area":"auto / 1 / auto / -1"}},{"id":"gs-d1","type":"divider","data":{"width":"100%","height":"1px"},"order":3,"grid":{"area":"auto / 1 / auto / -1"}},{"id":"gs-card1","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"8px"},"children":[{"id":"gs-c1-i","type":"icon","data":{"name":"lightning-charge","size":"28px","color":"#4f46e5"},"order":0},{"id":"gs-c1-h","type":"h3","data":{"content":"Blazing Fast","color":"#111827","font-weight":"700","font-size":"1.1rem"},"order":1},{"id":"gs-c1-p","type":"paragraph","data":{"content":"Optimised output with zero bloat. Your pages load instantly, every time.","color":"#6b7280","font-size":"0.9rem"},"order":2}],"order":4,"grid":{"colSpan":1}},{"id":"gs-card2","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"8px"},"children":[{"id":"gs-c2-i","type":"icon","data":{"name":"phone","size":"28px","color":"#047857"},"order":0},{"id":"gs-c2-h","type":"h3","data":{"content":"Responsive","color":"#111827","font-weight":"700","font-size":"1.1rem"},"order":1},{"id":"gs-c2-p","type":"paragraph","data":{"content":"Layouts adapt beautifully from desktop down to the smallest mobile screen.","color":"#6b7280","font-size":"0.9rem"},"order":2}],"order":5,"grid":{"colSpan":1}},{"id":"gs-card3","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"8px"},"children":[{"id":"gs-c3-i","type":"icon","data":{"name":"shield-check","size":"28px","color":"#b45309"},"order":0},{"id":"gs-c3-h","type":"h3","data":{"content":"Secure","color":"#111827","font-weight":"700","font-size":"1.1rem"},"order":1},{"id":"gs-c3-p","type":"paragraph","data":{"content":"Built-in best practices keep your content and users safe by default.","color":"#6b7280","font-size":"0.9rem"},"order":2}],"order":6,"grid":{"colSpan":1}},{"id":"gs-card4","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"8px"},"children":[{"id":"gs-c4-i","type":"icon","data":{"name":"palette2","size":"28px","color":"#be185d"},"order":0},{"id":"gs-c4-h","type":"h3","data":{"content":"Customisable","color":"#111827","font-weight":"700","font-size":"1.1rem"},"order":1},{"id":"gs-c4-p","type":"paragraph","data":{"content":"Adjust colours, fonts, spacing and layout with a visual sidebar — no CSS needed.","color":"#6b7280","font-size":"0.9rem"},"order":2}],"order":7,"grid":{"colSpan":1}},{"id":"gs-card5","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"8px"},"children":[{"id":"gs-c5-i","type":"icon","data":{"name":"code-slash","size":"28px","color":"#3b82f6"},"order":0},{"id":"gs-c5-h","type":"h3","data":{"content":"Clean Code","color":"#111827","font-weight":"700","font-size":"1.1rem"},"order":1},{"id":"gs-c5-p","type":"paragraph","data":{"content":"Export semantic HTML + CSS anytime. What you build is what you ship.","color":"#6b7280","font-size":"0.9rem"},"order":2}],"order":8,"grid":{"colSpan":1}},{"id":"gs-card6","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"8px"},"children":[{"id":"gs-c6-i","type":"icon","data":{"name":"people","size":"28px","color":"#8b5cf6"},"order":0},{"id":"gs-c6-h","type":"h3","data":{"content":"Collaborative","color":"#111827","font-weight":"700","font-size":"1.1rem"},"order":1},{"id":"gs-c6-p","type":"paragraph","data":{"content":"Share layouts with students or teammates and iterate in real-time together.","color":"#6b7280","font-size":"0.9rem"},"order":2}],"order":9,"grid":{"colSpan":1}}],"gridSettings":{"columns":"repeat(auto-fit, minmax(max(10rem, 27%), 1fr))","gap":"24px"}}</script></webwriter-website-builder>
```

</details>

<details>
<summary>CSS Grid Advanced: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"grid","orderedNodes":[{"id":"sp-sidebar","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"2px"},"children":[{"id":"sp-sb-logo","type":"h2","data":{"content":"♫ MyMusic","color":"#1db954","font-weight":"800","font-size":"1.3rem"},"order":0},{"id":"sp-sb-d0","type":"divider","data":{"width":"100%","height":"1px"},"order":1},{"id":"sp-sb-n1","type":"button","data":{"label":"Home","icon":"house-fill","iconColor":"#ffffff","borderless":true,"labelColor":"#ffffff"},"order":2},{"id":"sp-sb-n2","type":"button","data":{"label":"Search","icon":"search","iconColor":"#b3b3b3","borderless":true,"labelColor":"#b3b3b3"},"order":3},{"id":"sp-sb-n3","type":"button","data":{"label":"Your Library","icon":"collection-fill","iconColor":"#b3b3b3","borderless":true,"labelColor":"#b3b3b3"},"order":4},{"id":"sp-sb-d1","type":"divider","data":{"width":"100%","height":"1px"},"order":5},{"id":"sp-sb-pl","type":"label","data":{"content":"PLAYLISTS","color":"#9ca3af","font-weight":"700","font-size":"0.7rem"},"order":6},{"id":"sp-sb-p1","type":"link","data":{"label":"Liked Songs","href":"#","icon":"heart-fill"},"order":7},{"id":"sp-sb-p2","type":"link","data":{"label":"Chill Vibes","href":"#"},"order":8}],"order":0,"grid":{"colStart":1,"colSpan":1,"rowStart":1,"rowSpan":2}},{"id":"sp-main","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"stretch","wrap":"nowrap","gap":"12px"},"children":[{"id":"sp-greet","type":"h2","data":{"content":"Good afternoon","color":"#ffffff","font-weight":"800","font-size":"1.4rem"},"order":0},{"id":"sp-quickrow","type":"container","isContainer":true,"containerLayout":"grid","containerGridSettings":{"columns":"repeat(auto-fit, minmax(128px, 1fr))","rows":"auto","gap":"8px","autoFlow":"row","justifyItems":"stretch","alignItems":"start"},"children":[{"id":"sp-qp1","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-start","align":"center","wrap":"nowrap","gap":"8px"},"children":[{"id":"sp-qp1i","type":"image","data":{"src":"https://picsum.photos/seed/sp1/48/48","alt":"Liked Songs","width":"44px","height":"44px","object-fit":"cover","border-radius":"4px"},"order":0},{"id":"sp-qp1l","type":"label","data":{"content":"♫ Liked Songs","color":"#1db954","font-weight":"700","font-size":"0.82rem"},"order":1}],"order":0},{"id":"sp-qp2","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-start","align":"center","wrap":"nowrap","gap":"8px"},"children":[{"id":"sp-qp2i","type":"image","data":{"src":"https://picsum.photos/seed/sp2/48/48","alt":"Chill Vibes","width":"44px","height":"44px","object-fit":"cover","border-radius":"4px"},"order":0},{"id":"sp-qp2l","type":"label","data":{"content":"Chill Vibes","color":"#ffffff","font-weight":"700","font-size":"0.82rem"},"order":1}],"order":1}],"order":1},{"id":"sp-nr-lbl","type":"h3","data":{"content":"New Releases","color":"#ffffff","font-weight":"700","font-size":"1.1rem"},"order":2},{"id":"sp-albums","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-start","align":"flex-start","wrap":"wrap","gap":"16px"},"children":[{"id":"sp-a1","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"3px"},"children":[{"id":"sp-a1-img","type":"image","data":{"src":"https://picsum.photos/seed/alb1/140/140","alt":"Album 1","width":"120px","height":"120px","object-fit":"cover","border-radius":"6px"},"order":0},{"id":"sp-a1-t","type":"label","data":{"content":"Midnight Drive","color":"#ffffff","font-weight":"700","font-size":"0.82rem"},"order":1},{"id":"sp-a1-a","type":"label","data":{"content":"Nova Ellery","color":"#b3b3b3","font-size":"0.75rem"},"order":2}],"order":0},{"id":"sp-a2","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"flex-start","align":"flex-start","wrap":"nowrap","gap":"3px"},"children":[{"id":"sp-a2-img","type":"image","data":{"src":"https://picsum.photos/seed/alb2/140/140","alt":"Album 2","width":"120px","height":"120px","object-fit":"cover","border-radius":"6px"},"order":0},{"id":"sp-a2-t","type":"label","data":{"content":"Solar Flare","color":"#ffffff","font-weight":"700","font-size":"0.82rem"},"order":1},{"id":"sp-a2-a","type":"label","data":{"content":"Juno Marsh","color":"#b3b3b3","font-size":"0.75rem"},"order":2}],"order":1}],"order":3}],"order":1,"grid":{"colStart":2,"colSpan":1,"rowStart":1,"rowSpan":1}},{"id":"sp-player","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"space-between","align":"center","wrap":"wrap","gap":"16px"},"children":[{"id":"sp-pl-info","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-start","align":"center","wrap":"nowrap","gap":"10px"},"children":[{"id":"sp-pl-img","type":"image","data":{"src":"https://picsum.photos/seed/now/48/48","alt":"Now playing","width":"44px","height":"44px","object-fit":"cover","border-radius":"4px"},"order":0},{"id":"sp-pl-stack","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"flex-start","wrap":"nowrap","gap":"2px"},"children":[{"id":"sp-pl-track","type":"label","data":{"content":"Midnight Drive","color":"#ffffff","font-weight":"700","font-size":"0.88rem"},"order":0},{"id":"sp-pl-artist","type":"label","data":{"content":"Nova Ellery","color":"#b3b3b3","font-size":"0.78rem"},"order":1}],"order":1}],"order":0},{"id":"sp-center-stack","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"column","justify":"center","align":"center","wrap":"nowrap","gap":"2px"},"children":[{"id":"sp-pl-controls","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"center","align":"center","wrap":"nowrap","gap":"8px"},"children":[{"id":"sp-ctl-prev","type":"button","data":{"label":"","icon":"skip-start-fill","iconColor":"#ffffff","borderless":true},"order":0},{"id":"sp-ctl-play","type":"button","data":{"label":"","icon":"play-circle-fill","iconColor":"#ffffff","borderless":true},"order":1},{"id":"sp-ctl-next","type":"button","data":{"label":"","icon":"skip-end-fill","iconColor":"#ffffff","borderless":true},"order":2}],"order":0},{"id":"sp-progress","type":"label","data":{"content":"1:23 ────●──── 3:47","color":"#b3b3b3","font-size":"0.68rem"},"order":1,"flexItem":{"flexGrow":1}}],"order":1},{"id":"sp-pl-vol","type":"container","isContainer":true,"containerLayout":"flex","containerFlexSettings":{"direction":"row","justify":"flex-end","align":"center","wrap":"nowrap","gap":"8px"},"children":[{"id":"sp-vol-i","type":"button","data":{"label":"","icon":"volume-up-fill","iconColor":"#b3b3b3","borderless":true},"order":0},{"id":"sp-vol-l","type":"label","data":{"content":"▬▬▬▬▬●▬▬","color":"#b3b3b3","font-size":"0.75rem"},"order":1}],"order":2}],"order":2,"grid":{"colStart":1,"colSpan":2,"rowStart":2,"rowSpan":1}}],"gridSettings":{"columns":"min(42%, 220px) 1fr 16px","rows":"1fr minmax(64px, auto)","gap":"0px 0px","alignItems":"stretch"},"canvasBackground":"#121212"}</script></webwriter-website-builder>
```

</details>

<details>
<summary>Freeform Starter: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"freeform","freeformNodes":[{"id":"ff-1","type":"image","data":{"src":"https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=60","alt":"Team working","width":"700px","height":"420px","object-fit":"cover","opacity":1,"border-radius":"8px"},"pos":{"x":20,"y":170},"order":0},{"id":"ff-2","type":"h1","data":{"content":"Freeform Hero","color":"#111827","font-weight":"800"},"pos":{"x":20,"y":10},"order":1},{"id":"ff-3","type":"paragraph","data":{"content":"Drag elements anywhere. Hold Shift to snap to grid.","color":"#374151"},"pos":{"x":20,"y":70},"order":2},{"id":"ff-4","type":"button","data":{"label":"Get Started"},"pos":{"x":618,"y":120},"order":3}],"gridSettings":{"columns":"repeat(4, 1fr)"}}</script></webwriter-website-builder>
```

</details>

<details>
<summary>Freeform Advanced: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"freeform","freeformNodes":[{"id":"fa-1","type":"image","data":{"src":"https://wallpaperaccess.com/full/5122498.jpg","alt":"Background","width":"700px","height":"220px","object-fit":"cover","opacity":0.8,"border-radius":"8px"},"pos":{"x":30,"y":30},"order":0},{"id":"fa-2","type":"label","data":{"content":"LAUNCH","color":"#0f172a","font-weight":"700"},"pos":{"x":70,"y":70},"order":1},{"id":"fa-3","type":"h1","data":{"content":"Freeform Overlay","color":"#111827","font-weight":"800"},"pos":{"x":70,"y":95},"order":2},{"id":"fa-4","type":"paragraph","data":{"content":"Place content on top of imagery. Press A for interactive clicks.","color":"#374151","width":"700px","height":"40px"},"pos":{"x":70,"y":145},"order":3},{"id":"fa-5","type":"button","data":{"label":"Request Demo"},"pos":{"x":70,"y":190},"order":4},{"id":"fa-6","type":"icon","data":{"name":"pie-chart","size":"32px","color":"#0f172a"},"pos":{"x":70,"y":280},"order":5},{"id":"fa-7","type":"label","data":{"content":"Insights","color":"#111827","font-weight":"700"},"pos":{"x":70,"y":320},"order":6},{"id":"fa-8","type":"paragraph","data":{"content":"Track performance with lightweight reporting.","color":"#374151","width":"240px","height":"40px"},"pos":{"x":70,"y":350},"order":7},{"id":"fa-9","type":"icon","data":{"name":"globe","size":"32px","color":"#0f172a"},"pos":{"x":320,"y":280},"order":8},{"id":"fa-10","type":"label","data":{"content":"Reach","color":"#111827","font-weight":"700"},"pos":{"x":320,"y":320},"order":9},{"id":"fa-11","type":"paragraph","data":{"content":"Ship globally with localized content.","color":"#374151","width":"240px","height":"40px"},"pos":{"x":320,"y":350},"order":10},{"id":"fa-12","type":"icon","data":{"name":"gear","size":"32px","color":"#0f172a"},"pos":{"x":570,"y":280},"order":11},{"id":"fa-13","type":"label","data":{"content":"Automation","color":"#111827","font-weight":"700"},"pos":{"x":570,"y":320},"order":12},{"id":"fa-14","type":"paragraph","data":{"content":"Connect tools and streamline workflows.","color":"#374151","width":"200px","height":"40px"},"pos":{"x":570,"y":350},"order":13}],"gridSettings":{"columns":"repeat(4, 1fr)"}}</script></webwriter-website-builder>
```

</details>

<details>
<summary>Flow Starter: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"flow","orderedNodes":[{"id":"fl-1","type":"link","data":{"label":"Home","href":"#home"},"order":0,"display":"inline"},{"id":"fl-2","type":"link","data":{"label":"About","href":"#about"},"order":1,"display":"inline"},{"id":"fl-3","type":"link","data":{"label":"Contact","href":"#contact"},"order":2,"display":"inline"},{"id":"fl-4","type":"divider","data":{"width":"min(100%, 300px)"},"order":3},{"id":"fl-5","type":"h1","data":{"content":"Flow Layout","color":"#111827","font-weight":"800"},"order":4},{"id":"fl-6","type":"paragraph","data":{"content":"Elements stack in order. Use inline for simple nav rows.","color":"#374151"},"order":5},{"id":"fl-7","type":"button","data":{"label":"Read More"},"order":6}],"gridSettings":{"columns":"repeat(4, 1fr)"}}</script></webwriter-website-builder>
```

</details>

<details>
<summary>Flow Advanced: <code>&lt;webwriter-website-builder&gt;</code></summary>

```html
<webwriter-website-builder><script type="application/json" slot="data">{"layoutMode":"flow","orderedNodes":[{"id":"fla-badge","type":"label","data":{"content":"✦ SIMPLE PRICING","color":"#4f46e5","font-weight":"800","font-size":"0.72rem"},"order":0},{"id":"fla-h1","type":"h1","data":{"content":"Plans that scale with you.","color":"#111827","font-weight":"800","font-size":"2rem"},"order":1},{"id":"fla-sub","type":"paragraph","data":{"content":"Start free, upgrade when you're ready. No hidden fees, no long-term contracts.","color":"#6b7280","font-size":"0.95rem"},"order":2},{"id":"fla-d0","type":"divider","data":{"width":"100%","height":"1px"},"order":3},{"id":"fla-starter-label","type":"label","data":{"content":"STARTER","color":"#6b7280","font-weight":"700","font-size":"0.7rem"},"order":4},{"id":"fla-starter-price","type":"label","data":{"content":"$19 / month","color":"#111827","font-weight":"800","font-size":"2rem"},"order":5},{"id":"fla-starter-desc","type":"paragraph","data":{"content":"Perfect for individuals and small teams getting started.","color":"#6b7280","font-size":"0.9rem"},"order":6},{"id":"fla-s-f1","type":"label","data":{"content":"✔  Up to 5 projects","color":"#374151","font-size":"0.9rem"},"order":7},{"id":"fla-s-f2","type":"label","data":{"content":"✔  10 GB storage","color":"#374151","font-size":"0.9rem"},"order":8},{"id":"fla-starter-cta","type":"button","data":{"label":"Get started free","icon":"arrow-right","iconColor":"#4f46e5","labelColor":"#4f46e5"},"order":9},{"id":"fla-d1","type":"divider","data":{"width":"100%","height":"1px"},"order":10},{"id":"fla-pro-label","type":"label","data":{"content":"PRO  ✦ MOST POPULAR","color":"#4f46e5","font-weight":"700","font-size":"0.7rem"},"order":11},{"id":"fla-pro-price","type":"label","data":{"content":"$49 / month","color":"#111827","font-weight":"800","font-size":"2rem"},"order":12},{"id":"fla-pro-desc","type":"paragraph","data":{"content":"For growing teams that need advanced tools and priority support.","color":"#6b7280","font-size":"0.9rem"},"order":13},{"id":"fla-p-f1","type":"label","data":{"content":"✔  Unlimited projects","color":"#374151","font-size":"0.9rem"},"order":14},{"id":"fla-p-f2","type":"label","data":{"content":"✔  100 GB storage","color":"#374151","font-size":"0.9rem"},"order":15},{"id":"fla-pro-cta","type":"button","data":{"label":"Start Pro trial","icon":"stars","iconColor":"#4f46e5","labelColor":"#4f46e5"},"order":16},{"id":"fla-d2","type":"divider","data":{"width":"100%","height":"1px"},"order":17},{"id":"fla-faq-h","type":"h2","data":{"content":"Common questions","color":"#111827","font-weight":"700","font-size":"1.2rem"},"order":18},{"id":"fla-q1","type":"label","data":{"content":"Can I switch plans later?","color":"#111827","font-weight":"700","font-size":"0.9rem"},"order":19},{"id":"fla-a1","type":"paragraph","data":{"content":"Yes — upgrade or downgrade at any time. Changes take effect on your next billing cycle.","color":"#6b7280","font-size":"0.88rem"},"order":20},{"id":"fla-footer","type":"label","data":{"content":"Questions? hello@example.com","color":"#6b7280","font-size":"0.8rem"},"order":21}],"gridSettings":{"columns":"repeat(4, 1fr)"}}</script></webwriter-website-builder>
```

</details>

## Snippets
Examples and templates that WebWriter inserts as they are: Flexbox Starter (`@webwriter/website-builder/snippets/flex-starter.html`), Flexbox Advanced (`@webwriter/website-builder/snippets/flex-advanced.html`), CSS Grid Starter (`@webwriter/website-builder/snippets/grid-starter.html`), CSS Grid Advanced (`@webwriter/website-builder/snippets/grid-advanced.html`), Freeform Starter (`@webwriter/website-builder/snippets/freeform-starter.html`), Freeform Advanced (`@webwriter/website-builder/snippets/freeform-advanced.html`), Flow Starter (`@webwriter/website-builder/snippets/flow-starter.html`), Flow Advanced (`@webwriter/website-builder/snippets/flow-advanced.html`).

*Attributes configure a widget in HTML; properties, methods and events are its JavaScript API. Signals are values a widget publishes; a widget with an id publishes them as `#id[signal]`, which another widget's effect attribute reads. Editing config describes how [WebWriter](https://webwriter.app) treats the widget.*
<!-- webwriter:reference:end -->

---
*Generated with @webwriter/build@2.0.0*
