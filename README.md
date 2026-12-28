# catalog-haine-angro

Când `catalog.json` se schimbă pe `main`, GitHub Actions regenerează singur paginile de produs (`p/`), de categorie (`categorie/`) și `sitemap.xml`. Manual: `node scripts/build-seo.mjs`.

`node scripts/verifica-catalog.mjs` caută coduri dublate, fotografii lipsă și câmpuri necompletate. Rulează automat la fiecare push; pentru greșelile de pe `main` se deschide un issue. Rulează-l și înainte de publicare: GitHub Pages publică `main` fără să aștepte verificarea.

## Versiunea în engleză

Folderul `en/` se generează din fișierele românești și din `i18n/en.json`; nu se editează direct. Pentru modele noi, adaugă traducerea numelui la `names` în `i18n/en.json` (altfel apare numele românesc). Comenzile, PDF-ul și culorile ajung la echipă în română.
