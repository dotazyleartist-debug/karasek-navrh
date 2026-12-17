/* Vrstva připomínek k návrhu webu Karásek (jen prototyp na GitHub Pages, do WordPressu nepatří).
   Tlačítka se ukážou jen s klíčem: odkaz ?pripominky=KLÍČ ho uloží do prohlížeče a pak jsou na každé stránce návrhu.
   ?pripominky=vypnout tlačítka v tomto prohlížeči schová, ?pripominky=zapnout klíč smaže. Bez klíče se nic nevykreslí a nic neposílá. Bez CFG.api běží ukázkový režim (ukládá jen do tohoto prohlížeče).
   Tok pro klienta (verze 1. 12. 2026 večer, „jednoduše“): červené tlačítko „Napsat připomínku“ → klepnout na místo → napsat → Odeslat → „Děkujeme“.
   Otázky od nás (stav ❓ Dotaz nebo kdo „… (dotaz)“) jsou nahoře v seznamu i v přehledu a odpovídá se na ně přímo tam:
   odpověď je nový řádek s „Prvek“ = „Odpověď na otázku č. N“ (backend se nemění).
   Úložiště: Google tabulka + Apps Script (05-realizace/2026-12-01-pripominky/Code.gs). Cizí logiku webu nemění. */
(function () {
  "use strict";
  var CFG = {
    api: "https://script.google.com/macros/s/AKfycbw3NcRRKRpVHUs3v_VdGVikEipfzWhBU98VKBqE0mPO9jiULmBUIemxmjDMvOuNzoe48Q/exec", // URL webové aplikace Apps Script (…/exec); prázdné = ukázkový režim
    snimekLib: "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
    verze: "20261217c"
  };
  /* jen pro místní test: napodobený Apps Script na 127.0.0.1 (na Pages se nikdy nepoužije) */
  try { var apiTest = localStorage.getItem("kr-pripominky-api"); if (apiTest && /^http:\/\/127\.0\.0\.1:\d+\//.test(apiTest) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) CFG.api = apiTest; } catch (e) {}
  var LS_KLIC = "kr-pripominky-klic", LS_JMENO = "kr-pripominky-jmeno", LS_UKAZKA = "kr-pripominky-ukazka", LS_NAPOVEDA = "kr-pripominky-napoveda";
  var STAVY = {
    nove: { nazev: "Čeká na opravu", znak: "", tr: "krp-s-nove", barva: "#4f5a63" },
    rozp: { nazev: "Pracujeme na tom", znak: "⏳", tr: "krp-s-rozp", barva: "#b45309" },
    hotovo: { nazev: "Opraveno", znak: "✓", tr: "krp-s-hotovo", barva: "#15803d" },
    dotaz: { nazev: "Otázka pro vás", znak: "?", tr: "krp-s-dotaz", barva: "#1d4ed8" },
    /* schvalování (17. 12. 2026): opravu klient potvrdí, teprve pak zmizí ze stránky do záznamu */
    kontrola: { nazev: "Opraveno – zkontrolujte prosím", znak: "✓", tr: "krp-s-kontrola", barva: "#15803d" },
    vraceno: { nazev: "Vráceno k opravě", znak: "↺", tr: "krp-s-vraceno", barva: "#9a3412" },
    archiv: { nazev: "Schváleno", znak: "✓", tr: "krp-s-archiv", barva: "#4f5a63" }
  };
  /* starší opravy (✓ v tabulce před zavedením schvalování) se berou jako uzavřené a na stránce už nepřekáží */
  var SCHVALOVANI_OD = new Date("2026-12-17T00:00:00+01:00");
  var CERVENA = "#D22630";

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  /* klíč z URL → prohlížeč; parametr z adresy uklidíme, ostatní parametry (id stavby…) zůstanou */
  /* klíč v souboru není: bez ?pripominky=KLÍČ (nebo uloženého klíče v prohlížeči) se vrstva nevykreslí a nic se nenačítá ani neposílá */
  var klic = lsGet(LS_KLIC);
  if (klic === "-") klic = null;
  var qs = new URLSearchParams(location.search);
  if (qs.has("pripominky")) {
    var v = (qs.get("pripominky") || "").trim();
    if (v === "vypnout") { lsSet(LS_KLIC, "-"); klic = null; }
    else if (!v || v === "zapnout") { lsSet(LS_KLIC, null); klic = null; }
    else { lsSet(LS_KLIC, v); klic = v; }
    qs.delete("pripominky");
    var zbytek = qs.toString();
    try { history.replaceState(history.state, "", location.pathname + (zbytek ? "?" + zbytek : "") + location.hash); } catch (e) {}
  }
  if (!klic) {
    var bezKlice = document.getElementById("krp-prehled");
    if (bezKlice) bezKlice.innerHTML = '<p class="krp-prazdne">Přehled připomínek je jen pro odkaz s klíčem.</p>';
    return;
  }

  /* ---------- pomocné ---------- */
  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs) { if (attrs[k] != null) n.setAttribute(k, attrs[k]); }
    if (html != null) n.innerHTML = html;
    return n;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function nase(n) { return !!(n && n.closest && n.closest("[data-pripom]")); }
  function sx() { return window.scrollX || window.pageXOffset || 0; }
  function sy() { return window.scrollY || window.pageYOffset || 0; }
  function stavKlic(s) {
    s = String(s || "").toLowerCase();
    if (s.indexOf("hotovo") >= 0 || s.indexOf("✓") >= 0) return "hotovo";
    if (s.indexOf("rozprac") >= 0 || s.indexOf("⏳") >= 0) return "rozp";
    if (s.indexOf("dotaz") >= 0 || s.indexOf("❓") >= 0) return "dotaz";
    return "nove";
  }
  function datum(d) {
    if (!d) return "";
    var x = new Date(d);
    if (isNaN(x)) return String(d);
    return x.getDate() + ". " + (x.getMonth() + 1) + ". " + x.getFullYear();
  }
  function ikona(path, vb) { return '<svg viewBox="' + (vb || "0 0 24 24") + '" aria-hidden="true" focusable="false">' + path + "</svg>"; }
  var IK = {
    pero: ikona('<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>'),
    seznam: ikona('<path fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.5" fill="currentColor"/><circle cx="4.5" cy="12" r="1.5" fill="currentColor"/><circle cx="4.5" cy="18" r="1.5" fill="currentColor"/>'),
    x: ikona('<path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', "0 0 10 10")
  };
  var DOTYK = !!(window.matchMedia && (matchMedia("(pointer:coarse)").matches || (matchMedia("(any-pointer:coarse)").matches && !matchMedia("(any-pointer:fine)").matches)));
  var KLEPNETE = DOTYK ? "Klepněte" : "Klikněte";

  /* stránka = soubor + parametry, které určují obsah (id stavby, článku…), bez sledovacích */
  function strankaId() {
    var soubor = location.pathname.split("/").pop() || "index.html";
    var q = new URLSearchParams(location.search), keep = [];
    q.forEach(function (val, key) { if (!/^(utm_|fbclid|gclid|pripominky)/.test(key)) keep.push([key, val]); });
    keep.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    return soubor + (keep.length ? "?" + keep.map(function (p) { return encodeURIComponent(p[0]) + "=" + encodeURIComponent(p[1]); }).join("&") : "");
  }
  var STRANKA = strankaId();

  function cesta(n) {
    if (!n || n === document.body || n === document.documentElement) return "body";
    var parts = [];
    while (n && n.nodeType === 1 && n !== document.body && n !== document.documentElement) {
      if (n.id && /^[A-Za-z][\w-]*$/.test(n.id) && document.querySelectorAll("#" + n.id).length === 1) { parts.unshift("#" + n.id); return parts.join(" > "); }
      var tag = n.tagName.toLowerCase(), i = 1, s = n;
      while ((s = s.previousElementSibling)) if (s.tagName === n.tagName) i++;
      parts.unshift(tag + ":nth-of-type(" + i + ")");
      n = n.parentElement;
    }
    parts.unshift("body");
    return parts.join(" > ");
  }
  var DRUH = { h1: "nadpis", h2: "nadpis", h3: "nadpis", h4: "nadpis", p: "text", img: "obrázek", picture: "obrázek", video: "video", a: "odkaz", button: "tlačítko", li: "položka", ul: "seznam", ol: "seznam", section: "sekce", header: "hlavička", footer: "patička", nav: "menu", form: "formulář", input: "pole formuláře", textarea: "pole formuláře", select: "pole formuláře", label: "popisek", figure: "obrázek", table: "tabulka", iframe: "vložený obsah (mapa/video)", svg: "ikona", span: "text", strong: "text", b: "text", small: "drobný text" };
  /* text, který člověk na stránce vidí (bez skrytého textu pro čtečky a vyhledávače) */
  function viditelnyText(n) {
    var t = n.innerText || n.textContent || "";
    if (n.querySelectorAll) n.querySelectorAll(".sr,.sr-only,.visually-hidden").forEach(function (x) { var s = x.innerText || x.textContent; if (s) t = t.replace(s, " "); });
    return t;
  }
  function popis(n) {
    if (!n || n === document.body) return "celá stránka";
    var tag = n.tagName.toLowerCase(), druh = DRUH[tag] || "oblast";
    var t = (n.getAttribute("alt") || n.getAttribute("aria-label") || n.getAttribute("title") || viditelnyText(n) || "").replace(/\s+/g, " ").trim();
    if (!t && n.querySelector) { var img = n.querySelector("img[alt]"); if (img) { t = img.getAttribute("alt"); if (druh === "oblast") druh = "obrázek"; } }
    if (t.length > 70) t = t.slice(0, 67).trim() + "…";
    return druh + (t ? " „" + t + "“" : "");
  }
  function prvekNa(x, y) {
    var all = document.elementsFromPoint ? document.elementsFromPoint(x, y) : [document.elementFromPoint(x, y)];
    for (var i = 0; i < all.length; i++) { var n = all[i]; if (n && !nase(n) && n !== document.documentElement) return n; }
    return document.body;
  }
  /* kotva tvaru = nejmenší prvek, který celý tvar obsahuje */
  function kotvaPro(b) {
    var n = prvekNa(b.x + b.w / 2 - sx(), b.y + b.h / 2 - sy()), tol = 12;
    while (n && n !== document.body) {
      var r = n.getBoundingClientRect(), L = r.left + sx(), T = r.top + sy();
      if (L - tol <= b.x && T - tol <= b.y && L + r.width + tol >= b.x + b.w && T + r.height + tol >= b.y + b.h) return n;
      n = n.parentElement;
    }
    return document.body;
  }
  function rectDoc(n) {
    if (!n || n === document.body) {
      var de = document.documentElement;
      return { x: 0, y: 0, w: Math.max(de.clientWidth, 1), h: Math.max(de.scrollHeight, 1) };
    }
    var r = n.getBoundingClientRect();
    return { x: r.left + sx(), y: r.top + sy(), w: Math.max(r.width, 1), h: Math.max(r.height, 1) };
  }
  function bboxBodu(pts) {
    var x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    pts.forEach(function (p) { x1 = Math.min(x1, p[0]); y1 = Math.min(y1, p[1]); x2 = Math.max(x2, p[0]); y2 = Math.max(y2, p[1]); });
    return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  }
  function r4(v) { return Math.round(v * 10000) / 10000; }

  /* geometrie: body v dokumentu ↔ zlomky obdélníku kotvy (aby značka seděla i při jiné šířce okna) */
  function zakodovat(typ, ptsDoc, kotva) {
    var R = rectDoc(kotva);
    return {
      t: typ, sel: cesta(kotva), w: window.innerWidth, n: titulek(),
      pts: ptsDoc.map(function (p) { return [r4((p[0] - R.x) / R.w), r4((p[1] - R.y) / R.h)]; }),
      doc: ptsDoc.map(function (p) { return [Math.round(p[0]), Math.round(p[1])]; })
    };
  }
  function rozkodovat(g) {
    if (!g || !g.pts) return null;
    var kotva = null;
    if (g.sel && g.sel !== "body") { try { kotva = document.querySelector(g.sel); } catch (e) {} }
    if (kotva) {
      var r = kotva.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        var R = rectDoc(kotva);
        return g.pts.map(function (p) { return [R.x + p[0] * R.w, R.y + p[1] * R.h]; });
      }
    }
    if (g.w && Math.abs(g.w - window.innerWidth) > 150) return null; // prvek tu není vidět a souřadnice z jiné šířky by lhaly
    return (g.doc || []).map(function (p) { return [p[0], p[1]]; });
  }

  /* ---------- úložiště ---------- */
  var polozky = [], nacteno = false, chybaNacteni = "";
  function ukazkaNacti() { try { return JSON.parse(lsGet(LS_UKAZKA) || "[]"); } catch (e) { return []; } }
  function nacist() {
    if (!CFG.api) { polozky = ukazkaNacti(); nacteno = true; return Promise.resolve(polozky); }
    return fetch(CFG.api + "?k=" + encodeURIComponent(klic) + "&_=" + Date.now(), { method: "GET", credentials: "omit" })
      .then(function (r) { return r.json(); })
      .then(function (d) {
        if (!d || !d.ok) throw new Error(d && d.chyba === "klic" ? "Odkaz už neplatí. Dejte prosím vědět Markovi, pošle nový." : "Připomínky se nepodařilo načíst.");
        polozky = (d.items || []).map(function (i) { // „#ERROR!“ apod. v buňce → stránka ze zálohy v geo
          var g = geoZ(i);
          if (!/^[\w\-%]+\.html/.test(String(i.stranka || "")) && g && g.s) i.stranka = g.s;
          return i;
        });
        /* schválení čekající ve frontě prohlížeče platí hned (jinak by se oprava po obnovení stránky vrátila) */
        var znamky = {}; polozky.forEach(function (i) { if (i.geo && i.geo.u) znamky[i.geo.u] = 1; });
        fronta().forEach(function (d) {
          if (!d.geo || znamky[d.geo.u] || !RE_VER.test(String(d.prvek || ""))) return;
          polozky.push({ c: "f-" + d.geo.u, datum: new Date().toISOString(), kdo: d.kdo, stranka: d.stranka, prvek: d.prvek, text: d.text, stav: "☐ Nové", hotovo: "", poznamka: "", geo: d.geo });
        });
        nacteno = true; chybaNacteni = ""; return polozky;
      })
      .catch(function (e) { chybaNacteni = e && e.message && e.message.indexOf("Odkaz") === 0 ? e.message : "Připomínky se teď nepodařilo načíst. Zkuste to prosím za chvíli."; nacteno = true; return polozky; });
  }
  function ulozit(data) {
    if (!CFG.api) {
      var all = ukazkaNacti(), c = all.reduce(function (m, i) { return Math.max(m, +i.c || 0); }, 0) + 1;
      var item = { c: c, datum: new Date().toISOString(), kdo: data.kdo, stranka: data.stranka, prvek: data.prvek, text: data.text, stav: "☐ Nové", hotovo: "", poznamka: "", geo: data.geo };
      if (data.snimek && data.snimek.length < 600000) item.snimek = data.snimek;
      all.push(item);
      try { localStorage.setItem(LS_UKAZKA, JSON.stringify(all)); } catch (e) { delete item.snimek; lsSet(LS_UKAZKA, JSON.stringify(all)); }
      return Promise.resolve({ ok: true, c: c });
    }
    /* Odolné odeslání (17. 12.: Google občas neodpoví → klient viděl „nepodařilo se odeslat“).
       Každý záznam nese v geo vlastní značku u; před dalším pokusem se ověří, jestli už v tabulce není,
       takže opakování nikdy nevytvoří dvojitý řádek. */
    data = Object.assign({}, data);
    data.geo = Object.assign({}, data.geo || {});
    if (!data.geo.u) data.geo.u = novyId();
    var u = data.geo.u, telo = JSON.stringify(Object.assign({ k: klic, akce: "pridat" }, data)), pokus = 0;
    function jednou() {
      return casovac(fetch(CFG.api, {
        method: "POST", credentials: "omit",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: telo
      }), 30000).then(function (r) { return r.text(); }).then(function (t) {
        try { return JSON.parse(t); } catch (e) { throw new Error("sit"); }
      });
    }
    function zkus() {
      return jednou().catch(function (err) {
        pokus++;
        if (pokus >= 3) throw err;
        return cekej(1500 * pokus).then(function () { return najitPodleZnacky(u); })
          .then(function (c) { return c ? { ok: true, c: c } : zkus(); });
      });
    }
    return zkus();
  }
  function novyId() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
  function cekej(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
  function casovac(p, ms) {
    return Promise.race([p, new Promise(function (o, ne) { setTimeout(function () { ne(new Error("sit")); }, ms); })]);
  }
  /* číslo řádku, který už nese značku u (odeslání prošlo, jen odpověď se ztratila) */
  function najitPodleZnacky(u) {
    return casovac(fetch(CFG.api + "?k=" + encodeURIComponent(klic) + "&_=" + Date.now(), { method: "GET", credentials: "omit" }), 30000)
      .then(function (r) { return r.json(); })
      .then(function (d) {
        var hit = ((d && d.items) || []).filter(function (i) { return i.geo && i.geo.u === u; })[0];
        return hit ? hit.c : null;
      }).catch(function () { return null; });
  }
  /* Fronta v prohlížeči: když Google neodpoví ani na třetí pokus, záznam se neztratí
     a odešle se sám při dalším otevření stránky / návratu do záložky / obnovení sítě. */
  var LS_FRONTA = "krp-fronta";
  function fronta() { try { return JSON.parse(lsGet(LS_FRONTA) || "[]"); } catch (e) { return []; } }
  function ulozFrontu(f) { try { localStorage.setItem(LS_FRONTA, JSON.stringify(f)); } catch (e) { f.forEach(function (x) { delete x.snimek; }); lsSet(LS_FRONTA, JSON.stringify(f)); } }
  function doFronty(data) {
    var d = Object.assign({}, data); d.geo = Object.assign({}, d.geo || {});
    if (!d.geo.u) d.geo.u = novyId();
    if (d.snimek && d.snimek.length > 400000) d.snimek = "";
    var f = fronta(); f.push(d); ulozFrontu(f);
    return d;
  }
  var odesilamFrontu = false;
  function odeslatFrontu() {
    var f = fronta();
    if (!CFG.api || !f.length || odesilamFrontu) return Promise.resolve(0);
    odesilamFrontu = true;
    var hotovo = 0;
    return f.reduce(function (p, d) {
      return p.then(function () {
        return ulozit(d).then(function (r) {
          if (r && (r.ok || r.chyba === "prazdne" || r.chyba === "data")) {
            hotovo++;
            ulozFrontu(fronta().filter(function (x) { return !(x.geo && x.geo.u === d.geo.u); }));
          }
        }).catch(function () {});
      });
    }, Promise.resolve()).then(function () {
      odesilamFrontu = false;
      if (hotovo) { toast(hotovo === 1 ? "Uložená připomínka je odeslaná." : "Uložené připomínky (" + hotovo + ") jsou odeslané."); nacist().then(prekreslitVse); }
      return hotovo;
    });
  }
  /* položka, kterou jsme právě uložili, hned do seznamu (než přijde nové načtení z tabulky) */
  function pridatMistne(c, data) {
    if (polozky.some(function (i) { return String(i.c) === String(c); })) return;
    polozky.push({ c: c, datum: new Date().toISOString(), kdo: data.kdo, stranka: data.stranka, prvek: data.prvek, text: data.text, stav: "☐ Nové", hotovo: "", poznamka: "", geo: data.geo });
  }

  /* ---------- snímek výřezu (přikládá se sám, klient nic nevolí) ---------- */
  var h2cSlib = null;
  function h2c() {
    if (window.html2canvas) return Promise.resolve(window.html2canvas);
    if (!h2cSlib) h2cSlib = new Promise(function (ok, ne) {
      var s = el("script", { src: CFG.snimekLib, crossorigin: "anonymous", referrerpolicy: "no-referrer", "data-pripom": "" });
      s.onload = function () { ok(window.html2canvas); }; s.onerror = ne;
      document.head.appendChild(s);
    });
    return h2cSlib;
  }
  function porizSnimek(typ, ptsDoc) {
    var x0 = sx(), y0 = sy(), W = window.innerWidth, H = window.innerHeight, sc = Math.min(1, 1100 / W);
    var prace = h2c().then(function (lib) {
      return lib(document.body, {
        x: x0, y: y0, width: W, height: H, windowWidth: document.documentElement.clientWidth, windowHeight: H,
        scale: sc, useCORS: true, logging: false, backgroundColor: "#ffffff", imageTimeout: 4000,
        ignoreElements: function (n) { // naše prvky a vše mimo obrazovku (jinak by snímek znovu stahoval stovky fotek celé stránky)
          if (nase(n)) return true;
          if (!n.getBoundingClientRect || n === document.body || n === document.documentElement) return false;
          var r = n.getBoundingClientRect();
          if (!r.width && !r.height) return false;
          return r.bottom < -200 || r.top > H + 200 || r.right < -200 || r.left > W + 200;
        },
        onclone: function (d) { // animace v kopii by začaly od nuly (neviditelný text) → rovnou konečný stav
          var st = d.createElement("style");
          st.textContent = "*,*::before,*::after{animation-duration:0s!important;animation-delay:0s!important;transition:none!important}";
          d.head.appendChild(st);
        }
      });
    }).then(function (cv) {
      var ctx = cv.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0); // html2canvas nechává na plátně své měřítko
      var p = ptsDoc.map(function (q) { return [(q[0] - x0) * sc, (q[1] - y0) * sc]; });
      kresliNaPlatno(ctx, typ, p, sc);
      return cv.toDataURL("image/jpeg", 0.72);
    });
    var limit = new Promise(function (ok) { setTimeout(function () { ok(null); }, 12000); });
    return Promise.race([prace, limit]).catch(function () { return null; });
  }
  function kresliNaPlatno(ctx, typ, p, sc) {
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    function tah(w, c) { ctx.lineWidth = w * Math.max(sc, .6); ctx.strokeStyle = c; ctx.stroke(); }
    ctx.beginPath();
    if (typ === "pin") {
      var x = p[0][0], y = p[0][1];
      ctx.arc(x, y - 14, 11, 0, Math.PI * 2); ctx.fillStyle = CERVENA; ctx.fill(); tah(3, "#fff");
      ctx.beginPath(); ctx.moveTo(x - 6, y - 6); ctx.lineTo(x, y); ctx.lineTo(x + 6, y - 6); ctx.fillStyle = CERVENA; ctx.fill();
      return;
    }
    if (typ === "ovál" || typ === "obdélník") {
      var b = bboxBodu(p);
      if (typ === "ovál") ctx.ellipse(b.x + b.w / 2, b.y + b.h / 2, Math.max(b.w / 2, 2), Math.max(b.h / 2, 2), 0, 0, Math.PI * 2);
      else ctx.rect(b.x, b.y, b.w, b.h);
    } else {
      p.forEach(function (q, i) { if (i) ctx.lineTo(q[0], q[1]); else ctx.moveTo(q[0], q[1]); });
    }
    tah(8, "rgba(255,255,255,.9)"); tah(4, CERVENA);
  }

  /* ---------- doplňkový vzhled (velké cíle, otázky, poděkování); základ je v pripominky.css ---------- */
  var STYL = [
    ".krp-dok{--krp-ink:#0f1418;--krp-red:#D22630;--krp-red-h:#b51f28;position:fixed;left:20px;bottom:20px;z-index:95;display:flex;align-items:center;gap:10px;font-family:\"Plus Jakarta Sans\",system-ui,sans-serif}",
    ".krp-dok[hidden]{display:none}",
    ".krp-dok .krp-fab{position:static;height:58px;padding:0 24px 0 18px;gap:10px;background:var(--krp-red);font-size:18px;box-shadow:0 10px 28px rgba(210,38,48,.35),0 2px 6px rgba(15,20,24,.2)}",
    ".krp-dok .krp-fab:hover{background:var(--krp-red-h)}",
    ".krp-dok .krp-fab svg{width:22px;height:22px}",
    ".krp-fab2{display:inline-flex;align-items:center;gap:8px;height:58px;padding:0 20px 0 16px;border:0;border-radius:999px;background:#fff;color:#0f1418;font:700 17px/1 \"Plus Jakarta Sans\",system-ui,sans-serif;cursor:pointer;box-shadow:0 10px 28px rgba(15,20,24,.22),inset 0 0 0 2px #c3cad0}",
    ".krp-skryt{position:fixed;right:20px;bottom:20px;z-index:96;height:48px;box-shadow:0 8px 24px rgba(15,20,24,.28),inset 0 0 0 2px #0f1418}@media (max-width:820px){.krp-skryt{bottom:calc(14px + env(safe-area-inset-bottom));right:12px;height:44px}body.s-bn .krp-skryt,body:has(.mbar) .krp-skryt{bottom:calc(146px + env(safe-area-inset-bottom))}}",
    ".krp-fab2:hover{box-shadow:0 10px 28px rgba(15,20,24,.22),inset 0 0 0 2px #0f1418}",
    ".krp-fab2 svg{width:22px;height:22px;flex:none}",
    ".krp-fab2.krp-ma-otazky{background:#1d4ed8;color:#fff;box-shadow:0 10px 28px rgba(29,78,216,.35)}",
    ".krp-fab2 .krp-pocet{min-width:26px;height:26px;padding:0 7px;border-radius:13px;background:#fff;color:#1d4ed8;font-size:15px;display:inline-grid;place-items:center}",
    ".krp-fab2 .krp-pocet[hidden],.krp-kr,.krp-fab2[hidden]{display:none}",
    ".krp-dok :focus-visible{outline:3px solid #0f1418;outline-offset:3px}",
    "@media (max-width:820px){.krp-dok{left:12px;bottom:calc(14px + env(safe-area-inset-bottom));gap:8px}body.s-bn .krp-dok,body:has(.mbar) .krp-dok{bottom:calc(84px + env(safe-area-inset-bottom))}",
    " .krp-dok .krp-fab,.krp-fab2{height:52px;font-size:16px}.krp-dok .krp-fab{padding:0 18px 0 14px}.krp-fab2{padding:0 14px 0 12px}.krp-dl{display:none}.krp-kr{display:inline}}",
    /* lišta „klepněte na místo“ */
    ".krp-lista{flex-direction:column;align-items:stretch;gap:10px;width:max-content;max-width:min(620px,calc(100vw - 24px));padding:14px 16px;font-size:17px}",
    ".krp-lista p{margin:0;line-height:1.35}.krp-lista small{display:block;margin-top:2px;font-size:15px;font-weight:500;opacity:.85}",
    ".krp-lista-b{display:flex;flex-wrap:wrap;gap:8px}",
    ".krp-lista-b button{min-height:46px;padding:0 16px;border:0;border-radius:12px;background:rgba(255,255,255,.14);color:#fff;font:700 16px/1 \"Plus Jakarta Sans\",system-ui,sans-serif;cursor:pointer;box-shadow:inset 0 0 0 1.5px rgba(255,255,255,.45)}",
    ".krp-lista-b button[aria-pressed=true]{background:#fff;color:#0f1418}",
    ".krp-lista .krp-zrusit{margin-left:auto;min-height:46px;font-size:16px}",
    "@media (max-width:820px){.krp-lista{width:auto;left:12px;right:12px;transform:none;font-size:16px;padding:12px 14px}.krp-lista .krp-zrusit{margin-left:0}}",
    /* okénko a nápověda */
    ".krp-dlg .krp-pole small{display:block;margin-top:6px;color:#4a545c;font-size:15px}",
    ".krp-dlg textarea{font-size:18px}",
    ".krp-podpis{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;margin:0 0 12px;font-size:16px;color:#4a545c}.krp-podpis b{color:#0f1418}",
    ".krp-podpis button{min-height:44px;padding:0 6px;border:0;background:none;color:#0f1418;font:700 16px/1 \"Plus Jakarta Sans\",system-ui,sans-serif;text-decoration:underline;text-underline-offset:3px;cursor:pointer}",
    ".krp-diky{outline:none}.krp-diky h2{margin:12px 0 6px!important}.krp-diky p{margin:0 0 10px;font-size:17px;line-height:1.5}",
    ".krp-ok{width:56px;height:56px;border-radius:50%;background:#15803d;color:#fff;display:grid;place-items:center;font:800 30px/1 \"Plus Jakarta Sans\",system-ui,sans-serif}",
    ".krp-diky .krp-tlac{margin-top:16px}",
    ".krp-napoveda ol{list-style:none;margin:14px 0 18px;padding:0;counter-reset:krp}",
    ".krp-napoveda li{display:flex;align-items:flex-start;gap:12px;margin:0 0 12px;font-size:18px;line-height:1.4}",
    ".krp-napoveda li::before{counter-increment:krp;content:counter(krp);flex:none;width:34px;height:34px;border-radius:50%;background:#D22630;color:#fff;font-weight:800;font-size:17px;display:grid;place-items:center}",
    ".krp-napoveda .krp-nap-otazky{margin:0 0 14px;padding:10px 12px;border-radius:12px;background:#eff4ff;color:#1e3a8a;font-size:16px;font-weight:600}",
    /* otázky od nás */
    ".krp-otazky{margin:0 0 18px;padding:16px;border-radius:16px;background:#eff4ff;box-shadow:inset 0 0 0 2px #1d4ed8;color:#0f1418}",
    ".krp-otazky>h2,.krp-otazky>h3{margin:0;font-size:20px;line-height:1.25;font-weight:800;color:#1e3a8a}",
    ".krp-otazky>p{margin:4px 0 0;font-size:16px;color:#1e3a8a}",
    ".krp-otazky ol{list-style:none;margin:12px 0 0;padding:0;display:grid;gap:10px}",
    ".krp-otazka{padding:14px;border-radius:12px;background:#fff;box-shadow:0 1px 2px rgba(15,20,24,.08)}",
    ".krp-otazka.krp-zvyraznit{box-shadow:inset 0 0 0 3px #D22630}",
    ".krp-otazka p{margin:0}",
    ".krp-otazka-text{font-size:18px;font-weight:700;line-height:1.4;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".krp-otazka-kde{margin-top:4px!important;font-size:15px;color:#4a545c}.krp-otazka-kde a{color:#0f1418;font-weight:700;text-underline-offset:3px}",
    ".krp-otazka-odp{margin-top:8px!important;padding:10px 12px;border-radius:10px;background:#ecfdf3;color:#14532d;font-size:16px;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".krp-odp{display:block;margin:12px 0 0;padding:0;background:none;border-radius:0;box-shadow:none;grid-template-columns:none;gap:0;max-width:none}", // web má vlastní styl pro form
    ".krp-odp .krp-podpis{display:block}",
    ".krp-odp label{display:block;margin:0 0 6px;font-weight:700;font-size:16px}",
    ".krp-odp textarea,.krp-odp input{width:100%;border:1.5px solid #8a949b;border-radius:12px;padding:12px 14px;font:500 18px/1.4 \"Plus Jakarta Sans\",system-ui,sans-serif;color:#0f1418;background:#fff;margin:0 0 10px}",
    ".krp-odp textarea{min-height:88px;resize:vertical}.krp-odp input{min-height:50px}",
    ".krp-odp textarea:focus,.krp-odp input:focus{outline:none;border-color:#0f1418;box-shadow:0 0 0 3px rgba(15,20,24,.15)}",
    ".krp-odp .krp-podpis{margin:0 0 10px;font-size:15px}",
    ".krp-odp .krp-chyba{margin:0 0 10px;color:#b51f28;font-weight:700;font-size:15px}",
    ".krp-odp-poslat{min-height:50px;padding:0 22px;border:0;border-radius:12px;background:#1d4ed8;color:#fff;font:700 17px/1 \"Plus Jakarta Sans\",system-ui,sans-serif;cursor:pointer}",
    ".krp-odp-poslat:hover{background:#1e40af}.krp-odp-poslat[disabled]{opacity:.6;cursor:wait}",
    ".krp-otazky details{margin-top:12px}.krp-otazky summary{min-height:44px;display:flex;align-items:center;font-weight:700;font-size:16px;cursor:pointer;color:#1e3a8a}",
    ".krp-otazky-hotovo{background:#ecfdf3;box-shadow:inset 0 0 0 2px #15803d}.krp-otazky-hotovo>h2,.krp-otazky-hotovo>h3,.krp-otazky-hotovo summary{color:#14532d}",
    /* čitelnější seznam a štítky */
    ".krp-stav{font-size:14px}.krp-polozka .krp-meta,.krp-polozka a{font-size:15px}",
    ".krp-popisek{font-size:14px;padding:6px 10px 0;border-bottom:6px solid #fff;box-shadow:0 3px 12px rgba(15,20,24,.28);outline:1px solid #dde2e5}", // 3. řádek nesmí prosvítat ve spodním odsazení
    ".krp-p-cas button,.krp-p-chyba button{min-height:44px}",
    ".krp-panel .krp-hlavni{margin:0 0 4px}",
    ".krp-polozka .krp-misto{grid-column:2;margin:0;font-size:14px;color:#4a545c}",
    "@media (max-width:820px){.krp-vrstva .krp-popisek{display:none}}",
    ".krp-s-rozp{background:#b45309}.krp-s-dotaz{background:#1d4ed8}", // bílé písmo na stavu: kontrast AA
    "[data-pripom] [hidden],.krp-prehled [hidden]{display:none!important}",
    ".krp-p-nadpis{margin:8px 0 14px;font-size:24px;line-height:1.2;font-weight:800;letter-spacing:-.01em}",
    "@media (max-width:820px){.krp-p-nadpis{font-size:21px}}",
    /* schvalování oprav */
    ".krp-s-kontrola{background:#15803d}.krp-s-vraceno{background:#9a3412}.krp-s-archiv{background:#4f5a63}",
    ".krp-p-karta.krp-p-kontrola{border-left-color:#15803d;box-shadow:0 1px 2px rgba(15,20,24,.06),inset 0 0 0 2px #15803d}.krp-p-karta.krp-p-vraceno{border-left-color:#9a3412}",
    ".krp-polozka .krp-ver{grid-column:2}",
    ".krp-ver{margin:6px 0 0;padding:12px;border-radius:12px;background:#ecfdf3}",
    ".krp-ver-otazka{margin:0 0 10px!important;font-size:16px;font-weight:700;color:#14532d}",
    ".krp-ver-tl{display:flex;flex-wrap:wrap;gap:8px}",
    ".krp-ano,.krp-ne{min-height:48px;padding:0 18px;border:0;border-radius:12px;font:700 16px/1 \"Plus Jakarta Sans\",system-ui,sans-serif;cursor:pointer}",
    ".krp-ano{background:#15803d;color:#fff}.krp-ano:hover{background:#166534}.krp-ano[disabled]{opacity:.6;cursor:wait}",
    ".krp-ne{background:#fff;color:#0f1418;box-shadow:inset 0 0 0 1.5px #8a949b}.krp-ne:hover{box-shadow:inset 0 0 0 2px #0f1418}",
    ".krp-ano:focus-visible,.krp-ne:focus-visible{outline:3px solid #0f1418;outline-offset:2px}",
    ".krp-ver-form{display:block!important;margin:12px 0 0;padding:0;background:none;box-shadow:none;max-width:none}.krp-ver-form[hidden]{display:none!important}",
    ".krp-ver-form label{display:block;margin:0 0 6px;font-weight:700;font-size:15px}",
    ".krp-ver-form textarea,.krp-ver-form input{width:100%;box-sizing:border-box;border:1.5px solid #8a949b;border-radius:12px;padding:10px 12px;font:500 17px/1.4 \"Plus Jakarta Sans\",system-ui,sans-serif;background:#fff;margin:0 0 10px}",
    ".krp-ver-form .krp-chyba{margin:0 0 10px;color:#b51f28;font-weight:700;font-size:15px}",
    ".krp-ver-uvod{margin:0 0 14px;padding:12px 14px;border-radius:12px;background:#ecfdf3;color:#14532d;font-size:16px;line-height:1.45}",
    ".krp-vraceno-txt{background:#fff1e8!important;color:#7c2d12}",
    ".krp-tab-kontrola b{background:#15803d;color:#fff}",
    ".krp-fab2:not(.krp-ma-otazky) .krp-pocet{min-width:22px;height:22px;margin-left:6px;padding:0 6px;border-radius:11px;background:#15803d;color:#fff;font-size:13px;display:inline-grid;place-items:center}"
  ].join("\n");
  document.head.appendChild(el("style", { "data-pripom": "" }, STYL));

  /* ---------- otázky od nás a odpovědi na ně (společné pro stránky návrhu i přehled) ---------- */
  var RE_ODP = /^Odpověď na (?:otázku|dotaz) č\. ?(\d+)/;
  function jeOtazka(i) { return stavKlic(i.stav) === "dotaz" || /\(dotaz\)/i.test(String(i.kdo || "")); }
  function jeOdpoved(i) { return RE_ODP.test(String(i.prvek || "")); }
  /* řádky schvalování (backend se nemění, jsou to obyčejné řádky tabulky):
     „Opraveno: připomínka č. N“ (Mark, text = co se změnilo), „Schváleno: …“ a „Neopraveno: …“ (klient) */
  var RE_VER = /^(Opraveno|Schváleno|Neopraveno): připomínka č\. ?(\d+)/;
  function jeVerdikt(i) { return RE_VER.test(String(i.prvek || "")); }
  function jeKlientova(i) { return !jeOtazka(i) && !jeOdpoved(i) && !jeVerdikt(i); }
  function tcas(d) { var x = new Date(d); return isNaN(x) ? 0 : +x; }
  function verdikty() {
    var m = {};
    polozky.forEach(function (i) { var x = RE_VER.exec(String(i.prvek || "")); if (x) (m[x[2]] = m[x[2]] || []).push({ druh: x[1], i: i }); });
    for (var k in m) m[k].sort(function (a, b) { return tcas(a.i.datum) - tcas(b.i.datum) || (+a.i.c || 0) - (+b.i.c || 0); });
    return m;
  }
  /* skutečný stav pro klienta: nove | rozp | kontrola | vraceno | archiv (otázky mají svůj „dotaz“) */
  function stavEf(i, mv) {
    var k = stavKlic(i.stav);
    if (jeOtazka(i) || jeOdpoved(i) || jeVerdikt(i)) return k;
    var v = (mv || verdikty())[i.c] || [], last = v[v.length - 1], hot = k === "hotovo", hd = tcas(i.hotovo);
    if (last && last.druh === "Schváleno") return "archiv";
    if (last && last.druh === "Neopraveno") return hot && hd > tcas(last.i.datum) ? "kontrola" : "vraceno";
    if (last && last.druh === "Opraveno") return "kontrola";
    if (hot) return hd && hd < +SCHVALOVANI_OD ? "archiv" : "kontrola";
    return k === "rozp" ? "rozp" : "nove";
  }
  function coSeZmenilo(i, mv) { // poslední popis opravy od Marka (řádek Opraveno), jinak poznámka z tabulky
    var v = ((mv || verdikty())[i.c] || []).filter(function (x) { return x.druh === "Opraveno"; });
    return v.length ? String(v[v.length - 1].i.text || "") : String(i.poznamka || "");
  }
  function vraceniText(i, mv) {
    var v = ((mv || verdikty())[i.c] || []).filter(function (x) { return x.druh === "Neopraveno"; });
    return v.length ? String(v[v.length - 1].i.text || "") : "";
  }
  function datumSchvaleni(i, mv) {
    var v = ((mv || verdikty())[i.c] || []).filter(function (x) { return x.druh === "Schváleno"; });
    return v.length ? v[v.length - 1].i.datum : i.hotovo;
  }
  /* karta „Opraveno – zkontrolujte“: dvě tlačítka, u „Ještě ne“ krátký text */
  function verdiktHtml(i) {
    var c = esc(i.c), jm = lsGet(LS_JMENO);
    return '<div class="krp-ver" data-c="' + c + '">' +
      '<p class="krp-ver-otazka">Je to opravené, jak jste chtěli?</p>' +
      '<div class="krp-ver-tl"><button type="button" class="krp-ano" data-v="ano">✓ Ano, schvaluji</button>' +
      '<button type="button" class="krp-ne" data-v="ne">Ještě ne</button></div>' +
      '<form class="krp-ver-form" data-c="' + c + '" hidden novalidate>' +
      '<label class="krp-ver-ne" for="krp-ver-' + c + '">Co tam ještě není v pořádku?</label>' +
      '<textarea class="krp-ver-ne" id="krp-ver-' + c + '" name="text" maxlength="3000" rows="3"></textarea>' +
      (jm ? "" : '<label for="krp-ver-' + c + '-j">Vaše jméno</label><input type="text" id="krp-ver-' + c + '-j" name="kdo" maxlength="80" autocomplete="name">') +
      '<p class="krp-chyba" role="alert" hidden></p>' +
      '<button type="submit" class="krp-odp-poslat">Odeslat</button></form></div>';
  }
  function poslatVerdikt(i, ano, text, kdo) {
    var c = String(i.c);
    var data = { stranka: i.stranka || "index.html", prvek: (ano ? "Schváleno" : "Neopraveno") + ": připomínka č. " + c,
      text: ano ? "Ano, opraveno." : text, kdo: kdo, geo: { t: "stránka", s: i.stranka || "index.html", w: window.innerWidth }, snimek: "",
      sirka: window.innerWidth, prohlizec: navigator.userAgent.slice(0, 160) };
    data.geo.u = novyId();
    function hotovo(cislo, poznamka) {
      try { pridatMistne(cislo, data); prekreslitVse(); } catch (x) {}
      toast((ano ? "Děkujeme, připomínka č. " + c + " je schválená a ze stránky zmizí." : "Děkujeme, připomínka č. " + c + " se vrací Markovi k opravě.") + (poznamka || ""));
    }
    return ulozit(data).then(function (r) {
      if (!r || !r.ok) throw new Error(r && r.chyba === "klic" ? "klic" : "x");
      hotovo(r.c);
      nacist().then(function () { try { prekreslitVse(); } catch (x) {} });
    }, function (err) {
      if (err && err.message === "klic") throw err;
      doFronty(data); // schválení se neztratí, odešle se samo
      hotovo("f-" + data.geo.u, " Do tabulky se zapíše, jakmile naskočí spojení.");
      setTimeout(odeslatFrontu, 20000);
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".krp-ver [data-v]"); if (!b) return;
    e.stopPropagation();
    var box = b.closest(".krp-ver"), c = box.getAttribute("data-c"), f = box.querySelector(".krp-ver-form");
    var i = polozky.filter(function (x) { return String(x.c) === c; })[0]; if (!i) return;
    var ano = b.getAttribute("data-v") === "ano", jm = lsGet(LS_JMENO);
    f.setAttribute("data-v", ano ? "ano" : "ne");
    f.querySelectorAll(".krp-ver-ne").forEach(function (n) { n.hidden = ano; });
    if (ano && jm) {
      b.disabled = true; b.textContent = "Ukládám…";
      poslatVerdikt(i, true, "", jm).catch(function () { b.disabled = false; b.textContent = "✓ Ano, schvaluji"; toast("Nepodařilo se uložit. Zkuste to prosím znovu."); });
      return;
    }
    f.hidden = false;
    var pole = f.querySelector(ano ? "input" : "textarea"); if (pole) pole.focus();
  }, true);
  document.addEventListener("submit", function (e) {
    var f = e.target; if (!f || !f.classList || !f.classList.contains("krp-ver-form")) return;
    e.preventDefault();
    var c = f.getAttribute("data-c"), i = polozky.filter(function (x) { return String(x.c) === c; })[0]; if (!i) return;
    var ano = f.getAttribute("data-v") === "ano", chyba = f.querySelector(".krp-chyba"), btn = f.querySelector("[type=submit]");
    var text = f.text.value.trim(), kdo = f.kdo ? f.kdo.value.trim() : (lsGet(LS_JMENO) || "");
    if (!ano && !text) { chyba.textContent = "Napište prosím pár slov, co ještě chybí."; chyba.hidden = false; return f.text.focus(); }
    if (!kdo) { chyba.textContent = "Napište prosím své jméno."; chyba.hidden = false; return f.kdo && f.kdo.focus(); }
    chyba.hidden = true; lsSet(LS_JMENO, kdo); btn.disabled = true; btn.textContent = "Odesílám…";
    poslatVerdikt(i, ano, text, kdo).catch(function (err) {
      btn.disabled = false; btn.textContent = "Odeslat";
      chyba.textContent = err && err.message === "klic" ? "Odkaz už neplatí. Dejte prosím vědět Markovi." : "Nepodařilo se odeslat. Zkuste to prosím znovu, text zůstal vyplněný.";
      chyba.hidden = false;
    });
  }, true);
  function odpovedi() {
    var m = {};
    polozky.forEach(function (i) { var x = RE_ODP.exec(String(i.prvek || "")); if (x) (m[x[1]] = m[x[1]] || []).push(i); });
    return m;
  }
  function otazekText(n) { return n === 1 ? "1 otázku" : n < 5 ? n + " otázky" : n + " otázek"; }
  function otevreneOtazky() {
    var m = odpovedi();
    return polozky.filter(function (i) { return jeOtazka(i) && stavKlic(i.stav) !== "hotovo" && !m[i.c]; });
  }
  function odpForm(q) {
    var id = "krp-odp-" + esc(q.c), jm = lsGet(LS_JMENO);
    return '<form class="krp-odp" data-q="' + esc(q.c) + '" novalidate>' +
      '<label for="' + id + '">Vaše odpověď</label>' +
      '<textarea id="' + id + '" name="text" maxlength="3000" rows="3"></textarea>' +
      (jm ? '<p class="krp-podpis">Podepíšeme: <b>' + esc(jm) + "</b></p>"
        : '<label for="' + id + '-j">Vaše jméno</label><input type="text" id="' + id + '-j" name="kdo" maxlength="80" autocomplete="name">') +
      '<p class="krp-chyba" role="alert" hidden></p>' +
      '<button type="submit" class="krp-odp-poslat">Odeslat odpověď</button></form>';
  }
  function otazkaHtml(q, odp, kde) {
    var jinde = kde === "prehled" || q.stranka !== STRANKA, posledni = odp && odp[odp.length - 1];
    return '<li class="krp-otazka" data-q="' + esc(q.c) + '" id="krp-otazka-' + esc(q.c) + '" tabindex="-1">' +
      '<p class="krp-otazka-text">' + esc(q.text) + "</p>" +
      (jinde ? '<p class="krp-otazka-kde">Týká se stránky <a href="' + esc(q.stranka || "index.html") + "#pripominka-" + esc(q.c) + '">' + esc(nazevStranky(q.stranka, q)) + "</a></p>" : "") +
      (q.poznamka ? '<p class="krp-otazka-kde">' + esc(q.poznamka) + "</p>" : "") +
      (posledni ? '<p class="krp-otazka-odp"><b>✓ Vaše odpověď:</b> ' + esc(posledni.text) + "</p>"
        : stavKlic(q.stav) === "hotovo" ? '<p class="krp-otazka-odp"><b>✓ Vyřízeno</b></p>' : odpForm(q)) +
      "</li>";
  }
  function otazkyHtml(kde) {
    var m = odpovedi(), vse = polozky.filter(jeOtazka).sort(function (a, b) { return (+a.c || 0) - (+b.c || 0); });
    if (!vse.length) return "";
    var otevrene = vse.filter(function (i) { return stavKlic(i.stav) !== "hotovo" && !m[i.c]; });
    var hotove = vse.filter(function (i) { return otevrene.indexOf(i) < 0; });
    var H = kde === "panel" ? "h3" : "h2", id = "krp-otazky-" + kde;
    var zodp = hotove.length ? "<details><summary>Zodpovězené otázky (" + hotove.length + ")</summary><ol>" +
      hotove.map(function (i) { return otazkaHtml(i, m[i.c], kde); }).join("") + "</ol></details>" : "";
    if (!otevrene.length) {
      if (kde === "panel") return "";
      return '<section class="krp-otazky krp-otazky-hotovo" aria-labelledby="' + id + '"><' + H + ' id="' + id + '">✓ Na všechny naše otázky jste odpověděli. Děkujeme.</' + H + ">" + zodp + "</section>";
    }
    return '<section class="krp-otazky" aria-labelledby="' + id + '"><' + H + ' id="' + id + '">Máme na vás ' + otazekText(otevrene.length) + "</" + H + ">" +
      "<p>Odpovězte prosím přímo tady, stačí pár slov.</p><ol>" +
      otevrene.map(function (i) { return otazkaHtml(i, null, kde); }).join("") + "</ol>" + zodp + "</section>";
  }
  /* rozepsané odpovědi nesmí zmizet, když se seznam překreslí (obnovení, návrat do záložky) */
  function prekreslitSOdpovedmi(koren, fn) {
    var drz = {}, ak = document.activeElement, akId = ak && koren.contains(ak) ? ak.id : null, sel = akId && ak.selectionStart != null ? [ak.selectionStart, ak.selectionEnd] : null;
    koren.querySelectorAll("form.krp-odp").forEach(function (f) { drz[f.getAttribute("data-q")] = { t: f.text.value, k: f.kdo ? f.kdo.value : "" }; });
    fn();
    koren.querySelectorAll("form.krp-odp").forEach(function (f) {
      var d = drz[f.getAttribute("data-q")]; if (!d) return;
      f.text.value = d.t; if (f.kdo) f.kdo.value = d.k;
    });
    if (akId) { var n = document.getElementById(akId); if (n) { n.focus({ preventScroll: true }); if (sel && n.setSelectionRange) try { n.setSelectionRange(sel[0], sel[1]); } catch (e) {} } }
  }
  var prekreslitVse = function () {};
  document.addEventListener("submit", function (e) {
    var f = e.target;
    if (!f || !f.classList || !f.classList.contains("krp-odp")) return;
    e.preventDefault();
    var c = f.getAttribute("data-q"), q = polozky.filter(function (i) { return String(i.c) === c; })[0];
    var chyba = f.querySelector(".krp-chyba"), btn = f.querySelector(".krp-odp-poslat");
    var text = f.text.value.trim(), kdo = f.kdo ? f.kdo.value.trim() : (lsGet(LS_JMENO) || "");
    if (!q) return;
    if (!text) { chyba.textContent = "Napište prosím odpověď."; chyba.hidden = false; f.text.focus(); return; }
    if (!kdo) { chyba.textContent = "Napište prosím své jméno, ať víme, od koho odpověď je."; chyba.hidden = false; if (f.kdo) f.kdo.focus(); return; }
    chyba.hidden = true; lsSet(LS_JMENO, kdo);
    btn.disabled = true; btn.textContent = "Odesílám…";
    var g = geoZ(q); g = Object.assign({}, g && typeof g === "object" ? g : { t: "stránka" }); g.s = q.stranka || "index.html"; if (!g.w) g.w = window.innerWidth;
    var data = { stranka: q.stranka || "index.html", prvek: "Odpověď na otázku č. " + c, text: text, kdo: kdo, geo: g, snimek: "", sirka: window.innerWidth, prohlizec: navigator.userAgent.slice(0, 160) };
    ulozit(data).then(function (r) {
      if (!r || !r.ok) throw new Error(r && r.chyba === "klic" ? "klic" : "x");
      pridatMistne(r.c, data);
      toast("Děkujeme, odpověď je odeslaná. Mark ji uvidí.");
      prekreslitVse();
      return nacist().then(function () { prekreslitVse(); });
    }).catch(function (err) {
      btn.disabled = false; btn.textContent = "Odeslat odpověď";
      chyba.textContent = err && err.message === "klic" ? "Odkaz už neplatí. Dejte prosím vědět Markovi." : "Odpověď se nepodařilo odeslat. Zkuste to prosím znovu, text zůstal vyplněný.";
      chyba.hidden = false;
    });
  });
  var toastT = 0;
  function toast(t) {
    var n = document.querySelector(".krp-toast") || el("div", { class: "krp-toast", "data-pripom": "", role: "status" });
    n.textContent = t; if (!n.parentNode) document.body.appendChild(n);
    clearTimeout(toastT); toastT = setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 5000);
  }
  function stavText(i) {
    var k = stavKlic(i.stav);
    if (jeOdpoved(i) || jeVerdikt(i)) return k === "hotovo" ? "✓ Vyřízeno" : "Odesláno";
    if (jeKlientova(i)) {
      var e = stavEf(i);
      if (e === "archiv") { var ds = datumSchvaleni(i); return "✓ Schváleno" + (ds ? " " + datum(ds) : ""); }
      return (STAVY[e].znak ? STAVY[e].znak + " " : "") + STAVY[e].nazev;
    }
    if (k === "hotovo") return "✓ Opraveno" + (i.hotovo ? " " + datum(i.hotovo) : "");
    return (STAVY[k].znak ? STAVY[k].znak + " " : "") + STAVY[k].nazev;
  }

  /* ---------- stránka pripominky.html: přehled všech připomínek (bez tlačítek a kreslení) ---------- */
  var NAZVY = {
    "index.html": "Úvod", "sluzby.html": "Služby", "kategorie.html": "Služba (kategorie)", "produkt.html": "Detail produktu",
    "realizace.html": "Realizace", "stavba.html": "Detail realizace", "postup.html": "Jak to probíhá", "radce.html": "Jak vybrat",
    "clanek.html": "Článek", "showroom.html": "Showroom", "o-nas.html": "O nás", "kontakt.html": "Kontakt", "poptavka.html": "Poptávka",
    "dekujeme.html": "Děkujeme za poptávku", "recenze.html": "Recenze", "videa.html": "Videa", "ke-stazeni.html": "Ke stažení",
    "region.html": "Region", "cookies.html": "Cookies", "ochrana-osobnich-udaju.html": "Ochrana osobních údajů"
  };
  function titulek() { return (document.title || "").replace(/\s*[|–]\s*Karásek.*$/, "").trim().slice(0, 90); }
  function nazevStranky(s, i) {
    s = String(s || "");
    var soubor = s.split(/[?#]/)[0], q = s.indexOf("?") >= 0 ? s.slice(s.indexOf("?") + 1).split("#")[0] : "";
    var n = NAZVY[soubor] || soubor.replace(/\.html$/, "") || "Úvod", g = i && geoZ(i);
    if (q && g && g.n) return g.n; // detail stavby, produktu, článku: název z titulku stránky
    if (q) { try { var id = new URLSearchParams(q).values().next().value; if (id) n += " – " + id.replace(/[-_]+/g, " "); } catch (e) {} }
    return n;
  }
  function geoZ(i) { var g = i.geo; if (typeof g === "string") { try { g = JSON.parse(g); } catch (e) { g = null; } } return g; }
  function zarizeni(i) { var g = geoZ(i); return g && g.w ? " · " + (g.w > 820 ? "na počítači" : "na mobilu") : ""; }

  var prehled = document.getElementById("krp-prehled");
  if (prehled) {
    var filtr = /^#(kontrola|ceka|archiv)$/.test(location.hash) ? location.hash.slice(1) : null, nacitam = false, cas = null;
    var FILTRY = [["kontrola", "Ke schválení"], ["ceka", "Čeká na opravu"], ["archiv", "Schválené (záznam)"]];
    var skupina = function (e) { return e === "kontrola" ? "kontrola" : e === "archiv" ? "archiv" : "ceka"; };
    var vyhovuje = function (i, f) { return skupina(i._ef) === f; };
    var kresliPrehled = function () {
      var mv = verdikty();
      var list = polozky.filter(jeKlientova).sort(function (a, b) { return (+b.c || 0) - (+a.c || 0); });
      list.forEach(function (i) { i._ef = stavEf(i, mv); });
      if (!filtr) filtr = list.some(function (i) { return i._ef === "kontrola"; }) ? "kontrola" : "ceka";
      var html = "";
      if (chybaNacteni) html += '<p class="krp-p-chyba" role="alert">' + esc(chybaNacteni) + ' <button type="button" data-a="obnovit">Zkusit znovu</button></p>';
      if (!CFG.api) html += '<p class="krp-ukazka">Ukázkový režim: vidíte jen připomínky uložené v tomto prohlížeči.</p>';
      html += otazkyHtml("prehled");
      html += chybaNacteni && !list.length ? "" : '<h2 class="krp-p-nadpis">Vaše připomínky</h2><div class="krp-p-hlava"><div class="krp-filtr" role="group" aria-label="Které připomínky ukázat">' +
        FILTRY.map(function (f) {
          var n = list.filter(function (i) { return vyhovuje(i, f[0]); }).length;
          return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filtr === f[0]) + '">' + f[1] + ' <span>' + n + "</span></button>";
        }).join("") + "</div>" +
        '<p class="krp-p-cas">' + (nacitam ? "Načítám…" : cas ? "Aktuální k " + cas.getHours() + ":" + ("0" + cas.getMinutes()).slice(-2) : "") +
        ' <button type="button" data-a="obnovit"' + (nacitam ? " disabled" : "") + ">Obnovit</button></p></div>";
      if (list.length) {
        var hot = list.filter(function (i) { return i._ef === "archiv"; }).length;
        html += '<p class="krp-p-souhrn"><span>Schváleno <b>' + hot + "</b> z <b>" + list.length + "</b></span>" +
          '<span class="krp-p-pruh" aria-hidden="true"><i style="width:' + Math.round(hot / list.length * 100) + '%"></i></span></p>';
      }
      if (filtr === "kontrola" && list.some(function (i) { return i._ef === "kontrola"; }))
        html += '<p class="krp-ver-uvod">Tyto připomínky jsme opravili. Otevřete odkaz, podívejte se a odklikněte <b>✓ Ano, schvaluji</b>. Schválené zmizí ze stránek a zůstanou jen v záznamu.</p>';
      var vyber = list.filter(function (i) { return vyhovuje(i, filtr); });
      if (!vyber.length && !chybaNacteni && cas) {
        html += '<p class="krp-p-prazdne">' + (filtr === "kontrola" && list.length ? "Teď nemáte nic ke schválení." : filtr === "archiv" && list.length ? "Zatím jste nic neschválili." : filtr === "ceka" && list.length ? "Nic nečeká na opravu." :
          "Zatím jste nenapsali žádnou připomínku. Na kterékoli stránce návrhu stačí červené tlačítko „Napsat připomínku“ vlevo dole.") + "</p>";
      }
      html += '<ul class="krp-p-seznam">' + vyber.map(function (i) {
        var e = i._ef, s = STAVY[e], hot = e === "archiv" || e === "kontrola";
        var misto = String(i.prvek || "").replace(/^celá stránka$/, "Připomínka k celé stránce");
        var zmena = hot ? coSeZmenilo(i, mv) : "", vr = e === "vraceno" ? vraceniText(i, mv) : "";
        return '<li class="krp-p-karta krp-p-' + (e === "archiv" ? "hotovo" : e) + '">' +
          '<div class="krp-p-top"><span class="krp-p-box" role="img" aria-label="' + (e === "archiv" ? "Zaškrtnuto: schváleno" : "Nezaškrtnuto") + '">' + (e === "archiv" ? "✓" : "") + "</span>" +
          '<span class="krp-c ' + s.tr + '" aria-label="Připomínka číslo ' + esc(i.c) + '">' + esc(i.c) + "</span>" +
          '<span class="krp-stav ' + s.tr + '">' + esc(stavText(i)) + "</span></div>" +
          '<p class="krp-p-data"><span>Napsáno <b>' + esc(datum(i.datum) || "–") + "</b></span><span>" + (e === "archiv" ? "Schváleno" : "Opraveno") + " <b>" +
          (e === "archiv" ? esc(datum(datumSchvaleni(i, mv)) || "dříve") : e === "kontrola" ? esc(datum(i.hotovo) || "ano") : "zatím ne") + "</b></span></p>" +
          '<p class="krp-p-text">' + esc(i.text) + "</p>" +
          (zmena ? '<p class="krp-odpoved"><b>Co jsme změnili:</b> ' + esc(zmena) + "</p>" : "") +
          (vr ? '<p class="krp-odpoved krp-vraceno-txt"><b>Vrátili jste:</b> ' + esc(vr) + "</p>" : "") +
          (!hot && i.poznamka ? '<p class="krp-odpoved"><b>Odpověď:</b> ' + esc(i.poznamka) + "</p>" : "") +
          (e === "kontrola" ? verdiktHtml(i) : "") +
          '<p class="krp-p-kde"><a href="' + esc(i.stranka || "index.html") + "#pripominka-" + esc(i.c) + '">' + esc(nazevStranky(i.stranka, i)) + " – ukázat na stránce →</a></p>" +
          (misto ? '<p class="krp-p-misto">' + esc(misto) + "</p>" : "") +
          '<p class="krp-meta">' + (i.kdo ? "Napsal(a) " + esc(i.kdo) : "") + zarizeni(i).replace(/^ · /, i.kdo ? " · " : "") + "</p></li>";
      }).join("") + "</ul>";
      var fokus = document.activeElement && prehled.contains(document.activeElement) ? document.activeElement.getAttribute("data-f") || document.activeElement.getAttribute("data-a") : null;
      prekreslitSOdpovedmi(prehled, function () { prehled.innerHTML = html; });
      if (fokus) { var zpet = prehled.querySelector('[data-f="' + fokus + '"],[data-a="' + fokus + '"]'); if (zpet && !zpet.disabled) zpet.focus(); }
    };
    prekreslitVse = kresliPrehled;
    var obnovit = function () {
      if (nacitam) return; nacitam = true; kresliPrehled();
      nacist().then(function () { nacitam = false; if (!chybaNacteni) cas = new Date(); kresliPrehled(); });
    };
    prehled.addEventListener("click", function (e) {
      var b = e.target.closest("button"); if (!b) return;
      if (b.getAttribute("data-a") === "obnovit") return obnovit();
      if (b.hasAttribute("data-f")) {
        filtr = b.getAttribute("data-f");
        try { history.replaceState(history.state, "", location.pathname + location.search + (filtr === "vse" ? "" : "#" + filtr)); } catch (x) {}
        kresliPrehled();
      }
    });
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") obnovit(); });
    obnovit();
    window.KRPripominky = { verze: CFG.verze, ukazka: !CFG.api, prehled: true };
    return;
  }

  /* ---------- styl + kostra ---------- */
  var css = el("link", { rel: "stylesheet", href: "pripominky.css?v=" + CFG.verze, "data-pripom": "" });
  document.head.insertBefore(css, document.head.querySelector("style[data-pripom]"));

  var dok = el("div", { class: "krp-dok", "data-pripom": "" });
  var fab = el("button", { type: "button", class: "krp-fab", "data-pripom": "" }, IK.pero + "<span>Napsat připomínku</span>");
  var fab2 = el("button", { type: "button", class: "krp-fab2", "data-pripom": "", "aria-haspopup": "dialog", "aria-expanded": "false" });
  var fab3 = el("button", { type: "button", class: "krp-fab2 krp-skryt", "data-pripom": "", "aria-pressed": "false" });
  function skryti(on, uloz) {
    document.documentElement.classList.toggle("krp-skryto", on);
    fab3.setAttribute("aria-pressed", on ? "true" : "false");
    fab3.innerHTML = '<span class="krp-dl">' + (on ? "Ukázat komentáře" : "Skrýt komentáře") + '</span><span class="krp-kr">' + (on ? "Ukázat" : "Skrýt") + "</span>";
    if (uloz) { try { localStorage.setItem("kr-pripominky-skryto", on ? "1" : "0"); } catch (e) {} }
  }
  fab3.addEventListener("click", function () { skryti(!document.documentElement.classList.contains("krp-skryto"), true); });
  var skrytoUlozeno = false; try { skrytoUlozeno = localStorage.getItem("kr-pripominky-skryto") === "1"; } catch (e) {}
  skryti(skrytoUlozeno, false);
  var fab4 = el("button", { type: "button", class: "krp-fab2 krp-ma-otazky", "data-pripom": "", hidden: "" });
  dok.appendChild(fab); dok.appendChild(fab2); dok.appendChild(fab4);
  var vrstva = el("div", { class: "krp-vrstva", "data-pripom": "", hidden: "" });
  var panel = el("aside", { class: "krp-panel", "data-pripom": "", role: "dialog", "aria-modal": "false", "aria-labelledby": "krp-titulek", hidden: "" });
  panel.innerHTML =
    '<div class="krp-hlava"><h2 id="krp-titulek" tabindex="-1">Vaše připomínky</h2><button type="button" class="krp-x" data-a="zavrit" aria-label="Zavřít">' + IK.x + "</button></div>" +
    '<div class="krp-taby" role="tablist" aria-label="Filtr připomínek"></div>' +
    '<div class="krp-telo">' +
    '<div class="krp-otazky-misto" aria-live="polite"></div>' +
    '<button type="button" class="krp-hlavni" data-a="misto">' + IK.pero + "<span><b>Napsat připomínku</b><small>" + KLEPNETE + " na místo na stránce a napište, co chcete jinak</small></span></button>" +
    (CFG.api ? "" : '<p class="krp-ukazka">Ukázkový režim: připomínky se zatím ukládají jen v tomto prohlížeči.</p>') +
    '<h3 class="krp-h3">Na této stránce</h3>' +
    '<div aria-live="polite"><ul class="krp-seznam"></ul></div>' +
    '<a class="krp-na-prehled" href="pripominky.html">Všechny připomínky a co je opravené →</a>' +
    "</div>";
  var seznam = panel.querySelector(".krp-seznam"), otazkyMisto = panel.querySelector(".krp-otazky-misto");

  function pripojit() {
    document.body.appendChild(vrstva);
    document.body.appendChild(dok);
    document.body.appendChild(fab3);
    document.body.appendChild(panel);
  }
  /* spodní tlačítka jen když nic jiného není otevřené (na mobilu by zakrývala okénko) */
  function stavDoku() { dok.hidden = !!(rezim || !panel.hidden || (okenko && !okenko.hidden) || (napoveda && !napoveda.hidden)); }

  /* ---------- seznam + značky ---------- */
  function mojePolozky() { return polozky.filter(function (i) { return i.stranka === STRANKA; }); }
  function vykreslitTlacitko() {
    var n = otevreneOtazky().length;
    var mv = verdikty(), nK = mojePolozky().filter(function (i) { return jeKlientova(i) && stavEf(i, mv) === "kontrola"; }).length;
    fab2.innerHTML = IK.seznam + '<span class="krp-dl">' + (nK ? "Ke schválení" : "Moje připomínky") + '</span><span class="krp-kr">' + (nK ? "Schválit" : "Seznam") + "</span>" + (nK ? '<span class="krp-pocet">' + nK + "</span>" : "");
    fab2.setAttribute("aria-label", nK ? "Na této stránce čeká " + nK + " oprav na vaše schválení. Otevřít seznam" : "Moje připomínky");
    fab4.hidden = !(n > 0);
    fab4.innerHTML = '<span class="krp-dl">Otázky na vás</span><span class="krp-kr">Otázky</span><span class="krp-pocet">' + n + "</span>";
    fab4.setAttribute("aria-label", "Máme na vás " + otazekText(n) + ". Otevřít otázky");
  }
  var filtrTab = null, panelRucne = false;
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest(".krp-tab"); if (t && panel.contains(t)) { filtrTab = t.getAttribute("data-tab"); panelRucne = true; vykreslitSeznam(); } });
  function vykreslitSeznam(zvyraznit) {
    var mv = verdikty();
    var vse = mojePolozky().filter(jeKlientova);
    vse.forEach(function (i) { i._ef = stavEf(i, mv); });
    var sk = function (e) { return e === "kontrola" ? "kontrola" : e === "archiv" ? "archiv" : "ceka"; };
    var pocet = function (g) { return vse.filter(function (i) { return sk(i._ef) === g; }).length; };
    if (!filtrTab || (filtrTab === "kontrola" && !pocet("kontrola") && !panelRucne)) filtrTab = pocet("kontrola") ? "kontrola" : "ceka";
    var tabyDef = [["kontrola", "Schválit", pocet("kontrola")], ["ceka", "Čeká", pocet("ceka")], ["archiv", "Schválené", pocet("archiv")]];
    panel.querySelector(".krp-taby").innerHTML = tabyDef.map(function (t) {
      return '<button type="button" role="tab" class="krp-tab' + (t[0] === "kontrola" && t[2] ? " krp-tab-kontrola" : "") + '" data-tab="' + t[0] + '" aria-selected="' + (filtrTab === t[0]) + '">' + t[1] + ' <b>' + t[2] + "</b></button>";
    }).join("");
    var list = vse.filter(function (i) { return sk(i._ef) === filtrTab; });
    list.sort(function (a, b) { return (+b.c || 0) - (+a.c || 0); });
    panel.querySelector(".krp-h3").textContent = "Na této stránce (" + (vse.length - pocet("archiv")) + " otevřených)";
    var html = "";
    if (chybaNacteni) html += '<li class="krp-prazdne">' + esc(chybaNacteni) + "</li>";
    else if (!nacteno) html += '<li class="krp-prazdne">Načítám…</li>';
    else if (!list.length) html += '<li class="krp-prazdne">' + (filtrTab === "kontrola" ? "Na této stránce nemáte nic ke schválení." : filtrTab === "archiv" ? "Zatím tu nic schválené není." : vse.length ? "Na této stránce nic nečeká na opravu." : "K této stránce jste zatím nic nenapsali.") + "</li>";
    else if (filtrTab === "kontrola") html += '<li class="krp-prazdne krp-ver-uvod">Podívejte se na označené místo a odklikněte <b>✓ Ano, schvaluji</b>. Schválené ze stránky zmizí.</li>';
    list.forEach(function (i) {
      var e = i._ef, s = STAVY[e], zmena = e === "kontrola" || e === "archiv" ? coSeZmenilo(i, mv) : "", vr = e === "vraceno" ? vraceniText(i, mv) : "";
      html += '<li class="krp-polozka" data-c="' + esc(i.c) + '" tabindex="0" aria-label="Připomínka ' + esc(i.c) + ", " + esc(stavText(i)) + '">' +
        '<span class="krp-c ' + s.tr + '" aria-hidden="true">' + esc(i.c) + "</span>" +
        '<p class="krp-text">' + esc(i.text) + "</p>" +
        '<p class="krp-meta">' + esc(i.kdo || "") + (i.kdo ? " · " : "") + esc(datum(i.datum)) + zarizeni(i) + "</p>" +
        '<span class="krp-stav ' + s.tr + '">' + esc(stavText(i)) + "</span>" +
        (zmena ? '<p class="krp-odpoved"><b>Co jsme změnili:</b> ' + esc(zmena) + "</p>" : "") +
        (vr ? '<p class="krp-odpoved krp-vraceno-txt"><b>Vrátili jste:</b> ' + esc(vr) + "</p>" : "") +
        (!zmena && i.poznamka ? '<p class="krp-odpoved"><b>Odpověď:</b> ' + esc(i.poznamka) + "</p>" : "") +
        (e === "kontrola" ? verdiktHtml(i) : "") +
        "</li>";
    });
    prekreslitSOdpovedmi(panel, function () {
      otazkyMisto.innerHTML = nacteno && !chybaNacteni ? otazkyHtml("panel") : "";
      seznam.innerHTML = html;
    });
    if (zvyraznit != null) {
      var li = panel.querySelector('[data-c="' + zvyraznit + '"],.krp-otazka[data-q="' + zvyraznit + '"]');
      if (li) { li.classList.add("krp-zvyraznit"); li.scrollIntoView({ block: "nearest" }); }
    }
    vykreslitTlacitko();
  }

  function svgTvar(typ, pts, barva, bez) {
    var b = bboxBodu(pts), pad = 8, X = b.x - pad, Y = b.y - pad, W = b.w + pad * 2, H = b.h + pad * 2;
    var tvar;
    if (typ === "ovál") tvar = '<ellipse cx="' + (b.x - X + b.w / 2) + '" cy="' + (b.y - Y + b.h / 2) + '" rx="' + Math.max(b.w / 2, 2) + '" ry="' + Math.max(b.h / 2, 2) + '"/>';
    else if (typ === "obdélník") tvar = '<rect x="' + (b.x - X) + '" y="' + (b.y - Y) + '" width="' + Math.max(b.w, 2) + '" height="' + Math.max(b.h, 2) + '" rx="6"/>';
    else tvar = '<polyline points="' + pts.map(function (p) { return (p[0] - X).toFixed(1) + "," + (p[1] - Y).toFixed(1); }).join(" ") + '"/>';
    var s = el("div", { class: "krp-tvar-svg", "data-pripom": "" });
    s.style.cssText = "left:" + X + "px;top:" + Y + "px;width:" + W + "px;height:" + H + "px";
    s.innerHTML = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-hidden="true" style="overflow:visible">' +
      '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="rgba(255,255,255,.9)" stroke-width="8">' + tvar + '</g><g stroke="' + barva + '" stroke-width="4"' + (bez ? ' stroke-dasharray="10 8"' : "") + ">" + tvar + "</g></g></svg>";
    return { uzel: s, bbox: b };
  }
  function pinUzel(x, y, barva, cislo, label) {
    var p = el("button", { type: "button", class: "krp-pin", "data-pripom": "", "aria-label": label || "Nová připomínka" });
    p.style.left = x + "px"; p.style.top = y + "px";
    p.innerHTML = ikona('<path d="M17 1C8.2 1 1.5 7.6 1.5 16c0 9.8 13.2 23 14.6 24.4.5.5 1.3.5 1.8 0C19.3 39 32.5 25.8 32.5 16 32.5 7.6 25.8 1 17 1z" fill="' + barva + '" stroke="#fff" stroke-width="2"/>', "0 0 34 42") + (cislo != null ? "<b>" + esc(cislo) + "</b>" : "");
    return p;
  }
  function omezit(x, y, w) {
    var de = document.documentElement, maxX = Math.max(de.clientWidth - (w || 0), 0);
    return [Math.min(Math.max(x, 0), maxX), Math.max(y, 0)];
  }
  function znacka(i) { var k = jeKlientova(i) ? stavEf(i) : stavKlic(i.stav); return (k === "hotovo" || k === "kontrola" ? "✓" : jeOtazka(i) ? "?" : "") + i.c; }
  function popisek(uzel, i, s, x) { // štítek vedle značky: stav + začátek textu (celý text je v seznamu)
    var t = String(i.text || "").replace(/\s+/g, " ").trim(), k = jeKlientova(i) ? stavEf(i) : stavKlic(i.stav);
    if (t.length > 70) t = t.slice(0, 68).replace(/\s+\S*$/, "") + "…";
    var sp = el("span", { class: "krp-popisek" + (k === "hotovo" ? " krp-popisek-hotovo" : ""), "aria-hidden": "true" });
    sp.innerHTML = '<i style="color:' + s.barva + '">' + esc(jeOtazka(i) && k !== "hotovo" ? "Otázka pro vás:" : k === "kontrola" ? "Opraveno – zkontrolujte:" : stavText(i)) + "</i> " + esc(t);
    if (x > document.documentElement.clientWidth - (window.innerWidth > 820 ? 250 : 175)) uzel.classList.add("krp-vlevo");
    uzel.appendChild(sp);
  }
  var koncept = null; // rozdělaná značka (červená)
  var zapnuto = false; // značky na stránce jsou vidět, jakmile se připomínky načtou
  function vykreslitZnacky() {
    vrstva.innerHTML = "";
    if (!zapnuto) return;
    vrstva.hidden = false;
    var mv = verdikty();
    mojePolozky().forEach(function (i) {
      var g = geoZ(i);
      if (!g || !g.t || g.t === "stránka") return;
      if (jeOdpoved(i) || jeVerdikt(i)) return; // odpověď sedí na místě otázky, značku má otázka
      var ef = jeKlientova(i) ? stavEf(i, mv) : stavKlic(i.stav);
      if (ef === "archiv") return; // schválené na stránce nepřekáží, zůstávají jen v záznamu
      if (ef === "hotovo" && jeOtazka(i)) return; // vyřízená otázka taky ne
      var pts = rozkodovat(g); if (!pts || !pts.length) return;
      var s = STAVY[ef] || STAVY[stavKlic(i.stav)], label = "Připomínka " + i.c + " (" + stavText(i) + "): " + String(i.text || "").slice(0, 80);
      if (g.t === "pin") {
        var q = omezit(pts[0][0], pts[0][1]);
        var p = pinUzel(q[0], q[1], s.barva, znacka(i), label); p.dataset.c = i.c; p.id = "krp-z-" + i.c;
        popisek(p, i, s, q[0]);
        vrstva.appendChild(p);
      } else {
        var t = svgTvar(g.t, pts, s.barva);
        vrstva.appendChild(t.uzel);
        var cx = g.t === "čára" ? pts[0][0] : t.bbox.x, cy = g.t === "čára" ? pts[0][1] : t.bbox.y;
        var q2 = omezit(cx, cy, 15);
        var n = el("button", { type: "button", class: "krp-cislo " + s.tr, "data-pripom": "", "aria-label": label, id: "krp-z-" + i.c }, esc(znacka(i)));
        n.dataset.c = i.c; n.style.left = q2[0] + "px"; n.style.top = q2[1] + "px"; n.style.background = s.barva;
        popisek(n, i, s, q2[0]);
        vrstva.appendChild(n);
      }
    });
    if (koncept) {
      var cp = koncept.typ === "pin" || koncept.typ === "stránka" ? null : svgTvar(koncept.typ, koncept.pts, CERVENA, true);
      if (cp) vrstva.appendChild(cp.uzel);
      else if (koncept.typ === "pin") vrstva.appendChild(pinUzel(koncept.pts[0][0], koncept.pts[0][1], CERVENA, "+"));
    }
  }
  var rafPrekresl = 0;
  function prekreslitPozdeji() { if (!zapnuto || rafPrekresl) return; rafPrekresl = requestAnimationFrame(function () { rafPrekresl = 0; vykreslitZnacky(); }); }
  prekreslitVse = function () { vykreslitSeznam(); vykreslitZnacky(); };

  /* ---------- panel (seznam) ---------- */
  function otevritPanel(zvyraznit) {
    panel.hidden = false; fab2.setAttribute("aria-expanded", "true"); stavDoku();
    vykreslitSeznam(zvyraznit); vykreslitZnacky();
    if (zvyraznit == null) panel.querySelector("#krp-titulek").focus({ preventScroll: true });
    nacist().then(function () { vykreslitSeznam(zvyraznit); vykreslitZnacky(); });
  }
  function zavritPanel() {
    panel.hidden = true; fab2.setAttribute("aria-expanded", "false"); stavDoku();
    fab2.focus();
  }
  function ukazNaStrance(c) {
    var z = document.getElementById("krp-z-" + c);
    if (!z) return;
    var r = z.getBoundingClientRect();
    window.scrollTo({ top: Math.max(r.top + sy() - window.innerHeight * 0.35, 0), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    z.classList.remove("krp-blik"); void z.offsetWidth; z.classList.add("krp-blik");
  }

  panel.addEventListener("click", function (e) {
    if (e.target.closest("form,details,a")) return; // odpověď na otázku, rozbalení, odkaz
    var t = e.target.closest("[data-a],.krp-polozka");
    if (!t) return;
    var a = t.getAttribute("data-a");
    if (a === "zavrit") return zavritPanel();
    if (a === "misto") { panel.hidden = true; fab2.setAttribute("aria-expanded", "false"); return zacit(); }
    if (t.classList.contains("krp-polozka")) {
      var c = t.getAttribute("data-c");
      panel.querySelectorAll(".krp-zvyraznit").forEach(function (n) { n.classList.remove("krp-zvyraznit"); });
      t.classList.add("krp-zvyraznit");
      if (matchMedia("(max-width:820px)").matches && document.getElementById("krp-z-" + c)) { panel.hidden = true; stavDoku(); fab2.focus(); }
      ukazNaStrance(c);
    }
  });
  panel.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("krp-polozka")) { e.preventDefault(); e.target.click(); }
  });
  vrstva.addEventListener("click", function (e) {
    var t = e.target.closest("[data-c]"); if (!t) return;
    var c = t.dataset.c, i = polozky.filter(function (x) { return String(x.c) === c; })[0];
    otevritPanel(c);
    var cil = panel.querySelector(i && jeOtazka(i) ? '.krp-otazka[data-q="' + c + '"]' : '.krp-polozka[data-c="' + c + '"]');
    if (cil) cil.focus({ preventScroll: true });
  });
  fab.addEventListener("click", zacit);
  fab2.addEventListener("click", function () { otevritPanel(); });
  fab4.addEventListener("click", function () { otevritPanel(); });

  /* ---------- první otevření: krátká nápověda ---------- */
  var napoveda = null;
  function zacit() {
    if (lsGet(LS_NAPOVEDA)) return zapnoutRezim();
    if (!napoveda) {
      napoveda = el("div", { class: "krp-dlg krp-napoveda", "data-pripom": "", role: "dialog", "aria-modal": "true", "aria-labelledby": "krp-nap-t", hidden: "" });
      document.body.appendChild(napoveda);
      napoveda.addEventListener("click", function (e) {
        var a = e.target.closest("[data-a]"); if (!a) return;
        napoveda.hidden = true;
        if (a.getAttribute("data-a") === "zacit") { lsSet(LS_NAPOVEDA, "1"); zapnoutRezim(); }
        else { stavDoku(); fab.focus(); }
      });
    }
    var n = otevreneOtazky().length;
    napoveda.innerHTML = '<h2 id="krp-nap-t">Jak napsat připomínku</h2><ol>' +
      "<li>" + KLEPNETE + " na místo na stránce, které chcete změnit.</li>" +
      "<li>Napište, co chcete jinak, a odešlete.</li>" +
      "<li>Mark ji opraví a označí. Vy pak jen kliknete „✓ Ano, schvaluji“, nebo ji vrátíte.</li></ol>" +
      (n ? '<p class="krp-nap-otazky">Máme na vás také ' + otazekText(n) + ". Najdete je pod modrým tlačítkem „Otázky“.</p>" : "") +
      '<div class="krp-tlac"><button type="button" class="krp-odeslat" data-a="zacit">Rozumím, začít</button><button type="button" class="krp-storno" data-a="zavrit">Zavřít</button></div>';
    napoveda.hidden = false; stavDoku();
    napoveda.querySelector('[data-a="zacit"]').focus();
  }

  /* ---------- režim „klepněte na místo“ ---------- */
  var rezim = null, kruh = false, chytac = null, lista = null, obrys = null, tah = null;
  function zapnoutRezim() {
    if (rezim) return;
    rezim = "misto"; kruh = !DOTYK; panel.hidden = true; koncept = null; vykreslitZnacky();
    lista = el("div", { class: "krp-lista", "data-pripom": "", role: "status" });
    lista.innerHTML = "<p><b>" + KLEPNETE + " na místo,</b> ke kterému chcete něco napsat." +
      "<small>" + (DOTYK ? "Stránkou můžete normálně posouvat." : "Větší oblast můžete zakroužkovat: držte tlačítko myši a táhněte.") + "</small></p>" +
      '<div class="krp-lista-b"><button type="button" data-a="bez">Celá stránka</button>' +
      (DOTYK ? '<button type="button" data-a="kruh" aria-pressed="false">Zakroužkovat</button>' : "") +
      '<button type="button" class="krp-zrusit">Zrušit</button></div>';
    chytac = el("div", { class: "krp-chytac" + (DOTYK ? " krp-spendlik" : ""), "data-pripom": "", "aria-hidden": "true" });
    chytac.innerHTML = '<svg aria-hidden="true"></svg>';
    obrys = el("div", { class: "krp-obrys", "data-pripom": "" });
    document.body.appendChild(chytac); document.body.appendChild(obrys); document.body.appendChild(lista);
    lista.querySelector(".krp-zrusit").addEventListener("click", function () { vypnoutRezim(); fab.focus(); });
    lista.querySelector('[data-a="bez"]').addEventListener("click", function () {
      vypnoutRezim(); koncept = { typ: "stránka", pts: [], kotva: document.body }; otevritOkenko();
    });
    var bk = lista.querySelector('[data-a="kruh"]');
    if (bk) bk.addEventListener("click", function () {
      kruh = !kruh; bk.setAttribute("aria-pressed", kruh);
      chytac.classList.toggle("krp-spendlik", !kruh); // špendlík = vrstva je průchozí, stránka se posouvá i klepe normálně
      lista.querySelector("small").textContent = kruh ? "Přejeďte prstem kolem místa. Posouvat se teď nedá." : "Stránkou můžete normálně posouvat.";
    });
    document.addEventListener("click", klepnuti, true); // dotyk: klepnutí zachytí až samotný click, vrstva nad stránkou nic neblokuje
    chytac.addEventListener("pointerdown", dolu);
    chytac.addEventListener("pointermove", pohyb);
    chytac.addEventListener("pointerup", nahoru);
    chytac.addEventListener("pointercancel", function () { tah = null; if (chytac) chytac.querySelector("svg").innerHTML = ""; });
    stavDoku();
    lista.querySelector(".krp-zrusit").focus({ preventScroll: true });
  }
  function vypnoutRezim() {
    document.removeEventListener("click", klepnuti, true);
    [chytac, lista, obrys].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    chytac = lista = obrys = null; rezim = null; tah = null;
    stavDoku();
  }
  function klepnuti(e) {
    if (rezim !== "misto" || kruh || !e.detail || nase(e.target)) return;
    e.preventDefault(); e.stopPropagation(); if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    hotovyTvar("pin", [[e.clientX + sx(), e.clientY + sy()]], prvekNa(e.clientX, e.clientY));
  }
  function dolu(e) {
    if (!kruh && e.pointerType !== "mouse") return; // prst mimo kreslení: nic nezachytávat, nic neblokovat
    if (e.button !== undefined && e.button !== 0) return;
    tah = { id: e.pointerId, body: [[e.clientX, e.clientY]], start: [e.clientX, e.clientY], posun: false };
    if (kruh) { e.preventDefault(); try { chytac.setPointerCapture(e.pointerId); } catch (x) {} }
  }
  function pohyb(e) {
    if (e.pointerType === "mouse" && !(tah && tah.posun)) {
      chytac.style.pointerEvents = "none"; var n = prvekNa(e.clientX, e.clientY); chytac.style.pointerEvents = "";
      if (n && n !== document.body) { var r = n.getBoundingClientRect(); obrys.style.cssText = "display:block;left:" + (r.left - 3) + "px;top:" + (r.top - 3) + "px;width:" + (r.width + 6) + "px;height:" + (r.height + 6) + "px"; }
      else obrys.style.display = "none";
    }
    if (!tah || e.pointerId !== tah.id) return;
    if (Math.abs(e.clientX - tah.start[0]) + Math.abs(e.clientY - tah.start[1]) > 8) tah.posun = true;
    if (!tah.posun || !kruh) return;
    if (obrys) obrys.style.display = "none";
    var svg = chytac.querySelector("svg"), b = bboxBodu([tah.start, [e.clientX, e.clientY]]);
    var s = '<ellipse cx="' + (b.x + b.w / 2) + '" cy="' + (b.y + b.h / 2) + '" rx="' + b.w / 2 + '" ry="' + b.h / 2 + '"/>';
    svg.innerHTML = '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="rgba(255,255,255,.9)" stroke-width="8">' + s + '</g><g stroke="' + CERVENA + '" stroke-width="4">' + s + "</g></g>";
  }
  function nahoru(e) {
    if (!tah || e.pointerId !== tah.id) return;
    var t = tah; tah = null;
    var X = sx(), Y = sy();
    var bb = bboxBodu([t.start, [e.clientX, e.clientY]]);
    if (!kruh && t.posun) return; // posouvání stránky prstem, ne klepnutí
    if (!t.posun || (bb.w < 16 && bb.h < 16)) { // klepnutí = špendlík
      chytac.style.pointerEvents = "none"; var n = prvekNa(e.clientX, e.clientY); chytac.style.pointerEvents = "";
      return hotovyTvar("pin", [[e.clientX + X, e.clientY + Y]], n);
    }
    var doc = [t.start, [e.clientX, e.clientY]].map(function (p) { return [p[0] + X, p[1] + Y]; });
    hotovyTvar("ovál", doc, kotvaPro(bboxBodu(doc)));
  }
  /* klik, který prohlížeč pošle po puštění tlačítka, nesmí doputovat na stránku (otevřel by např. poptávku) */
  function blokovatKlik() {
    function stop(e) { if (nase(e.target) && e.target.closest(".krp-dlg,.krp-panel")) return; e.preventDefault(); e.stopPropagation(); }
    window.addEventListener("click", stop, true);
    setTimeout(function () { window.removeEventListener("click", stop, true); }, 400);
  }
  function hotovyTvar(typ, ptsDoc, kotva) {
    blokovatKlik();
    vypnoutRezim();
    var bb = bboxBodu(ptsDoc), stred = typ === "pin" ? kotva : prvekNa(bb.x + bb.w / 2 - sx(), bb.y + bb.h / 2 - sy());
    var vyzn = stred && stred.closest ? stred.closest("a,button,figure,li,h1,h2,h3,h4,p,img,video,iframe,label,input,textarea,select") : null;
    var cil = vyzn || stred || kotva;
    // tvar kotvíme k prvku uprostřed (karta, fotka): na jiné šířce okna pak sedí na tom samém prvku
    if (typ !== "pin" && cil && cil !== document.body && cil.getBoundingClientRect().width > 0) kotva = cil;
    koncept = { typ: typ, pts: ptsDoc, kotva: kotva, cil: cil };
    vykreslitZnacky();
    otevritOkenko();
  }
  /* klávesnice: v režimu Tab vybere prvek stránky, Enter ho označí; Escape vždy o krok zpět */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (napoveda && !napoveda.hidden) { e.preventDefault(); napoveda.hidden = true; stavDoku(); return fab.focus(); }
      if (okenko && !okenko.hidden) { e.preventDefault(); return zrusitOkenko(); }
      if (rezim) { e.preventDefault(); vypnoutRezim(); return fab.focus(); }
      if (!panel.hidden) { e.preventDefault(); return zavritPanel(); }
    }
    if (rezim === "misto" && e.key === "Enter") {
      var n = document.activeElement;
      if (n && n !== document.body && !nase(n)) {
        e.preventDefault(); e.stopPropagation();
        var r = n.getBoundingClientRect();
        hotovyTvar("pin", [[r.left + r.width / 2 + sx(), r.top + Math.min(r.height / 2, 40) + sy()]], n);
      }
    }
  }, true);

  /* ---------- okénko „Co tady chcete jinak?“ ---------- */
  var okenko = null, snimekSlib = null, posledniC = null;
  function viditelne(root) { return Array.prototype.filter.call(root.querySelectorAll("textarea,input,button"), function (n) { return n.offsetParent !== null && !n.disabled; }); }
  function otevritOkenko() {
    if (!okenko) {
      okenko = el("div", { class: "krp-dlg", "data-pripom": "", role: "dialog", "aria-modal": "true", "aria-labelledby": "krp-dlg-t", hidden: "" });
      okenko.innerHTML =
        '<form novalidate><h2 id="krp-dlg-t">Co tady chcete jinak?</h2><p class="krp-kde"></p>' +
        '<div class="krp-pole"><label for="krp-text">Vaše připomínka</label><textarea id="krp-text" name="text" maxlength="3000" required placeholder="Např. Tady bych dal jinou fotku, tahle je moc tmavá."></textarea></div>' +
        '<div class="krp-pole krp-pole-jmeno"><label for="krp-jmeno">Vaše jméno</label><input type="text" id="krp-jmeno" name="kdo" maxlength="80" autocomplete="name"><small>Zeptáme se jen poprvé.</small></div>' +
        '<p class="krp-podpis" hidden>Podepíšeme: <b></b> <button type="button" data-a="jmeno">Změnit jméno</button></p>' +
        '<p class="krp-chyba" role="alert" hidden></p>' +
        '<div class="krp-tlac"><button type="submit" class="krp-odeslat">Odeslat</button><button type="button" class="krp-storno">Zrušit</button></div></form>' +
        '<div class="krp-diky" hidden tabindex="-1"><span class="krp-ok" aria-hidden="true">✓</span><h2 class="krp-diky-t">Děkujeme, připomínka je odeslaná.</h2>' +
        "<p>Mark ji uvidí a pustí se do ní. Až bude opravená, najdete ji v záložce „Ke schválení“.</p>" +
        '<div class="krp-tlac"><button type="button" class="krp-odeslat" data-a="dalsi">Napsat další</button><button type="button" class="krp-storno" data-a="hotovo">Zavřít</button></div></div>';
      document.body.appendChild(okenko);
      okenko.querySelector(".krp-storno").addEventListener("click", zrusitOkenko);
      okenko.querySelector("form").addEventListener("submit", odeslat);
      okenko.querySelector('[data-a="jmeno"]').addEventListener("click", function () {
        okenko.querySelector(".krp-podpis").hidden = true; okenko.querySelector(".krp-pole-jmeno").hidden = false;
        var j = okenko.querySelector("#krp-jmeno"); j.value = lsGet(LS_JMENO) || ""; j.focus(); j.select();
      });
      okenko.querySelector('[data-a="dalsi"]').addEventListener("click", function () { okenko.hidden = true; zapnoutRezim(); });
      okenko.querySelector('[data-a="hotovo"]').addEventListener("click", function () {
        okenko.hidden = true; stavDoku(); fab.focus({ preventScroll: true });
        var z = posledniC != null && document.getElementById("krp-z-" + posledniC);
        if (z) { z.classList.remove("krp-blik"); void z.offsetWidth; z.classList.add("krp-blik"); }
      });
      okenko.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var f = viditelne(okenko), first = f[0], last = f[f.length - 1];
        if (!first) return;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }
    var f = okenko.querySelector("form"), jm = lsGet(LS_JMENO) || "";
    f.reset(); f.hidden = false; okenko.querySelector(".krp-diky").hidden = true;
    f.kdo.value = jm;
    okenko.querySelector(".krp-pole-jmeno").hidden = !!jm;
    okenko.querySelector(".krp-podpis").hidden = !jm;
    okenko.querySelector(".krp-podpis b").textContent = jm;
    var chyba = okenko.querySelector(".krp-chyba"); chyba.hidden = true;
    var bezTvaru = koncept.typ === "stránka";
    okenko.querySelector("#krp-dlg-t").textContent = bezTvaru ? "Připomínka k celé stránce" : "Co tady chcete jinak?";
    okenko.querySelector(".krp-kde").textContent = bezTvaru ? "Napište, co chcete na této stránce jinak." : "Označeno: " + popis(koncept.cil);
    var odes = okenko.querySelector(".krp-odeslat"); odes.disabled = false; odes.textContent = "Odeslat";
    okenko.hidden = false; stavDoku();
    if (!bezTvaru) odkrytZnacku(koncept.pts);
    f.text.focus({ preventScroll: true });
    snimekSlib = null;
    if (!bezTvaru) { var k = koncept; setTimeout(function () { if (koncept === k) snimekSlib = porizSnimek(k.typ, k.pts); }, 60); }
  }
  /* na mobilu okénko zabere spodek obrazovky → posunout stránku, aby značka zůstala vidět nad ním */
  function odkrytZnacku(pts) {
    var o = okenko.getBoundingClientRect(), volno = window.innerHeight - o.height;
    var b = bboxBodu(pts), top = b.y - sy(), bottom = top + b.h + (koncept.typ === "pin" ? 0 : 8);
    if (koncept.typ === "pin") top -= 44;
    var left = b.x - sx(), right = left + b.w;
    if (top >= 70 && (right < o.left - 8 || left > o.right + 8 || bottom < o.top - 8)) return; // okénko značku nezakrývá
    if (top >= 70 && bottom <= volno - 12) return;
    var cil = b.y + b.h / 2 - Math.max(volno / 2, 90);
    var de = document.documentElement, puv = de.style.scrollBehavior;
    de.style.scrollBehavior = "auto"; // web má plynulé posouvání; snímek potřebuje hotovou polohu hned
    window.scrollTo(0, Math.max(cil, 0));
    de.style.scrollBehavior = puv;
  }
  function zrusitOkenko() {
    okenko.hidden = true; koncept = null; snimekSlib = null; vykreslitZnacky(); stavDoku();
    fab.focus({ preventScroll: true });
  }
  function odeslat(e) {
    e.preventDefault();
    var f = e.target, chyba = okenko.querySelector(".krp-chyba"), odes = okenko.querySelector(".krp-odeslat");
    var text = f.text.value.trim(), kdo = (okenko.querySelector(".krp-pole-jmeno").hidden ? lsGet(LS_JMENO) || "" : f.kdo.value).trim();
    if (!text) { chyba.textContent = "Napište prosím, co chcete jinak."; chyba.hidden = false; f.text.focus(); return; }
    if (!kdo) {
      okenko.querySelector(".krp-pole-jmeno").hidden = false; okenko.querySelector(".krp-podpis").hidden = true;
      chyba.textContent = "Napište prosím své jméno, ať víme, od koho připomínka je."; chyba.hidden = false; f.kdo.focus(); return;
    }
    chyba.hidden = true; lsSet(LS_JMENO, kdo);
    odes.disabled = true; odes.textContent = "Odesílám…";
    var k = koncept;
    var geo = k.typ === "stránka" ? { t: "stránka", w: window.innerWidth, n: titulek() } : zakodovat(k.typ, k.pts, k.kotva);
    geo.s = STRANKA; // záloha: sloupec Stránka v tabulce může obsahovat odkaz/vzorec místo názvu souboru
    var data = { stranka: STRANKA, prvek: k.typ === "stránka" ? "celá stránka" : ({ pin: "Špendlík", "ovál": "Zakroužkováno", "obdélník": "Označená oblast", "čára": "Čára" }[k.typ] || k.typ) + ": " + popis(k.cil), text: text, kdo: kdo, geo: geo };
    data.geo.u = novyId();
    var snimek = snimekSlib || Promise.resolve(null), plna = null;
    function diky(t) {
      koncept = null; snimekSlib = null;
      f.hidden = true;
      var d = okenko.querySelector(".krp-diky");
      d.querySelector(".krp-diky-t").textContent = t;
      d.hidden = false; d.focus({ preventScroll: true });
    }
    snimek.then(function (s) {
      plna = Object.assign({ snimek: s || "", sirka: window.innerWidth, prohlizec: navigator.userAgent.slice(0, 160) }, data);
      return ulozit(plna);
    }).then(function (r) {
      if (!r || !r.ok) throw new Error(r && r.chyba === "klic" ? "klic" : "x");
      posledniC = r.c;
      diky("Děkujeme, připomínka č. " + r.c + " je odeslaná.");
      try { // vykreslení už nesmí hlásit „nepodařilo se odeslat“ – připomínka je uložená
        pridatMistne(r.c, data); vykreslitSeznam(); vykreslitZnacky();
        var z = document.getElementById("krp-z-" + r.c); if (z) z.classList.add("krp-blik");
      } catch (x) {}
      nacist().then(function () { try { vykreslitSeznam(); vykreslitZnacky(); } catch (x) {} });
    }, function (err) {
      odes.disabled = false; odes.textContent = "Odeslat";
      if (err && err.message === "klic") {
        chyba.textContent = "Odkaz už neplatí, připomínka se neuložila. Dejte prosím vědět Markovi."; chyba.hidden = false; return;
      }
      doFronty(plna || data);
      diky("Spojení s tabulkou teď vypadlo, ale připomínku jsme si uložili v tomto prohlížeči. Odešle se sama, jakmile to půjde – nemusíte nic dělat ani psát znovu.");
      try { vykreslitZnacky(); stavDoku(); } catch (x) {}
      setTimeout(odeslatFrontu, 20000);
    });
  }

  /* ---------- start ---------- */
  function start() {
    pripojit();
    vykreslitTlacitko();
    var hash = /^#pripominka-(\d+)$/.exec(location.hash);
    /* odkaz z přehledu nebo z tabulky: otevřít seznam a ukázat značku (na mobilu seznam zajede, jinak by značku zakryl) */
    function ukazPripominku(c) {
      otevritPanel(c);
      if (matchMedia("(max-width:820px)").matches && document.getElementById("krp-z-" + c)) { panel.hidden = true; stavDoku(); }
      setTimeout(function () { ukazNaStrance(c); }, 400);
    }
    nacist().then(function () {
      zapnuto = true;
      vykreslitSeznam(); vykreslitZnacky();
      if (hash) ukazPripominku(hash[1]);
      odeslatFrontu();
    });
    window.addEventListener("online", function () { odeslatFrontu(); });
    setInterval(function () { if (fronta().length) odeslatFrontu(); }, 90000);
    window.addEventListener("hashchange", function () { // odkaz #pripominka-N v rámci téže stránky
      var h = /^#pripominka-(\d+)$/.exec(location.hash);
      if (h) nacist().then(function () { ukazPripominku(h[1]); });
    });
    document.addEventListener("visibilitychange", function () { // návrat do záložky: Mark mezitím mohl něco opravit
      if (document.visibilityState === "visible" && zapnuto) nacist().then(function () { vykreslitSeznam(); vykreslitZnacky(); odeslatFrontu(); });
    });
    window.addEventListener("resize", prekreslitPozdeji);
    window.addEventListener("load", prekreslitPozdeji);
    if (window.ResizeObserver) new ResizeObserver(prekreslitPozdeji).observe(document.body);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.KRPripominky = { verze: CFG.verze, ukazka: !CFG.api, stranka: STRANKA };
})();
