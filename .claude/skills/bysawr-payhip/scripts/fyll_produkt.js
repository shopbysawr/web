// Fyller ut payhip.com/product/add/digital for produkt nr. i i products.json.
// Last inn: eval(await (await fetch('http://127.0.0.1:8765/fyll_produkt.js',{cache:'no-store'})).text())
// Kjør: window.__run(0)  – følg med på window.__st til den sier "ready ...".
// Kolleksjonene krysses av, men lagre (input[name=add]) gjør du selv etterpå.
window.__run = async (i, status = 'unlisted') => {
  const S = m => (window.__st = m);
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const base = 'http://127.0.0.1:8765/';
  const enc = s => s.split('/').map(encodeURIComponent).join('/');
  const L = await (await fetch(base + 'products.json', { cache: 'no-store' })).json();
  const p = L[i];
  const add = async (inp, url, name, type) => {
    const b = await (await fetch(base + enc(url), { cache: 'no-store' })).blob();
    const dt = new DataTransfer();
    dt.items.add(new File([b], name, { type }));
    inp.files = dt.files;
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  };
  const ins = [...document.querySelectorAll('input[type=file]')];
  const ext = p.file.split('.').pop().toLowerCase();
  const mime = { mov: 'video/quicktime', mp4: 'video/mp4', zip: 'application/zip', psd: 'image/vnd.adobe.photoshop', png: 'image/png' }[ext] || 'application/octet-stream';
  S('uploading file');
  await add(ins[0], p.file, p.dl, mime);
  for (let t = 0; t < 240; t++) {
    const row = [...document.querySelectorAll('.file-name-and-file-size')].find(e => e.textContent.includes(p.dl));
    if (row && !/%/.test(row.parentElement.textContent)) break;
    await sleep(1000);
  }
  S('uploading image');
  await add(ins[1], p.gif, p.slug + '.' + p.gif.split('.').pop(), p.gif.endsWith('.gif') ? 'image/gif' : 'image/png');
  await sleep(6000);
  const set = (n, v) => {
    const e = document.querySelector('[name=' + n + ']');
    e.value = v;
    e.dispatchEvent(new Event('input', { bubbles: true }));
    e.dispatchEvent(new Event('change', { bubbles: true }));
  };
  set('p_name', p.name);
  set('p_price', Number(p.price).toFixed(2));
  set('seo_description', p.seo);
  document.querySelector('.ql-editor').innerHTML = p.desc;
  await sleep(500);
  set('p_desc', p.desc);
  document.querySelector('input[name=product_status][value=' + status + ']').click();
  const miss = [];
  for (const id of p.cols || []) {
    const c = document.querySelector('input[name="associated_collections[]"][value="' + id + '"]');
    if (!c) { miss.push(id); continue; }
    if (!c.checked) c.click();
  }
  S('ready ' + p.name + (miss.length ? ' MANGLER kolleksjon ' + miss.join(',') : ''));
};
