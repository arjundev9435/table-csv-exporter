(() => {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const demoPanels = document.querySelectorAll('.demo-panel');
  const runDemoBtn = document.getElementById('runDemoBtn');
  const demoOutputBox = document.getElementById('demoOutputBox');
  const demoOutputMeta = document.getElementById('demoOutputMeta');
  const demoPreviewCode = document.getElementById('demoPreviewCode');
  const demoDownloadCsv = document.getElementById('demoDownloadCsv');
  const demoCopyMd = document.getElementById('demoCopyMd');
  const demoCopyJson = document.getElementById('demoCopyJson');
  const demoToast = document.getElementById('demoToast');

  let activeTarget = 'htmlTableDemo';
  let extractedRows = [];

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => b.classList.remove('active'));
      demoPanels.forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      activeTarget = btn.dataset.target;
      document.getElementById(activeTarget).classList.add('active');
      if (!demoOutputBox.classList.contains('hidden')) {
        extractActiveDemo();
      }
    });
  });

  runDemoBtn.addEventListener('click', extractActiveDemo);

  function extractActiveDemo() {
    if (activeTarget === 'htmlTableDemo') {
      const table = document.getElementById('sampleHtmlTable');
      extractedRows = Array.from(table.querySelectorAll('tr')).map((tr) =>
        Array.from(tr.children).map((cell) => cell.innerText.trim())
      );
      demoOutputMeta.textContent = `Detected HTML Table • ${extractedRows.length} rows × ${extractedRows[0].length} columns`;
    } else {
      const grid = document.getElementById('sampleDivGrid');
      extractedRows = Array.from(grid.querySelectorAll('[role="row"]')).map((row) =>
        Array.from(row.children).map((cell) => cell.innerText.trim())
      );
      demoOutputMeta.textContent = `Detected CSS Div Grid • ${extractedRows.length} rows × ${extractedRows[0].length} columns`;
    }

    demoPreviewCode.textContent = toMarkdown(extractedRows);
    demoOutputBox.classList.remove('hidden');
  }

  function toMarkdown(rows) {
    if (!rows.length) return '';
    const lines = [];
    lines.push(`| ${rows[0].join(' | ')} |`);
    lines.push(`| ${rows[0].map(() => '---').join(' | ')} |`);
    rows.slice(1).forEach((r) => lines.push(`| ${r.join(' | ')} |`));
    return lines.join('\n');
  }

  function toCsv(rows) {
    const esc = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
    return rows.map((r) => r.map(esc).join(',')).join('\r\n');
  }

  function toJson(rows) {
    const headers = rows[0];
    return JSON.stringify(
      rows.slice(1).map((r) => {
        const obj = {};
        headers.forEach((h, i) => (obj[h] = r[i]));
        return obj;
      }),
      null,
      2
    );
  }

  function notify(msg) {
    demoToast.textContent = msg;
    demoToast.classList.remove('hidden');
    clearTimeout(notify._t);
    notify._t = setTimeout(() => demoToast.classList.add('hidden'), 2200);
  }

  demoDownloadCsv.addEventListener('click', () => {
    const blob = new Blob(['\uFEFF' + toCsv(extractedRows)], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'gridclip-demo.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('Sample CSV downloaded!');
  });

  demoCopyMd.addEventListener('click', async () => {
    await navigator.clipboard.writeText(toMarkdown(extractedRows));
    notify('Markdown copied to clipboard!');
  });

  demoCopyJson.addEventListener('click', async () => {
    await navigator.clipboard.writeText(toJson(extractedRows));
    notify('JSON copied to clipboard!');
  });
})();
