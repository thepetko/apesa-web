# Obrazové podklady návrhov A/B

## Aktuality — 11. 12. 2026

`src/assets/hviezdy-karolina.png`: pôvodný plagát knihy Hviezdy s fotografiou Karolíny Olíkovej, prevzatý zo stránky [Aktuality APESA](https://www.apesa.sk/aktuality). Súbor PNG 899 × 1285 px bol otvorený a vizuálne skontrolovaný. Používateľ povolil použitie podkladov z webu APESA. Astro vytvára lokálne responzívne WebP varianty pre úvod a Aktuality; text ponuky aj cena sú dostupné ako HTML. Biely variant loga v porovnávacom náhľade vzniká SVG filtrom pri vykreslení; pôvodný súbor loga sa nemení.

## Aktuálny web — vlastné fotografie, 9. 12. 2026

Používateľ výslovne povolil použitie fotografií zo zdrojových webov a potvrdil aktuálnosť medailónov. Nasledujúce súbory boli otvorené a vizuálne skontrolované; načítavajú sa lokálne cez Astro Image. Žiadne viditeľné zdrojové titulky, iba vecné alt popisy a tento register.

- `src/assets/azor-workshop-real.webp`: reálne školenie Azora zo 17.–18. 9. 2026, účastníčky s plyšovými psíkmi v bludisku. [Zdrojová stránka](https://azordavapozor.sk/%C5%A1kolenia/), [fotografia](https://azordavapozor.sk/ws/alt-imgs/orig/ff80e4df323ecc2cd4bd39b846b88fee.webp). Nahrádza AI hero na aktuálnej homepage.
- `src/assets/teens-workshop-real.webp`: účastníčky odborného workshopu Zážitkové aktivity s dospievajúcimi, 7. 11. 2025, výtvarná aktivita. [Zdrojová stránka](https://azordavapozor.sk/%C5%A1kolenia/), [fotografia](https://azordavapozor.sk/ws/alt-imgs/orig/fdb527d566c4146b6eb0e83fba87c0c5.webp). Použitá na homepage a detaile; neoznačuje dospelé účastníčky za tínedžerov ani fotografiu za aktuálne prebiehajúcu skupinu.
- `src/assets/jana-olikova.jpg`: verejný portrét autorky pri jej medailóne. [Profil](https://azordavapozor.sk/lektori/), [fotografia](https://azordavapozor.sk/ws/media-library/2392b5c3afa4adb30c661f8b66c789da/apesa_portret_autenticky.jpg).

Staré AI a fotobankové súbory sa neodstraňovali. Ich nižšie uvedené použitie na aktuálnej homepage a detaile je historické; A/B ukážky zostali zachované. Súhlas s použitím je týmto aktualizovaný oproti staršej poznámke o čakaní na potvrdenie.

- `src/assets/workshop-v2.png`: dočasná AI fotografia, vytvorená vstavaným nástrojom imagegen 17. 11. 2026. Označená v oboch návrhoch. Nahraditeľná fotografiou APESA; nepredstavuje skutočné podujatie.
- `src/assets/azor-materials.jpg`: fotografia dieťaťa pri pracovnom liste a plyšových psíkoch z https://azordavapozor.sk/ws/media-library/1df0bc8770d393a6c390970a29a0fd44/pic4.jpg. Použitá v ponuke Azora a menšej ukážke návrhu B.
- `src/assets/azor-activity.jpg`: spoločná rolová hra z https://azordavapozor.sk/ws/media-library/313bcb9febfd616a1c95d6cf3ebf3397/491661394_1236910551771363_5009958469193492165_n.jpg. Použitá v návrhu A.
- `src/assets/azor-learning.jpg`: košík s plyšovými psíkmi z https://azordavapozor.sk/ws/media-library/fd65cd17323b9c0cd537c6d2abdce1ee/img_3848.jpeg. Prezretá alternatíva, do stránky nie je importovaná.

Používateľ určil web Azora ako zdroj podkladov pre tento lokálny návrh. Pred publikovaním sa fotografie a ich použitie potvrdia s APESA. Nevytvárajú sa kópie metodických pracovných listov na stiahnutie.

Všetky použité obrázky sa načítajú lokálne a Astro vytvára responzívne WebP varianty. Schválené historické podklady sa nemenia.

## Prompt úvodnej fotografie

Use case: photorealistic-natural. Asset: temporary editorial hero photograph for Slovak nonprofit APESA offering practical training to teachers and psychologists. Wide landscape 3:2 composition, candid documentary feel in a real Central European school classroom. On the RIGHT TWO THIRDS of the image, a female facilitator about 45 with short brown hair and a natural blue shirt demonstrates a small hands-on sorting activity to three adult educators aged 35-60 around a light wooden classroom table. They are engaged with each other and actual learning materials, not looking at camera. Colored paper cards, wooden blocks, notebooks on table, modest school shelving, children's artwork pinned in background, natural daylight. Warm, grounded, lively but professional. LEFT THIRD is a quiet shadowed blue classroom wall with softly blurred shelves and spare space for HTML headline overlay, no important faces there. Eye level, medium-wide 35mm reportage photography, believable facial textures, anatomically natural hands. No writing, no typography, no branding, no watermark. Not corporate office, not business meeting, no laptops, no staged smiling in a row, no plastic stock-photo aesthetic. The photograph must show people actually LEARNING by doing. Full bleed photographic image only, no web UI. High quality.

## Fotografia skupinovej diskusie — 27. 11. 2026

`src/assets/teens-discussion.jpg`: dočasná ilustračná fotografia troch študentov pri diskusii, autor Andy Barbour, [Pexels 6683485](https://www.pexels.com/photo/students-having-conversation-inside-the-classroom-6683485/). Stiahnutá vo veľkosti 1400 px, Astro vytvára responzívne WebP varianty. [Pexels licencia](https://www.pexels.com/license/) pri kontrole povoľuje bezplatné použitie na webe a nevyžaduje atribúciu. Neprezentuje sa ako fotografia účastníkov ani podujatia APESA; jej ilustračný pôvod je uvedený v alt texte aj spoločnej poznámke náhľadu. Použitá na homepage a detaile tínedžerského vzdelávania; neskôr ju môže nahradiť vlastná fotografia organizácie.

Na žiadosť používateľa sú pri reálnych fotografiách odstránené vysvetľujúce titulky a odkazy na zdroj. Pôvod zostáva evidovaný tu, alt popisy zostávajú v HTML. Označenie AI úvodnej fotografie zostáva viditeľné.
