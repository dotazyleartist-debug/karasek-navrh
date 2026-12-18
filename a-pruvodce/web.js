/* Sdílená hlavička, menu Služby, mobilní celoobrazovkové menu a patička směru A.
   Stránka: <body data-page="uvod|realizace|kategorie|stavba" data-oblast="…">, místo hlavičky <header id="hd"></header>,
   místo patičky <footer id="kontakt"></footer>. Načíst před skriptem stránky. Jen fakta z BRIEF.md. */
(() => {
  const mojeJs = document.currentScript && document.currentScript.src;
  const page = document.body.dataset.page || "";
  const obl = () => document.body.dataset.oblast || "";
  const SL = [
    ["zahrada", "Zimní zahrady", "25190", "Sezonní i celoroční"],
    ["zaskleni", "Zasklení pergol a teras", "29532", "Posuvné sklo na terasu i do pergoly"],
    ["pergola", "Pergoly", "18873", "Střecha nad terasou, i lamelová"],
    ["stineni", "Stínění", "21454", "Markýzy, rolety, žaluzie, baldachýny"]
  ];
  /* Podprodukty z původního webu (Mark 2026-11-20: „přišli jsme o hodně kategorií“); odkaz kategorie.html?oblast=<o>#k-<slug> */
  const SUB = {
    zahrada: [["sezonni", "Sezonní zimní zahrady"], ["temperovana", "Temperované zimní zahrady"], ["celorocni", "Celoroční zimní zahrady"], ["led", "LED osvětlení"]],
    zaskleni: [["ramove", "Rámové zasklení"], ["bezramove", "Bezrámové zasklení"], ["izolacni", "Izolační zasklení Patio Living Therm"], ["lamelove", "Posuvné lamelové stěny Patio Living Tilt"], ["steny", "Dělící stěny a příčky"], ["podlahy", "Podlahy Termowood a WPC"]],
    pergola: [["sklo", "Pergoly se skleněnou střechou"], ["polykarbonat", "Pergoly s polykarbonátem"], ["bioklima", "Lamelové bioklimatické pergoly"], ["carporty", "Carporty"], ["latkova", "Pergoly s látkovou střechou"]],
    stineni: [["markyzy", "Markýzy"], ["markyzy-zz", "Markýzy pro zimní zahrady a pergoly"], ["velux", "Doplňky Velux"], ["site", "Sítě proti hmyzu"], ["screen", "Screen rolety ZIP"], ["latkove", "Látkové rolety"], ["zaluzie", "Venkovní žaluzie a rolety"], ["vnitrni", "Vnitřní zastínění"], ["baldachyn", "Baldachýnové zastínění"]]
  };
  /* zkrácené názvy typů do mega-menu (stránka typu má plný název), spec 2.1 */
  const SUBM = {
    zahrada: ["Sezonní zimní zahrady", "Temperované zimní zahrady", "Celoroční zimní zahrady", "LED osvětlení"],
    zaskleni: ["Rámové zasklení", "Bezrámové zasklení", "Izolační zasklení Therm", "Lamelové stěny Tilt", "Dělící stěny a příčky", "Podlahy ThermoWood a WPC"],
    pergola: ["Se skleněnou střechou", "S polykarbonátem", "Lamelové (bioklimatické)", "Carporty", "S látkovou střechou"],
    stineni: ["Markýzy", "Markýzy k zimní zahradě a pergole", "Doplňky Velux", "Sítě proti hmyzu", "Screenové rolety ZIP", "Látkové rolety", "Venkovní žaluzie a rolety", "Vnitřní stínění", "Baldachýny"]
  };
  /* jeden zdroj podkategorií: mega menu i panel na stránce služby (kategorie.html; klient 4. 12. 2026: „vzor z rozkliku služeb“) */
  window.KRsluzby = { SL, SUB, SUBM };
  const cur0 = c => c ? ' aria-current="page"' : "";
  /* menu Služby po 4 skupinách (klient 7. 12. 2026, stejné jako čtverečky na kategorie.html → DLAZ):
     [klíč, název, děti?]; klíč „typ“ = produkt.html této služby, „oblast/typ“ = typ jiné služby, „@oblast“ = stránka služby;
     položka s dětmi = skupina → kategorie.html?oblast=<o>&sk=<klíč> */
  const MENU = {
    zahrada: [["sezonni", "Sezónní zimní zahrada"], ["temperovana", "Temperovaná zimní zahrada"], ["celorocni", "Celoroční zimní zahrada"],
      ["doplnky", "Doplňky", [["led", "LED osvětlení"], ["zaskleni/podlahy", "Thermowood podlahy"], ["@stineni", "Stínění"]]]],
    zaskleni: [["bezramove", "Bezrámové zasklení"], ["ramove", "Rámové zasklení"], ["izolacni", "Izolační zasklení"],
      ["ostatni", "Ostatní", [["steny", "Dělící stěny a příčky"], ["lamelove", "Lamelové stěny Tilt"], ["podlahy", "Podlahy Thermowood"]]]],
    pergola: [["hlinikove", "Hliníkové pergoly", [["sklo", "Se skleněnou střechou"], ["polykarbonat", "S polykarbonátem"]]], ["bioklima", "Lamelové (bioklimatické)"], ["carporty", "Carporty"],
      ["latkova", "S látkovou střechou"]],
    stineni: [["markyzy-sk", "Markýzy a baldachýny", [["markyzy-zz", "Markýzy na zimní zahrady"], ["markyzy", "Markýzy na fasádu"], ["baldachyn", "Baldachýny"]]],
      ["screen", "Screenové rolety"], ["latkove", "Látkové rolety"],
      ["ostatni", "Ostatní", [["site", "Sítě proti hmyzu"], ["velux", "Doplňky Velux"], ["zaluzie", "Venkovní žaluzie a rolety"], ["vnitrni", "Vnitřní stínění"]]]]
  };
  window.KRsluzby.MENU = MENU;
  const subL = k => {
    const q = new URLSearchParams(location.search);
    const li = ([key, n, g]) => {
      let u, cur;
      if (g) { const sk = key.replace(/-sk$/, ""); u = `kategorie.html?oblast=${k}&amp;sk=${sk}`; cur = page === "kategorie" && obl() === k && q.get("sk") === sk; }
      else if (key[0] === "@") { u = `kategorie.html?oblast=${key.slice(1)}`; cur = false; }
      else { const [o, t] = key.includes("/") ? key.split("/") : [k, key]; u = `produkt.html?o=${o}&amp;p=${t}`; cur = page === "produkt" && q.get("o") === o && q.get("p") === t; }
      /* jen 4 položky na službu, děti skupin až na stránce skupiny (klient 7. 12.: „zbytečně moc informací“) */
      return `<li><a href="${u}"${cur0(cur || (g && page === "produkt" && q.get("o") === k && g.some(([x]) => x === q.get("p"))))}>${n}</a></li>`;
    };
    return MENU[k].map(li).join("");
  };
  const home = page === "uvod" ? "" : "index.html";
  const ask = page === "uvod" || page === "kategorie" ? "#poptavka" : "poptavka.html";
  /* stránky s vlastním obsahem (Mark 2026-11-23: „klikací prototyp, každá page vlastní obsah“) */
  /* regiony (stránka region.html?r=…); obsah stránky je v region.html */
  const REG = [["jizni-cechy", "Jižní Čechy"], ["plzensko", "Plzeňsko"], ["vysocina", "Vysočina"]];
  const P = { postup: "postup.html", showroom: "showroom.html", kontakt: "kontakt.html", onas: "o-nas.html", recenze: "recenze.html", videa: "videa.html" };
  const TEL = `<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/></svg>`;
  const SIP = `<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M4 10h11M11 5l5 5-5 5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const cur = c => c ? ' aria-current="page"' : "";
  const tile = ([k, n, f, t], cls) => `<a class="${cls}" href="kategorie.html?oblast=${k}" style="--k:var(--${k})"${cur(page === "kategorie" && obl() === k)}><img src="../assets/foto/${f}.jpg" alt="" loading="lazy"><span class="t"><b>${n}${SIP}</b><span>${t}</span></span></a>`;

  const css = `
.hd{position:sticky;top:0;z-index:60;background:#fff;border-bottom:1px solid var(--line)}
.hd .wrap{display:flex;align-items:center;height:80px;gap:22px}
.hd-logo img{height:62px;width:auto;display:block}
.hd-nav{display:flex;align-items:center;gap:22px;margin-left:auto;height:100%}
.hd-nav>a,.hd-sl{display:flex;align-items:center;gap:8px;height:100%;font:600 17px/1 var(--f);color:var(--ink);text-decoration:none;background:none;border:0;border-bottom:3px solid transparent;border-top:3px solid transparent;padding:0;cursor:pointer}
.hd-nav>a:hover,.hd-sl:hover,.hd-nav>a[aria-current],.hd-sl.cur{border-bottom-color:var(--modra)}
.hd-sl::after{content:"";width:8px;height:8px;border:solid var(--ink);border-width:0 2.2px 2.2px 0;transform:translateY(-3px) rotate(45deg);transition:transform .15s}
.hd-sl[aria-expanded="true"]::after{transform:translateY(2px) rotate(-135deg)}
.hd-tel{display:flex;align-items:center;gap:8px;font-weight:700;font-size:17px;text-decoration:none;color:var(--ink);padding-left:24px;border-left:1px solid var(--line)}
.hd-tel{min-height:48px}
.hd-tel svg{width:18px;height:18px}
.hd .btn-red{padding:0 20px;min-height:48px;font-size:17px;white-space:nowrap}
.hd-nav>a,.hd-sl{white-space:nowrap}
.hd-mega{display:none;position:absolute;left:0;right:0;top:100%;background:#fff;border-bottom:1px solid var(--line);box-shadow:0 24px 48px rgba(15,20,24,.14)}
.hd-mega.open{display:block}
.hd-mega .wrap{display:block;height:auto;padding-top:28px;padding-bottom:28px}
.hd-mega .g{display:grid;grid-template-columns:repeat(4,1fr);gap:20px}
.mt{display:flex;flex-direction:column;border-radius:14px;overflow:hidden;text-decoration:none;color:var(--ink);box-shadow:0 0 0 1px var(--line);border-top:6px solid var(--k);transition:box-shadow .15s,transform .15s}
.mt:hover,.mt[aria-current]{box-shadow:0 0 0 2px var(--k),0 10px 24px rgba(15,20,24,.10)}
.mt:hover{transform:translateY(-2px)}
.mt img{width:100%;aspect-ratio:16/10;object-fit:cover}
.mt .t{display:flex;flex-direction:column;gap:6px;padding:14px 16px 18px}
.mt b{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:19px;font-weight:800;letter-spacing:-.01em}
.mt b svg{width:18px;height:18px;flex:none}
.mt .t>span{font-size:15px;color:var(--muted);line-height:1.45}
.hd-mega .wrap{padding-top:16px;padding-bottom:0}
.hd-mega .col{display:flex;flex-direction:column;min-width:0}
.hd-mega .g{gap:24px}
.hd-mega .mt{border-top:0;border-radius:12px}
.hd-mega .mt img{height:88px;aspect-ratio:auto;object-fit:cover}
.hd-mega .mt::before{display:none}
.hd-mega .mt .t{padding:10px 14px 12px;gap:2px}
.hd-mega .mt b{font-size:18px}
.hd-mega .mt .t>span{font-size:14.5px;line-height:1.35;color:var(--muted);white-space:nowrap}
.ms{list-style:none;margin:6px 0 0;padding:0;display:grid;gap:0}
.ms a{display:flex;align-items:center;min-height:33px;padding:0 4px;font-size:16px;font-weight:600;line-height:1.25;white-space:nowrap;color:var(--ink);text-decoration:none;border-radius:6px;border-bottom:3px solid transparent;box-sizing:border-box}
.ms a:hover{text-decoration:underline;text-underline-offset:4px}
.ms2{list-style:none;margin:0 0 4px;padding:0 0 0 14px;border-left:2px solid var(--line);margin-left:4px}
.ms .ms2 a{min-height:28px;font-size:15px;font-weight:500;color:#3f4950}
.ms a[aria-current]{text-decoration:underline;text-decoration-color:var(--kc,var(--modra));text-decoration-thickness:3px;text-underline-offset:5px}
.ms a:focus-visible,.mt:focus-visible{outline:3px solid var(--modra);outline-offset:2px}
.hd-mega .low{display:flex;gap:28px;align-items:center;height:60px;margin-top:6px;padding:0;border-top:1px solid var(--line);font-size:16px;font-weight:600}
.hd-mega .low .lw-q{color:var(--ink);font-weight:700;margin-right:-14px}
.hd-mega .low .lw-r{margin-left:auto;color:var(--muted);font-weight:600;white-space:nowrap}
.hd-mega .low .btn{min-height:44px;padding:0 20px}
.hd .lnk,.hd-mega .lnk{display:inline-flex;align-items:center;gap:6px;min-height:44px;font:700 16px/1.2 var(--f);color:var(--ink);text-decoration:underline;text-decoration-color:var(--modra);text-decoration-thickness:2px;text-underline-offset:6px;white-space:nowrap}
.lnk svg{width:18px;height:18px;flex:none;color:var(--modra)}
@media (pointer:coarse){ .ms a{min-height:48px} }
.hd-m{display:none}
.hd-menu{display:none}
body:has(.hd-menu.open) .bn{display:none!important}
.ft{background:var(--ink);color:#d3d9dd;padding:48px 0 28px;font-size:16px}
.ft .cols{display:grid;grid-template-columns:minmax(250px,.8fr) 3.2fr;gap:56px;align-items:start}
.ft .cols>div:first-child>img{height:64px;width:auto;margin-bottom:14px}
.ft p{margin:0;line-height:1.6}
.ft h3{color:#fff;font-size:17px;font-weight:700;margin:0 0 14px;letter-spacing:0}
.ft ul{list-style:none;padding:0;margin:0;display:grid;gap:8px}
.ft ul+h3{margin-top:28px}
.ft a{color:#fff;text-underline-offset:4px}
.ft li a{text-decoration:none}
@media (max-width:820px){ .ft li a{display:inline-block;padding:9px 0;margin:-9px 0} .ft .low a.kr-trasa.kr-trasa{display:inline-block;padding:12px 0;margin:-12px 0} } /* dotykové plochy ≥ 44 px bez posunu sazby */
.ft li a:hover{text-decoration:underline}
.ft .all{font-weight:700;text-decoration:underline!important}
.ft .strip{display:flex;height:6px;border-radius:3px;overflow:hidden;width:180px;margin-top:22px}
.ft .strip i{flex:1}
.ft .os{display:flex;gap:12px;align-items:center;margin-top:20px;padding-top:18px;border-top:1px solid #2c353c}
.ft .os img{width:52px;height:52px;border-radius:50%;object-fit:cover;object-position:50% 18%;margin:0;flex:none}
.ft .os p{font-size:15px;line-height:1.45}
.ft .os b{color:#fff;display:block}
.ft .soc{display:flex;gap:10px;margin-top:18px}
.ft .soc a{display:grid;place-items:center;width:44px;height:44px;border-radius:50%;box-shadow:inset 0 0 0 1.5px #4a545c;transition:filter .15s,transform .15s}
.ft .soc a.s-fb{background:#1877f2;box-shadow:none}
.ft .soc a.s-ig{background:linear-gradient(45deg,#f9a03c 0%,#e6483d 35%,#c32aa3 70%,#6f4be8 100%);box-shadow:none}
.ft .soc a.s-yt{background:#f00;box-shadow:none}
.ft .soc a:hover{filter:brightness(1.12);transform:translateY(-2px)}
.ft .soc svg{width:20px;height:20px}
.ft .low{margin-top:40px;padding-top:24px;border-top:1px solid #2c353c;display:flex;justify-content:space-between;gap:12px 24px;flex-wrap:wrap;color:#b7c0c6}
.ft .low nav{display:flex;gap:24px;flex-wrap:wrap}
.ft .grp{display:grid;grid-template-columns:repeat(4,1fr);gap:32px 28px}
.ft .grp h4{margin:0 0 16px;font-size:17px;font-weight:700;line-height:1.3;padding-bottom:12px;border-bottom:2px solid var(--kc,#4a545c)}
.ft .grp h4 a{color:#fff;text-decoration:none}
.ft .grp h4 a:hover{text-decoration:underline}
.ft .grp ul{gap:9px}
.ft .grp li a{color:#d3d9dd;line-height:1.35}
.ft .fb{display:grid;grid-template-columns:1fr auto auto;gap:20px 32px;align-items:center;margin-top:40px;padding:20px 24px;border-radius:16px;background:rgba(255,255,255,.06)}
.ft .fb .os{margin:0;padding:0;border:0}
.ft .fb .soc{margin:0}
.ft .rt{display:flex;gap:14px;flex-wrap:wrap}
.ft .rc{display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:12px;background:rgba(255,255,255,.07);box-shadow:inset 0 0 0 1px rgba(255,255,255,.16);color:#fff}
.ft .rc .rv{display:grid;line-height:1.1}
.ft .rc b{font-size:22px;color:#fff;letter-spacing:-.01em}
.ft .rc .st{color:#f5a300;font-size:13px;letter-spacing:1px}
.ft .rc .rs{font-size:13px;line-height:1.3;color:#b7c0c6}
.ft .rc .rs em{display:block;font-style:normal}
.ft .rc .fz{font:800 19px/1 var(--f);color:#fff;letter-spacing:-.02em}
.ft .rc .fz i{font-style:normal;color:#ff5a64}
.ft .fl{display:flex;flex-wrap:wrap;gap:12px 28px;margin-top:26px;padding-top:20px;border-top:1px solid rgba(255,255,255,.16)}
.ft .fl a{font-weight:600;text-decoration:none}
.ft .fl a:hover{text-decoration:underline}
.ft .low a{color:#fff}
/* bod 4 (Mark 1. 12.): pruh jednoho slibu pod úvodem a v patičce; doloženo: kontakt „Zaměření zdarma“, dekujeme „nabídka zdarma“ + „smlouva s pevnou cenou“, faq-data „1-3 dny“ */
.slib{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;justify-content:center;gap:10px 36px;font:700 17px/1.35 var(--f);color:var(--ink)}
.slib li{display:flex;align-items:center;gap:10px}
.slib svg{flex:none;width:22px;height:22px;color:var(--modra,#1a6fe0)}
.slib-pas{background:var(--modra-50,#eef7fc);padding:22px 0;margin-top:40px}
.ft .slib{display:flex;gap:10px 36px;justify-content:flex-start;color:#d3d9dd;font-weight:600;font-size:16px;padding-bottom:32px;margin-bottom:40px;border-bottom:1px solid rgba(255,255,255,.16)}
.ft .slib svg{color:#8fc7ee}
@media (max-width:820px){ .slib{display:grid;grid-template-columns:100%;gap:10px;font-size:16px;justify-content:start} .slib svg{width:20px;height:20px} .slib-pas{padding:20px 0;margin-top:28px} .ft .slib{display:grid;padding-bottom:24px;margin-bottom:28px} }
@media (max-width:560px){ .hd-m a .hd-mt{display:none} }
@media (max-width:820px){ .slib li{min-width:0} }
@media (max-width:1359px){ .hd-tel span{display:none} .hd-tel{padding-left:16px} }
@media (max-width:1180px){ .hd-nav{gap:16px} .hd .wrap{gap:14px} }
@media (max-width:1100px){
  .hd .wrap{height:72px;gap:6px}
  .hd-nav,.hd-tel,.hd-in>.wrap>.btn-red,.hd-mega{display:none!important}
  .hd-m{display:flex;align-items:center;gap:6px;margin-left:auto}
  .hd-m a{display:inline-flex;align-items:center;gap:8px;min-width:48px;height:48px;padding:0 6px;border-radius:12px;color:var(--ink);text-decoration:none;font:700 17px/1 var(--f);white-space:nowrap}
  .hd-m a svg{width:22px;height:22px;flex:none}
  .hd-mb{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 14px;border-radius:12px;border:2px solid var(--ink);background:#fff;font:700 17px/1 var(--f);color:var(--ink);cursor:pointer}
  .hd-mb i{display:grid;gap:4px}
  .hd-mb i b{display:block;width:18px;height:2.4px;border-radius:2px;background:var(--ink)}
  .hd-menu.open{display:block;position:fixed;inset:0;z-index:120;background:#fff;overflow-y:auto;padding:0 16px calc(24px + env(safe-area-inset-bottom))}
  .hd-menu.open>*{max-width:680px;margin-left:auto;margin-right:auto}
  .hm-top{position:sticky;top:0;background:#fff;display:flex;align-items:center;justify-content:space-between;height:64px;border-bottom:1px solid var(--line);margin:0 -16px 18px;padding:0 16px;z-index:2}
  .hd-menu.open>.hm-top{max-width:none;margin:0 -16px 18px}
  .hm-top img{height:42px}
  .hm-x{display:inline-flex;align-items:center;gap:8px;height:48px;padding:0 14px;border-radius:12px;border:2px solid var(--ink);background:#fff;font:700 16px/1 var(--f);color:var(--ink);cursor:pointer}
  .hm-x svg{width:14px;height:14px}
  .hd-menu h2{font-size:16px;font-weight:700;color:var(--muted);letter-spacing:0;margin:0 0 10px}
  .hm-s{list-style:none;margin:0;padding:0;display:grid;gap:10px}
  .hm-s>li{border-radius:14px;box-shadow:0 0 0 1px var(--line);overflow:hidden}
  .hm-r{display:flex;align-items:stretch}
  .hm-t{position:relative;flex:1;display:flex;align-items:center;gap:12px;padding:8px;min-width:0;text-decoration:none;color:var(--ink)}
  .hm-t img{width:76px;height:56px;border-radius:9px;object-fit:cover;flex:none}
  .hm-t b{font-size:18px;font-weight:700;line-height:1.25}
  .hm-t[aria-current] b{text-decoration:underline;text-underline-offset:4px}
  .hm-ab{display:flex;align-items:center;gap:8px;flex:none;min-width:96px;justify-content:center;padding:0 14px;border:0;border-left:1px solid var(--line);background:#fff;font:700 16px/1 var(--f);color:var(--ink);cursor:pointer}
  .hm-ab::after{content:"";width:8px;height:8px;border:solid var(--ink);border-width:0 2.2px 2.2px 0;transform:translateY(-2px) rotate(45deg)}
  .hm-ab[aria-expanded="true"]{background:#f1f3f4}
  .hm-ab[aria-expanded="true"]::after{transform:translateY(2px) rotate(-135deg)}
  .hm-sub{list-style:none;margin:0;padding:6px 14px 10px;border-top:1px solid var(--line);background:#fff}
  .hm-sub a{display:flex;align-items:center;min-height:48px;padding:6px 4px;font-size:17px;font-weight:600;line-height:1.3;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--line)}
  .hm-sub .ms2{list-style:none;margin:0;padding:0 0 0 16px;border-bottom:1px solid var(--line)}
  .hm-sub .ms2 a{font-size:16px;font-weight:500;min-height:44px;color:#3f4950}
  .hm-sub .ms2 li:last-child a{border-bottom:0}
  .hm-sub>li:last-child>a{border-bottom:0;font-weight:700;text-decoration:underline;text-underline-offset:4px}
  .hm-l{list-style:none;padding:0;margin:22px 0 0;border-top:1px solid var(--line)}
  .hm-l a{display:flex;align-items:center;justify-content:space-between;min-height:56px;padding:12px 2px;border-bottom:1px solid var(--line);font-size:20px;font-weight:700;text-decoration:none;color:var(--ink)}
  .hm-l a[aria-current]{text-decoration:underline;text-underline-offset:5px}
  .hm-l a svg{width:20px;height:20px}
  .hm-c{margin:0;display:grid;gap:12px}
  .hm-c .btn{min-height:56px;font-size:18px;white-space:nowrap}
  /* Showroom a Kontakt hned pod Zavolat (test person 1. 12.: „nahoře Zavolat, Showroom, Kontakt“) */
  .hm-q{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  .hm-q a{display:flex;align-items:center;justify-content:center;min-height:52px;border-radius:var(--r-btn,12px);box-shadow:inset 0 0 0 1.5px #c3cad0;font:700 17px/1 var(--f);color:var(--ink);text-decoration:none}
  .hm-q a[aria-current]{box-shadow:inset 0 0 0 2px var(--ink)}
  .hm-note{margin:10px 0 22px;color:var(--muted);font-size:16px;text-align:center}
  .hm-adr{margin:22px 0 0;color:var(--muted);font-size:16px;line-height:1.5}
  .hm-adr a{color:var(--ink);font-weight:700;text-underline-offset:4px}
  .ft .cols{grid-template-columns:1fr;gap:32px}
  .ft .grp{grid-template-columns:repeat(2,1fr)}
  .ft .fb{grid-template-columns:minmax(0,1fr);justify-items:stretch}
  .ft .rt{justify-content:flex-start}
}
/* 821–1100 px: PC hlavička s tlačítkem poptávky vedle telefonu a Menu (dřív tu poptávka chyběla) */
@media (min-width:821px) and (max-width:1100px){
  .hd-in>.wrap>.btn-red{display:inline-flex!important;margin-left:auto;padding:12px 18px;font-size:16px;white-space:nowrap}
  .hd-m{margin-left:0}
}
@media (max-width:820px){
  .hd .wrap{height:64px}
  .hd-logo img{height:50px}
  .ft{padding:44px 0 28px}
  .ft .cols{grid-template-columns:1fr;gap:36px}
  .ft .grp{grid-template-columns:1fr 1fr;gap:26px 18px}
  .ft .grp h4{font-size:16px;min-height:calc(2.6em + 12px);display:flex;align-items:flex-end;margin-bottom:12px}
  .ft .grp ul{gap:2px}
  .ft .grp li a{font-size:15px;display:block;padding:7px 0;margin:0}
  .ft .cols>div:first-child{display:grid;grid-template-columns:auto 1fr;gap:0 18px;align-items:center}
  .ft .cols>div:first-child>img{height:54px;margin:0}
  .ft .cols>div:first-child>p{font-size:15px;line-height:1.5}
  .ft .fl{gap:2px 22px;margin-top:22px;padding-top:16px;border-top:1px solid rgba(255,255,255,.16)}
  .ft .fl a{padding:8px 0;margin:0}
  .ft .fb{padding:16px;gap:16px;margin-top:32px}
  .ft .rt{width:100%;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
  .ft .rc{display:grid;grid-template-columns:auto 1fr;gap:4px 10px;padding:10px 12px;min-width:0}
  .ft .rc .rv{white-space:nowrap}
  .ft .rc .rs{grid-column:1/-1;font-size:12px}
  .ft .rc .rs em{display:inline}
  .ft .rc .fz{font-size:17px}
  .ft .rc b{font-size:17px}
  .ft .rc .rl svg{width:18px;height:18px}
  .ft .slib{grid-template-columns:1fr;gap:8px;font-size:15px;padding-bottom:18px;margin-bottom:24px}
  .ft .slib li{white-space:normal}
  .ft .low{margin-top:32px;font-size:15px}
}


/* bod 6 (9. 12.): hlavička na dva řádky, jen PC (od 1101 px, níž je mobilní menu). Nahoře tenký řádek s kontakty a poptávkou,
   pod ním logo a menu. Při scrollu se hlavička NEMĚNÍ (Mark 9. 12.: jen se přilepí nahoru). Výšku drží .hd (144 px), .hd-in je fixed,
   takže obsah při změně nikdy neskáče. Pod 1101 px beze změny. */
.hd-top{display:none}
.hd-konf[hidden]{display:none!important}
@media (min-width:1101px){
  .hd{position:relative;height:144px;background:transparent;border-bottom:0}
  .hd-in{position:fixed;top:0;left:0;right:0;z-index:60;background:#fff;border-bottom:1px solid var(--line)}
  .hd-top{display:block;height:52px;overflow:hidden;background:var(--modra-50);border-bottom:1px solid var(--line);transition:height .25s ease,visibility 0s}
  .hd .hd-tw{display:flex;align-items:center;justify-content:space-between;gap:24px;height:52px;font-size:16px}
  .hd-tl{color:var(--muted);font-weight:600;white-space:nowrap}
  .hd-tr{display:flex;align-items:center;gap:28px}
  .hd-tr a:not(.btn){display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:700;color:var(--ink);text-decoration:none;white-space:nowrap}
  .hd-tr a:not(.btn):hover{text-decoration:underline;text-decoration-color:var(--modra);text-decoration-thickness:2px;text-underline-offset:5px}
  .hd-tr svg{width:18px;height:18px;flex:none}
  .hd .hd-tr .btn{min-height:42px!important;height:42px;padding:0 22px!important;font-weight:700;border-radius:var(--r-btn,8px)!important;font-size:16px!important;line-height:1!important;margin:0!important;display:inline-flex;align-items:center}
  .hd-in>.wrap{height:92px;transition:height .25s ease}
  .hd-logo img{height:72px;transition:height .25s ease}
  .hd:not(.hd-s) .hd-tel,.hd:not(.hd-s) .hd-in>.wrap>.btn-red{display:none}
  .hd.hd-s .hd-top{height:0;border-bottom-width:0;visibility:hidden;transition:height .25s ease,visibility 0s .25s}
  .hd.hd-s .hd-in>.wrap{height:80px}
  .hd.hd-s .hd-logo img{height:62px}
  .hd.hd-s .hd-tel,.hd.hd-s .hd-in>.wrap>.btn-red{animation:hdIn .25s ease both}
  @keyframes hdIn{from{opacity:0}to{opacity:1}}
}
@media (prefers-reduced-motion:reduce){ .hd-top,.hd-in>.wrap,.hd-logo img{transition:none!important} .hd-tel,.hd-in>.wrap>.btn-red{animation:none!important} }
/* blok důvěry (loga registrací a PR články), sdílený úvod + O nás */
.duv{padding:56px 0;background:#fff;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.duv h2{font-size:28px;line-height:1.15;font-weight:600;margin:0 0 8px}
.duv .duv-p{margin:0 0 24px;color:var(--muted);font-size:17px;line-height:1.55;max-width:62ch}
.duv-l{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.duv-l a{display:flex;align-items:center;justify-content:center;height:104px;padding:4px 20px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line);background:#fff;transition:box-shadow .15s}
.duv-l a:hover{box-shadow:inset 0 0 0 1.5px var(--ink)}
.duv-l li:last-child a{background:#f1f3f6}
.duv-l img{display:block;height:var(--lh,48px);width:auto;max-width:100%;object-fit:contain}
.duv-h3{font-size:16px;font-weight:700;color:var(--muted);margin:32px 0 12px;letter-spacing:0}
.duv-c{list-style:none;margin:0;padding:0;align-items:start;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.duv-c a{display:flex;flex-direction:column;gap:8px;height:100%;padding:20px 24px;border-radius:12px;box-shadow:inset 0 0 0 1px var(--line);background:var(--modra-50);color:var(--ink);text-decoration:none;transition:box-shadow .15s}
.duv-c a:hover{box-shadow:inset 0 0 0 1.5px var(--ink)}
.duv-c b{font-size:15px;font-weight:700;color:var(--muted)}
.duv-c strong{font-size:19px;line-height:1.35;font-weight:600}
.duv-c q{display:block;font-size:17px;line-height:1.5;font-style:italic;color:var(--ink);quotes:"„" "“"}
.duv-c q+span{font-size:15px;color:var(--muted)}
.duv-c em{margin-top:auto;font-style:normal;font-size:16px;font-weight:700;color:var(--modra);text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:2px}
@media (max-width:820px){ .duv{padding:40px 0} .duv h2{font-size:24px} .duv-l{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px} .duv-l a{height:92px;padding:4px 10px} .duv-c{grid-template-columns:minmax(0,1fr)} }
@media (prefers-reduced-motion:reduce){ .mt,.hd-sl::after,.hm-ab::after,.duv-l a,.duv-c a{transition:none} }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);

  const hd = document.getElementById("hd");
  if (hd) {
    hd.className = "hd";
    const ca = c => cur(c);
    const realiz = page === "realizace" || page === "stavba" ;
    const blog = page === "blog" || page === "clanek"; /* článek je součást blogu */
    hd.innerHTML = `<div class="hd-in"><div class="hd-top"><div class="wrap hd-tw">
  <span class="hd-tl">Showroom v Českých Budějovicích · Po–Pá 8–16</span>
  <div class="hd-tr">
    <a href="tel:+420777727328" aria-label="Zavolat +420 777 727 328">${TEL}+420&nbsp;777&nbsp;727&nbsp;328</a>
    <a href="mailto:sekretarka@karasek.cz"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" d="M3 6h18v12H3zM3 7l9 7 9-7"/></svg>sekretarka@karasek.cz</a>
    <!-- konfigurátor – v přípravě: místo je připravené, na webu se neukazuje; zapnout odstraněním atributu hidden -->
    <button type="button" class="btn btn-line hd-konf" hidden data-konfigurator>Konfigurátor</button>
    <a class="btn btn-red" href="${ask}" data-hd-ask>Nezávazná poptávka</a>
  </div>
</div></div><div class="wrap">
  <a class="hd-logo" href="index.html" aria-label="Karásek s.r.o. – úvod"><img src="../assets/logo.svg?v=20261209a" alt="Karásek" width="104" height="52"></a>
  <nav class="hd-nav" aria-label="Hlavní menu">
    <button type="button" class="hd-sl${["kategorie", "produkt", "sluzby", "region"].includes(page) ? " cur" : ""}" aria-expanded="false" aria-controls="hdMega">Služby</button>
    <a href="realizace.html"${ca(realiz)}>Realizace</a>
    <a href="${P.postup}"${ca(page === "postup")}>Jak to probíhá</a>
    <a href="${P.showroom}"${ca(page === "showroom")}>Showroom</a>
    <a href="${P.onas}"${ca(page === "onas")}>O nás</a>
    <a href="${P.videa}"${ca(page === "videa")}>Videa</a>
    <a href="blog.html"${ca(blog)}>Blog</a>
    <a href="${P.kontakt}"${ca(page === "kontakt")}>Kontakt</a>
  </nav>
  <a class="hd-tel" href="tel:+420777727328" aria-label="Zavolat +420 777 727 328">${TEL}<span>+420&nbsp;777&nbsp;727&nbsp;328</span></a>
  <a class="btn btn-red" href="${ask}" data-hd-ask>Nezávazná poptávka</a>
  <div class="hd-m">
    <a href="tel:+420777727328" aria-label="Zavolat +420 777 727 328">${TEL}<span class="hd-mt">+420&nbsp;777&nbsp;727&nbsp;328</span></a>
    <button type="button" class="hd-mb" aria-expanded="false" aria-controls="hdMenu"><i aria-hidden="true"><b></b><b></b><b></b></i>Menu</button>
  </div>
</div>
<div class="hd-mega" id="hdMega"><div class="wrap">
  <div class="g">${SL.map(s => `<div class="col" style="--kc:var(--kat-${s[0]})">${tile(s, "mt")}<ul class="ms" aria-label="${s[1]}: typy">${subL(s[0])}</ul></div>`).join("")}</div>
  <div class="low"><span class="lw-q">Nevíte, co vybrat?</span><a class="lnk" href="radce.html">Jak vybrat${SIP}</a><a class="lnk" href="sluzby.html">Všechny služby${SIP}</a><a class="lnk" href="realizace.html">Realizace${SIP}</a></div>
</div></div>
<div class="hd-menu" id="hdMenu" role="dialog" aria-modal="true" aria-label="Menu">
  <div class="hm-top"><img src="../assets/logo.svg?v=20261209a" alt="Karásek" width="84" height="42"><button type="button" class="hm-x"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Zavřít</button></div>
  <div class="hm-c">
    <a class="btn btn-line" href="tel:+420777727328">${TEL.replace("<svg", '<svg width="20" height="20"')}Zavolat +420&nbsp;777&nbsp;727&nbsp;328</a>
    <div class="hm-q"><a href="${P.showroom}"${ca(page === "showroom")}>Showroom</a><a href="${P.kontakt}"${ca(page === "kontakt")}>Kontakt</a></div>
    <a class="btn btn-red" href="${ask}" data-hd-ask>Nezávazná poptávka</a>
  </div>
  <p class="hm-note">Infolinka Po–Pá 8–16</p>
  <h2>Služby</h2>
  <ul class="hm-s">${SL.map(([k, n, f]) => `<li><div class="hm-r"><a class="hm-t" href="kategorie.html?oblast=${k}"${ca(page === "kategorie" && obl() === k)}><img src="../assets/foto/${f}.jpg" alt="" loading="lazy"><b>${n}</b></a><button type="button" class="hm-ab" aria-expanded="false" aria-controls="hmS-${k}" aria-label="Typy: ${n}">Typy</button></div>
    <ul class="hm-sub" id="hmS-${k}" hidden>${subL(k)}<li><a href="kategorie.html?oblast=${k}">Vše o službě ${n}</a></li></ul></li>`).join("")}</ul>
  <ul class="hm-l">
    <li><a href="realizace.html"${ca(realiz)}>Realizace${SIP}</a></li>
    <li><a href="radce.html"${ca(page === "radce")}>Jak vybrat${SIP}</a></li>
    <li><a href="${P.postup}"${ca(page === "postup")}>Jak to probíhá${SIP}</a></li>
    <li><a href="${P.recenze}"${ca(page === "recenze")}>Recenze${SIP}</a></li>
    <li><a href="${P.onas}"${ca(page === "onas")}>O nás${SIP}</a></li>
    <li><a href="${P.videa}"${ca(page === "videa")}>Videa${SIP}</a></li>
    <li><a href="blog.html"${ca(blog)}>Blog${SIP}</a></li>
  </ul>
  <p class="hm-adr">Showroom: <a class="kr-trasa" href="https://www.google.com/maps/dir/?api=1&destination=Kar%C3%A1sek%20s.r.o.%2C%20Nemanick%C3%A1%20437%2F5%2C%20%C4%8Cesk%C3%A9%20Bud%C4%9Bjovice" target="_blank" rel="noopener" aria-label="Trasa do showroomu v Mapách Google">Nemanická 5, České Budějovice</a> · Po–Pá 8–16</p>
</div></div>`;
    /* kompaktní stav po scrollu (hystereze 40/80 px, aby hlavička neblikala) */
    /* zrušeno 9. 12. (Mark): hlavička se při scrollu nemění, třída hd-s se nepřidává */
    const sl = hd.querySelector(".hd-sl"), mega = hd.querySelector(".hd-mega");
    let t;
    const setM = on => { clearTimeout(t); mega.classList.toggle("open", on); sl.setAttribute("aria-expanded", String(on)); };
    sl.addEventListener("click", () => setM(sl.getAttribute("aria-expanded") !== "true"));
    if (matchMedia("(hover: hover)").matches) {
      sl.addEventListener("mouseenter", () => { clearTimeout(t); t = setTimeout(() => setM(true), 120); });
      /* zavře se po opuštění celé hlavičky i menu (200 ms) */
      hd.addEventListener("mouseleave", () => { clearTimeout(t); t = setTimeout(() => setM(false), 200); });
      hd.addEventListener("mouseenter", () => { if (!mega.classList.contains("open")) return; clearTimeout(t); });
    }
    document.addEventListener("click", e => { if (!e.target.closest(".hd-sl,.hd-mega") || e.target.closest(".hd-mega a,.hd-mega button")) setM(false); });
    addEventListener("scroll", () => { if (mega.classList.contains("open")) setM(false); }, { passive: true });
    /* klávesnice: Tab (nebo šipka dolů) ze „Služby“ vede do otevřeného menu, Tab z jeho konce na další položku hlavního menu, Esc zavře */
    const megaL = () => [...mega.querySelectorAll("a")];
    sl.addEventListener("keydown", e => {
      if (e.key === "ArrowDown" || (e.key === "Tab" && !e.shiftKey && mega.classList.contains("open"))) { e.preventDefault(); setM(true); megaL()[0].focus(); }
    });
    mega.addEventListener("keydown", e => {
      if (e.key !== "Tab") return;
      const L = megaL();
      if (!e.shiftKey && document.activeElement === L[L.length - 1]) { e.preventDefault(); setM(false); sl.nextElementSibling.focus(); }
      else if (e.shiftKey && document.activeElement === L[0]) { e.preventDefault(); sl.focus(); }
    });
    mega.addEventListener("focusout", e => { if (!e.relatedTarget || !e.relatedTarget.closest(".hd-mega,.hd-sl")) setM(false); });
    const mb = hd.querySelector(".hd-mb"), menu = hd.querySelector(".hd-menu"), x = hd.querySelector(".hm-x");
    const setMenu = on => { menu.classList.toggle("open", on); mb.setAttribute("aria-expanded", String(on)); document.body.style.overflow = on ? "hidden" : ""; (on ? x : mb).focus({ preventScroll: true }); };
    mb.addEventListener("click", () => setMenu(true));
    x.addEventListener("click", () => setMenu(false));
    menu.addEventListener("click", e => {
      const ab = e.target.closest(".hm-ab");
      if (ab) { const on = ab.getAttribute("aria-expanded") !== "true"; ab.setAttribute("aria-expanded", String(on)); document.getElementById(ab.getAttribute("aria-controls")).hidden = !on; return; }
      if (e.target.closest("a")) setMenu(false);
    });
    addEventListener("keydown", e => { if (e.key !== "Escape") return; if (menu.classList.contains("open")) setMenu(false); else if (mega.classList.contains("open")) { setM(false); sl.focus(); } });
  }

  /* bod 4: pruh slibu – úvod (prvek [data-slib]) a patička */
  const SLIB = ["Cenová nabídka zdarma", "Pevná cena ve smlouvě", "Montáž obvykle 1 den, zimní zahrady 1–3 dny", "Showroom v Českých Budějovicích"];
  const slibHtml = () => `<ul class="slib" aria-label="Co vám slibujeme">${SLIB.map(t => `<li><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="currentColor" opacity=".14"/><path d="M7 12.5l3.2 3.2L17 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>${t}</li>`).join("")}</ul>`;
  document.querySelectorAll("[data-slib]").forEach(el => { el.classList.add("slib-pas"); el.innerHTML = `<div class="wrap">${slibHtml()}</div>`; });


  /* blok důvěry: jedno místo pro úvod i O nás (prvek [data-duvera]); loga bez úprav, jen odkazy na program/profil; žádná loga výrobců a firem */
  const DUV_L = [
    ["drevostavitel.png", "Dřevostavitel", "https://www.drevostavitel.cz/firma/karasek", "profil firmy Karásek na Dřevostaviteli", 300, 100, 96],
    ["rodinny-podnik.png", "Rodinný podnik, Česká republika", "https://www.amsp.cz/projekty-a-temata/registr-rodinnych-podniku", "registr rodinných podniků AMSP ČR", 600, 127, 56],
    ["rodinne-pasy.jpg", "Rodinné pasy", "https://www.rodinnepasy.cz", "program Rodinné pasy", 1024, 375, 84],
    ["senior-pasy.jpg", "Senior Pas", "https://www.seniorpasy.cz", "program Senior Pas", 300, 50, 44]
  ];
  const DUV_C = [
    ["Budějcká Drbna", "Drbně", "Třicet let poctivé práce. Karásek je firma, na kterou se můžete spolehnout", "https://budejcka.drbna.cz/spolecnost/904903-tricet-let-poctive-prace-karasek-je-firma-na-kterou-se-muzete-spolehnout.html", "Je pro mě důležité, že firma pokračuje a že ji mohu pomalu předat někomu, komu důvěřuji.", "Rostislav Karásek, zakladatel"],
    ["Deník.cz", "Deníku", "Terasa už není jen na léto. Stává se novým srdcem domova", "https://pr.denik.cz/doporucujeme/terasa-uz-neni-jen-na-leto-stava-se-novym-srdcem-domova/", "", ""]
  ];
  document.querySelectorAll("[data-duvera]").forEach(el => {
    const quote = el.hasAttribute("data-citace");
    el.className = "duv";
    el.setAttribute("aria-labelledby", "h-duv");
    el.innerHTML = `<div class="wrap">
  <h2 id="h-duv">Firma, kterou si můžete ověřit</h2>
  <p class="duv-p">Rodinná firma z Českých Budějovic. Registrace a programy, v nichž jsme zapsáni, a články, které o nás vyšly.</p>
  <ul class="duv-l" aria-label="Registrace a programy">${DUV_L.map(([f, n, h, t, w, ht, lh]) => `<li><a class="duv-a" href="${h}" target="_blank" rel="noopener" aria-label="${n}: ${t} (otevře se v novém okně)"><img src="../assets/duvera/${f}" alt="${n}" width="${w}" height="${ht}" loading="lazy" decoding="async" style="--lh:${lh}px"></a></li>`).join("")}</ul>
  <h3 class="duv-h3">Psali o nás</h3>
  <ul class="duv-c" aria-label="Články o firmě">${DUV_C.map(([m, k, t, h, q, a]) => `<li><a class="duv-a" href="${h}" target="_blank" rel="noopener" aria-label="${m}: ${t} (otevře se v novém okně)"><b>${m}</b><strong>${t}</strong>${quote && q ? `<q>${q}</q><span>${a}</span>` : ""}<em>Číst článek na ${k}</em></a></li>`).join("")}</ul>
</div>`;
  });

  const ft = document.getElementById("kontakt");
  if (ft && ft.tagName === "FOOTER") {
    ft.className = "ft";
    const li = (h, n, ex = "") => `<li><a href="${h}"${ex}>${n}</a></li>`;
    const fa = (h, n, ex = "") => `<a href="${h}"${ex}>${n}</a>`;
    ft.innerHTML = `<div class="wrap">${slibHtml()}<nav class="cols" aria-label="Mapa webu">
  <div><img src="../assets/logo-bila.svg?v=20261209a" alt="Karásek" width="144" height="72" loading="lazy" decoding="async"><p>Karásek s.r.o.<br><a class="kr-trasa" href="https://www.google.com/maps/dir/?api=1&destination=Kar%C3%A1sek%20s.r.o.%2C%20Nemanick%C3%A1%20437%2F5%2C%20%C4%8Cesk%C3%A9%20Bud%C4%9Bjovice" target="_blank" rel="noopener" aria-label="Trasa do showroomu v Mapách Google">Nemanická 5, České Budějovice</a><br>Showroom Po–Pá 8–16<br>Infolinka a showroom: <a href="tel:+420777727328">+420&nbsp;777&nbsp;727&nbsp;328</a><br>IČO 25164589</p>
  </div>
  <div class="fs"><div class="grp">${SL.map(([k, n]) => `<div style="--kc:var(--kat-${k})"><h4><a href="kategorie.html?oblast=${k}">${n}</a></h4><ul>${subL(k)}</ul></div>`).join("")}</div>
    <div class="fl">${fa("realizace.html", "Realizace")}${fa(P.recenze, "Recenze")}${fa(P.videa, "Videa")}${fa("radce.html", "Jak vybrat")}${fa(P.postup, "Jak to probíhá")}${fa(P.showroom, "Showroom")}${fa(P.onas, "O nás")}${fa("blog.html", "Blog")}${fa("ke-stazeni.html", "Ke stažení")}${fa(P.kontakt, "Kontakt")}</div></div>
</nav>
  <div class="fb">  <div class="os"><img src="../assets/lide/sauer.jpg" alt="" width="52" height="52" loading="lazy" decoding="async"><p><b>Ing. Nick Sauer</b>obchodně-technický specialista<br><a href="tel:+420777141490">+420&nbsp;777&nbsp;141&nbsp;490</a><br><a href="mailto:sauer@karasek.cz">sauer@karasek.cz</a></p></div>
  <div class="rt" aria-label="Hodnocení zákazníků"><div class="rc"><span class="rl"><svg viewBox="0 0 24 24" aria-hidden="true" width="22" height="22"><path fill="#4285F4" d="M23 12.27c0-.8-.07-1.56-.2-2.27H12v4.3h6.17a5.3 5.3 0 0 1-2.3 3.5v2.9h3.7c2.17-2 3.43-4.95 3.43-8.43z"/><path fill="#34A853" d="M12 24c3.1 0 5.7-1.03 7.57-2.8l-3.7-2.9c-1.03.7-2.35 1.1-3.87 1.1-2.97 0-5.5-2-6.4-4.7H1.77v2.97A11.4 11.4 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.6 14.7a6.9 6.9 0 0 1 0-4.4V7.33H1.77a11.4 11.4 0 0 0 0 10.34z"/><path fill="#EA4335" d="M12 4.75c1.68 0 3.18.58 4.37 1.7l3.28-3.28A11.4 11.4 0 0 0 1.77 7.33L5.6 10.3C6.5 7.6 9.03 4.75 12 4.75z"/></svg></span><span class="rv"><b>4,9</b><span class="st" aria-hidden="true">★★★★★</span></span><span class="rs">Google <em>ze 110 recenzí</em></span></div><div class="rc"><span class="rl fz">Firmy<i>.cz</i></span><span class="rv"><b>98,9 %</b></span><span class="rs">pozitivních <em>z 38 hodnocení</em></span></div></div>
  <div class="soc" aria-label="Karásek na sítích"><a href="https://www.facebook.com/karaseksro" target="_blank" rel="noopener" class="s-fb" aria-label="Facebook"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.5L17 11h-3V9a.5.5 0 0 1 .5-.5z"/></svg></a><a href="https://www.instagram.com/karasekcz" target="_blank" rel="noopener" class="s-ig" aria-label="Instagram"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4.5"/><circle cx="12" cy="12" r="3.6"/><circle cx="16.8" cy="7.2" r=".6" fill="#fff"/></svg></a><a href="https://www.youtube.com/user/Karaseksro" target="_blank" rel="noopener" class="s-yt" aria-label="YouTube"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="4"/><path d="M10.2 9.6v4.8l4-2.4z" fill="#fff"/></svg></a></div>
  </div>
<div class="low"><span>© 2026 Karásek s.r.o.</span><nav aria-label="Právní informace">${fa("ochrana-osobnich-udaju.html", "Ochrana osobních údajů")}${fa("cookies.html", "Cookies")}</nav></div></div>`;
  }

  /* ---------- Poptávkový panel + karta realizace (Mark 2026-11-20: „hned form modul“, „prodávat, co jsme dělali“) ----------
     API: KRpoptat({id, oblast, zamer}) otevře poptávkový panel (PC zprava 480 px, mobil celá obrazovka zdola);
          id = stavba z KR (miniatura, předvyplněná zpráva), oblast = zahrada|zaskleni|pergola|stineni, zamer = podobna.
          KRpoptat({tema}) předvyplní zprávu tématem (Showroom = domluva návštěvy); formulář je vždy poptávka s přílohami.
          KRpoptat.zavrit() panel zavře. Tlačítko [data-poptat="id"] (+ data-oblast, data-tema) otevře panel bez vlastního JS.
          KRpoptat.vlozit(el, {id, oblast}) vloží stejný formulář přímo do stránky (detail stavby).
          KRkarta(stavba, {f}) vrátí HTML karty realizace (.card.rk). Tlačítka s [data-poptat="id"] otevřou panel.
     Formulář je demo: nic se neodesílá, po odeslání jen poděkování. Fakta jen z BRIEF.md (telefon, showroom). */
  const MES = ["leden", "únor", "březen", "duben", "květen", "červen", "červenec", "srpen", "září", "říjen", "listopad", "prosinec"];
  const OBL = [["zahrada", "Zimní zahrada"], ["zaskleni", "Zasklení terasy a pergoly"], ["pergola", "Pergola"], ["stineni", "Stínění"]];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const najdi = id => id && window.KR ? KR.stavby.find(s => s.id === String(id)) || null : null;
  const kdy = d => { if (!d) return ""; const [y, m] = d.split("-"); return `${MES[+m - 1]} ${y}`; };

  st.textContent += `
.rk{position:relative;display:flex;flex-direction:column;background:#fff;border-radius:var(--r-card,16px);overflow:hidden;box-shadow:0 0 0 1px var(--line)}
.rk .ph{position:relative;overflow:hidden;background:var(--soft)}
.rk .ph img{display:block;width:100%;height:auto;aspect-ratio:4/3;object-fit:cover}
.rk .rk-b{position:absolute;left:12px;bottom:12px;z-index:1;padding:6px 12px;border-radius:8px;background:#fff;color:var(--ink);font:700 16px/1.2 var(--f);box-shadow:0 1px 6px rgba(0,0,0,.25)}
.rk .tx{display:flex;flex-direction:column;gap:6px;padding:18px 22px 10px;flex:1}
.rk .meta{margin:0;font-size:16px;font-weight:600;color:var(--muted);line-height:1.4}
.rk h3{font-size:22px;line-height:1.3;font-weight:700;letter-spacing:-.01em;margin:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.rk h3 a{color:var(--ink);text-decoration:none}
.rk h3 a::after{content:"";position:absolute;inset:0;z-index:1}
.rk:hover h3 a{text-decoration:underline;text-underline-offset:4px;text-decoration-thickness:1.5px}
.rk h3 a:focus-visible{outline:0}
.rk:has(h3 a:focus-visible){outline:3px solid var(--modra);outline-offset:3px}
.rk .go{margin-top:auto;padding:0 22px 8px;display:flex}
.rk .go .lnk{position:relative;z-index:2;display:inline-flex;align-items:center;gap:8px;min-height:48px;padding:0;border:0;background:none;font:700 17px/1.2 var(--f);color:var(--ink);text-decoration:underline;text-decoration-color:var(--modra);text-decoration-thickness:2px;text-underline-offset:6px;cursor:pointer;white-space:nowrap}
.rk .go .lnk svg{width:20px;height:20px;color:var(--modra)}
.kp{position:fixed;inset:0;z-index:200;display:none}
.kp.open{display:block}
.kp-scrim{position:absolute;inset:0;background:rgba(10,14,17,.55);opacity:0;transition:opacity .25s}
.kp.in .kp-scrim{opacity:1}
.kp-box{position:absolute;top:50%;left:50%;width:min(680px,calc(100% - 48px));max-height:calc(100vh - 64px);background:#fff;display:flex;flex-direction:column;border-radius:22px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.28);opacity:0;transform:translate(-50%,-46%) scale(.98);transition:transform .28s ease,opacity .2s ease}
.kp.in .kp-box{opacity:1;transform:translate(-50%,-50%)}
form.kf{display:grid;grid-template-columns:1fr!important;background:none!important;box-shadow:none!important;padding:0!important;border-radius:0!important}
.kp-top{display:flex;align-items:center;justify-content:space-between;gap:12px;height:68px;padding:0 16px 0 28px;border-bottom:1px solid var(--line);flex:none}
.kp-top p{margin:0;font-size:15px;font-weight:700;color:var(--muted)}
.kp-x{display:inline-flex;align-items:center;gap:8px;height:44px;padding:0 14px;border-radius:12px;border:1px solid #c3cad0;background:#fff;font:700 16px/1 var(--f);color:var(--ink);cursor:pointer}
.kp-x:hover{border-color:var(--ink)}
.kp-x svg{width:12px;height:12px}
.kp-body{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:24px 28px 32px}
.kp-st{display:grid;grid-template-columns:88px 1fr;gap:14px;align-items:center;padding:10px;border-radius:12px;background:var(--soft);margin-bottom:20px}
.kp-st img{width:88px;height:66px;object-fit:cover;border-radius:8px}
.kp-st span{display:block;font-size:14px;font-weight:600;color:var(--muted)}
.kp-st b{display:block;font-size:16px;font-weight:700;line-height:1.35}
.kp h2,.kf-box h2{font-size:26px;line-height:1.15;font-weight:700;letter-spacing:-.02em;margin:0}
.kp-lead,.kf-box .kf-lead{color:var(--muted);font-size:16px;margin:8px 0 20px}
.kf{display:grid;gap:16px}
.kf fieldset{border:0;margin:0;padding:0;min-width:0}
.kf legend{font-size:15px;font-weight:700;padding:0;margin-bottom:8px}
.kf-ch{display:grid;grid-template-columns:1fr 1fr;gap:8px}
.kf-ch label{display:flex;align-items:center;gap:10px;min-height:60px;padding:10px 12px;border:1px solid #c3cad0;border-radius:12px;background:#fff;font-size:15px;font-weight:600;line-height:1.3;cursor:pointer}
.kf-ch label:hover{border-color:var(--ink)}
.kf-ch input{position:absolute;opacity:0;width:1px;height:1px;margin:0}
.kf-ch .r{width:20px;height:20px;border-radius:50%;border:2px solid #6b757c;flex:none;display:grid;place-items:center;background:#fff}
.kf-ch input:checked+.r{border-color:var(--ink)}
.kf-ch input:checked+.r::after{content:"";width:10px;height:10px;border-radius:50%;background:var(--ink)}
.kf-ch label:has(input:checked){border-color:var(--ink);box-shadow:inset 0 0 0 1px var(--ink);background:#f1f3f4}
.kf-ch label:has(input:focus-visible){outline:3px solid var(--ink);outline-offset:2px}
.kf-2{display:grid;grid-template-columns:1fr 1fr;gap:16px 12px}
.kf-f{display:grid;gap:6px;min-width:0;align-content:start}
.kf-f label{font-size:15px;font-weight:600}
.kf-f label i{font-style:normal;font-weight:500;color:var(--muted)}
.kf input[type=text],.kf input[type=tel],.kf input[type=email],.kf select,.kf textarea{width:100%;min-height:50px;padding:12px 14px;border:1px solid #6b757c;border-radius:10px;background:#fff;font:500 17px/1.4 var(--f);color:var(--ink)}
.kf textarea{min-height:100px;resize:vertical}
/* mobil 1. 12.: předvyplněná zpráva (stavba) musí být vidět celá, volby záměru pod sebou, popisky 16 px */
@media (max-width:820px){ .kf textarea{min-height:150px;field-sizing:content;max-height:340px} .kf-ch label{font-size:16px} .kf-ch.kf-ch1{grid-template-columns:1fr} .kf-ch.kf-ch1 label{min-height:52px} }
@media (min-width:821px){ .kp .kf{gap:12px} .kp .kf textarea{min-height:72px} .kp-body{padding:20px 28px 24px} .kp .kp-st{margin-bottom:14px} .kp .kp-lead{margin:6px 0 14px} .kp .kf-ch label{min-height:52px} }
.kf input:focus,.kf textarea:focus{outline:2px solid var(--ink);outline-offset:1px;border-color:var(--ink)}
.kf [aria-invalid="true"]{border-color:#b51f28!important;box-shadow:inset 0 0 0 1px #b51f28}
.kf-err{font-size:14px;font-weight:600;color:#b51f28;margin:0}
.kf-err:empty{display:none}
.kf-gd{margin:0;font-size:15px;line-height:1.45;color:var(--muted)}
.kf-gd a{color:var(--ink);font-weight:600;text-underline-offset:3px}
.kf-cb{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.45;color:var(--muted);cursor:pointer}
.kf-cb input{width:20px;height:20px;margin:1px 0 0;flex:none;accent-color:var(--ink)}
.kf .btn-red{width:100%;min-height:56px;font-size:17px}
.kf-tel{margin:0;text-align:center;font-size:16px;color:var(--muted)}
.kf-tel a{font-weight:700;color:var(--ink);text-underline-offset:4px;white-space:nowrap}
.kf-dik{padding:22px 22px 24px;border-radius:14px;background:#f1f3f4;box-shadow:inset 0 0 0 1px var(--line)}
.kf-dik:focus{outline:0}
.kf-dik h3{font-size:22px;font-weight:700;margin:0 0 8px}
.kf-dik p{margin:0 0 8px;color:var(--ink)}
.kf-dik a{font-weight:700}
.bn{display:none}
@media (max-width:820px){
  .kp-box{top:auto;left:0;right:0;bottom:0;width:100%;max-height:calc(100vh - 24px);border-radius:20px 20px 0 0;opacity:1;transform:translateY(100%)}
  .kp.in .kp-box{transform:none}
  .kp-top{height:60px;padding:0 12px 0 16px}
  .kp-body{padding:18px 16px calc(28px + env(safe-area-inset-bottom))}
  .kp h2,.kf-box h2{font-size:24px}
  .rk .tx{padding:14px 16px 8px;gap:6px}
  .rk h3{font-size:20px}
  .rk .go{padding:0 16px 6px}
  .kf input[type=text],.kf input[type=tel],.kf input[type=email]{min-height:52px}
  .mbar{display:none!important}
  /* Mark 30. 11. 2026: lišta V1 („1b“) – Zavolat + Nezávazná poptávka, popisky slovy */
  body.s-bn{padding-bottom:calc(84px + env(safe-area-inset-bottom))!important}
  .bn{display:grid;grid-template-columns:1fr 1.5fr;gap:10px;position:fixed;left:0;right:0;bottom:0;z-index:90;padding:10px 16px calc(10px + env(safe-area-inset-bottom));background:rgba(255,255,255,.96);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-top:1px solid var(--line);transition:transform .2s}
  .bn>a,.bn>button{display:flex;align-items:center;justify-content:center;gap:8px;height:52px;border:0;border-radius:var(--r-btn,12px);font:700 16px/1 var(--f);text-decoration:none;cursor:pointer;padding:0 12px;white-space:nowrap}
  .bn .bn-tel{background:#fff;color:var(--ink);box-shadow:inset 0 0 0 1.5px #c3cad0}
  .bn .bn-tel svg{width:19px;height:19px;color:var(--red)}
  .bn .bn-red{background:var(--red);color:#fff}
  .bn .bn-red:active{background:var(--red-h)}
  .bn.skryt{transform:translateY(110%)}
}
@media (prefers-reduced-motion:reduce){ .bn{transition:none} }
@media (min-width:600px) and (max-width:820px){ .bn{grid-template-columns:minmax(0,220px) minmax(0,340px);justify-content:center} }
@media (max-width:359px){ .bn .bn-red{font-size:15px} }
@media (max-width:520px){ .kf-2{grid-template-columns:1fr} }
@media (prefers-reduced-motion:reduce){ .kp-box,.kp-scrim{transition:none} }`;

  const X = `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
  /* Formulář je vždy nezávazná poptávka s přílohami (klient: samostatné psaní otázek na webu nechceme).
     Při vložení panel i stránky mění nadpis přes událost „kf-rezim“ (detail {s}). */
  let nForm = 0;
  const NADPIS = s => s ? ["Chcete podobnou realizaci?", "Napište pár údajů, ozveme se vám a domluvíme další postup.", "Nezávazná poptávka"]
    : ["Nezávazná poptávka", "Vyberte, o co máte zájem, a napište pár údajů. Ozveme se vám.", "Nezávazná poptávka"];
  const zprava = (s, zam, tema) => !s ? (tema === "Showroom" ? "Dobrý den, chtěl(a) bych si domluvit návštěvu showroomu. " : tema ? `Dobrý den, zajímá mě téma: ${tema}. ` : "") : `Dobrý den, líbí se mi vaše realizace „${s.n}“ a chci podobnou. `;

  /* Sdílená příloha (fotky, plánek, nákres) pro všechny formuláře poptávky: KRpriloha(el) vloží pole do prázdného kontejneru.
     Seznam souborů drží DataTransfer, takže jde po jednom odebírat. Prototyp nic neodesílá. */
  const velikost = n => n < 1048576 ? Math.max(1, Math.round(n / 1024)) + " kB" : (n / 1048576).toFixed(1).replace(".", ",") + " MB";
  let nUp = 0;
  window.KRpriloha = el => {
    const p = "kup" + (++nUp);
    el.classList.add("kup");
    el.innerHTML = `<label class="kup-l" for="${p}">Fotky, plánek nebo nákres <i>(nepovinné)</i></label>
<p class="kup-h" id="${p}h">Přidejte fotky domu nebo terasy, plánek či nákres. JPG, PNG nebo PDF.</p>
<input type="file" class="kup-in" id="${p}" name="prilohy" multiple accept="image/*,.pdf" aria-describedby="${p}h">
<label class="kup-b" for="${p}" aria-hidden="true">Přidat soubory</label>
<ul class="kup-ls" aria-live="polite"></ul>`;
    const inp = el.querySelector("input"), ul = el.querySelector("ul");
    let dt = new DataTransfer();
    const kresli = fokus => {
      inp.files = dt.files;
      ul.textContent = "";
      [...dt.files].forEach((f, i) => {
        const li = document.createElement("li"), n = document.createElement("span"), z = document.createElement("span"), b = document.createElement("button");
        n.className = "kup-n"; n.textContent = f.name; z.className = "kup-s"; z.textContent = velikost(f.size);
        b.type = "button"; b.className = "kup-x"; b.textContent = "Odebrat"; b.setAttribute("aria-label", "Odebrat soubor " + f.name);
        b.addEventListener("click", () => {
          const d = new DataTransfer(); [...dt.files].forEach((g, j) => { if (j !== i) d.items.add(g); });
          dt = d; kresli(true);
        });
        li.append(n, z, b); ul.append(li);
      });
      if (fokus) { const t = ul.querySelector("button") || inp; t.focus(); }
    };
    inp.addEventListener("change", () => {
      [...inp.files].forEach(f => { if (![...dt.files].some(g => g.name === f.name && g.size === f.size && g.lastModified === f.lastModified)) dt.items.add(f); });
      kresli(false);
    });
    return el;
  };

  function formular(el, o = {}, keep = {}) {
    const s = najdi(o.id), p = "kf" + (++nForm), ob = o.oblast || (s ? s.typ[0] : "");
    const radio = (name, v, t, on) => `<label><input type="radio" name="${name}" value="${v}"${on ? " checked" : ""}><span class="r" aria-hidden="true"></span>${t}</label>`;
    const fld = (n, lab, typ, ac, req, extra = "") => `<div class="kf-f"><label for="${p}${n}">${lab}</label><input type="${typ}" id="${p}${n}" name="${n}" autocomplete="${ac}"${typ === "tel" ? ' inputmode="tel"' : ""}${req ? ` required aria-describedby="${p}${n}E"` : ""} value="${esc(keep[n] || "")}"${extra}>${req ? `<p class="kf-err" id="${p}${n}E"></p>` : ""}</div>`;
    const zamer = s ? `<input type="hidden" name="zamer" value="podobna">` : "";
    /* bod 5 (Mark 1. 12.): nejrychlejší cesta „Pošlete fotku terasy“ (fotka + telefon) jako první volba nahoře; ne u formuláře ke konkrétní stavbě */
    /* Mark 2. 12.: na mobilu předvybraná fotka; plná poptávka, když formulář nese téma (zpráva je předvyplněná) nebo o.cesta = "form" */
    /* klient 7. 12. 2026: „v žádném případě, jen pořádná poptávka“ → rychlá cesta jen s fotkou a telefonem zrušena, vždy plná poptávka */
    const cDef = "form";
    const cesta = "";
    el.innerHTML = `<form class="kf" novalidate data-cesta="${cDef === "foto" && !s ? "foto" : "form"}">
  ${cesta}
  ${s ? zamer : `<fieldset class="kf-pl"><legend>O co máte zájem?</legend><div class="kf-ch">${OBL.concat([["jine", "Jiné"]]).map(([k, n]) => radio("oblast", k, n, k === ob)).join("")}</div></fieldset>`}
  <div class="kf-2">${fld("jmeno", "Jméno a příjmení", "text", "name", true).replace('class="kf-f"', 'class="kf-f kf-pl"')}${fld("telefon", "Telefon", "tel", "tel", true)}${fld("email", "E-mail", "email", "email", true).replace('class="kf-f"', 'class="kf-f kf-pl"')}${fld("obec", "Obec", "text", "address-level2", false).replace('class="kf-f"', 'class="kf-f kf-pl"')}</div>
  <div class="kf-f kf-pl"><label for="${p}z">Popište vaši poptávku</label><textarea id="${p}z" name="zprava" rows="3" placeholder="Co plánujete, přibližné rozměry, co se vám líbí…">${esc(keep.zprava || zprava(s, "podobna", o.tema))}</textarea></div>
  <div class="kf-f kf-pl"><label for="${p}od">Odkud jste se o nás dozvěděli? <i>(nepovinné)</i></label><select id="${p}od" name="odkud"><option value="">Vyberte</option><option>Google nebo Seznam</option><option>Doporučení</option><option>Facebook nebo Instagram</option><option>Firmy.cz</option><option>Viděl(a) jsem naši realizaci</option><option>Jinde</option></select></div>
  <div class="kf-up"><div data-kup></div><p class="kf-err" id="${p}fE"></p></div>
  ${s ? `<input type="hidden" name="stavba" value="${s.id}">` : ""}
  <p class="kf-gd">Odesláním souhlasíte se zpracováním údajů pro vyřízení poptávky. <a href="ochrana-osobnich-udaju.html">Jak s údaji nakládáme</a></p>
  <button type="submit" class="btn btn-red">Odeslat poptávku</button>
</form>`;
    const f = el.querySelector("form"), ta = f.zprava;
    const kup = window.KRpriloha(f.querySelector("[data-kup]"));
    const KUP0 = [kup.querySelector(".kup-l").innerHTML, kup.querySelector(".kup-h").textContent, kup.querySelector(".kup-b").textContent];
    const fE = document.getElementById(p + "fE"), odeslat = f.querySelector("button[type=submit]"), fIn = kup.querySelector("input[type=file]");
    fIn.setAttribute("aria-describedby", fIn.getAttribute("aria-describedby") + " " + p + "fE");
    const nastavCestu = c => {
      f.dataset.cesta = c; const foto = c === "foto";
      kup.querySelector(".kup-l").innerHTML = foto ? "Fotka terasy" : KUP0[0];
      kup.querySelector(".kup-h").textContent = foto ? "Vyfoťte terasu nebo místo, kam výrobek chcete. Stačí jedna fotka z telefonu." : KUP0[1];
      kup.querySelector(".kup-b").textContent = foto ? "Vyfotit nebo vybrat fotku" : KUP0[2];
      odeslat.textContent = foto ? "Poslat fotku" : "Odeslat poptávku";
      fE.textContent = "";
    };
    if (!s) nastavCestu(f.dataset.cesta);
    el.dispatchEvent(new CustomEvent("kf-rezim", { detail: { s }, bubbles: true }));
    f.addEventListener("change", e => {
      if (e.target.name === "cesta") { nastavCestu(e.target.value); return; }
      if (e.target.name === "prilohy" && fE.textContent) fE.textContent = "";
    });
    f.addEventListener("submit", e => {
      e.preventDefault();
      const tel = (f.telefon.value.match(/\d/g) || []).length >= 9, foto = f.dataset.cesta === "foto";
      const fin = kup.querySelector("input[type=file]");
      const chyby = [
        foto && [fin, fin.files.length ? "" : "Přidejte, prosím, fotku terasy.", fE],
        !foto && [f.jmeno, f.jmeno.value.trim().length < 2 ? "Napište, prosím, své jméno." : ""],
        [f.telefon, tel ? "" : "Napište telefon, ať se vám můžeme ozvat."],
        [f.email, /^[^@\s]+@[^@\s]+[.][^@\s]+$/.test(f.email.value.trim()) ? "" : "Napište, prosím, e-mail ve tvaru jmeno@domena.cz."]
      ].filter(Boolean);
      chyby.forEach(([i, t, e]) => { i.setAttribute("aria-invalid", String(!!t)); (e || document.getElementById(i.getAttribute("aria-describedby"))).textContent = t; });
      if (foto) f.jmeno.setAttribute("aria-invalid", "false");
      const prvni = chyby.find(c => c[1]); if (prvni) { prvni[0].focus(); return; }
      /* demo: bez sítě; po kontrole polí přesměrování na děkovnou stránku (oblast = výběr ukázek realizací) */
      const vo = (f.oblast && f.oblast.value) || (s ? s.typ[0] : "");
      el.innerHTML = `<div class="kf-dik" role="status" tabindex="-1"><h3>Děkujeme, poptávku máme</h3><p>Ukázka návrhu: poptávka se nikam neodeslala.</p></div>`;
      location.href = "dekujeme.html" + (vo ? "?oblast=" + encodeURIComponent(vo) : "");
    });
    return f;
  }
  st.textContent += `
.kr-hv{color:#f4b400;letter-spacing:.06em;font-size:1.1em;line-height:1;white-space:nowrap}
a.kr-trasa.kr-trasa:not(.btn){color:inherit;text-decoration:none;font:inherit;background:none;border:0;padding:0}
a.kr-trasa.kr-trasa:not(.btn):hover,a.kr-trasa.kr-trasa:not(.btn):focus-visible{text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:3px}`;
  st.textContent += `
.kf legend .kf-i,.kf-f label i{font-style:normal;font-weight:500;color:var(--muted)}
.kup{display:grid;gap:6px;min-width:0}
.kup-l{font-size:15px;font-weight:600}
.kup-l i{font-style:normal;font-weight:500;color:var(--muted)}
.kup-h{margin:0;font-size:15px;line-height:1.45;color:var(--muted)}
.kup-in{position:absolute;opacity:0;width:1px;height:1px;margin:0;overflow:hidden}
.kup-b{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border:1px solid #6b757c;border-radius:10px;background:#fff;font:700 16px/1 var(--f);color:var(--ink);cursor:pointer;justify-self:start}
.kup-b:hover{border-color:var(--ink);background:#f1f3f4}
.kup-in:focus-visible+.kup-b{outline:3px solid var(--ink);outline-offset:2px}
.kup-ls{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.kup-ls:empty{display:none}
.kup-ls li{display:flex;align-items:center;gap:10px;min-height:44px;padding:4px 4px 4px 12px;border-radius:10px;background:#f1f3f4;font-size:15px}
.kup-n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600;color:var(--ink)}
.kup-s{flex:none;color:var(--muted);font-size:14px}
.kup-x{flex:none;min-height:44px;padding:0 12px;border:0;border-radius:8px;background:none;font:700 15px/1 var(--f);color:var(--ink);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.kup-x:focus-visible{outline:3px solid var(--ink);outline-offset:1px}
@media (max-width:820px){ .kup-b{width:100%} }
.kf-ch label:last-child:nth-child(odd){grid-column:1/-1}
/* bod 5: volba cesty – „Pošlete fotku terasy“ (fotka + telefon) / plná poptávka */
.kf-cs{order:-2}
.kf-cs .kf-ch{grid-template-columns:1fr 1fr}
.kf-ct{display:grid;gap:3px}
.kf-ct b{font-size:16px;font-weight:700}
.kf-ct small{font-size:15px;font-weight:500;color:#3d474e}
.kf-ct small b{font-weight:700;color:var(--ink)}.kf[data-cesta=foto] .kf-pl{display:none}
.kf[data-cesta=foto] .kf-up{order:-1}
.kf[data-cesta=foto] .kf-2{grid-template-columns:1fr}
.kf-up{display:grid;gap:6px;min-width:0}
@media (max-width:520px){ .kf-cs .kf-ch{grid-template-columns:1fr} }`;

  let kp, opener;
  const fokusovatelne = r => [...r.querySelectorAll('a[href],button:not([disabled]),input:not([type=hidden]),textarea,[tabindex="-1"].kf-dik')].filter(x => x.getClientRects().length);
  function zavrit() {
    if (!kp || !kp.classList.contains("open")) return;
    kp.classList.remove("in"); document.body.style.overflow = "";
    setTimeout(() => kp.classList.remove("open"), matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 280);
    if (opener && opener.isConnected && opener.getClientRects().length) opener.focus({ preventScroll: true });
  }
  function KRpoptat(o = {}) {
    if (!kp) {
      kp = document.createElement("div"); kp.className = "kp";
      kp.innerHTML = `<div class="kp-scrim"></div><div class="kp-box" role="dialog" aria-modal="true" aria-labelledby="kpH"><div class="kp-top"><p>Nezávazná poptávka</p><button type="button" class="kp-x">${X}Zavřít</button></div><div class="kp-body"></div></div>`;
      document.body.appendChild(kp);
      kp.querySelector(".kp-x").addEventListener("click", zavrit);
      kp.querySelector(".kp-scrim").addEventListener("click", zavrit);
      kp.addEventListener("kf-rezim", e => {
        const [h, l, t] = NADPIS(e.detail.s);
        kp.querySelector("#kpH").textContent = h; kp.querySelector(".kp-lead").textContent = l; kp.querySelector(".kp-top p").textContent = t;
      });
      kp.addEventListener("keydown", e => {
        if (e.key === "Escape") { e.stopPropagation(); zavrit(); return; }
        if (e.key !== "Tab") return;
        const L = fokusovatelne(kp.querySelector(".kp-box")); if (!L.length) return;
        if (e.shiftKey && document.activeElement === L[0]) { e.preventDefault(); L[L.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === L[L.length - 1]) { e.preventDefault(); L[0].focus(); }
      });
    }
    const s = najdi(o.id);
    opener = document.activeElement;
    const body = kp.querySelector(".kp-body");
    body.innerHTML = `${s ? `<div class="kp-st"><img src="../assets/foto/${s.id}.jpg" alt=""><div><span>Realizace</span><b>${esc(s.n)}</b></div></div>` : ""}
<h2 id="kpH" tabindex="-1"></h2><p class="kp-lead"></p><div class="kp-f"></div>`;
    formular(body.querySelector(".kp-f"), o);
    body.scrollTop = 0;
    kp.classList.add("open"); document.body.style.overflow = "hidden";
    requestAnimationFrame(() => requestAnimationFrame(() => { kp.classList.add("in"); kp.querySelector("#kpH").focus({ preventScroll: true }); }));
  }
  /* KRpoptat.vlozit(el, o): stejný formulář přímo do stránky; nadpis kolem si stránka mění přes událost „kf-rezim“. */
  KRpoptat.vlozit = (el, o = {}) => formular(el, o);
  KRpoptat.nadpis = NADPIS;
  KRpoptat.zavrit = zavrit;
  window.KRpoptat = KRpoptat;

  const fotek = n => n + " " + (n >= 5 ? "fotek" : "fotky");
  window.KRkarta = (s, o = {}) => {
    const f = o.f || {};
    const typy = (f.typ && s.typ.includes(f.typ) ? [f.typ] : s.typ).slice(0, 2).map(k => KR.label.typ[k]).join(" + ");
    const meta = esc(typy) + (s.lok ? " · " + esc(KR.label.lokalita[s.lok]) : "");
    const nm = KR.nazev(s)[0];
    const g = window.KR && KR.gal && KR.gal[s.id];
    const stitek = g ? (g.yt ? "▶ Video" : fotek((g.n || 0) + 1)) : "";
    const H = o.h || "h3";
    return `<article class="card rk"><div class="ph"><img src="../assets/foto/${s.id}.jpg" alt="${esc(nm)}" loading="lazy" width="944" height="708">${stitek ? `<span class="rk-b">${stitek}</span>` : ""}</div>
<div class="tx"><p class="meta">${meta}</p><${H}><a href="stavba.html?id=${s.id}">${esc(nm)}</a></${H}></div>
</article>`;
  };
  /* Kde montujeme (spec 1.9): jeden řádek se špendlíkem; typy jen pro Jižní Čechy podle spec, ostatní celá ČR */
  const JEN_JC = ["markyzy", "zaluzie", "vnitrni", "screen", "latkove", "site", "velux"]; // samostatné stínění jen Jižní Čechy (klient 7. 12. 2026)
  const PIN = `<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" style="flex:none;vertical-align:-4px;margin-right:6px"><path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;
  /* klient 7. 12. 2026: celá ČR, doprava se počítá z Českých Budějovic (4 cesty) → vzdálenější realizace se vyplatí spíše u větších projektů; samostatné stínění jen Jižní Čechy */
  const CELA = "Montujeme po celé České republice. Doprava se počítá z Českých Budějovic, proto se vzdálenější realizace vyplatí spíše u větších projektů. Showroom máme v Českých Budějovicích.", JC = "Samostatné stínění montujeme jen v Jižních Čechách.";
  window.KRkde = (oblast, typ) => `<span class="kde">${PIN}${JEN_JC.includes(typ) ? JC : CELA + (typ === "" ? " " + JC : "")}</span>`;
  window.KRkdy = kdy;
  /* klient 7. 12. 2026 (č. 17): místo cen „schody“ – sezonní < temperovaná < celoroční, symbol penízků (1–3 ze 3) */
  const MINCE = { zahrada: { sezonni: [1, "nejnižší z našich zimních zahrad"], temperovana: [2, "střední"], celorocni: [3, "nejvyšší z našich zimních zahrad"] },
    zaskleni: { ramove: [1, "nejnižší z našeho zasklení"], bezramove: [2, "střední"], izolacni: [3, "nejvyšší z našeho zasklení"] } };
  const coin = on => `<svg class="mc-c${on ? " on" : ""}" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6.2" class="in"/></svg>`;
  window.KRmince = (oblast, typ) => { const m = MINCE[oblast] && MINCE[oblast][typ]; return m ? { n: m[0], t: m[1], html: `<span class="mc" role="img" aria-label="Cenová úroveň: ${m[0]} ze 3, ${m[1]}">${[1, 2, 3].map(i => coin(i <= m[0])).join("")}</span>` } : null; };

  document.addEventListener("click", e => {
    const b = e.target.closest("[data-poptat]"); if (!b) return;
    e.preventDefault(); KRpoptat({ id: b.dataset.poptat, oblast: b.dataset.oblast || "", tema: b.dataset.tema || "" });
  });
  /* na realizacích a detailu otevře hlavní „Nezávazná poptávka“ panel místo odchodu na úvod */
  const askO = () => ({ id: document.body.dataset.stavba || "", oblast: page === "realizace" ? "" : obl() });
  if (page !== "uvod" && page !== "kategorie" && page !== "poptavka") document.querySelectorAll("[data-hd-ask]").forEach(a => a.addEventListener("click", e => {
    e.preventDefault(); KRpoptat(askO());
  }));

  /* ---------- drobečková navigace (dávka 2, 28. 11. 2026): jedna sdílená funkce pro všechny stránky kromě úvodu.
     Cesta podle data-page, data-oblast a parametrů o/p (produkt), id (stavba), r (region); vyplní každé nav.crumbs na stránce,
     stránka bez něj dostane nové nahoře v main. Spouští se po skriptech stránky (DOMContentLoaded). JSON-LD zatím ne. */
  const STR = { realizace: "Realizace", blog: "Blog", radce: "Jak vybrat", postup: "Jak to probíhá", showroom: "Showroom", onas: "O nás", kontakt: "Kontakt",
    poptavka: "Nezávazná poptávka", videa: "Videa", kestazeni: "Ke stažení", recenze: "Recenze", sluzby: "Služby", gdpr: "Ochrana osobních údajů", cookies: "Cookies", nenalezeno: "Stránka nenalezena" };
  const NAZ = Object.fromEntries(SL.map(([k, n]) => [k, n]));
  const cesta = () => {
    const q = new URLSearchParams(location.search), T = [["index.html", "Úvod"]];
    if (page === "kategorie" || page === "produkt") {
      const o = page === "produkt" ? q.get("o") || "" : obl();
      T.push(["sluzby.html", "Služby"]);
      /* skupina čtverečků (kategorie.html?sk=…, klient 7. 12.): název dá stránka do window.KRskupina */
      if (page === "kategorie") { if (window.KRskupina) T.push([`kategorie.html?oblast=${o}`, NAZ[o]], ["", window.KRskupina]); else T.push(["", NAZ[o] || "Služba"]); }
      else {
        const p = (SUB[o] || []).find(x => x[0] === q.get("p"));
        if (p) T.push([`kategorie.html?oblast=${o}`, NAZ[o]], ["", p[1]]); else T.push(["", "Typ nenalezen"]);
      }
    } else if (page === "stavba") {
      const s = najdi(q.get("id") || document.body.dataset.stavba);
      T.push(["realizace.html", "Realizace"]);
      if (s) T.push([`realizace.html?typ=${s.typ[0]}`, NAZ[s.typ[0]]], ["", s.n]); else T.push(["", "Realizace nenalezena"]);
    } else if (page === "region") {
      const r = REG.find(x => x[0] === q.get("r"));
      /* mapa kap. 1.1: regiony visí přímo pod úvodem (patička „Kde stavíme“ není samostatná stránka) */
      T.push(["", r ? r[1] : "Region"]);
    } else if (page === "dekujeme") T.push(["poptavka.html", "Nezávazná poptávka"], ["", "Děkujeme"]);
    else T.push(["", STR[page] || document.title.split("|")[0].trim()]);
    return T;
  };
  /* cesta pro BreadcrumbList v seo.js: [[href, název], …] */
  window.KRcesta = cesta;
  window.KRdrobky = () => {
    if (!page || page === "uvod") return;
    let N = [...document.querySelectorAll("nav.crumbs")];
    if (!N.length) {
      const m = document.querySelector("main"); if (!m) return;
      const w = document.createElement("div"); w.className = "wrap";
      w.innerHTML = '<nav class="crumbs" aria-label="Drobečková navigace"></nav>';
      m.prepend(w); N = [w.firstChild];
    }
    const T = cesta();
    const h = T.map(([u, n], i) => (i ? '<span aria-hidden="true">/</span>' : "") + (u && i < T.length - 1 ? `<a href="${u}">${esc(n)}</a>` : `<span aria-current="page" title="${esc(n)}">${esc(n)}</span>`)).join("");
    N.forEach(n => { n.innerHTML = h; n.setAttribute("aria-label", "Drobečková navigace"); });
  };
  st.textContent += `
.crumbs{flex-wrap:nowrap!important;white-space:nowrap;min-width:0;max-width:100%;overflow:hidden}
.crumbs>*{flex:none}
.crumbs>[aria-current]{display:block!important;flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.crumbs>span[aria-hidden]{display:inline!important}
.crumbs a{white-space:nowrap}
@media (max-width:820px){ .crumbs{gap:8px!important} }`;
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", window.KRdrobky); else window.KRdrobky();

  /* ---------- mobilní spodní navigace (Mark 2026-11-20: „vlastní bottom bar na lepší procházení“) ---------- */
  const I = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const S = 'fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"';
  /* dávka 3b: jasné „Poptat“ (formulář s předvyplněnou službou stránky) + „Volat“; Služby a Realizace zůstávají pro procházení.
     Na poptávce a děkovné stránce lišta není; skryje se, když je na obrazovce formulář. */
  if (page !== "poptavka" && page !== "dekujeme") {
    const bn = document.createElement("nav");
    bn.className = "bn"; bn.setAttribute("aria-label", "Rychlá poptávka");
    const pop = page === "uvod" || page === "kategorie";
    bn.innerHTML = `<a class="bn-tel" href="tel:+420777727328" aria-label="Zavolat +420 777 727 328">${I(`<path fill="currentColor" d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1A17 17 0 0 1 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1l-2.3 2.2z"/>`)}Zavolat</a>`
      + (pop ? `<a class="bn-red" href="#poptavka">Nezávazná poptávka</a>` : `<button type="button" class="bn-red">Nezávazná poptávka</button>`);
    document.body.appendChild(bn); document.body.classList.add("s-bn");
    if (!pop) bn.querySelector(".bn-red").addEventListener("click", () => KRpoptat(askO()));
    /* tester-kritik 28. 11.: smooth scroll na #poptavka trval přes 800 ms → skok okamžitě a fokus na první pole formuláře */
    else bn.querySelector(".bn-red").addEventListener("click", e => {
      const sec = document.getElementById("poptavka"); if (!sec) return;
      e.preventDefault();
      const de = document.documentElement, sb = de.style.scrollBehavior;
      de.style.scrollBehavior = "auto"; sec.scrollIntoView({ block: "start", behavior: "instant" }); de.style.scrollBehavior = sb;
      history.replaceState(null, "", "#poptavka");
      const f = [...sec.querySelectorAll("input, select, textarea")].find(x => x.type !== "hidden" && x.offsetParent);
      if (f) f.focus({ preventScroll: true });
    });
    /* formulář se může vykreslit i později (stavba, kategorie), proto se hledá při každém posunu (jednou za snímek) */
    let tik = 0;
    const hlidej = () => { tik = 0;
      const H = innerHeight - 72, v = [...document.querySelectorAll("main form, #poptavka")].some(f => { const r = f.getBoundingClientRect(); return r.height && r.bottom > 80 && r.top < H - 80; });
      bn.classList.toggle("skryt", v);
    };
    addEventListener("scroll", () => { if (!tik) tik = requestAnimationFrame(hlidej); }, { passive: true });
    addEventListener("resize", hlidej); addEventListener("load", hlidej);
  }

  /* Slovníček pojmů (spec 1.8): slovnik.js leží vedle tohoto souboru a načítá se odtud, stránky ho nemusí vkládat zvlášť */
  if (mojeJs && !window.KRslovnik && !document.querySelector("script[data-slovnik]")) {
    const sc = document.createElement("script");
    sc.src = mojeJs.replace(/web\.js(\?.*)?$/, "slovnik.js$1"); sc.defer = true; sc.dataset.slovnik = "1";
    document.head.appendChild(sc);
  }
})();

/* Jemné animace (Mark 30. 11.): načtení čísel od nuly a lehké odhalení sekcí a karet; jen opacity a transform, bez JS i při reduced-motion je vše hned vidět */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  const de = document.documentElement; de.classList.add("js-anim");
  const NUM = /^(\d{1,3}(?:[  ]\d{3})+|\d+)(?:,(\d+))?([\s ]*(?:%|m²)?\+?)$/;
  const NSEL = ".proof b,.pd b,.facts b,.rv-n b,.gn", RSEL = "main section .head,main .card,main .pick,main blockquote.q";
  const pend = new Set(), seen = new WeakSet();
  let zacal = false;
  const mer = (o) => { o.b.textContent = o.txt; o.b.style.minWidth = ""; const d = getComputedStyle(o.b).display;
    if (d === "inline") o.b.style.display = "inline-block";
    o.b.style.minWidth = o.b.getBoundingClientRect().width + "px"; };
  const fmt = (o, v) => { let i = Math.floor(v), s = o.d ? v.toFixed(o.d.length) : String(i);
    let [ci, de2] = s.split("."); if (o.sep) ci = ci.replace(/\B(?=(\d{3})+(?!\d))/g, o.sep);
    return ci + (de2 ? "," + de2 : "") + o.suf; };
  const hotovo = (o) => { pend.delete(o); o.b.textContent = o.txt; o.b.style.minWidth = ""; o.b.style.display = ""; if (!o.b.getAttribute("style")) o.b.removeAttribute("style"); };
  const spust = (o) => { if (o.run || !pend.has(o)) return; o.run = true; mer(o); const t0 = performance.now(), D = 1000;
    const f = (t) => { if (!pend.has(o)) return; const k = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - k, 3);
      if (k >= 1) return hotovo(o); o.b.textContent = fmt(o, o.v * e); requestAnimationFrame(f); };
    o.b.textContent = fmt(o, 0); requestAnimationFrame(f); };
  const ionum = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { ionum.unobserve(e.target); spust(e.target._kn); } }), { threshold: .6 });
  const cislo = (b) => { if (seen.has(b) || b.children.length) return; seen.add(b);
    const txt = b.textContent, m = NUM.exec(txt); if (!m) return;
    const sep = (m[1].match(/[  ]/) || [""])[0], v = parseFloat(m[1].replace(/[  ]/g, "") + (m[2] ? "." + m[2] : ""));
    const o = { b, txt, v, d: m[2] || "", sep, suf: m[3] }; b._kn = o; pend.add(o);
    mer(o); b.textContent = fmt(o, 0); ionum.observe(b); };
  const rvi = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; rvi.unobserve(e.target);
    const el = e.target; el.classList.add("ani-in"); setTimeout(() => el.classList.remove("ani-rv", "ani-in"), 600 + (parseFloat(el.style.getPropertyValue("--ani-d")) || 0) * 1000); }), { rootMargin: "0px 0px -6% 0px" });
  const odhal = (el) => { if (seen.has(el)) return; seen.add(el);
    /* citace v recenzích mají vlastní posunutí sudých karet (translateY 36 px); reveal by je při dohrání animace škubl, proto se neodhalují */
    if (el.matches(".q") && el.closest(".rvs")) return;
    const r = el.getBoundingClientRect(); if (!r.height || r.top < innerHeight || r.right < 0 || r.left > innerWidth) return;
    const sib = [...(el.parentElement ? el.parentElement.children : [])].filter(x => x.matches(RSEL)), i = sib.indexOf(el);
    if (i > 0) el.style.setProperty("--ani-d", Math.min(i, 5) * .06 + "s");
    el.classList.add("ani-rv"); rvi.observe(el); };
  const sken = () => { document.querySelectorAll(NSEL).forEach(cislo); document.querySelectorAll(RSEL).forEach(odhal); };
  /* pojistka: tisk, snímky a stránka bez interakce ukážou vše hned (nic nezůstane neviditelné ani na nule) */
  const vse = () => { pend.forEach(hotovo); document.querySelectorAll(".ani-rv").forEach(el => { el.classList.remove("ani-rv", "ani-in"); }); };
  let rAF = 0; const plan = () => { if (!rAF) rAF = requestAnimationFrame(() => { rAF = 0; sken(); }); };
  sken();
  new MutationObserver(plan).observe(document.body, { childList: true, subtree: true });
  let inter = false; ["scroll", "pointerdown", "keydown", "touchstart", "wheel"].forEach(n => addEventListener(n, () => { inter = true; }, { once: true, passive: true }));
  addEventListener("load", () => setTimeout(() => { if (!inter) vse(); }, 4000));
  addEventListener("beforeprint", vse);
})();

/* Sdílená sekce „Co říkají zákazníci“ (vzhled: .rvs ve vzhled.css). Úvod má markup ručně, kategorie a produkt ji dostanou z
   window.KRrecenze(sekce, [jména, která mají být první]). Citace jsou doslova z recenzí, souhrn 4,9 / 98,9 % ze stejných zdrojů jako úvod. */
(() => {
  const CIT = {
    "Jakub Vaníček": "Poptávka, zaměření, montáž… vše proběhlo bez problémů. … Firmu bych zvolil znovu.",
    "Tetřevová": "Ve sjednaný den přijeli pánové na montáž a za jeden den byla zimní zahrada hotová.",
    "Weidlichová": "Přestože jsme si vybrali výrobce, který sídlí 265 km od našeho domova, rozhodně toho nelitujeme.",
    "Pajdla": "Ochotní řemeslníci, vše vysvětlili ukázali, na místě bez problémů sestavili. Zimní zahrada je moc pěkná.",
    "Poláková": "Zasklívali nám pergolu a vše dopadlo skvěle.",
    "Loška": "Vše dle dohody. Vysoká kvalita zasklení i práce."
  };
  const GM = "https://www.google.com/maps/search/?api=1&query=Kar%C3%A1sek+s.r.o.+Nemanick%C3%A1+5+%C4%8Cesk%C3%A9+Bud%C4%9Bjovice";
  const STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ff9a1f" d="M12 2l3 6.6 7.2.7-5.4 4.8 1.6 7.1L12 17.6 5.6 21.2l1.6-7.1L1.8 9.3 9 8.6z"/></svg>';
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function tecky(sek) {
    const qs = sek.querySelector(".quotes"), qn = sek.querySelector(".qnav");
    if (!qs || !qn || qs.dataset.tecky) return;
    qs.dataset.tecky = "1";
    const items = [...qs.querySelectorAll(".q")], dots = qn.querySelector(".dots");
    dots.innerHTML = items.map(() => "<i></i>").join("");
    const upd = () => {
      const max = qs.scrollWidth - qs.clientWidth, step = items.length > 1 ? items[1].offsetLeft - items[0].offsetLeft : 1;
      const i = qs.scrollLeft >= max - 2 ? items.length - 1 : Math.min(items.length - 1, Math.round(qs.scrollLeft / step));
      qn.querySelector(".cnt").textContent = `${i + 1} / ${items.length}`;
      [...dots.children].forEach((d, j) => d.classList.toggle("on", j === i));
    };
    qs.addEventListener("scroll", upd, { passive: true }); upd();
  }

  window.KRrecenze = (sek, prvni = []) => {
    if (!sek) return;
    const jm = [...new Set([...prvni.filter(j => CIT[j]), ...Object.keys(CIT)])];
    sek.classList.add("rvs"); sek.classList.add("soft");
    sek.innerHTML = `<div class="wrap">
    <div class="head"><h2>Co říkají zákazníci</h2></div>
    <div class="sum">
      <div class="sum-i"><b>4,9</b><span><span class="stars" role="img" aria-label="Hodnocení 4,9 z 5">${STAR.repeat(5)}</span>Google, ze 110 recenzí</span></div>
      <div class="sum-i"><b>98,9 %</b><span>Firmy.cz, z 38 hodnocení</span></div>
      <a class="sum-a" href="${GM}" target="_blank" rel="noopener">Všechny recenze na Google</a>
    </div>
    <div class="rv">
      <div class="vid" data-yt="puPVwrDFp3w">
        <img loading="lazy" width="404" height="720" decoding="async" src="../assets/video/video-recenze-zakaznice.jpg" alt="Zákaznice vypráví o své zimní zahradě">
        <button type="button" class="play"><i><svg viewBox="0 0 12 12" aria-hidden="true"><path fill="#fff" d="M2 1l9 5-9 5z"/></svg></i>Pustit video recenzi</button>
      </div>
      <div>
        <div class="quotes" role="region" aria-label="Citace z recenzí" tabindex="0">${jm.map(j => `<blockquote class="q"><p>„${esc(CIT[j])}“</p><div class="qa"><i aria-hidden="true">${esc(j[0])}</i><cite>${esc(j)}</cite></div></blockquote>`).join("")}</div>
        <div class="qnav" aria-hidden="true"><span class="dots"></span><span class="cnt">1 / ${jm.length}</span></div>
      </div>
    </div>
    <div class="rv-cta"><a class="btn btn-line" href="recenze.html">Další recenze</a></div></div>`;
    sek.querySelector(".play").addEventListener("click", e => {
      const box = e.currentTarget.closest(".vid"), f = document.createElement("iframe");
      f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&rel=0`;
      f.title = "Video recenze zákaznice"; f.allow = "autoplay; encrypted-media; picture-in-picture"; f.allowFullscreen = true;
      box.innerHTML = ""; box.appendChild(f); f.focus();
    });
    tecky(sek);
  };
  const start = () => document.querySelectorAll(".rvs:not([data-rvs])").forEach(tecky);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
