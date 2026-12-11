# shopbysawr-web: CSS og skript for shop.bysawr.com

CSS-en til butikken ligger her i Git og hentes av Payhip via jsDelivr.
Tailwind er bygget på forhånd, så Tailwind-CDN-en trengs ikke lenger.

## Hva som ligger hvor

| Fil | Hva |
|---|---|
| `css/styles.css` | Din egen CSS for resten av butikken. |
| `css/sidemenu.css` | Sidemenyen og kolleksjonene. Det er denne du redigerer når du legger til eller fjerner kolleksjoner. |
| `css/tailwind-classes.txt` | Tailwind-klassene embed-koden bruker. |
| `css/main.css` | Inngangsfil: styles.css, sidemenu.css og til slutt Tailwind. |
| `dist/bysawr.min.css` | Ferdig fil som jsDelivr leverer. **Må committes.** |
| `snippets/` | Det du limer inn i Payhip (CSS-felt, header og footer). |
| `searchbar.js`, `sidemenuv17.js` | Skriptene. Tailwind leser klassene i dem. |

## Første gang

Filene ligger allerede i repoet **shopbysawr/web**. Den gamle `styles.css` i roten
brukes ikke av det nye oppsettet, men er beholdt.

```bash
npm install
npm run build
git add css dist scripts snippets package.json package-lock.json tailwind.config.js .gitignore README.md
git commit -m "CSS via jsDelivr, ferdigbygget Tailwind"
git tag v1.0.0
git push --follow-tags
```

Lim så inn i Payhip:

1. **Egen CSS:** erstatt alt med innholdet i `snippets/payhip-custom-css.css` (én linje).
2. **Header-kode:** erstatt med `snippets/header.html`.
3. **Footer-kode:** erstatt med `snippets/footer.html`.

Ta vare på den gamle CSS-en og header-/footer-koden et sted, så du kan gå tilbake.

## Når du endrer noe

1. Rediger `css/sidemenu.css` (kolleksjoner) eller `css/styles.css` (resten). Bruker du nye Tailwind-klasser i en embed-blokk, legg dem i `css/tailwind-classes.txt`: de bygges ikke automatisk lenger.
2. `npm run build`
3. Commit, lag ny tag (`v1.0.1`, `v1.0.2` …) og push med `--follow-tags`.
4. Bytt versjonsnummeret i Payhip: CSS-feltet, header og footer.

Hvorfor versjonsnummer? Lenker til `@main` kan bli liggende i jsDelivrs mellomlager
en stund etter at du har pushet. En tag er en fast adresse som oppdateres med en
gang du bytter nummer. Vil du likevel bruke `@main`, kan du tømme mellomlageret med
`https://purge.jsdelivr.net/gh/shopbysawr/web@main/dist/bysawr.min.css`.

## Hvorfor @import i Payhip-feltet, og ikke <link> i header?

- Byggeren i Payhip bruker CSS-feltet, men ikke header-koden. Med `@import` ser
  byggeren lik ut som butikken.
- CSS-en havner på samme sted i rekkefølgen som før, så ingenting endrer utseende.
- Nettleseren mellomlagrer fila, så den lastes bare én gang mens kunden klikker rundt.

## Ting å vite

- **Payhip gjør om `>` til `&gt;` i CSS-feltet.** Regler med `>` i selektoren har derfor
  aldri virket på butikken. Tre slike regler er fjernet her, fordi de ville begynt å
  virke fra jsDelivr og endret utseendet:
  - `#header .header-nav-wrapper .header-nav-item-level0 > a.active { background-size: 0; }`
  - `.pretty-select-wrapper .bootstrap-select > .dropdown-menu { border-radius: 20px; }`
  - `ul > li.disabled { display: none !important; visibility: hidden; }`

  Fra nå av kan du trygt bruke `>` i `css/styles.css`. Vil du ha noen av dem tilbake,
  legg dem inn og sjekk utseendet.
- Sidemenyen har to sett regler i `css/sidemenu.css`. `nth-child`-reglene gjelder i
  Payhip-byggeren, som ikke kjører header-koden, og følger rekkefølgen på kolleksjonene.
  `data-slug`-reglene gjelder på butikken, der `sidemenuv17.js` merker hvert menypunkt.
  Ny kolleksjon: legg til en slug-regel med ikon, og juster nth-child-tallene hvis
  rekkefølgen endres.
- Vannmerket hentes nå fra samme jsDelivr-versjon som CSS-en (`../assets/WATERMARK.webp`),
  i stedet for fra raw.githubusercontent.com, som ikke er laget for å levere filer til nettsider.
- Bytter du navn på sidemeny-skriptet, oppdater `content` i `tailwind.config.js`.
- `scroll-to-top.js` ligger i et annet repo (bySawR/shopbysawr). Flytt den gjerne hit,
  så alt låses til samme versjon.
