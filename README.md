# APESA — pracovný náhľad webu

Päť obsahových stránok v schválenom smere B a bezpečná ukážka úpravy obsahu.

- [Web](https://thepetko.github.io/apesa-web/)
- [Vyskúšať editor s náhľadom](https://thepetko.github.io/apesa-web/editor/)
- [Aktuality](https://thepetko.github.io/apesa-web/aktuality/)
- [Porovnanie loga na bielej a modrej](https://thepetko.github.io/apesa-web/porovnanie-loga/)

## Ako vyskúšať editor

1. Vyberte stránku a kliknite na jej časť v náhľade alebo použite výber sekcie.
2. Upravte nadpis, text, fotografiu alebo údaje školenia. Zmenu vidíte hneď vedľa.
3. Kliknite na **Uložiť skúšku**. Úpravy zostanú iba v tomto prehliadači a na tomto zariadení. Verejný web ani zdrojové súbory sa nemenia.
4. Cez **Stiahnuť moje zmeny** získate textový súbor s pripomienkami. Vlastnú fotografiu pošlite osobitne.
5. **Vrátiť pôvodný obsah** po potvrdení zruší vaše skúšobné úpravy.

Na mobile sa medzi obsahom a náhľadom prepína. Zmazanie dát prehliadača odstráni uloženú skúšku. Bez dostupného úložiska možno zmeny stiahnuť. Editor nemá prihlásenie ani spoločné online ukladanie; nejde o verejne prístupnú administráciu. Do náhľadu nevkladajte osobné údaje účastníkov. Prihlášky zostávajú v existujúcom externom formulári alebo e-maile.

## Vývoj

Node.js 24, Astro, TypeScript, bežné CSS. Fonty a obrázky sa načítavajú lokálne.

```sh
npm ci
npm run dev
npm run check
npm test
npm run build
npm run verify:output
```

Lokálne: http://127.0.0.1:4321/apesa-web/ a `/apesa-web/editor/`. Obsah je v `src/content/*.json`, pravidlá v `src/data/schema.ts`, rozhranie skúšobného editora v `src/editor` a `src/pages/editor.astro`.

Pôvodný Decap CMS zostáva ako lokálny vývojový nástroj (`npm run editor`, `/apesa-web/admin/`). Jeho proxy je viazaná na 127.0.0.1; do statického zostavenia sa administrácia ani Decap nedostanú. Pred online zapojením potrebuje samostatnú kontrolu závislostí, autentifikáciu a schválený spôsob publikovania. Skúšobný editor na GitHub Pages používa vlastné jednoduché rozhranie a úložisko prehliadača, nie Decap backend.

Push do `main` spustí kontrolu typov, testy, zostavenie a GitHub Pages. Produkčná doména APESA sa tým nemení. Pracovné stránky majú `noindex, nofollow`; odkaz je verejný, nie chránený heslom.

## Aktuality a ich výber na úvode

Obsah je v `src/content/news.json`. Úvod zobrazuje najviac štyri správy: knihu Hviezdy, školenie Azora a prvé dve položky z `items`. Stránka Aktuality zobrazuje všetky položky. Dve označené ukážkové správy slúžia na posúdenie rozloženia; pred ostrým spustením ich nahraďte alebo odstráňte. Nejde o automatické zoradenie podľa dátumu.

Existujúce správy možno skúšať upravovať v editore z úvodnej stránky aj zo stránky Aktuality. Zdieľajú text a fotografiu. Pridávanie a odstraňovanie položiek je zatiaľ dostupné v zdrojovom JSON alebo lokálnom Decape.

## Historické porovnanie

Pôvodné ukážky zostávajú zachované mimo hlavnej navigácie: [A](https://thepetko.github.io/apesa-web/navrhy/a/) a [B](https://thepetko.github.io/apesa-web/navrhy/b/). Aktuálny úvod rozvíja schválené B. Zdroje fotografií sú v [ASSETS.md](ASSETS.md).
