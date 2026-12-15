/**
 * GridClip DOM Table & Grid Detector
 * Runs on-demand inside the active tab via chrome.scripting.executeScript.
 * Detects HTML <table>, ARIA [role="table"|"grid"], and repeating CSS Grid / div rows.
 */
(() => {
  const HIGHLIGHT_ATTR = 'data-gridclip-highlight';

  function isVisible(el) {
    if (!el || el.nodeType !== 1) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const rect = el.getBoundingClientRect();
    return rect.width > 0 && rect.height > 0;
  }

  function cleanText(raw) {
    return (raw || '').replace(/\s+/g, ' ').trim();
  }

  /**
   * Parses an HTML <table> into a normalized 2D array, resolving colspan and rowspan.
   */
  function extractHtmlTable(tableEl) {
    const trs = Array.from(tableEl.querySelectorAll('tr')).filter((tr) => {
      // Only include rows belonging directly to this table (avoid nested table rows)
      return tr.closest('table') === tableEl && isVisible(tr);
    });

    const grid = [];
    const spanMap = new Map(); // "r:c" -> value

    trs.forEach((tr, rowIdx) => {
      if (!grid[rowIdx]) grid[rowIdx] = [];
      let colIdx = 0;

      const cells = Array.from(tr.children).filter(
        (c) => (c.tagName === 'TH' || c.tagName === 'TD') && isVisible(c)
      );

      for (const cell of cells) {
        while (spanMap.has(`${rowIdx}:${colIdx}`)) {
          grid[rowIdx][colIdx] = spanMap.get(`${rowIdx}:${colIdx}`);
          colIdx++;
        }

        const text = cleanText(cell.innerText || cell.textContent);
        const colspan = Math.max(1, parseInt(cell.getAttribute('colspan') || '1', 10) || 1);
        const rowspan = Math.max(1, parseInt(cell.getAttribute('rowspan') || '1', 10) || 1);

        for (let r = 0; r < rowspan; r++) {
          for (let c = 0; c < colspan; c++) {
            const targetR = rowIdx + r;
            const targetC = colIdx + c;
            const val = r === 0 && c === 0 ? text : (r > 0 ? text : '');
            if (r === 0) {
              grid[targetR][targetC] = val;
            } else {
              spanMap.set(`${targetR}:${targetC}`, val);
            }
          }
        }
        colIdx += colspan;
      }

      while (spanMap.has(`${rowIdx}:${colIdx}`)) {
        grid[rowIdx][colIdx] = spanMap.get(`${rowIdx}:${colIdx}`);
        colIdx++;
      }
    });

    return normalizeGrid(grid);
  }

  /**
   * Parses ARIA [role="table"] or [role="grid"] elements.
   */
  function extractAriaGrid(gridEl) {
    const rows = Array.from(gridEl.querySelectorAll('[role="row"]')).filter(
      (r) => r.closest('[role="table"], [role="grid"]') === gridEl && isVisible(r)
    );

    const parsed = rows
      .map((row) => {
        const cells = Array.from(
          row.querySelectorAll('[role="columnheader"], [role="rowheader"], [role="cell"], [role="gridcell"]')
        ).filter((c) => c.closest('[role="row"]') === row && isVisible(c));
        return cells.map((c) => cleanText(c.innerText || c.textContent));
      })
      .filter((r) => r.some((cell) => cell.length > 0));

    return normalizeGrid(parsed);
  }

  /**
   * Extracts leaf-like text cells from a non-table repeating row element.
   */
  function extractCellsFromDivRow(rowEl) {
    const direct = Array.from(rowEl.children).filter(isVisible);
    if (direct.length >= 2) {
      return direct.map((child) => cleanText(child.innerText || child.textContent));
    }

    // Fallback: look one level deeper if wrapped inside a single container
    if (direct.length === 1) {
      const nested = Array.from(direct[0].children).filter(isVisible);
      if (nested.length >= 2) {
        return nested.map((child) => cleanText(child.innerText || child.textContent));
      }
    }
    return [];
  }

  /**
   * Detects modern div / CSS Grid / Flexbox repeating data lists.
   */
  function detectDivGrids(capturedElements) {
    const results = [];
    const candidates = Array.from(document.querySelectorAll('div, section, ul, ol')).filter((el) => {
      if (!isVisible(el)) return false;
      if (el.closest('nav, header, footer, [role="navigation"]')) return false;
      if (capturedElements.some((cap) => cap.contains(el) || el.contains(cap))) return false;
      return true;
    });

    for (const container of candidates) {
      const children = Array.from(container.children).filter(isVisible);
      if (children.length < 3 || children.length > 2000) continue;

      // Group children by tagName to ensure repeating row structure
      const firstTag = children[0].tagName;
      const sameTagCount = children.filter((c) => c.tagName === firstTag).length;
      if (sameTagCount / children.length < 0.8) continue;

      const rows = children.map(extractCellsFromDivRow).filter((r) => r.length >= 2);
      if (rows.length < 3) continue;

      // Check column count consistency across rows
      const colCounts = rows.map((r) => r.length);
      const modeCols = mostFrequent(colCounts);
      if (modeCols < 2 || modeCols > 25) continue;

      const consistentRows = rows.filter((r) => Math.abs(r.length - modeCols) <= 1);
      if (consistentRows.length / rows.length < 0.75) continue;

      // Require non-empty meaningful text
      const nonEmptyRows = consistentRows.filter((r) => r.filter(Boolean).length >= 2);
      if (nonEmptyRows.length < 3) continue;

      const normalized = normalizeGrid(nonEmptyRows);
      if (normalized.length >= 3 && normalized[0].length >= 2) {
        results.push({ el: container, kind: 'Div Grid / List', rows: normalized });
        capturedElements.push(container);
      }
    }

    return results;
  }

  function mostFrequent(arr) {
    const counts = new Map();
    let best = 0;
    let bestCount = 0;
    for (const val of arr) {
      const next = (counts.get(val) || 0) + 1;
      counts.set(val, next);
      if (next > bestCount) {
        best = val;
        bestCount = next;
      }
    }
    return best;
  }

  function normalizeGrid(rows) {
    const filtered = rows.filter((r) => Array.isArray(r) && r.some((cell) => cell !== ''));
    if (filtered.length === 0) return [];
    const maxCols = Math.max(...filtered.map((r) => r.length));
    return filtered.map((r) => {
      const copy = r.slice(0, maxCols);
      while (copy.length < maxCols) copy.push('');
      return copy;
    });
  }

  function clearHighlights() {
    document.querySelectorAll(`[${HIGHLIGHT_ATTR}]`).forEach((el) => {
      el.style.outline = el.getAttribute('data-gridclip-prev-outline') || '';
      el.style.outlineOffset = el.getAttribute('data-gridclip-prev-offset') || '';
      el.removeAttribute(HIGHLIGHT_ATTR);
      el.removeAttribute('data-gridclip-prev-outline');
      el.removeAttribute('data-gridclip-prev-offset');
    });
  }

  function highlightElement(el) {
    clearHighlights();
    if (!el) return;
    el.setAttribute(HIGHLIGHT_ATTR, '1');
    el.setAttribute('data-gridclip-prev-outline', el.style.outline || '');
    el.setAttribute('data-gridclip-prev-offset', el.style.outlineOffset || '');
    el.style.outline = '3px solid #6366f1';
    el.style.outlineOffset = '2px';
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  function scanPage() {
    const detected = [];
    const capturedElements = [];

    // 1. Standard HTML <table>
    for (const table of document.querySelectorAll('table')) {
      if (!isVisible(table)) continue;
      const rows = extractHtmlTable(table);
      if (rows.length >= 2 && rows[0].length >= 1) {
        detected.push({ el: table, kind: 'HTML Table', rows });
        capturedElements.push(table);
      }
    }

    // 2. ARIA [role="table"] and [role="grid"]
    for (const gridEl of document.querySelectorAll('[role="table"], [role="grid"]')) {
      if (!isVisible(gridEl)) continue;
      if (capturedElements.some((cap) => cap.contains(gridEl) || gridEl.contains(cap))) continue;
      const rows = extractAriaGrid(gridEl);
      if (rows.length >= 2 && rows[0].length >= 2) {
        detected.push({ el: gridEl, kind: 'ARIA Grid', rows });
        capturedElements.push(gridEl);
      }
    }

    // 3. Modern CSS Grid / Flexbox / div repeating rows
    detected.push(...detectDivGrids(capturedElements));

    // Store element references on window for hover/selection highlighting
    window.__gridClipElements = detected.map((d) => d.el);
    window.__gridClipHighlight = (index) => {
      if (index === null || index === undefined || index < 0) {
        clearHighlights();
        return;
      }
      highlightElement(window.__gridClipElements[index]);
    };

    return detected.map((item, idx) => ({
      index: idx,
      kind: item.kind,
      rowCount: item.rows.length,
      colCount: item.rows[0]?.length || 0,
      rows: item.rows
    }));
  }

  return scanPage();
})();
