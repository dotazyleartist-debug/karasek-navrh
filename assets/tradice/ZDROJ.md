# Fotka Viktora a Rostislava Karáskových (výřez bez pozadí)

- Zdroj: Google Disk zakázky, `pro-klienta/2026-11-23-podklady-projektu/Nápady a podklady/viktor a rosta.jpg` (6192 × 4128 px, dodal klient). Pracovní kopie: `05-realizace/2026-12-09-tradice/`.
- Přání klienta (Viktor Karásek): fotka s tátou a logem na úvodu, „pěkně oříznout bez pozadí“.
- Nástroj: Python `rembg` 2.x (lokálně, CPU) – model `isnet-general-use` s alpha mattingem, maska oříznutá maskou `birefnet-portrait` (zvětšenou o 2 px); ručně dočištěný zbytek dřevěné lišty za uchem Rostislava. Spodní okraj měkce vyblednutý (14 % výšky), ruce nejsou uříznuté.
- Výstup: `viktor-a-rostislav-karaskovi.webp` (900 × 771, WebP s alfou, q82, ~105 KB) a PNG záloha.
- Datum: 9. 12. 2026.

- 9. 12. 2026 odpoledne: okraj vlasů dočištěn (barevná dekontaminace poloprůhledných pixelů, zpevnění alfy, morfologické otevření nad hlavami). Původní výřez: 05-realizace/2026-12-09-tradice/vyrez-v1-zaloha.png
- 9. 12. 2026 16:40 nový výřez z originálu 6192 px: rembg birefnet-portrait (2000 px) + closed-form matting a odhad barvy popředí (pymatting), odříznuté světlé odstávající vlásky, odstraněná lišta za uchem otce, spodek měkce vybledá. Pracovní soubory: 05-realizace/2026-12-09-tradice/v4/
