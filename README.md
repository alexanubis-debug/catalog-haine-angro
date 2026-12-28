# catalog-haine-angro

Când `catalog.json` se schimbă pe `main`, GitHub Actions regenerează singur paginile de produs (`p/`), de categorie (`categorie/`) și `sitemap.xml`. Manual: `node scripts/build-seo.mjs`.

`node scripts/verifica-catalog.mjs` caută coduri dublate, fotografii lipsă și câmpuri necompletate. Rulează automat la fiecare push; pentru greșelile de pe `main` se deschide un issue. Rulează-l și înainte de publicare: GitHub Pages publică `main` fără să aștepte verificarea.
