# shopbysawr-web: CSS og skript for shop.bysawr.com

CSS-en og skriptene til butikken ligger her i Git og hentes av Payhip via jsDelivr,
låst til en versjon (tag), for eksempel `@v1.0.6`.

## Hva som ligger hvor

| Fil / mappe | Hva |
|---|---|
| `sidemenuv17.js` | Sidemenyen: rekkefølge og hierarki (`tree`), hovedkategorier (`boldSlugs`) og kolleksjoner som lenker til andre sider (`externalLinks`). |
| `css/sidemenu.css` | Utseendet på sidemenyen, med ikon per hovedkategori. |
| `css/styles.css` | CSS for resten av butikken. |
| `css/tailwind-classes.txt` | Tailwind-klassene embed-koden bruker. |
| `css/main.css` | Inngangsfil: styles.css, sidemenu.css og til slutt Tailwind. |
| `searchbar.js` | Søket. |
| `dist/bysawr.min.css` | Ferdig bygget CSS som butikken laster. **Må committes.** |
| `assets/WATERMARK.webp` | Vannmerket på produktbildene. |
| `assets/cod/` | Bildene til spillsidene (BO2 Map Selector, MW3/BO1 Class Generator, BO2 Thumbnail Concept). Se README-fila der. |
| `snippets/` | Det som ligger i Payhip: CSS-feltet, header og footer. |
| `docs/collections.md` | Oversikt over våpenkolleksjonene og fast rekkefølge per spill. |
| `.claude/skills/bysawr-payhip/` | Skill for Claude: slik lages produkter, kolleksjoner og nye versjoner i Payhip. |
| `scripts/`, `tailwind.config.js`, `package.json` | Byggingen. |

## Når du endrer noe

1. Rediger filen du trenger (se tabellen). Bruker du nye Tailwind-klasser i en
   embed-blokk, legg dem i `css/tailwind-classes.txt`.
2. `npm run build`
3. Commit, lag ny tag (`v1.0.7` osv.) og push: `git push origin main v1.0.7`
4. Bytt versjonsnummeret i Payhip: Store Builder → Change store style → Advanced.
   Der ligger CSS-feltet, header og footer.
   - Feltene må få et ekte tastetrykk før «Save Changes» tar dem med.
   - Payhip lagrer bare det sist endrede av header- og footer-feltet. Lagre dem
     hver for seg, og trykk «Publish» til slutt.
   - Bildene på spillsidene ligger i embed-blokkene på hver side og trenger bare
     ny versjon hvis du endrer bildene.

Hvorfor versjonsnummer? Lenker til `@main` kan bli liggende i jsDelivrs mellomlager
en stund etter at du har pushet. En tag er en fast adresse som virker med en gang.

## Ny kolleksjon i sidemenyen

1. Lag kolleksjonen i Payhip og se hvilken slug den fikk (lenken bak «View»).
   Bytter du navn senere, beholder den samme slug.
2. Legg slugen inn på riktig sted i `tree` i `sidemenuv17.js`. Hovedkategorier
   skal også inn i `boldSlugs`, og trenger et ikon i `css/sidemenu.css`.
3. Skal kolleksjonen bare lenke til en annen side (som Thumbnails og Thumbnail
   Maker), lag den tom i Payhip og legg slug og adresse i `externalLinks`.
4. Flytt nye kolleksjoner nederst under «Reorder collections» i Payhip, så
   `nth-child`-reglene i byggeren ikke forskyves.

## Ting å vite

- **Payhip gjør om `>` til `&gt;` i CSS-feltet.** Derfor lastes CSS-en med `@import`
  fra jsDelivr. Da kan du trygt bruke `>` i `css/styles.css`.
- **Hvorfor `@import` i CSS-feltet og ikke `<link>` i header?** Byggeren i Payhip
  bruker CSS-feltet, men kjører ikke header-koden.
- Sidemenyen har to sett regler i `css/sidemenu.css`. `nth-child`-reglene gjelder i
  Payhip-byggeren og følger rekkefølgen på kolleksjonene der. `data-slug`-reglene
  gjelder på butikken, der `sidemenuv17.js` merker hvert menypunkt.
- Gamle versjoner (tags) ligger fortsatt på jsDelivr, så en eldre lenke slutter ikke
  å virke selv om filen er fjernet fra `main`.
- `scroll-to-top.js` ligger i et annet repo (bySawR/shopbysawr).
