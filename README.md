# GridClip — Table & Grid to CSV, Markdown, JSON

A zero-server Chrome & Edge extension (Manifest V3) that detects **HTML `<table>` elements, ARIA grids, and modern `<div>` / CSS Grid lists**, previews them, and exports them cleanly in 1 click.

## Project Structure
- `extension/` — Chrome & Edge Manifest V3 extension source
- `docs/` — Free GitHub Pages landing page, live demo tables, and Chrome Web Store Privacy Policy

## Test Locally in Chrome / Edge (Free)
1. Open `chrome://extensions` (or `edge://extensions`).
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** and select `C:\Labs\table-csv-exporter\extension`.
4. Open `docs/index.html` (or your GitHub Pages site) and click the **GridClip** icon to test exporting both the HTML table and the CSS Grid `<div>` table.

## Monetization Setup ($0 Upfront)
1. Gumroad License API (`https://api.gumroad.com/v2/licenses/verify`) is pre-configured in `extension/popup.js` with Product ID `HQsCxpaaJdd3Jx4LZcWg8w==`.
2. Add your Gumroad checkout URL to the **Get Pro License Key** button in `docs/index.html` and `extension/popup.html`.

## Publish
- **GitHub Pages (Free):** Repo Settings -> Pages -> Deploy from branch `main` -> `/docs` folder.
- **Microsoft Edge Add-ons:** Free developer registration.
- **Chrome Web Store:** One-time $5 developer registration fee.
