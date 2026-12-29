---
name: bysawr-payhip
description: Slik driftes Payhip-butikken shop.bysawr.com i praksis. Dekker nye eller dupliserte produkter, produkttittel, beskrivelse, SEO-tekst, URL-slug, kolleksjoner og underkolleksjoner med egne slugs, rekkefølge, sidemenyen i GitHub-repoet shopbysawr/web, ny versjon via jsDelivr og oppdatering av koden i Payhip-byggeren. Bruk skillen når brukeren vil lage, laste opp, duplisere, gi nytt navn til eller publisere produkter på bySawR, lage eller flytte en kolleksjon, legge noe inn i sidemenyen, endre CSS eller JS i butikken, eller nevner Payhip, shop.bysawr.com, «collection», «slug», «under kategori» eller «legg ut produktene». Bruk den også når brukeren bare gir en mappe med filer og sier «lag produkter av disse».
---

# bySawR på Payhip – slik gjør du det

Butikken er **shop.bysawr.com** og kjører på Payhip. Utseende og sidemeny kommer fra
repoet **github.com/shopbysawr/web**, lokalt i `~/Downloads/03 Kode/SawR/web`. Filene
lastes inn i butikken via jsDelivr, låst til en versjons-tag (`@v1.0.8` osv.).

Skillen `shopbysawr` har produktkatalog, målgruppe, salgstall og merkevarestemme. Bruk den
sammen med denne når du skriver tekst. Reglene for navn, slug, beskrivelse og SEO-tekst
står bare her.

Alt i Payhip gjøres i brukerens egen Chrome med Claude in Chrome. Brukeren er allerede
logget inn. Les `references/payhip-nettleser.md` før du begynner. Den beskriver feltnavn,
knapper og fellene som kostet mest tid sist.

## Fast arbeidsflyt

1. **Planlegg i en JSON-fil** før du rører Payhip: navn, slug, pris, kolleksjoner,
   beskrivelse og SEO-tekst for hvert produkt. Lag den med
   `scripts/lag_produkter.py` som mal. Vis brukeren listen hvis det er mange produkter
   eller du er usikker på navn eller pris.
2. **Sjekk at slugs er ledige** (se «URL-slug» under). Payhip legger ellers til en
   tilfeldig endelse som `-yh94`.
3. **Lag produktene** som *unlisted*, med mindre brukeren har sagt at de skal publiseres.
4. **Sjekk resultatet** ved å hente sidene fra butikken (`/b/<slug>`) og kolleksjonene
   (`/collection/<slug>`). Si aldri at noe er ferdig uten å ha sjekket det.
5. **Oppdater oversikten** brukeren har (for eksempel `Produkter i Payhip.md` i
   produktmappen) med endelige navn og URL-er.
6. **Rydd opp**: stopp den lokale filserveren og lukk fanene du åpnet.

## Produkttittel

- Engelsk. Mønster: `[Plattform] [Handling] [Type]`, med typen til slutt.
  - `YouTube Subscribe Button Animation`
  - `Twitch Follow + Subscribe Button Animation` (kombo med `+`)
  - `YouTube Like, Subscribe & Bell Animation` (tre ledd: komma og `&`)
  - `YouTube, Twitch & Kick Multistream Button Animation`
- **Ikke årstall** i navnet. Brukeren har tatt bort «(2026)» fra alle navn.
- Spillprodukter følger katalogmønsteret: `[Spill] [Våpen] [Camo] [Type] [nr]`, for
  eksempel `BO7 Maps Screenshot Pack` og `VS Recon Gold Premade Cutout 07`.
- Maler og motion-filer kan ha filtypen til slutt: `(PSD)` eller `(.mogrt)`.
- **Samme navn som et eldre produkt?** Legg til ` 02` i det nye navnet (eller neste
  ledige tall). Søk etter navnet i `/products` før du lagrer.

## URL-slug for produkter

- Lag sluggen av navnet: små bokstaver, `&` blir `and`, `+` og andre tegn fjernes,
  mellomrom blir `-`.
  `Twitch Follow + Subscribe Button Animation` → `twitch-follow-subscribe-button-animation`
- Er sluggen tatt, bruk `-02`, `-03` osv. Sjekk først hvem som eier den (se
  referansen). Nummeret i sluggen trenger ikke være det samme som i navnet.
- Bytt aldri slug på et produkt som har vært ute en stund uten å spørre. Lenker som er
  delt, slutter da å virke.

## Beskrivelse og SEO-tekst

Beskrivelsen er kort og har bare ett avsnitt med overskrift. Ikke ta med «What's
included», «Works with» eller lister under. Det har brukeren valgt bort.

```html
<p><strong>Description</strong></p>
<p>A clean, animated YouTube Subscribe button for your videos and streams. The button gets clicked and flips from Subscribe to Subscribed, just like on YouTube.</p>
<p>Nothing to edit: no text, numbers or images to add. Just drag it onto your timeline above your footage.</p>
```

- Første avsnitt sier hva det er og hva som skjer i animasjonen. Én konkret setning
  om det kunden ser.
- Andre avsnitt sier hvordan det brukes, i ett grep. Tilpass det til produkttypen.
  For en PSD kan det for eksempel være «Open the PSD, swap the text and export.»
- Korte setninger, uformell creator-tone, ingen salgsfloskler.
- **SEO-tekst** (`seo_description`): maks 160 tegn. Ta med produktnavn,
  bakgrunn/format og to–tre programmer. For eksempel:
  `Animated YouTube Subscribe Button Animation with a transparent background. Drag and drop into Premiere Pro, DaVinci Resolve or OBS. No editing needed.`
- **Søkeord** som tas med der de passer naturlig: spillnavn, våpennavn, content creator,
  thumbnail, YouTube, Photoshop, Premiere Pro, gaming, template, pack, overlay, download.

## Pris (slik det er satt til nå)

| Type | Pris |
|---|---|
| Én knappeanimasjon | $3.99 |
| Kombo med to eller tre knapper | $5.99 |
| Multistream (flere plattformer) | $6.99 |

Andre produkttyper: se hva lignende produkter i butikken koster, og spør brukeren hvis
det er uklart.

## Filer: produktfil og forhåndsvisning

- **Produktfilen** er det kunden laster ned, for eksempel en `.mov` (ProRes 4444 med
  alfa). Gi nedlastingen et ryddig filnavn: `<Navn> (bySawR).mov`.
- **Forhåndsbildet** er en GIF laget fra preview-videoen. Bruk `scripts/lag_gif.sh`.
  Den gir 1000 px brede GIF-er på omtrent 0,2–1,1 MB. Knapper beskjæres til midten
  (`crop=1440:810`), kombo-filer ikke.
- Filer over 10 MB kan ikke lastes opp med `file_upload`-verktøyet. Bruk den lokale
  filserveren (`scripts/srv.py`) og `scripts/fyll_produkt.js`, som henter filen fra
  `127.0.0.1` og legger den rett i Payhips filfelt.

## Lage, duplisere og endre produkter

Detaljene står i `references/payhip-nettleser.md`. Kortversjonen:

- **Nytt produkt:** `payhip.com/product/add/digital` → kjør `fyll_produkt.js` →
  kryss av kolleksjoner → klikk «Add». Lagringen tar rundt ett minutt og fryser fanen.
  Vent med `computer`-pauser, ikke med lange JS-kall.
- **Duplisere:** På `/products`, åpne «…»-menyen på produktet og velg «Duplicate
  product». Payhip viser «Duplicating…», så «Done», og laster listen på nytt. Åpne
  kopien, og bytt navn, slug, fil, bilde, beskrivelse og kolleksjoner før den blir
  synlig. Sjekk status på kopien og sett den til *unlisted* mens du jobber.
- **Endre:** `payhip.com/product/edit/<KEY>` → sett feltene på siden og klikk
  `input[name=edit]`. Du kan ikke poste skjemaet med `fetch`, det gir 403.

## Kolleksjoner og underkolleksjoner

1. **Lag kolleksjonen** på `payhip.com/collection/add`. Der kan du bare sette navnet
   (og krysse av produkter). Klikk knappen med teksten «Add Collection».
2. **Sett sluggen etterpå** på `payhip.com/collection/edit/<ID>` i feltet
   `collection_slug`, og klikk «Save Changes». Payhip gir ellers vanlige navn som
   `DSR50` en tilfeldig endelse (`dsr50-64pb`) fordi sluggen er tatt.
3. **Slug-struktur:** barnet starter med forelderens slug. Det holder menyen ryddig,
   og sidemenyen plasserer nye kolleksjoner automatisk under den lengste slugen de
   starter med.
   - `roblox` → `roblox-laststrike` → `roblox-laststrike-dsr50`
   - `black-ops-7` → `bo7-sniper-rifles` → `bo7-vs-recon` (CoD bruker korte
     spillprefikser, se `aliasPrefixes` i `sidemenuv17.js`)
   - `animations` → `twitch` → `twitch-follow`
4. **Flytt nye kolleksjoner nederst** i «Reorder collections» (nye havner øverst). Se
   referansen for skriptet som gjør det.
5. **Legg dem inn i sidemenyen** (neste del). Tomme kolleksjoner vises også i menyen.
6. Skal en kolleksjon bort, **skjul** den heller enn å slette, med mindre brukeren sier
   noe annet.

## Sidemenyen og ny versjon av koden

Gjelder repoet `~/Downloads/03 Kode/SawR/web`. README-en der er fasit. Kort:

1. `sidemenuv17.js`, `tree`: legg inn slugene der de hører hjemme. Spill står
   alfabetisk. Formatet er `['forelder', ['barn', ['barnebarn', [...]]]]`.
   Våpenkategorier i CoD har fast rekkefølge (se kommentaren i fila og
   `docs/collections.md`).
2. Ny hovedkategori (nivå 1)? Legg sluggen i `boldSlugs`, og gi den et ikon i
   `css/sidemenu.css`. Sluggen må inn både i den felles selektorlisten og i en egen
   regel med `content: url("data:image/svg+xml,…")`. Bruk 24×24-ikoner med strek
   (`stroke-width='2'`). Bare nivå 1 skal ha ikon.
3. `npm run build`, og sjekk JS-en med `node -e "new Function(require('fs').readFileSync('sidemenuv17.js','utf8'))"`.
4. Bytt versjon i `snippets/header.html`, `snippets/footer.html` og
   `snippets/payhip-custom-css.css` (for eksempel `v1.0.8` → `v1.0.9`).
5. Commit (norsk melding), tag, `git push origin main vX.Y.Z`. Sjekk at jsDelivr har
   den nye versjonen med `curl`.
6. Bytt versjon i Payhip-byggeren. Det har egne feller, se referansen. Publiser til
   slutt.
7. Sjekk i butikken: riktig versjon lastes, og de nye menypunktene har riktig
   `data-level` og ikon.

Brukeren har gitt varig lov til å pushe til `main`, lage tagger og endre koden i
Payhip-byggeren for dette repoet.

## Sjekkliste før du rapporterer

- [ ] Alle produktsider åpner på `/b/<slug>` med riktig navn
- [ ] Status er det brukeren ba om (unlisted, synlig)
- [ ] Ingen slug har fått tilfeldig endelse
- [ ] Ingen nye navn kolliderer med eldre produkter
- [ ] Kolleksjonene har produktene, og menyen viser dem på riktig nivå
- [ ] Butikken laster den nye versjonen
- [ ] Oversiktsfilen er oppdatert, filserveren er stoppet, og fanene er lukket

Rapporter til brukeren på norsk, kort og konkret (se skillen `klarsprak`). Si fra om
avvik, som slugs som måtte få `-02`, eller navn som ligner eldre produkter.
