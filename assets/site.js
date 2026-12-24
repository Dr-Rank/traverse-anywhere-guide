const menu = document.getElementById('menu');
const sidebar = document.getElementById('sidebar');
const mobile = window.matchMedia('(max-width: 650px)');

function setContentsOpen(open) {
  sidebar.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  if (open) sidebar.focus({ preventScroll: true });
}

menu.addEventListener('click', () => setContentsOpen(!sidebar.classList.contains('open')));
sidebar.addEventListener('click', event => {
  if (mobile.matches && event.target.closest('a')) setContentsOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && sidebar.classList.contains('open')) {
    setContentsOpen(false);
    menu.focus({ preventScroll: true });
  }
});
mobile.addEventListener('change', () => setContentsOpen(false));

document.getElementById('print').addEventListener('click', () => window.print());
document.querySelectorAll('figure img').forEach(image => image.loading = 'lazy');

const search = document.getElementById('search');
const results = document.getElementById('results');
const sections = [...document.querySelectorAll('.sheet')];
search.addEventListener('input', () => {
  results.replaceChildren();
  const query = search.value.toLowerCase().trim();
  if (!query) return;
  const words = query.split(/\s+/);
  const found = sections.filter(section => words.every(word => section.textContent.toLowerCase().includes(word)));
  const titleScore = section => words.filter(word => (section.getAttribute('aria-label') || 'Cover').toLowerCase().includes(word)).length;
  found.sort((a, b) => titleScore(b) - titleScore(a));
  for (const section of found.slice(0, 8)) {
    const link = document.createElement('a');
    link.href = '#' + section.id;
    link.textContent = section.getAttribute('aria-label') || 'Cover';
    results.append(link);
  }
  if (!found.length) results.textContent = 'No matches. Try a shorter search.';
});

// Retain table semantics and expose column headings in each mobile card.
document.querySelectorAll('main table').forEach(table => {
  const headings = [...(table.tHead?.rows[0]?.cells || [])].map(cell => cell.textContent.trim());
  if (!headings.length || table.querySelector('[colspan], [rowspan]')) return;
  table.setAttribute('role', 'table');
  table.tHead.setAttribute('role', 'rowgroup');
  [...table.tHead.rows].forEach(row => {
    row.setAttribute('role', 'row');
    [...row.cells].forEach(cell => cell.setAttribute('role', 'columnheader'));
  });
  [...table.tBodies].forEach(body => {
    body.setAttribute('role', 'rowgroup');
    [...body.rows].forEach(row => {
      row.setAttribute('role', 'row');
      [...row.cells].forEach((cell, index) => {
        cell.setAttribute('role', cell.tagName === 'TH' ? 'rowheader' : 'cell');
        if (headings.length <= 2 || index === 0 || !headings[index]) return;
        let label = cell.querySelector('.plugin-table-label, .table-cell-label');
        if (!label) {
          label = document.createElement('span');
          label.textContent = headings[index];
          cell.prepend(label);
        }
        label.classList.add('table-cell-label');
        label.setAttribute('aria-hidden', 'true');
      });
    });
  });
  table.classList.add('mobile-table');
});
