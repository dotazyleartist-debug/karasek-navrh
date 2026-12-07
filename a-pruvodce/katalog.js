/* Katalog všech podproduktů ze 4 služeb původního karasek.cz (stav 20. 11. 2026).
   t = 1–2 věty zkrácené z dané stránky karasek.cz, url = zdroj. Nic doplněného.
   f = filtr pro realizace.html (jen když v KR.stavby existuje shoda; jinak null).
   n = zákaznický název (nahoře na kartě), s = název systému menším písmem pod ním (kategorie.html ho doplní pod nadpis karty),
   shoduje se s TYP["<oblast>/<k>"].h a .sys v produkt.html.
   Vykreslení: KRkatalog.vykresli(el, oblast) je v sluzby-doplnky.js. */
window.KRkatalog = (() => {
  const P = s => `https://karasek.cz/produkty/${s}/`;
  const k = (k, n, t, url, f = null, s = "") => ({ k, n, t, url, f, s });
  return {
    zahrada: [
      k("sezonni", "Sezonní zimní zahrady", "Hliníkové zimní zahrady se skrytým žlabem, designové k moderním stavbám i ke klasickým rodinným domům. Nosnost počítáme pro každou konstrukci podle sněhové oblasti.", P("zimni-zahrady"), { typ: "zahrada" }, "Hliníková konstrukce se skrytým žlabem"),
      /* klient 7. 12. 2026: nová podkategorie mezi sezonní a celoroční. Vlastní text zatím nemáme – věta jen z faktů webu (Patio Living Therm pro temperované prostory); doplní klient. */
      k("temperovana", "Temperované zimní zahrady", "Zimní zahrada, kterou můžete v chladných měsících vytápět. Pro temperované prostory používáme izolační posuvné zasklení Patio Living Therm s dvojsklem a přerušeným tepelným mostem. Podrobnosti doplníme.", P("zimni-zahrady"), { typ: "zahrada" }, "Pro temperované prostory"),
      k("celorocni", "Celoroční zimní zahrady", "Konstrukce z lepeného dřeva BSH s izolačním dvojsklem s argonem (U 1,1: čím nižší číslo, tím méně tepla uniká) a systémem Patio Living Therm. Prostor, který slouží jako plnohodnotná místnost po celý rok.", P("celorocni-zimni-zahrady"), { typ: "zahrada", system: "therm" }, "Lepené dřevo BSH, systém Patio Living Therm"),
      k("led", "LED osvětlení", "LED pásky v integrované liště v krokvích osvětlí místo nad stolem či posezením, novinkou je osvětlení předního žlabu. Kabely jsou vždy skryté v konstrukci, světlo lze stmívat.", P("zimni-zahrady"))
    ],
    zaskleni: [
      k("ramove", "Rámové zasklení – proti větru a dešti", "Uzavřete terasu či pergolu a získáte tzv. tepelný nárazník, který snižuje tepelné ztráty domu. Výplň může být sklo, polykarbonát i další materiály.", P("zaskleni-pergol-a-teras/ramove-zaskleni-pergol-a-teras"), { typ: "zaskleni", system: "combi" }, "Posuvné systémy Combi a Plus"),
      k("bezramove", "Bezrámové zasklení – čistý výhled", "Systémy bez svislých profilů, které neruší výhled z terasy; nosným prvkem je bezpečnostní kalené sklo. Hodí se na všechny typy pergol a teras.", P("zaskleni-pergol-a-teras/bezramove-zaskleni-pergol-a-teras"), { typ: "zaskleni", system: "move" }, "Patio Living Move"),
      k("izolacni", "Izolační zasklení – i v zimě", "Rámový posuvný systém s drážkou pro izolační dvojsklo 24 mm a přerušeným tepelným mostem. Vhodný pro temperované prostory.", P("zaskleni-pergol-a-teras/izolacni-zaskleni-pergol-a-teras"), { system: "therm" }, "Patio Living Therm, izolační dvojsklo"),
      k("lamelove", "Posuvné lamelové stěny – stín a soukromí", "Posuvné boční panely s hliníkovými lamelami nebo screenovou látkou. Chrání před větrem, sluncem a částečně i deštěm a přidají pergole soukromí.", P("zaskleni-pergol-a-teras/posuvne-lamelove-steny"), null, "Patio Living Tilt"),
      k("steny", "Dělící stěny a příčky", "Mobilní příčky pro oddělení místností v bytech, domech i komerčních objektech bez stavebních úprav. Rámové a bezrámové posuvné stěny i shrnovací dveře.", P("zaskleni-pergol-a-teras/delici-steny-a-pricky")),
      k("podlahy", "Terasové podlahy – dřevo a dřevoplast", "Podlahy k hliníkovým konstrukcím a zasklení teras či pergol: tepelně upravené dřevo ThermoWood nebo dřevoplastové podlahy WPC.", P("zaskleni-pergol-a-teras/podlahy-termowood-a-wpc"), null, "ThermoWood a WPC")
    ],
    pergola: [
      k("sklo", "Pergoly se skleněnou střechou", "Hliníkové pergoly se skrytým žlabem a střechou z lepeného bezpečnostního skla Connex 3.3.2. Bez typizovaných rozměrů, s výpočtem nosnosti na sníh.", P("pergoly/pergoly-se-sklenenou-strechou"), { typ: "pergola", system: "connex" }, "Střecha z lepeného skla Connex 3.3.2"),
      k("polykarbonat", "Pergoly s polykarbonátem", "Střecha z polykarbonátu LEXAN 16 mm v čirém, mléčném nebo bronzovém provedení. I klasické pergoly s přesahem střechy ke starším domům.", P("pergoly/pergoly-s-polykarbonatem"), { typ: "pergola", system: "pcd" }, "Polykarbonát LEXAN 16 mm"),
      k("bioklima", "Bioklimatická pergola s otočnými lamelami", "Místo pevné střechy elektricky naklápěcí lamely: v horku teplo odejde stropem, zavřené chrání před deštěm i sněhem. Doplnit jde zasklení nebo rolety ZIP.", P("pergoly/lamelove-bioklimaticke-pergoly"), null, "Lamelová pergola Panorama 2.0"),
      k("carporty", "Carport – přístřešek pro auto", "Parkovací stání pro jedno či více aut ze systému pergol se skrytým žlabem. Lze osadit i fotovoltaické panely, výpočet nosnosti je součástí.", P("pergoly/parkovaci-stani-carporty"), null, "Hliníkové parkovací stání"),
      k("vytahovaci", "Pergoly s vytahovací střechou", "Motorizované posuvné panely střechy umožňují postupné odvětrání prostoru. Střecha z lepeného skla, izolačního dvojskla nebo polykarbonátu.", P("pergoly/pergoly-s-vytahovaci-strechou"), null, "Posuvné panely střechy s motorem"),
      k("latkova", "Pergoly s látkovou střechou", "Hliníková konstrukce se zastíněním pro terasy, kde nejde o celoroční použití a kde chcete látku úplně odsunout. Například pergola ZEN nebo Veranda Box.", P("pergoly/pergoly-s-latkovou-strechou"), null, "Například pergola ZEN nebo Veranda Box")
    ],
    stineni: [
      k("markyzy", "Markýzy", "Klasické, kazetové a výklopné markýzy na kliku či s motorem, vyráběné na zakázku. Vyberete si z mnoha dekorů látek i barvu konstrukce. Realizace pouze v Jižních Čechách.", P("stinici-technika/markyzy"), null, "Klasické, kazetové a výklopné"),
      k("screen", "Screenová roleta (ZIP)", "Svislé kazetové markýzy se ZIP systémem, který drží potah napnutý a zajistí ho proti vytržení i za silného větru. Chrání před sluncem a UV zářením a bez mezer u kolejnice slouží i jako ochrana proti hmyzu.", P("stinici-technika"), null, "Svislé kazetové stínění se systémem ZIP"),
      k("baldachyn", "Baldachýn pod střechu pergoly", "Podvěsná terasová markýza s kladkovou mechanikou a akrylovou látkou, až 600 × 600 cm. Lze ji namontovat i na stávající dřevěnou pergolu.", P("stinici-technika/baldachynove-zastineni"), { system: "baldachyn" }, "Baldachýnové zastínění"),
      k("markyzy-zz", "Markýzy pro zimní zahrady a pergoly", "Nejúčinnější je stínění nad střešní krytinou, pod kterým proudí vzduch a brání přehřívání. Pod střechu se hodí podvěsná markýza, baldachýn nebo plissé.", P("stinici-technika/markyzy-pro-zimni-zahrady-a-pergoly"), null, "Ancona, Capri, Portofino"),
      k("zaluzie", "Venkovní žaluzie a rolety", "Ochrana před ostrým sluncem i pro soukromí, na kliku, provázek nebo s motorem. Doplnit lze automatické řízení podle větru. Realizace pouze v Jižních Čechách.", P("stinici-technika/venkovni-zaluzie-a-rolety"), { system: "rolety" }),
      /* klient 7. 12. 2026: nový typ „Látkové rolety“ (čtverec ve Stínění). Text ani fotky zatím nemáme – doplní klient. */
      k("latkove", "Látkové rolety", "Látkové rolety na míru. Popis, provedení a fotky doplníme podle vašich podkladů; do té doby vám vše rádi řekneme po telefonu nebo v showroomu.", P("stinici-technika")),
      k("vnitrni", "Vnitřní zastínění", "Hliníkové či dřevěné žaluzie, rolety, duo-rolety, plissé a japonské stěny do domu, bytu, pergoly i zimní zahrady. Realizace pouze v Jižních Čechách.", P("stinici-technika/vnitrni-zastineni")),
      k("site", "Sítě proti hmyzu", "Sítě do oken i dveří: snadno demontovatelné, rolovací, s panty nebo plissé tam, kde je málo místa. Všechny v barvách podle vzorníku RAL.", P("stinici-technika/site-proti-hmyzu")),
      k("velux", "Stínění střešních oken Velux", "Jsme autorizovaným prodejcem vnitřního a vnějšího zastínění střešních oken Velux: žaluzie, rolety, plissé, sítě proti hmyzu a další.", P("stinici-technika/doplnky-velux"))
    ]
  };
})();

/* Karta typu pro rychlý výběr (kategorie.html): „Pro koho“ a hlavní fotka z produkt.html (T.pro; fotka = T.hf, jinak první doložená stavba typu; null = fotka služby). */
window.KRkatalogKarta = {"zahrada/sezonni": {"pro": "Pro terasu, kterou chcete využívat od jara do podzimu, bez vytápění. K moderním stavbám i klasickým rodinným domům.", "foto": "29570" }, "zahrada/celorocni": {"pro": "Pro ty, kdo chtějí plnohodnotnou místnost, která slouží po celý rok.", "foto": "17372" }, "zahrada/led": {"pro": "Jako doplněk k zimní zahradě nebo pergole pro světlo nad stolem či posezením.", "foto": "29555" }, "zaskleni/ramove": {"pro": "Pro pergolu nebo terasu, kterou chcete uzavřít před deštěm, větrem a chladem. Rámový systém je těsnější a levnější než bezrámový.", "foto": "24199" }, "zaskleni/bezramove": {"pro": "Pro ty, kdo chtějí nerušený výhled do zahrady. Hodí se na všechny typy pergol a teras.", "foto": "29532" }, "zaskleni/izolacni": {"pro": "Pro temperované prostory, které mají sloužit i v zimě, například celoroční zimní zahradu.", "foto": "17372" }, "zaskleni/lamelove": {"pro": "K lamelové pergole Panorama 2.0 a ke carportu. Chrání před větrem a sluncem a přidají soukromí.", "foto": null }, "zaskleni/steny": {"pro": "K oddělení místností v bytech, domech i komerčních objektech bez stavebních úprav.", "foto": "steny-karasek-cz" }, "zaskleni/podlahy": {"pro": "K zasklené terase, pergole nebo zimní zahradě.", "foto": null }, "pergola/sklo": {"pro": "Pro terasu s čistým výhledem na oblohu. Skleněná střecha je těžší, statiku je potřeba připravit.", "foto": "17692" }, "pergola/polykarbonat": {"pro": "Pro lehčí zastřešení terasy. Jde i klasická pergola s přesahem střechy ke staršímu domu.", "foto": "23329" }, "pergola/bioklima": {"pro": "Pro terasu, kde chcete regulovat slunce i větrání a zavřenou střechou se chránit před deštěm.", "foto": "18873-g3" }, "pergola/carporty": {"pro": "Pro auto pod střechou u domu. Na střechu lze osadit fotovoltaické panely.", "foto": null }, "pergola/vytahovaci": {"pro": "Pro terasu, kde chcete střechu podle počasí částečně otevřít.", "foto": null }, "pergola/latkova": {"pro": "Pro terasy, kde nepotřebujete celoroční zastřešení.", "foto": null }, "stineni/markyzy": {"pro": "Pro zastínění velké plochy terasy. Realizace pouze v Jižních Čechách.", "foto": "markyza-aresbox" }, "stineni/markyzy-zz": {"pro": "Pro zimní zahrady a prosklené pergoly, které se v létě přehřívají.", "foto": null }, "stineni/velux": {"pro": "Pro podkrovní místnosti se střešními okny Velux.", "foto": null }, "stineni/site": {"pro": "Do oken a dveří. Plissé se hodí tam, kde je málo místa.", "foto": null }, "stineni/screen": {"pro": "Na fasádu, do ostění i na bok pergoly, včetně lamelové pergoly.", "foto": "23329" }, "stineni/zaluzie": {"pro": "Proti ostrému slunci i pro soukromí. Realizace pouze v Jižních Čechách.", "foto": null }, "stineni/vnitrni": {"pro": "Do domu, bytu, pergoly i zimní zahrady. Realizace pouze v Jižních Čechách.", "foto": null }, "stineni/baldachyn": {"pro": "Pro pergoly a zimní zahrady se skleněnou nebo polykarbonátovou střechou. Lze ho namontovat i na stávající dřevěnou pergolu.", "foto": "21454" } };

/* 3. úroveň: produktové řady k typu (klient 4. 12. 2026: „podkategorie mají často další produktové podkategorie, některé už ne“).
   Jen doložené: katalogy Karásek 2026 (katalogy-2026.js), starý karasek.cz (text stránky typu, ke stažení, nadpisy referencí) a texty realizací.
   Typ bez záznamu = řady nemá nebo je nelze doložit. Odkaz vede na produkt.html#r-<slug> (blok řady v Parametrech, jinak Parametry).
   Co doložit nejde nebo se liší od zadání klienta: 05-realizace/2026-12-04-podkategorie/DOTAZY-KLIENT.md */
window.KRrady = {
  "zahrada/celorocni": ["Patio Living Therm"],
  "zaskleni/ramove": ["Plus", "Combi", "Combi IZO", "Patio Living Strong"],
  "zaskleni/bezramove": ["Patio Living Move 3.0", "Patio Living Move", "Patio Living Pure", "Patio Living Deluxe „Harmonika“"],
  "zaskleni/izolacni": ["Patio Living Therm"],
  "zaskleni/lamelove": ["Patio Living Tilt"],
  "zaskleni/steny": ["Plus", "Combi", "Fix"],
  "zaskleni/podlahy": ["ThermoWood", "WPC"],
  "pergola/bioklima": ["Panorama 2.0", "Patio Living Pillar"],
  "pergola/latkova": ["Pergola ZEN", "Veranda Box"],
  "stineni/markyzy": ["Aresbox", "Arkobox", "Rimini Plus", "Sirius", "Stobag"],
  "stineni/markyzy-zz": ["Ancona", "Capri", "Portofino", "Stobag Arnex"],
  "stineni/screen": ["Screen ZIP", "Screen ZIP Lamelovka"],
  "stineni/zaluzie": ["City Screen"]
};
/* kotva řady: „Patio Living Move 3.0“ → „patio-living-move-3-0“ (stejně ji tvoří produkt.html pro blok systému) */
window.KRradaSlug = t => String(t).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
