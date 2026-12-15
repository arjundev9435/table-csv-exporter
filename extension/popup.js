// Replace with your real Lemon Squeezy Product ID when you publish your Pro product
const EXPECTED_PRODUCT_ID = null;

let detectedTables = [];
let activeTabId = null;
let isProActive = false;
let collectedRows = [];

const el = {
  statusSection: document.getElementById('statusSection'),
  statusTitle: document.getElementById('statusTitle'),
  statusDesc: document.getElementById('statusDesc'),
  controlsSection: document.getElementById('controlsSection'),
  previewSection: document.getElementById('previewSection'),
  actionsSection: document.getElementById('actionsSection'),
  proToolsSection: document.getElementById('proToolsSection'),
  tableSelect: document.getElementById('tableSelect'),
  kindBadge: document.getElementById('kindBadge'),
  rescanBtn: document.getElementById('rescanBtn'),
  filterInput: document.getElementById('filterInput'),
  hasHeaderCheckbox: document.getElementById('hasHeaderCheckbox'),
  metaStats: document.getElementById('metaStats'),
  previewTable: document.getElementById('previewTable'),
  previewNote: document.getElementById('previewNote'),
  downloadCsvBtn: document.getElementById('downloadCsvBtn'),
  copyTsvBtn: document.getElementById('copyTsvBtn'),
  copyMarkdownBtn: document.getElementById('copyMarkdownBtn'),
  copyJsonBtn: document.getElementById('copyJsonBtn'),
  appendPageBtn: document.getElementById('appendPageBtn'),
  exportCollectedBtn: document.getElementById('exportCollectedBtn'),
  clearCollectedBtn: document.getElementById('clearCollectedBtn'),
  collectedCount: document.getElementById('collectedCount'),
  batchExportBtn: document.getElementById('batchExportBtn'),
  toast: document.getElementById('toast'),
  proBadge: document.getElementById('proBadge'),
  toggleLicenseBtn: document.getElementById('toggleLicenseBtn'),
  licenseDrawer: document.getElementById('licenseDrawer'),
  licenseKeyInput: document.getElementById('licenseKeyInput'),
  activateKeyBtn: document.getElementById('activateKeyBtn'),
  deactivateKeyBtn: document.getElementById('deactivateKeyBtn'),
  licenseStatus: document.getElementById('licenseStatus')
};

document.addEventListener('DOMContentLoaded', async () => {
  await checkStoredLicense();
  await loadCollectedRows();
  await scanActiveTab();
});

window.addEventListener('unload', () => {
  if (activeTabId !== null) highlightTableOnPage(-1);
});

el.tableSelect.addEventListener('change', () => {
  el.filterInput.value = '';
  const idx = parseInt(el.tableSelect.value, 10);
  renderCurrentView();
  highlightTableOnPage(idx);
});

el.hasHeaderCheckbox.addEventListener('change', renderCurrentView);
el.filterInput.addEventListener('input', renderCurrentView);
el.rescanBtn.addEventListener('click', scanActiveTab);

el.downloadCsvBtn.addEventListener('click', () => exportCsvRows(getFilteredRows(), `gridclip-export-${Date.now()}.csv`));
el.copyTsvBtn.addEventListener('click', copyTsvForSheets);
el.copyMarkdownBtn.addEventListener('click', copyMarkdown);
el.copyJsonBtn.addEventListener('click', copyJson);

el.appendPageBtn.addEventListener('click', handleAppendPage);
el.exportCollectedBtn.addEventListener('click', () => exportCsvRows(collectedRows, `gridclip-multipage-${Date.now()}.csv`));
el.clearCollectedBtn.addEventListener('click', clearCollectedRows);
el.batchExportBtn.addEventListener('click', handleBatchExportAll);

el.toggleLicenseBtn.addEventListener('click', () => {
  el.licenseDrawer.classList.toggle('hidden');
});

el.activateKeyBtn.addEventListener('click', async () => {
  const key = el.licenseKeyInput.value.trim();
  if (!key) {
    setLicenseStatus('Please enter a license key.', false);
    return;
  }
  await activateLemonSqueezyKey(key);
});

el.deactivateKeyBtn.addEventListener('click', async () => {
  await chrome.storage.local.remove(['isLicensed', 'licenseKey', 'lastCheckedAt']);
  el.licenseKeyInput.value = '';
  setProUi(false);
  setLicenseStatus('License removed from this browser.', true);
});

async function scanActiveTab() {
  showStatus('Scanning page...', 'Looking for HTML tables, ARIA grids, and repeating lists.');
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (!tab || !tab.id) {
      showStatus('No active tab', 'Switch to a webpage tab and try again.');
      return;
    }
    activeTabId = tab.id;

    if (tab.url && (tab.url.startsWith('chrome://') || tab.url.startsWith('edge://') || tab.url.startsWith('about:'))) {
      showStatus('System page', 'Open any regular website to export tables or grids.');
      return;
    }

    const injectionResults = await chrome.scripting.executeScript({
      target: { tabId: activeTabId },
      files: ['detector.js']
    });

    detectedTables = injectionResults?.[0]?.result || [];
    if (detectedTables.length === 0) {
      showStatus('No tables found', 'Scroll to load dynamic content, then click Rescan.');
      return;
    }

    populateSelector();
    el.statusSection.classList.add('hidden');
    el.controlsSection.classList.remove('hidden');
    el.previewSection.classList.remove('hidden');
    el.actionsSection.classList.remove('hidden');
    el.proToolsSection.classList.remove('hidden');

    renderCurrentView();
    highlightTableOnPage(0);
  } catch (err) {
    showStatus('Cannot scan page', err.message);
  }
}

function showStatus(title, desc) {
  el.statusTitle.textContent = title;
  el.statusDesc.textContent = desc;
  el.statusSection.classList.remove('hidden');
  el.controlsSection.classList.add('hidden');
  el.previewSection.classList.add('hidden');
  el.actionsSection.classList.add('hidden');
  el.proToolsSection.classList.add('hidden');
}

function populateSelector() {
  el.tableSelect.innerHTML = '';
  detectedTables.forEach((tbl, idx) => {
    const option = document.createElement('option');
    option.value = String(idx);
    option.textContent = `#${idx + 1} ${tbl.label} (${tbl.rowCount}×${tbl.colCount})`;
    el.tableSelect.appendChild(option);
  });
}

function getSelectedTable() {
  const idx = parseInt(el.tableSelect.value, 10) || 0;
  return detectedTables[idx];
}

function getFilteredRows() {
  const table = getSelectedTable();
  if (!table) return [];

  const query = el.filterInput.value.trim().toLowerCase();
  if (!query) return table.rows;

  const hasHeader = el.hasHeaderCheckbox.checked;
  if (hasHeader && table.rows.length > 0) {
    const header = table.rows[0];
    const matching = table.rows.slice(1).filter((row) =>
      row.some((cell) => cell.toLowerCase().includes(query))
    );
    return [header, ...matching];
  }

  return table.rows.filter((row) =>
    row.some((cell) => cell.toLowerCase().includes(query))
  );
}

function renderCurrentView() {
  const table = getSelectedTable();
  if (!table) return;

  el.kindBadge.textContent = table.kind;
  const rows = getFilteredRows();
  const hasHeader = el.hasHeaderCheckbox.checked;
  const maxPreviewRows = 15;
  const rowsToShow = rows.slice(0, maxPreviewRows);

  el.metaStats.textContent = `${rows.length} rows × ${table.colCount} cols`;
  el.previewTable.innerHTML = '';

  rowsToShow.forEach((row, rIdx) => {
    const tr = document.createElement('tr');
    const isHeaderRow = hasHeader && rIdx === 0;
    row.forEach((cell) => {
      const cellEl = document.createElement(isHeaderRow ? 'th' : 'td');
      cellEl.textContent = cell;
      cellEl.title = cell;
      tr.appendChild(cellEl);
    });
    el.previewTable.appendChild(tr);
  });

  if (rows.length > maxPreviewRows) {
    el.previewNote.textContent = `Showing ${maxPreviewRows} of ${rows.length} rows. Full dataset exports.`;
    el.previewNote.classList.remove('hidden');
  } else {
    el.previewNote.classList.add('hidden');
  }
}

function highlightTableOnPage(idx) {
  if (activeTabId === null) return;
  chrome.scripting
    .executeScript({
      target: { tabId: activeTabId },
      func: (index) => {
        if (typeof window.__gridClipHighlight === 'function') {
          window.__gridClipHighlight(index);
        }
      },
      args: [idx]
    })
    .catch(() => {});
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function exportCsvRows(rows, filename) {
  if (!rows || rows.length === 0) return;
  const csvLines = rows.map((row) => row.map(escapeCsvCell).join(','));
  const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);

  showToast(`Downloaded ${rows.length} rows as CSV`);
}

async function copyTsvForSheets() {
  const rows = getFilteredRows();
  if (rows.length === 0) return;

  const cleanTsvCell = (v) => String(v ?? '').replace(/[\t\r\n]+/g, ' ');
  const tsv = rows.map((row) => row.map(cleanTsvCell).join('\t')).join('\n');
  await navigator.clipboard.writeText(tsv);
  showToast('Copied! Paste directly into Sheets or Excel');
}

async function copyMarkdown() {
  const table = getSelectedTable();
  const rows = getFilteredRows();
  if (!table || rows.length === 0) return;

  const hasHeader = el.hasHeaderCheckbox.checked;
  const colCount = table.colCount;
  const escapeMd = (v) => String(v ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');

  const lines = [];
  if (hasHeader) {
    lines.push(`| ${rows[0].map(escapeMd).join(' | ')} |`);
    lines.push(`| ${Array(colCount).fill('---').join(' | ')} |`);
    for (let i = 1; i < rows.length; i++) {
      lines.push(`| ${rows[i].map(escapeMd).join(' | ')} |`);
    }
  } else {
    const genericHeaders = Array.from({ length: colCount }, (_, i) => `Col ${i + 1}`);
    lines.push(`| ${genericHeaders.join(' | ')} |`);
    lines.push(`| ${Array(colCount).fill('---').join(' | ')} |`);
    for (const row of rows) {
      lines.push(`| ${row.map(escapeMd).join(' | ')} |`);
    }
  }

  await navigator.clipboard.writeText(lines.join('\n'));
  showToast('Markdown table copied!');
}

async function copyJson() {
  const rows = getFilteredRows();
  if (rows.length === 0) return;

  const hasHeader = el.hasHeaderCheckbox.checked;
  let output;

  if (hasHeader && rows.length > 1) {
    const headers = rows[0].map((h, i) => (h ? h : `column_${i + 1}`));
    output = rows.slice(1).map((row) => {
      const obj = {};
      headers.forEach((h, i) => {
        obj[h] = row[i] ?? '';
      });
      return obj;
    });
  } else {
    output = rows;
  }

  await navigator.clipboard.writeText(JSON.stringify(output, null, 2));
  showToast('JSON copied to clipboard!');
}

// --- Pro Features: Multi-Page Collector & Batch Export ---

function requirePro() {
  if (isProActive) return true;
  el.licenseDrawer.classList.remove('hidden');
  setLicenseStatus('Pro feature — activate your license key to unlock.', false);
  return false;
}

async function loadCollectedRows() {
  const data = await chrome.storage.local.get(['collectedRows']);
  collectedRows = Array.isArray(data.collectedRows) ? data.collectedRows : [];
  updateCollectedUi();
}

function updateCollectedUi() {
  el.collectedCount.textContent = `${collectedRows.length} collected rows`;
  if (collectedRows.length > 0) {
    el.exportCollectedBtn.classList.remove('hidden');
    el.clearCollectedBtn.classList.remove('hidden');
  } else {
    el.exportCollectedBtn.classList.add('hidden');
    el.clearCollectedBtn.classList.add('hidden');
  }
}

async function handleAppendPage() {
  if (!requirePro()) return;
  const rows = getFilteredRows();
  if (rows.length === 0) return;

  const hasHeader = el.hasHeaderCheckbox.checked;
  const rowsToAdd = collectedRows.length > 0 && hasHeader && rows.length > 1 ? rows.slice(1) : rows;
  collectedRows = [...collectedRows, ...rowsToAdd];
  await chrome.storage.local.set({ collectedRows });
  updateCollectedUi();
  showToast(`Added ${rowsToAdd.length} rows (${collectedRows.length} total)`);
}

async function clearCollectedRows() {
  collectedRows = [];
  await chrome.storage.local.remove(['collectedRows']);
  updateCollectedUi();
  showToast('Cleared collected rows');
}

function handleBatchExportAll() {
  if (!requirePro()) return;
  if (detectedTables.length === 0) return;

  const combined = [];
  detectedTables.forEach((tbl, i) => {
    combined.push([`--- Table #${i + 1}: ${tbl.label} (${tbl.kind}) ---`]);
    combined.push(...tbl.rows);
    combined.push([]);
  });

  exportCsvRows(combined, `gridclip-all-tables-${Date.now()}.csv`);
}

function showToast(msg) {
  el.toast.textContent = msg;
  el.toast.classList.remove('hidden');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    el.toast.classList.add('hidden');
  }, 2200);
}

// --- Lemon Squeezy Zero-Backend Licensing ---

async function getInstanceId() {
  const data = await chrome.storage.local.get(['instanceId']);
  if (data.instanceId) return data.instanceId;
  const newId = crypto.randomUUID();
  await chrome.storage.local.set({ instanceId: newId });
  return newId;
}

async function checkStoredLicense() {
  const data = await chrome.storage.local.get(['isLicensed', 'licenseKey', 'instanceId', 'lastCheckedAt']);
  if (data.isLicensed) {
    setProUi(true);
    if (data.licenseKey) el.licenseKeyInput.value = data.licenseKey;
  }
  if (!data.licenseKey || !data.instanceId) return;

  const oneDayMs = 24 * 60 * 60 * 1000;
  if (data.lastCheckedAt && Date.now() - data.lastCheckedAt < oneDayMs) return;

  try {
    const res = await fetch('https://api.lemonsqueezy.com/v1/licenses/validate', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        license_key: data.licenseKey,
        instance_id: data.instanceId
      })
    });
    const result = await res.json();
    const productMatches = !EXPECTED_PRODUCT_ID || result?.meta?.product_id === EXPECTED_PRODUCT_ID;
    const active = Boolean(result.valid && result.license_key?.status === 'active' && productMatches);
    await chrome.storage.local.set({ isLicensed: active, lastCheckedAt: Date.now() });
    setProUi(active);
  } catch {
    // Preserve cached state offline
  }
}

async function activateLemonSqueezyKey(licenseKey) {
  setLicenseStatus('Activating...', true);
  try {
    const instanceId = await getInstanceId();
    const res = await fetch('https://api.lemonsqueezy.com/v1/licenses/activate', {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        license_key: licenseKey,
        instance_name: `GridClip (${instanceId.slice(0, 6)})`
      })
    });
    const result = await res.json();
    const productMatches = !EXPECTED_PRODUCT_ID || result?.meta?.product_id === EXPECTED_PRODUCT_ID;

    if (result.activated && productMatches) {
      await chrome.storage.local.set({
        isLicensed: true,
        licenseKey,
        instanceId,
        lastCheckedAt: Date.now()
      });
      setProUi(true);
      setLicenseStatus('Pro license activated!', true);
    } else {
      setLicenseStatus(result.error || 'Invalid license key.', false);
    }
  } catch {
    setLicenseStatus('Network error while activating key.', false);
  }
}

function setProUi(isPro) {
  isProActive = Boolean(isPro);
  document.querySelectorAll('.mini-pro').forEach((badge) => {
    badge.classList.toggle('hidden', isProActive);
  });

  if (isProActive) {
    el.proBadge.textContent = 'Pro';
    el.proBadge.classList.remove('badge-free');
    el.proBadge.classList.add('badge-pro');
    el.toggleLicenseBtn.textContent = 'Pro Active';
    el.deactivateKeyBtn.classList.remove('hidden');
  } else {
    el.proBadge.textContent = 'Free';
    el.proBadge.classList.add('badge-free');
    el.proBadge.classList.remove('badge-pro');
    el.toggleLicenseBtn.textContent = 'Pro License';
    el.deactivateKeyBtn.classList.add('hidden');
  }
}

function setLicenseStatus(msg, ok) {
  el.licenseStatus.textContent = msg;
  el.licenseStatus.style.color = ok ? '#10b981' : '#ef4444';
}
