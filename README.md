# Wave Theory Selector

Extract the ZIP and open `index.html` in a current desktop or mobile browser. No installation, server, or network connection is required. Keep the extracted folder intact so the styles, scripts, and chart images load. To replace the visible LOGO placeholder, place a file named `logo.png` beside `index.html`.

## Workflow

1. Edit the three illustrative starter cases, remove them, or add your own. The input table supports up to 100 cases per session. Use SI units and the associated individual design wave height, stationary period, and storm depth.
2. Select a period correction method for each case. Enter signed free-stream in-line current for uniform or slab modes, or an externally determined apparent period for direct mode.
3. Review the results and select a case to highlight its markers. Download the CSV before closing the page; the app does not retain cases after reload.

## Technical basis

API RP 2A-WSD, 22nd edition, November 2014, Sections 5.3.1.2.2 and 5.3.1.2.3, Figures 5.2 and 5.3, and Annex B. The chart images are from the supplied PDF (printed pages 26 and 28). Figure 5.2 ratios and Figure 5.3 boundaries are approximate digitizations. The app deliberately leaves the Stream Function order for manual chart reading where order lines merge or are dashed. It does not extrapolate chart boundaries. The 9-pixel boundary buffer is a screening convention, not an API tolerance. Verify theory, breaking and order against the project-controlled standard before design use. The tool does not calculate loads or solve a sheared current profile.

## Example checks

- H = 20 m, d = 100 m, T = 14 s, no in-line current: x = 0.052009, y = 0.010402; Stokes V or SF 3.
- H = 2 m, d = 100 m, T = 14 s, following uniform current +1 m/s, Annex B: apparent period approximately 14.638 s; Linear/Airy or SF 3.
- H = 2.5 m, d = 5 m, T = 16 s, no in-line current: Stream Function >11; low relative depth review flag.

## Figure 5.2 values and math notation

The batch table and CSV include `d/(gT^2)` (depth-curve parameter), `Vi/(gT)` (horizontal axis), and `Tapp/T` (vertical axis). Figure 5.2 displays these values for the highlighted case and draws dashed axis guides if the point is plottable. For direct apparent-period entries, the horizontal coordinate is unavailable because no current is supplied; the depth parameter and period ratio are still reported. Valid cases outside the chart domain retain their computed values without a plotted marker.

Interface equations are authored in LaTeX and rendered offline as native MathML (`math.js`). The original API chart images retain their source labels, and CSV headers remain plain text for spreadsheet compatibility.

Select a case in **Highlight case** to show the Figure 5.3 coordinates and dashed guides to both axes. Out-of-chart cases retain their numeric coordinates when available, but are not plotted. Figure 5.2 columns use the same table styling as other values.

Both chart readouts are hidden until you select a case under **Highlight case**. Choosing **All cases** hides both readouts and the dashed guides.

## Source layout

| File             | Responsibility                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------- |
| `index.html`     | Page structure, forms, results table, and chart containers.                                                   |
| `styles.css`     | Theme, layout, components, responsive rules, and chart styling.                                               |
| `wave-engine.js` | Case validation, current correction, Figure 5.3 screening, and plot coordinates. No browser DOM dependencies. |
| `app.js`         | Case editing, result rendering, chart overlays, CSV export, and logo loading.                                 |
| `math.js`        | Offline mathematical notation.                                                                                |
| `assets/`        | Original Figure 5.2 and Figure 5.3 images.                                                                    |

The scripts are loaded in dependency order using `defer`. They remain classic scripts so `index.html` can be opened directly from disk without a local server or build step.

## Revising the app

- **Layout and labels:** Edit `index.html`. Keep the IDs used by `app.js`, or update their references together. Use `styles.css` for theme tokens, component rules, and responsive overrides.
- **Calculations:** Edit `wave-engine.js`. `WaveEngine.solve(case)` takes `h`, `d`, `t`, `mode`, and `extra`; `extra` is the signed current or the supplied apparent period, depending on `mode`. Keep the Figure 5.2 and 5.3 pixel calibrations aligned with the bundled chart images. Do not change chart data as part of a styling edit.
- **Interface behavior:** Edit `app.js` for batch state, chart selection, and CSV export. Keep the CSV columns and row mapping in sync when adding a result field. Edit `math.js` to add notation keys used by `data-math` elements.
- **Regression check:** Run `node --test tests/wave-engine.test.cjs` from this folder (Node.js 18+). No packages are required. Then open `index.html`, select a case, switch back to **All cases**, and export a CSV to check the browser workflow.
