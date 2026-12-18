# Microsoft Edge Add-ons & Chrome Web Store Submission Guide

Your ready-to-upload zip file is located at:
`C:\Labs\table-csv-exporter\dist\gridclip-extension-v1.0.0.zip`

---

## 1. Store Listing Details (Copy & Paste)

- **Name:** `GridClip — Table & Grid to CSV, Markdown`
- **Short Summary (132 chars max):**
  `Export any HTML table, CSS Grid, or repeating div list to CSV, Google Sheets, JSON, or Markdown in 1 click. 100% local & free.`
- **Category:** `Productivity`
- **Language:** `English`
- **Homepage URL:** `https://arjundev9435.github.io/table-csv-exporter/`
- **Privacy Policy URL:** `https://arjundev9435.github.io/table-csv-exporter/privacy.html`
- **Support Email:** `arjundev9435@gmail.com`

### Detailed Description
```text
GridClip turns any web table or modern CSS Grid list into clean, structured data in 1 click—without uploading your data to any server.

Old table-to-CSV extensions break on modern React, Notion, and SaaS dashboards built with <div> grids instead of <table> tags. GridClip detects HTML tables (including colspan/rowspan), ARIA grids, and repeating div rows cleanly right inside your browser.

FEATURES (100% Free, No Account Required):
• Detects HTML <table>, ARIA role="grid", and modern CSS Grid / Flexbox lists
• Live preview table with instant row search/filter
• Highlights the selected table directly on the webpage
• 1-click Download CSV (Excel-ready UTF-8 with BOM)
• 1-click Copy for Google Sheets / Excel (TSV)
• 1-click Copy Markdown (ready for Notion, GitHub, ChatGPT, Claude)
• 1-click Copy JSON
• Multi-Page Collector: Gather rows across paginated tables into one combined export
• Batch Export: Export all detected tables on a page at once

100% LOCAL & PRIVATE:
All scanning and exporting happen locally in your browser. Zero external network requests, zero tracking, and zero login required.
```

---

## 2. Privacy & Permission Justifications

- **Single Purpose Description:**
  `Detects tables and repeating grid lists on the user's active tab and exports them locally to CSV, TSV, Markdown, or JSON.`
- **`activeTab` justification:**
  `Used only when the user clicks the GridClip icon to access and scan the currently open tab for tables and grids.`
- **`scripting` justification:**
  `Used to inject the local DOM table-detection script on demand when the user opens the extension popup.`
- **`storage` justification:**
  `Used locally on the user's device to store multi-page collected rows while the user gathers paginated tables.`
- **Remote Code:** `No, I am not using remote code.`

---

## 3. Publish Free on Microsoft Edge Add-ons ($0)
1. Sign in with your Microsoft account at https://partner.microsoft.com/dashboard/microsoftedge/overview
2. Click **Create new extension**.
3. Upload `C:\Labs\table-csv-exporter\dist\gridclip-extension-v1.0.0.zip`.
4. Paste the listing details and Privacy Policy URL above, add 1–2 screenshots of the popup open on `https://arjundev9435.github.io/table-csv-exporter/`, and click **Publish**.
