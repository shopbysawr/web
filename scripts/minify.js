// Forsiktig minifisering: fjerner bare kommentarer, mellomrom og tomme regler.
// Ingen sammenslåing av regler eller omskriving av verdier, så rekkefølgen
// og utseendet blir nøyaktig som i kildefilene.
const fs = require("fs");
const postcss = require("postcss");
const cssnano = require("cssnano");

const [input, output] = process.argv.slice(2);
const css = fs.readFileSync(input, "utf8");

postcss([cssnano({ preset: require("cssnano-preset-lite")() })])
  .process(css, { from: input, to: output })
  .then((result) => {
    fs.writeFileSync(output, result.css);
    console.log(`${output}: ${(result.css.length / 1024).toFixed(1)} KB`);
  });
