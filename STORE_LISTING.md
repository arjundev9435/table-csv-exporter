# Chrome Web Store & Microsoft Edge Add-ons Submission Guide

Your ready-to-upload zip file is located at:
`C:\Labs\table-csv-exporter\dist\gridclip-extension-v1.0.0.zip`

---

## 1. Store Listing Details (Copy & Paste)

- **Name:** `GridClip — Table & Grid to CSV, Markdown`
- **Short Summary (132 chars max):**
  `Export any HTML table, CSS Grid, or repeating div list to CSV, Google Sheets, JSON, or Markdown in 1 click. 100% local & private.`
- **Category:** `Productivity` (or `Workflow & Planning`)
- **Language:** `English`
- **Homepage URL:** `https://arjundev9435.github.io/table-csv-exporter/`
- **Privacy Policy URL:** `https://arjundev9435.github.io/table-csv-exporter/privacy.html`
- **Support Email:** `arjundev9435@gmail.com`

### Detailed Description
```text
GridClip turns any web table or modern CSS Grid list into clean, structured data in 1 click—without uploading your data to any server.

Old table-to-CSV extensions break on modern React, Notion, and SaaS dashboards built with <div> grids instead of <table> tags. GridClip detects HTML tables (including colspan/rowspan), ARIA grids, and repeating div rows cleanly right inside your browser.

FREE FEATURES (Unlimited, No Account Required):
• Detects HTML <table>, ARIA role="grid", and modern CSS Grid / Flexbox lists
• Live preview table with instant row search/filter
• Highlights the selected table directly on the webpage
• 1-click Download CSV (Excel-ready UTF-8 with BOM)
• 1-click Copy for Google Sheets / Excel (TSV)
• 1-click Copy Markdown (ready for Notion, GitHub, ChatGPT, Claude)
• 1-click Copy JSON

PRO FEATURES (Optional License Key):
• Multi-Page Collector: Gather rows across paginated tables into one combined export
• Batch Export: Export all detected tables on a page at once

100% LOCAL & PRIVATE:
All scanning and exporting happen locally in your browser. Zero tracking, zero analytics, and zero data sent to external servers.
```

---

## 2. Privacy & Permission Justifications (Required by Chrome Web Store)

- **Single Purpose Description:**
  `Detects tables and repeating grid lists on the user's active tab and exports them locally to CSV, TSV, Markdown, or JSON.`
- **`activeTab` justification:**
  `Used only when the user clicks the GridClip icon to access and scan the currently open tab for tables and grids.`
- **`scripting` justification:**
  `Used to inject the local DOM table-detection script on demand when the user opens the extension popup.`
- **`storage` justification:**
  `Used locally on the user's device to store their optional Pro license activation state and multi-page collected rows.`
- **Remote Code:** `No, I am not using remote code.`

---

## 3. Where to Upload (Step-by-Step)

1. **Microsoft Edge Add-ons ($0 Free):**
   - Sign in at https://partner.microsoft.com/dashboard/microsoftedge/overview
   - Upload `C:\Labs\table-csv-exporter\dist\gridclip-extension-v1.0.0.zip` and paste the fields above.
2. **Chrome Web Store ($5 One-Time Fee):**
   - Sign in at https://chrome.google.com/webstore/devconsole
   - Pay the one-time $5 developer registration fee.
   - Click **New Item** -> upload `C:\Labs\table-csv-exporter\dist\gridclip-extension-v1.0.0.zip`.
   - Take 2–3 screenshots of the extension popup open on `https://arjundev9435.github.io/table-csv-exporter/` (recommended size: `1280x800`) and upload them.
   - Submit for review!

---

## 4. Connect Lemon Squeezy (Free Until You Make a Sale)
1. Create a free store at https://www.lemonsqueezy.com/
2. Create a product called **GridClip Pro** ($7/month or $29/year) and enable **Generate license keys**.
3. Copy your Product ID into `EXPECTED_PRODUCT_ID` in `extension/popup.js`.
4. Copy your Checkout URL into `docs/index.html` (the "Get Pro License Key" button) and `extension/popup.html` (`#buyProLink`).
5. Push your update to GitHub and re-zip `extension/` for the store.
