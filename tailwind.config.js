/** Erstatter cdn.tailwindcss.com. Standardoppsett, som CDN-en brukte. */
module.exports = {
  // Filene Tailwind leser for å finne klassene som brukes.
  // Bytter du navn på sidemeny-skriptet (f.eks. sidemenuv18.js), oppdater lista.
  content: [
    "./css/tailwind-classes.txt",
    "./searchbar.js",
    "./sidemenuv17.js",
  ],
  // Ord som står i skriptene som CSS-egenskaper (f.eks. 'outline: none'),
  // men som ikke er klasser. CDN-en laget dem ikke, så det gjør ikke vi heller.
  blocklist: ["visible", "block", "shadow", "outline", "ring", "blur", "transition"],
  theme: { extend: {} },
  plugins: [],
};
