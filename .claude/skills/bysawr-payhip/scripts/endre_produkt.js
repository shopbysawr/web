// Kjør på payhip.com/product/edit/<KEY>. Finner produktet i products.json ut fra KEY
// og setter de feltene som finnes: newname, newslug, newdesc, newstatus. Lagrer etterpå.
// eval(await (await fetch('http://127.0.0.1:8765/endre_produkt.js',{cache:'no-store'})).text())
(async () => {
  const L = await (await fetch('http://127.0.0.1:8765/products.json', { cache: 'no-store' })).json();
  const key = location.pathname.split('/').pop();
  const p = L.find(x => x.key === key);
  if (!p) { window.__ed = 'fant ikke ' + key; return; }
  const set = (n, v) => {
    const e = document.querySelector('[name=' + n + ']');
    e.value = v;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new Event('change', { bubbles: true }));
  };
  if (p.newname) set('p_name', p.newname);
  if (p.newslug) set('product_slug', p.newslug);
  if (p.newdesc) {
    document.querySelector('.ql-editor').innerHTML = p.newdesc;
    await new Promise(r => setTimeout(r, 500));
    set('p_desc', p.newdesc);
  }
  if (p.newstatus) document.querySelector('input[name=product_status][value=' + p.newstatus + ']').click();
  window.__ed = p.newname || p.name;
  setTimeout(() => document.querySelector('input[name=edit]').click(), 300);
})();
