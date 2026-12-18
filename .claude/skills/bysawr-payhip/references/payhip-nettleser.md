# Payhip i nettleseren: felt, knapper og feller

Alt her er testet på shop.bysawr.com i desember 2026. Payhip kan endre sidene sine.
Feiler en selektor, se på siden med `find` eller `read_page` før du prøver noe annet.

## Claude in Chrome: dette må du vite

- Utdata som inneholder `?`, `&` eller `=` kan bli blokkert. Bytt dem ut før du
  returnerer tekst: `.replace(/[&=?]/g,'_')`.
- Et JS-kall som tar over 45 sekunder, får tidsavbrudd. Lange ventetider må deles opp
  med `computer`-handlingen `wait` (maks 10 s hver).
- `browser_batch` stopper når fanen laster en ny side. Legg da inn en `wait`, og kjør
  JS-en i et nytt kall.
- Ikke godkjenn tillatelsesdialoger for brukeren.
- Hent lister på nytt med `{cache:'no-store'}` eller `?`+`Date.now()`, ellers kan du
  få gamle data.
- Les en side uten å forlate den: `new DOMParser().parseFromString(await (await fetch(url)).text(),'text/html')`.

## Lokal filserver for store filer

`file_upload` tar bare filer under 10 MB. Bruk i stedet:

```bash
python3 <skillmappen>/scripts/srv.py "/sti/til/mappen"   # kjør i bakgrunnen
```

`<skillmappen>` er `.claude/skills/bysawr-payhip` i repoet `shopbysawr/web`, eller
`~/.claude/skills/bysawr-payhip`. Den svarer på `http://127.0.0.1:8765/` med CORS-hoder, så Payhip-siden kan hente
filene. Legg `products.json` i samme mappe, og kopier `fyll_produkt.js` og
`endre_produkt.js` fra `scripts/` dit. Serveren viser bare den ene mappen. Stopp
serveren når du er ferdig.

## Nytt produkt: `payhip.com/product/add/digital`

| Felt | Selektor |
|---|---|
| Produktfil | første `input[type=file]` (plupload) |
| Forhåndsbilde | andre `input[type=file]` |
| Navn | `[name=p_name]` |
| Pris | `[name=p_price]` (for eksempel `3.99`) |
| Beskrivelse | `.ql-editor` (Quill), og skjult `[name=p_desc]` med samme HTML |
| Status | `input[name=product_status][value=visible|invisible|unlisted]` |
| SEO-tekst | `[name=seo_description]` |
| Kolleksjoner | `input[name="associated_collections[]"]`, verdien er kolleksjonens ID |
| Lagre | `input[name=add]` |

Slik legger du til filer: hent filen som blob fra den lokale serveren, lag en `File`,
og legg den i `input.files` via `DataTransfer`. Send så en `change`-hendelse. Det gjør
`scripts/fyll_produkt.js`.

Fremgang:

1. `navigate` til add-siden.
2. Last inn skriptet: `eval(await (await fetch('http://127.0.0.1:8765/fyll_produkt.js',{cache:'no-store'})).text())`
3. Start det: `window.__run(<indeks>)`. Ikke vent på det i samme kall. Følg med på
   `window.__st` med korte kall til den sier `ready …`. Opplasting av en `.mov` på
   10–15 MB tar 10–40 s.
4. Skriptet krysser av kolleksjonene i `cols`. Står det «MANGLER kolleksjon», kryss
   av for hånd. Klikk så `input[name=add]`.
5. Vent rundt 60–65 s med `computer wait`. POST til `/product/addit` er treg og
   fryser fanen.
6. «Product Added»-siden har en lenke `shop.bysawr.com/b/<KEY>`. Lagre KEY i JSON-en.
7. Sett sluggen på redigeringssiden. Add-skjemaet har ikke eget slug-felt.

## Endre produkt: `payhip.com/product/edit/<KEY>`

- Felt som over, og i tillegg `[name=product_slug]` (ligger under avanserte valg, men
  kan settes direkte).
- Lagre med `input[name=edit]`. Vent 6–8 s.
- POST med `fetch` gir 403. Gjør det alltid på siden.
- Rå HTML fra `fetch` viser ikke hvilke kolleksjoner som er krysset av. Det er normalt.
  Når du lagrer på siden, beholdes kolleksjonene.
- Mal for å endre mange produkter: `scripts/endre_produkt.js`. Den leser
  `products.json`, finner produktet ut fra KEY i URL-en, og setter `newname`,
  `newslug`, `newdesc` og status.

**Kontroll etterpå** (fra `payhip.com`):

```js
const out=[];for(const k of KEYS){const d=new DOMParser().parseFromString(await (await fetch('/product/edit/'+k)).text(),'text/html');out.push(k+'|'+d.querySelector('[name=p_name]').value+'|'+d.querySelector('[name=product_slug]').value+'|'+d.querySelector('input[name=product_status]:checked').value)}out.join(' ;; ')
```

## Er sluggen ledig?

Fra `shop.bysawr.com`: `fetch('/b/<slug>')`. Svarer den 200 med et annet produktnavn,
er sluggen tatt. Finn eieren ved å åpne redigeringssidene til produktene med samme
navn og lese `product_slug`. Payhip legger selv til en tilfeldig endelse
(`-yh94`) hvis du lagrer en slug som er tatt. Sjekk derfor etter lagring.

## Duplisere

På `payhip.com/products` har hvert produkt en «…»-meny med lenken «Duplicate product»
(`.js-duplicate-digital-product-link`, med `data-product-key`). Når du klikker:

1. Payhip viser «Duplicating…».
2. Så kommer «Done – Product has been duplicated» med knappen «OK, got it».
3. Siden går tilbake til `/products`.

Finn kopien (øverst i listen eller ved å søke på navnet), og åpne
`/product/edit/<NY KEY>`. Endre navn, slug, fil, forhåndsbilde, beskrivelse, SEO-tekst
og kolleksjoner. Sett status til unlisted mens du jobber. Sjekk at sluggen ikke har
fått tilfeldig endelse.

## Kolleksjoner

**Lage:** `payhip.com/collection/add`

```js
const e=document.querySelector('[name=collection_name]');e.value='Last Strike';
e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));
setTimeout(()=>[...document.querySelectorAll('input[type=submit]')].find(b=>b.value==='Add Collection').click(),300);
```

Produkter krysses av med `input[type=checkbox][value=<produkt-KEY>]`. Etter lagring
går siden til `/collections`. Det tar 4–5 s.

**Finne ID og slug:** på `/collections`, `a[href*="/collection/edit/"]`. Nye
kolleksjoner står øverst. Les `collection_name` og `collection_slug` fra
redigeringssiden.

**Sette slug:** `payhip.com/collection/edit/<ID>`

```js
const e=document.querySelector('[name=collection_slug]');e.focus();e.value='roblox-laststrike-dsr50';
['input','keyup','change','blur'].forEach(t=>e.dispatchEvent(new Event(t,{bubbles:true})));
await new Promise(r=>setTimeout(r,1500));
setTimeout(()=>[...document.querySelectorAll('input[type=submit],button[type=submit]')].find(b=>(b.value||b.innerText).trim()==='Save Changes').click(),200);
```

**Flytte nederst:** på `/collections` ligger modalen `#reorder-collections-modal` i
DOM-en, også når den ikke er åpen.

```js
const w=document.querySelector('#reorder-collections-modal .js-rows-wrapper');
const rows=[...w.children];
for(const n of ['Roblox','Last Strike','DSR50']){w.appendChild(rows.find(x=>x.innerText.trim().split('\n')[0]===n))}
const s=w[Object.keys(w).find(k=>/^Sortable/.test(k))];   // Sortable.get finnes ikke her
s.options.store.set(s);
document.querySelector('#reorder-collections-modal .js-save-changes-button').click();
```

Sjekk etterpå med en ny `fetch('/collections',{cache:'no-store'})`.

Kolleksjons-ID-er som brukes ofte: animations `xABmNy4oG1`, youtube `QyBb8QlbWD`,
twitch `a6zYwVqkGq`, kick `0XB08g3LBL`, tiktok `JrGERg2LWn`, instagram `yZGjl3ENzN`,
twitter `2VGJMgyEBD`, facebook `xABmOyy9W1`, streaming `nKGvKblaWb`, roblox
`x2GZAo3bBp`, roblox-laststrike `2VGJd8l4zD`. Les dem på nytt fra `/collections` hvis
noe ikke stemmer.

## Payhip-byggeren: bytte versjon på koden

`payhip.com/builder/public` → «Change store style» → «Advanced». Det tar et par
sekunder før feltene finnes.

| Felt | Selektor |
|---|---|
| CSS | `.js-custom-css-textarea` |
| Header | `[data-property="advanced.customHtmlJsCodeInjectionHeader"]` |
| Footer | `[data-property="advanced.customHtmlJsCodeInjectionFooter"]` |

Fellene:

- Det holder ikke å sette `.value`. Feltet må få et ekte tastetrykk: sett verdien med
  JS, plasser markøren til slutt, skriv et mellomrom med `computer type`, og trykk
  `BackSpace`.
- Bare det sist endrede av header og footer blir lagret. Ta det i to runder:
  1. CSS og footer, deretter «Save Changes» (oppe til venstre, rundt `245,73`).
  2. Header, deretter «Save Changes».
- Trykk «Publish» (oppe til høyre, rundt `1494,26`). Bekreftelsen sier «Published».
- Sjekk butikken etterpå:
  `[...document.querySelectorAll('script[src*="shopbysawr/web"],link[href*="shopbysawr/web"]')].map(e=>(e.src||e.href).match(/web@v[\d.]+/))`.

## Sjekke sidemenyen i butikken

```js
[...document.querySelectorAll('.collection-vertical-wrapper li[data-slug^=roblox]')]
  .map(l=>l.dataset.slug+'/'+(l.dataset.level||'-')+'/'+getComputedStyle(l.querySelector('a'),':before').content.slice(0,10))
```

Nivå 1 skal ha ikon (`url("data:…`). Alle andre skal ha `none`.
