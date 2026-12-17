/* Data staveb pro směr A (úvod i stránka výsledků). Zdroj: ../assets/prehled-realizaci.json (32 staveb).
   Systém, barva a lokalita jsou vytažené jen z názvů a textů staveb, nic doplněného.
   Výtah = doslovné věty z textu stavby („…“ = vynechaná část). */
window.KR = (() => {
  const typy = [
    ["zahrada", "Zimní zahrada", "Zimní zahrady"],
    ["zaskleni", "Zasklení terasy a pergoly", "Zasklení pergol a teras"],
    ["pergola", "Pergola", "Pergoly"],
    ["stineni", "Stínění", "Stínění"]
  ];
  /* pořadí podle četnosti v datech (doplnění 17. 12. 2026: Pure, ZIP, markýzy, lamely; barvy elox, bílá, šedá, černá, dřevodekor) */
  const systemy = [
    ["Zasklení", [["combi", "Rámové Combi"], ["move", "Bezrámové Patio Living Move"], ["plus", "Rámové Plus"], ["pure", "Patio Living Pure"], ["therm", "Patio Living Therm"]]],
    ["Sklo a střecha", [["esg", "Kalené sklo ESG"], ["connex", "Sklo Connex"], ["pcd", "Polykarbonát"], ["dvojsklo", "Dvojsklo"], ["lamely", "Lamelová střecha"]]],
    ["Stínění a ovládání", [["rolety", "Rolety a žaluzie"], ["markyza", "Markýzy"], ["somfy", "Motory Somfy"], ["baldachyn", "Baldachýn"], ["zip", "Screen ZIP"]]]
  ];
  const barvy = [
    ["elox", "Elox, stříbrná", "linear-gradient(135deg,#e4e7e9,#b3bac0 55%,#d6dadd)"],
    ["antracit", "Antracit (RAL 7016)", "#383e42"],
    ["hneda", "Hnědá (RAL 8017 a podobné)", "#45322e"],
    ["bila", "Bílá (RAL 9010, 9016)", "#f5f5f1"],
    ["alinox", "Alinox, imitace nerezu", "linear-gradient(135deg,#eef1f3,#9aa3a9 55%,#dfe3e6)"],
    ["drevodekor", "Dřevodekor", "#a37548"],
    ["cerna", "Černá (RAL 9005, 9011)", "#1c1d1f"],
    ["ral8003", "RAL 8003", "#734222"],
    ["svetla", "Světlá RAL", "#e6e1d6"],
    ["seda", "Šedá (RAL 7035 a podobné)", "#8c9296"],
    ["ostatni", "Ostatní RAL odstíny", "conic-gradient(#b5483a,#d9a441,#5b8c5a,#3f6fa3,#b5483a)"]
  ];
  /* lokality doplní klientka – zatím jen to, co je v textech staveb */
  const lokality = [
    ["jih", "Jižní Čechy"],
    ["sever", "Severní Čechy"],
    ["vychod", "Východní Čechy, Žamberk"],
    /* převod obsahu 30. 11.: doložené z textů staveb (Plzeň, Plzeňský kraj, Klatovy…; Třebíč…; Praha, „nedaleko Prahy“) */
    ["plzen", "Plzeňsko"],
    ["vysocina", "Vysočina"],
    ["praha", "Praha a okolí"]
  ];
  // [soubor, název, datum, typy, systémy, barva, lokalita, výtah, odkaz]
  const R = [
    ["29570","Sezonní zimní zahrada, napojená na původní pergolu, antracit 7016, PCD 16","2026-07",["zahrada"],["pcd","combi","esg"],"antracit","",
     "Tato realizace sezónní zimní zahrady v moderním antracitovém odstínu se strukturou (RAL 7016) dokonale ukazuje, jak elegantně lze zvětšit obytný prostor domu. … Zastřešení se sklonem 11° je osazeno mléčným 16mm komůrkovým polykarbonátem, který propouští dostatek světla, ale zároveň příjemně cloní ostré slunce.",
     "https://karasek.cz/reference/sezonni-zimni-zahrada-napojena-na-puvodni-pergolu-antracit-7016-pcd-16/"],
    ["29532","Bezrámové zasklení Patio Living Move do dřevěné pergoly, ESG 8 mm, alinox","2026-07",["zaskleni"],["move","esg"],"alinox","",
     "Při této realizaci jsme vsadili na maximální čistotu designu a nerušený výhled do zahrady. … Profily jsme zvolili v luxusním provedení imitace nerezu (alinox), což v kombinaci s masivním dřevem vytváří neobyčejně elegantní kontrast.",
     "https://karasek.cz/reference/bezramove-zaskleni-patio-livnig-move-do-drevene-pergoly-esg-8-mm-alinox/"],
    ["29555","Sezonní zimní zahrada 6×3, hnědá, PCD 16 mm, LED","2026-07",["zahrada"],["pcd"],"hneda","",
     "Tato realizace byla od samého počátku provázena precizním plánováním. Novou sezónní zimní zahradu jsme totiž stavěli namísto původní, již dosluhující dřevěné pergoly.",
     "https://karasek.cz/reference/sezonni-zimni-zahrada-6x3-hneda-pcd-16-mm-led/"],
    ["25483","Rámové zasklení dřevěné pergoly, světlá RAL, Combi, ESG kalené sklo","2026-01",["zaskleni","stineni"],["combi","esg","rolety"],"svetla","",
     "U této realizace jsme dodali rámové zasklení systému COMBI do stávající dřevěné pergoly. Zvolená světlá RAL barva přirozeně ladí s konstrukcí pergoly a zachovává lehký, čistý vzhled celého prostoru.",
     "https://karasek.cz/reference/ramove-zaskleni-drevene-pergoly-svetla-ral-combi-esg-kalene-sklo/"],
    ["25190","Samonosná sezónní zimní zahrada u dřevostavby","2025-12",["zahrada"],["connex","combi","esg"],"antracit","",
     "U této zakázky se jedná o naši konstrukci zimní zahrady se skrytým žlabem a šikmou střechou. Jako krytinu si zákazník vybral čiré bezpečnostní sklo Connex 3.3.2.",
     "https://karasek.cz/reference/samonosna-sezonni-zimni-zahrada-u-drevostavby/"],
    ["24199","Posuvné zasklení terasy u novostavby s atikou, Combi antracit","2025-10",["zaskleni"],["combi","esg"],"antracit","",
     "Na novostavbě, kde byla připravena terasa s rohovým sloupem a s atikou jsme instalovali posuvné zasklení terasy Combi v antracitu RAL 7016 s kaleným sklem ESG, které poskytuje odolnost proti nárazům a bezpečné používání.",
     "https://karasek.cz/reference/posuvne-zaskleni-terasy-u-novostavby-s-atikou-combi-antracit-kalene-sklo-esg/"],
    ["24141","Bezrámový systém Patio Living Move 3.0 Alinox","2025-10",["zaskleni"],["move"],"alinox","",
     "Nová realizace bezrámového systému, který pro Vás nabízíme v nové generaci 3.0. Tato má vylepšené podvozky s dvojitými kolečky, navíc také umožní širší a těžší panely.",
     "https://karasek.cz/reference/bezramovy-system-patio-living-move-3-0-alinox/"],
    ["24173","Bezrámový Patio Living Move, posuvné, antracit","2025-10",["zaskleni"],["move"],"antracit","",
     "Do dřevěné pergoly jsme instalovali bezrámový posuvný systém Patio Living Move v antracitu. … Skla se dají otevírat z obou stran, což zvyšuje komfort a flexibilitu při používání.",
     "https://karasek.cz/reference/bezramovy-patio-living-move-posuvne-antracit/"],
    ["24151","Rámové zasklení Combi antracit – dřevěná pergola k použití po celý rok","2025-10",["zaskleni"],["combi"],"antracit","",
     "Rámové zasklení Combi v antracitu proměnilo tuto dřevěnou pergolu v plnohodnotný obytný prostor. … Majitelé si teď mohou pergolu užívat po celý rok – chráněni před deštěm, větrem i chladem.",
     "https://karasek.cz/reference/ramove-zaskleni-combi-antracit-drevena-pergola-k-pouziti-nyni-po-cely-rok/"],
    ["24158","Posuvné zasklení dřevěné pergoly – Combi Antracit","2025-10",["zaskleni"],["combi"],"antracit","",
     "Posuvné zasklení Combi v antracitu dodalo této dřevěné pergole zcela nový rozměr. … Pergola se stala využitelnou po celý rok – ideální pro posezení s rodinou i odpočinek po práci.",
     "https://karasek.cz/reference/posuvne-zaskleni-drevene-pergoly-combi-antracit/"],
    ["24164","Combi izo – RAL 7016 sezonní dvojsklo","2025-10",["zaskleni"],["combi","dvojsklo"],"antracit","",
     "Do dřevěné pergoly jsme instalovali Combi IZO v antracitu se dvěma systémy po čtyřech panelech. … Díky tomu je pergola komfortní a využitelná po celý rok.",
     "https://karasek.cz/reference/combi-izo-ral-7016-sezonni-dvojsklo/"],
    ["23329","Hliníková pergola se skrytým žlabem a Screen rolety","2025-09",["pergola","stineni"],["pcd","somfy","rolety","zip"],"","",
     "Tato realizace představuje hliníkovou pergolu se skrytým žlabem, která kombinuje moderní design s vysokou odolností. … Ovládání je zajištěno technologií Somfy IO s možností plného propojení do mobilní aplikace.",
     "https://karasek.cz/reference/hlinikova-pergola-se-skrytym-zlabem-a-screen-rolety/"],
    ["23293","Sezonní zimní zahrada, RAL 7016, 4×3 + baldachýn","2025-09",["zahrada","stineni"],["connex","baldachyn"],"antracit","",
     "Tato sezónní zimní zahrada je řešena s elegantní konstrukcí v antracitovém provedení a skrytým žlabem. … O komfortní klima se stará baldachýnové zastínění, které chrání proti přehřívání.",
     "https://karasek.cz/reference/sezonni-zimni-zahrada-ral-7016-4x3-baldachyn/"],
    ["23236","Zasklení pergoly – Rámový systém PLUS RAL, kalené sklo","2025-09",["zaskleni"],["plus","esg"],"","",
     "Odborně jsme namontovali rámové zasklení do této dřevěné pergoly. Jedná se o sezonní variantu posuvného zasklení systému PLUS, který má rámeček pouze 30 mm.",
     "https://karasek.cz/reference/zaskleni-pergoly-ramovy-system-plus-ral-kalene-sklo/"],
    ["23311","Rámové zasklení do pergoly v zahradě, Combi 4D+3D+3D","2025-09",["zaskleni"],["combi","esg"],"antracit","",
     "Do zahradní pergoly jsme realizovali rámové zasklení COMBI v kombinaci sestav 4D + 3D + 3D. … Zasklení bylo instalováno přímo mezi dřevěné sloupky pergoly, takže konstrukce působí přirozeně a neruší celkový vzhled zahrady.",
     "https://karasek.cz/reference/ramove-zaskleni-do-pergoly-v-zahrade-combi-4d3d3d/"],
    ["23300","Sezonní zimní zahrada úzká, bezrámové zasklení","2025-09",["zahrada"],["move","connex"],"antracit","sever",
     "Napojením na rodinný dům došlo k výraznému zvětšení obytné plochy a vytvoření útulného zázemí pro každodenní využití. … Realizace se uskutečnila na severu Čech.",
     "https://karasek.cz/reference/sezonni-zimni-zahrada-uzka-bezramove-zaskleni/"],
    ["22218","Zasklení terasy a pergoly rodinného domu, RAL 7016 antracit","2025-07",["zaskleni"],[],"antracit","",
     "Další z klasických realizací, kdy vznikne chráněný prostor před deštěm, větrem i sněhem. Konečně mají zákazníci použitelný venkovní prostor po celý rok.",
     "https://karasek.cz/reference/zaskleni-terasy-rodinneho-domu-ral-7016-antracit/"],
    ["22207","Posuvné zasklení antracit, kalené sklo","2025-07",["zaskleni"],["combi","esg"],"antracit","",
     "Instalace přímo mezi sloupky dřevěné pergoly, ideálně připravené. … Instalace rámového posuvného zasklení typu COMBI v oblíbeném antracitu. Samozřejmostí kalené bezpečnostní sklo ESG.",
     "https://karasek.cz/reference/posuvne-zaskleni-antracit-kalene-sklo/"],
    ["21506","Zasklení terasy a pergoly Combi + hliníkové žaluzie","2025-06",["zaskleni","stineni"],["combi","esg","rolety","lamely"],"antracit","",
     "Na zasklení terasy u rodinného domu si zákazník vybral náš hliníkový rámový systém Combi. … Jako vnitřní stínění jsme instalovali hliníkové žaluzie s lamelou do tvaru písmena L.",
     "https://karasek.cz/reference/zaskleni-terasy-combi-hlinikove-zaluzie/"],
    ["21454","Baldachýn do zimní zahrady – béžový dekor a antracitové kolejnice","2025-06",["stineni"],["baldachyn"],"","",
     "Rádi Vám dodáme zastínění baldachýnem do Vaší zimní zahrady. … Systém je pojezdový na ložiskových kolečkách, které jezdí v hliníkové kolejnici.",
     "https://karasek.cz/reference/baldachyn-do-zimni-zahrady-bezovy-dekor-a-antracitove-kolejnice/"],
    ["18873","Zasklená bioklimatická pergola – RAL 7016","2025-03",["pergola","zaskleni"],["combi","somfy","lamely"],"antracit","",
     "Bioklimatická pergola s inteligentně ovládanou střechou a rámovým zasklením Combi je ideálním řešením pro každého, kdo chce maximální ochranu, moderní design a variabilní využití prostoru.",
     "https://karasek.cz/reference/zasklena-bioklimaticka-pergola-ral-7016-pohodli-v-kazdem-rocnim-obdobi/"],
    ["18034","Bezrámové zasklení rohu zahradního domku – Patio Living Move","2025-01",["zaskleni"],["move","esg"],"antracit","jih",
     "Velmi povedená a zajímavá realizace bezrámového zasklení v jižních Čechách. … Patio Living Move spojuje užitečnost a eleganci a umožňuje nám výhled do zahrady bez rušivých profilů – rámů.",
     "https://karasek.cz/reference/bezramove-zaskleni-rohu-zahradniho-domku-patio-living-move/"],
    ["17845","Rámové zasklení terasy RD – systém Combi RAL 7016 (antracit)","2025-01",["zaskleni"],["combi"],"antracit","",
     "U realizace v přiložené fotogalerii jsme u nejširší stěny zasklení využili dvě třídílné sestavy, které nám jezdí po jedné koleji a je možné je otevírat od středu směrem ke krajům.",
     "https://karasek.cz/reference/ramove-zaskleni-terasy-rd-system-combi/"],
    ["17747","Zahradní domek – rámové zasklení Combi","2025-01",["zaskleni"],["combi"],"","",
     "Zasklení rohu zahradního domku pomocí rámového zasklení Combi. Kombinace třídílné a čtyřdílné sestavy, obě sestavy se potkávají na rohu u dřevěného sloupku zahradního domku…",
     "https://karasek.cz/reference/zahradni-domek-ramove-combi/"],
    ["17692","Hliníková pergola s jednou zasklenou stěnou a skleněnou střechou","2025-01",["pergola","stineni"],["plus","connex","esg","baldachyn"],"antracit","",
     "Hliníková konstrukce pergoly v antracitové barvě se skrytým žlabem. … O vnitřní stínění střechy se stará baldachýn, který je ovládaný převodovkou a jezdí po vodících lištách integrovaných na spodní strany krokve.",
     "https://karasek.cz/reference/hlinikova-pergola-s-jednou-zasklenou-stenou/"],
    ["17372","Celoroční zimní zahrada a izolační posuvné zasklení Patio Living Therm","2024-12",["zahrada","zaskleni"],["therm","dvojsklo"],"","",
     "Další spokojený klient používá svou zimní zahradu po celý rok! Vyrobili a namontovali jsme posuvné izolační zasklení s přerušeným tepelným mostem.",
     "https://karasek.cz/reference/celorocni-zimni-zahrada-a-izolacni-posuvne-zaskleni-patio-living-therm-dvojskla-24-mm-izo-strecha/"],
    ["17508","Rámové zasklení Plus RAL 8003, ESG 5 mm, široká křídla zasklení","2024-12",["zaskleni"],["plus","esg"],"ral8003","vychod",
     "Na východě Čech u města Žamberk jsme zákazníkovi realizovali rámové zasklení systémem Plus. Vše lakováno do barvy RAL 8003.",
     "https://karasek.cz/reference/ramove-zaskleni-plus-ral-8003-esg-5-mm-siroka-kridla-zaskleni/"],
    ["17454","Rámové zasklení Combi a PCD střecha – uzavření terasy u rodinného domu","2024-12",["zaskleni","pergola"],["combi","pcd","esg"],"antracit","",
     "V první fázi jsme realizovali střechu z mléčného 16 mm polykarbonátu (PCD). Vše sedlo přesně podle výkresu a my se mohli přesunout k instalaci zasklení.",
     "https://karasek.cz/reference/ram-combi-zaskleni-terasa-rd/"],
    ["17448","Zasklení terasy a pergoly u RD rámovým systémem Plus a fixní zasklení šikminy","2024-12",["zaskleni"],["plus"],"","",
     "Mezi vaznicí, kleštinou a krokvemi je soustava fixních dílů, které na sebe navazují a tvoří prosklený štít. Vše působí jako celek fantasticky a na první pohled taková zasklená terasa zaujme.",
     "https://karasek.cz/reference/zaskleni-terasy-u-rd-ram-sys-plus/"],
    ["17435","Zasklení pergoly bezrámovým, rámovým a fixním zasklením","2024-12",["zaskleni"],["move","plus"],"","",
     "U této zakázky jsme kombinovali bezrámové, rámové a fixní zasklení. Bezrámové zasklení Patio Living Move je použito na bočních průchozích stěnách pergoly.",
     "https://karasek.cz/reference/zaskleni-pergoly-bezramovym-a-fixnim-zasklenim/"],
    ["17392","Terasa RD zasklená rámovým systémem Combi RAL 7016","2024-12",["zaskleni","stineni"],["combi","esg","rolety"],"antracit","",
     "Uzavřené posezení na terase rodinného domu s výhledem na bazén. V rámci přístavby zděné terasy jsme navrhovali a montovali zasklení Combi.",
     "https://karasek.cz/reference/terasa-rd-zasklena-ramovy-systemem-combi-ral-7016/"],
    ["17332","Combi RAL 7016, zasklení terasy, rolety","2024-12",["zaskleni","stineni"],["combi","esg","connex","rolety"],"antracit","",
     "Rámové zasklení terasy systémem Combi s bezpečnostním kaleným sklem ESG 5 mm. … Zasklení jsme později doplnili o vnitřní stínění v provedení roletek bez kazety.",
     "https://karasek.cz/reference/combi-ral-7016-zaskleni-terasy-rolety/"]
  ];
  /* rozměr jen tam, kde ho text stavby uvádí doslovně (TOP-CR T2); ostatní stavby rozměr nemají, nic se nedopočítává.
     id: [[popisek řádku v Parametrech, hodnota z textu], …] */
  const ROZMER = {
    "29570": [["Rozměr", "šířka cca 4 m, hloubka 3,5 m"], ["Podchozí výška", "2100 mm"]],
    "29555": [["Rozměr", "6037 × 2898 mm"], ["Podchozí výška", "2306 mm"]],
    "23300": [["Rozměr", "délka 7,2 m, hloubka 1,5 m"]],
    "29532": [["Šířka čelní stěny", "561 cm, bez středového sloupku"]],
    "17508": [["Šířka bočního otvoru", "420 cm"]],
    "21506": [["Výška zasklení", "téměř 280 cm"]]
  };
  /* galerie (dávka B, přesunuto ze stavba.html): n = počet fotek -g1..-gN vedle hlavní (náhledy -t.jpg), yt = video, ytPoster = plakát videa.
     Karta (KRkarta, web.js) z toho čte štítek „Video“ / „N fotek“; když stavba v seznamu chybí, štítek se nekreslí. */
  const gal = {
    "29570": { n: 3, yt: "wfieppXm8BI", ytPoster: "29570-video" },
    "17845": { n: 5, yt: "3vzDU7zWoSI", ytPoster: "17845-video" },
    "29555": { n: 5 }, "18873": { n: 5 }, "17372": { n: 3, prvni: 3 } /* prvni = ručně vybraná první fotka (-gN): světlá venkovní místo tmavého interiéru (4. 12.) */
  };
  /* krátké vysvětlení systému do filtru a parametrů (zdroj: slovníček MAPA/spec 1.8, katalogy; znění potvrdí klient, O-UX-11) */
  const systemPopis = {
    move: "Bezrámové Patio Living Move (sklo bez rámů)", pure: "Patio Living Pure", markyza: "Markýzy (stínění terasy a pergoly)", zip: "Screen ZIP (venkovní zip roleta)", lamely: "Lamelová střecha (natáčecí lamely)", combi: "Rámové Combi (posuvné, do 3 m)", plus: "Rámové Plus (úzký rám)",
    therm: "Patio Living Therm (izolační dvojsklo)", esg: "Kalené sklo ESG (bezpečnostní)", connex: "Sklo Connex (vrstvené, bezpečnostní)",
    pcd: "Polykarbonát (lehká střecha)", dvojsklo: "Izolační dvojsklo (lépe drží teplo)", baldachyn: "Baldachýn (látkové stínění pod střechou)",
    rolety: "Rolety a žaluzie", somfy: "Motory Somfy (dálkové ovládání)"
  };
  const stavby = R.map(([id, n, d, typ, sys, barva, lok, vytah, odkaz]) => ({ id, n, d, typ, sys, barva, lok, vytah, odkaz, rozmer: ROZMER[id] || [] }));
  /* Převod obsahu 30. 11. 2026: ostatní zveřejněné realizace (realizace-vse.js) a plný text s galerií jedné stavby (realizace/<id>.js).
     Vybraných 32 staveb výše má fotky ve 4 velikostech (srcset), převedené mají hlavní fotku 1024 px a zmenšeninu -t 480 px. */
  const PLNA = new Set(R.map(r => r[0]));
  const ODKAZ = "https://karasek.cz/reference/";
  /* rows: [id, název, rok-měsíc (prázdné = datum neznámé), typy, systémy, barva, lokalita, počet fotek, YouTube, slug staré adresy] */
  const pridat = rows => {
    const ma = new Set(stavby.map(s => s.id));
    rows.forEach(([id, n, d, typ, sys, barva, lok, fotek, yt, slug]) => {
      if (!gal[id] && (fotek > 1 || yt)) gal[id] = yt ? { n: fotek - 1, yt, ytPoster: id + "-video" } : { n: fotek - 1 };
      if (ma.has(id)) return;
      stavby.push({ id, n, d, typ, sys, barva, lok, vytah: "", odkaz: ODKAZ + slug + "/", rozmer: [] });
    });
  };
  /* plný text stavby: b = bloky [["p", text] | ["h3", text] | ["ul", [bod | [štítek, text]]]] doslovně ze starého webu */
  const detail = o => {
    const s = stavby.find(x => x.id === o.id); if (!s) return;
    s.bloky = o.b;
    if (!PLNA.has(s.id) && o.b.length) s.vytah =o.b.map(([t, v]) => t === "ul" ? v.map(x => Array.isArray(x) ? x.join(": ") : x).join(" ") : v).join(" ");
    if (o.popis) s.popis = o.popis;
  };
  const KEYS = ["typ", "system", "barva"]; /* lokalita jako filtr pryč (Mark 1. 12. 2026), parametr ?lokalita= se ignoruje */
  // filtr: f = {typ, system, barva}, prázdná hodnota = vše; lokalita v match zůstává jen pro starý kód, ve filtru není
  const match = (s, f) =>
    (!f.typ || s.typ.includes(f.typ)) &&
    (!f.system || s.sys.includes(f.system)) &&
    (!f.barva || s.barva === f.barva) &&
    (!f.lokalita || s.lok === f.lokalita);
  const filter = f => stavby.filter(s => match(s, f));
  // kolik staveb by zbylo, kdybychom v jedné skupině zvolili hodnotu v
  const countWith = (f, key, v) => filter({ ...f, [key]: v }).length;
  const fromURL = (search = location.search) => {
    const q = new URLSearchParams(search), f = {};
    for (const k of KEYS) f[k] = q.get(k) || "";
    return f;
  };
  const toQuery = f => { const q = new URLSearchParams(); for (const k of KEYS) if (f[k]) q.set(k, f[k]); const s = q.toString(); return s ? "?" + s : ""; };
  const label = {
    typ: Object.fromEntries(typy.map(([k, n]) => [k, n])),
    system: Object.fromEntries(systemy.flatMap(([, l]) => l)),
    barva: Object.fromEntries(barvy.map(([k, n]) => [k, n])),
    lokalita: Object.fromEntries(lokality)
  };
  const stavbyLabel = n => n === 1 ? "realizaci" : n >= 2 && n <= 4 ? "realizace" : "realizací";
  const stavbyNom = n => n === 1 ? "realizace" : n >= 2 && n <= 4 ? "realizace" : "realizací";
  /* srcset karty (TOP-CR R2 + final): zmenšeniny hlavní fotky (1400 px) bez úprav barev: -t 480, -k 600, -m 720 px šířky */
  const srcset = id => PLNA.has(id) ? `../assets/foto/${id}-t.jpg 480w, ../assets/foto/${id}-k.jpg 600w, ../assets/foto/${id}-m.jpg 720w, ../assets/foto/${id}.jpg 1400w`
    : `../assets/foto/${id}-t.jpg 480w, ../assets/foto/${id}.jpg 1024w`;
  /* do HTML karet z KRkarta (web.js) doplní srcset a sizes; sizes podle šířky sloupce na dané stránce */
  const sadaFotek = (html, sizes) => html.replace(/<img src="\.\.\/assets\/foto\/(\d+)\.jpg"/g, (x, id) => `${x} srcset="${srcset(id)}" sizes="${sizes}"`);
  /* H1 stavby (design-eye 28. 11.): technické údaje z konce názvu (barva, RAL, PCD, sklo, systém) do řádku pod H1.
     Text se nemění, jen dělí: [H1, technický řádek]. H1 zůstane aspoň 20 znaků. Používá stavba.html i seo.js. */
  const TECH = /\d|RAL|PCD|ESG|alinox|antracit|hnědá|světlá|LED|Combi|Plus|Move|kalené/i;
  const nazev = s => {
    const t = s.n.split(/(, | – )/); let k = t.length;
    while (k > 2 && TECH.test(t[k - 1]) && t.slice(0, k - 2).join("").length >= 20) k -= 2;
    return [t.slice(0, k).join(""), t.slice(k + 1).join("")];
  };
  return { gal, systemPopis, nazev, typy, systemy, barvy, lokality, stavby, KEYS, srcset, sadaFotek, match, filter, countWith, fromURL, toQuery, label, stavbyLabel, stavbyNom, pridat, detail, PLNA };
})();
/* Načtení všech realizací jen tam, kde jsou potřeba (výpis, detail, regiony). Synchronně přes document.write, aby data byla
   hotová dřív než skripty stránky; funguje i při otevření ze souboru. Ostatní stránky zůstávají lehké (jen 32 staveb). */
if (typeof document !== "undefined" && document.currentScript) {
  const V = "20261218o3", soubor = location.pathname.split("/").pop().replace(/\.html$/, "");
  if (["realizace", "stavba", "region", "produkt", "index"].includes(soubor)) document.write(`<script src="realizace-vse.js?v=${V}"><\/script>`);
  /* detail stavby (realizace/<id>.js) dotahuje až realizace-vse.js – jen pro id, ke kterým detail existuje (žádné 404) */
}
