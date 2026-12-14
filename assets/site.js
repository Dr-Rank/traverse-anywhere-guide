const menu=document.getElementById('menu');menu.addEventListener('click',()=>{const open=document.getElementById('sidebar').classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});document.getElementById('print').addEventListener('click',()=>window.print());document.querySelectorAll('figure img').forEach(i=>i.loading='lazy');const search=document.getElementById('search'),results=document.getElementById('results');const sections=[...document.querySelectorAll('.sheet')];search.addEventListener('input',()=>{results.replaceChildren();const q=search.value.toLowerCase().trim();if(!q)return;const words=q.split(/\s+/);let found=sections.filter(s=>words.every(w=>s.textContent.toLowerCase().includes(w)));const titleScore=s=>words.filter(w=>(s.getAttribute('aria-label')||'Cover').toLowerCase().includes(w)).length;found.sort((a,b)=>titleScore(b)-titleScore(a));for(const s of found.slice(0,8)){const a=document.createElement('a');a.href='#'+s.id;a.textContent=s.getAttribute('aria-label')||'Cover';results.append(a);}if(!found.length)results.textContent='No matches. Try a shorter search.';});document.querySelectorAll('#sidebar a').forEach(a=>a.addEventListener('click',()=>{if(innerWidth<=650){document.getElementById('sidebar').classList.remove('open');menu.setAttribute('aria-expanded','false');}}));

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
