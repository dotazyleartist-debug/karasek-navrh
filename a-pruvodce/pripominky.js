/* Vrstva připomínek k návrhu webu Karásek (jen prototyp na GitHub Pages, do WordPressu nepatří).
   Tlačítko „Poznámky“ je vidět na každé stránce návrhu; klíč (CFG.klic) posílá skript sám a chrání jen zápis do tabulky.
   ?pripominky=vypnout tlačítko v tomto prohlížeči schová, ?pripominky=zapnout vrátí. Bez CFG.api běží ukázkový režim (ukládá jen do tohoto prohlížeče).
   Úložiště: Google tabulka + Apps Script (05-realizace/2026-12-01-pripominky/Code.gs). Cizí logiku webu nemění. */
(function () {
  "use strict";
  var CFG = {
    api: "https://script.google.com/macros/s/AKfycbw3NcRRKRpVHUs3v_VdGVikEipfzWhBU98VKBqE0mPO9jiULmBUIemxmjDMvOuNzoe48Q/exec", // URL webové aplikace Apps Script (…/exec); prázdné = ukázkový režim
    klic: "l97xh1ubvlqg", // musí sedět s KLIC v Code.gs; posílá se sám, nikdo ho nemusí znát
    snimekLib: "https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js",
    verze: "20261201g"
  };
  /* jen pro místní test: napodobený Apps Script na 127.0.0.1 (na Pages se nikdy nepoužije) */
  try { var apiTest = localStorage.getItem("kr-pripominky-api"); if (apiTest && /^http:\/\/127\.0\.0\.1:\d+\//.test(apiTest) && /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) CFG.api = apiTest; } catch (e) {}
  var LS_KLIC = "kr-pripominky-klic", LS_JMENO = "kr-pripominky-jmeno", LS_UKAZKA = "kr-pripominky-ukazka";
  var STAVY = {
    nove: { nazev: "Nové", znak: "☐", tr: "krp-s-nove", barva: "#4f5a63" },
    rozp: { nazev: "Rozpracováno", znak: "⏳", tr: "krp-s-rozp", barva: "#d97706" },
    hotovo: { nazev: "Hotovo", znak: "✓", tr: "krp-s-hotovo", barva: "#15803d" },
    dotaz: { nazev: "Dotaz", znak: "?", tr: "krp-s-dotaz", barva: "#2563eb" }
  };
  var CERVENA = "#D22630";

  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) {} }

  /* klíč z URL → prohlížeč; parametr z adresy uklidíme, ostatní parametry (id stavby…) zůstanou */
  /* tlačítko je vidět vždy; klíč z konfigurace jen chrání zápis. ?pripominky=vypnout ho v tomto prohlížeči schová, ?pripominky=zapnout vrátí */
  var klic = lsGet(LS_KLIC);
  if (klic === "-") klic = null; else if (!klic) klic = CFG.klic;
  var qs = new URLSearchParams(location.search);
  if (qs.has("pripominky")) {
    var v = (qs.get("pripominky") || "").trim();
    if (v === "vypnout") { lsSet(LS_KLIC, "-"); klic = null; }
    else if (!v || v === "zapnout") { lsSet(LS_KLIC, null); klic = CFG.klic; }
    else { lsSet(LS_KLIC, v); klic = v; }
    qs.delete("pripominky");
    var zbytek = qs.toString();
    try { history.replaceState(history.state, "", location.pathname + (zbytek ? "?" + zbytek : "") + location.hash); } catch (e) {}
  }
  if (!klic) {
    var bezKlice = document.getElementById("krp-prehled");
    if (bezKlice) bezKlice.innerHTML = '<p class="krp-prazdne">Poznámky jsou v tomto prohlížeči vypnuté. Zapnete je odkazem s ?pripominky=zapnout na konci adresy.</p>';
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
    pero: ikona('<path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/>'),
    pin: ikona('<path fill="currentColor" d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>'),
    kruh: ikona('<ellipse cx="12" cy="12" rx="9.5" ry="7" fill="none" stroke="currentColor" stroke-width="2.4"/>'),
    cara: ikona('<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M3 17c3-6 5 2 8-3s4-7 10-8"/>'),
    x: ikona('<path d="M1.5 1.5l7 7M8.5 1.5l-7 7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>', "0 0 10 10")
  };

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
        if (!d || !d.ok) throw new Error(d && d.chyba === "klic" ? "Poznámky teď nejdou uložit (neplatný klíč). Dejte prosím vědět Markovi." : "Poznámky se nepodařilo načíst.");
        polozky = (d.items || []).map(function (i) { // „#ERROR!“ apod. v buňce → stránka ze zálohy v geo
          var g = geoZ(i);
          if (!/^[\w\-%]+\.html/.test(String(i.stranka || "")) && g && g.s) i.stranka = g.s;
          return i;
        });
        nacteno = true; chybaNacteni = ""; return polozky;
      })
      .catch(function (e) { chybaNacteni = e && e.message && e.message.indexOf("Odkaz") === 0 ? e.message : "Poznámky se teď nepodařilo načíst. Zkuste to prosím za chvíli."; nacteno = true; return polozky; });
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
    return fetch(CFG.api, {
      method: "POST", credentials: "omit",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(Object.assign({ k: klic, akce: "pridat" }, data))
    }).then(function (r) { return r.json(); });
  }

  /* ---------- snímek výřezu (volitelný) ---------- */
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

  /* ---------- stránka pripominky.html: přehled všech poznámek (bez tlačítka a kreslení) ---------- */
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
  var prehled = document.getElementById("krp-prehled");
  if (prehled) {
    var filtr = /^#(ceka|hotovo)$/.test(location.hash) ? location.hash.slice(1) : "vse", nacitam = false, cas = null;
    var FILTRY = [["vse", "Vše"], ["ceka", "Čeká na opravu"], ["hotovo", "Opraveno"]];
    var vyhovuje = function (i, f) { var h = stavKlic(i.stav) === "hotovo"; return f === "vse" || (f === "hotovo" ? h : !h); };
    var kresliPrehled = function () {
      var list = polozky.slice().sort(function (a, b) { return (+b.c || 0) - (+a.c || 0); });
      var html = chybaNacteni && !list.length ? "" : '<div class="krp-p-hlava"><div class="krp-filtr" role="group" aria-label="Které poznámky ukázat">' +
        FILTRY.map(function (f) {
          var n = list.filter(function (i) { return vyhovuje(i, f[0]); }).length;
          return '<button type="button" data-f="' + f[0] + '" aria-pressed="' + (filtr === f[0]) + '">' + f[1] + ' <span>' + n + "</span></button>";
        }).join("") + "</div>" +
        '<p class="krp-p-cas">' + (nacitam ? "Načítám…" : cas ? "Aktuální k " + cas.getHours() + ":" + ("0" + cas.getMinutes()).slice(-2) : "") +
        ' <button type="button" data-a="obnovit"' + (nacitam ? " disabled" : "") + ">Obnovit</button></p></div>";
      if (chybaNacteni) html += '<p class="krp-p-chyba" role="alert">' + esc(chybaNacteni) + ' <button type="button" data-a="obnovit">Zkusit znovu</button></p>';
      if (!CFG.api) html += '<p class="krp-ukazka">Ukázkový režim: vidíte jen poznámky uložené v tomto prohlížeči.</p>';
      if (list.length) {
        var hot = list.filter(function (i) { return stavKlic(i.stav) === "hotovo"; }).length;
        html += '<p class="krp-p-souhrn">Opraveno <b>' + hot + "</b> z <b>" + list.length + "</b> poznámek" +
          '<span class="krp-p-pruh" aria-hidden="true"><i style="width:' + Math.round(hot / list.length * 100) + '%"></i></span></p>';
      }
      var vyber = list.filter(function (i) { return vyhovuje(i, filtr); });
      if (!vyber.length && !chybaNacteni && cas) {
        html += '<p class="krp-p-prazdne">' + (filtr === "hotovo" ? "Zatím není nic opravené." : filtr === "ceka" && list.length ? "Všechno je opravené." :
          "Zatím tu nejsou žádné poznámky. Přidáte je na kterékoli stránce návrhu tlačítkem „Poznámky“ vlevo dole.") + "</p>";
      }
      html += '<ul class="krp-p-seznam">' + vyber.map(function (i) {
        var k = stavKlic(i.stav), s = STAVY[k];
        var stavTxt = k === "hotovo" ? "✓ Opraveno" + (i.hotovo ? " " + datum(i.hotovo) : "") : s.znak + " " + (k === "nove" ? "Čeká na opravu" : s.nazev);
        var misto = String(i.prvek || "").replace(/^celá stránka$/, "Poznámka k celé stránce");
        return '<li class="krp-p-karta krp-p-' + k + '">' +
          '<div class="krp-p-top"><span class="krp-p-box" role="img" aria-label="' + (k === "hotovo" ? "Zaškrtnuto: opraveno" : "Nezaškrtnuto: zatím neopraveno") + '">' + (k === "hotovo" ? "✓" : "") + "</span>" +
          '<span class="krp-c ' + s.tr + '" aria-label="Poznámka číslo ' + esc(i.c) + '">' + esc(i.c) + "</span>" +
          '<span class="krp-stav ' + s.tr + '">' + esc(stavTxt) + "</span></div>" +
          '<p class="krp-p-data"><span>Zadáno <b>' + esc(datum(i.datum) || "–") + "</b></span><span>Opraveno dne <b>" +
          (k === "hotovo" ? esc(datum(i.hotovo) || "–") : "zatím ne") + "</b></span></p>" +
          '<p class="krp-p-text">' + esc(i.text) + "</p>" +
          (i.poznamka ? '<p class="krp-odpoved"><b>Odpověď:</b> ' + esc(i.poznamka) + "</p>" : "") +
          '<p class="krp-p-kde"><a href="' + esc(i.stranka || "index.html") + "#pripominka-" + esc(i.c) + '">' + esc(nazevStranky(i.stranka, i)) + " – ukázat na stránce →</a></p>" +
          (misto ? '<p class="krp-p-misto">' + esc(misto) + "</p>" : "") +
          '<p class="krp-meta">' + (i.kdo ? "Napsal(a) " + esc(i.kdo) : "") + zarizeni(i).replace(/^ · /, i.kdo ? " · " : "") + "</p></li>";
      }).join("") + "</ul>";
      var fokus = document.activeElement && prehled.contains(document.activeElement) ? document.activeElement.getAttribute("data-f") || document.activeElement.getAttribute("data-a") : null;
      prehled.innerHTML = html;
      if (fokus) { var zpet = prehled.querySelector('[data-f="' + fokus + '"],[data-a="' + fokus + '"]'); if (zpet && !zpet.disabled) zpet.focus(); }
    };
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
  document.head.appendChild(css);

  var fab = el("button", { type: "button", class: "krp-fab", "data-pripom": "", "aria-haspopup": "dialog", "aria-expanded": "false" },
    IK.pero + '<span>Poznámky</span><span class="krp-pocet" hidden></span>');
  var vrstva = el("div", { class: "krp-vrstva", "data-pripom": "", hidden: "" });
  var panel = el("aside", { class: "krp-panel", "data-pripom": "", role: "dialog", "aria-modal": "false", "aria-labelledby": "krp-titulek", hidden: "" });
  panel.innerHTML =
    '<div class="krp-hlava"><h2 id="krp-titulek">Poznámky k návrhu</h2><button type="button" class="krp-x" data-a="zavrit" aria-label="Zavřít poznámky">' + IK.x + "</button></div>" +
    '<div class="krp-telo">' +
    '<button type="button" class="krp-hlavni" data-a="misto">' + IK.pin + '<span><b>Označit místo</b><small>Klepněte na věc, nebo ji zakroužkujte</small></span></button>' +
    '<div class="krp-dalsi"><button type="button" data-a="cara">' + IK.cara + 'Nakreslit čáru</button><button type="button" data-a="bez">' + IK.pero + 'Poznámka k celé stránce</button></div>' +
    (CFG.api ? "" : '<p class="krp-ukazka">Ukázkový režim: poznámky se zatím ukládají jen v tomto prohlížeči.</p>') +
    '<h3 class="krp-h3">Poznámky k této stránce</h3>' +
    '<div aria-live="polite"><ul class="krp-seznam"></ul></div>' +
    '<a class="krp-na-prehled" href="pripominky.html">Přehled všech poznámek a co je opravené →</a>' +
    '<div class="krp-legenda">' + Object.keys(STAVY).map(function (k) { return '<span><i class="' + STAVY[k].tr + '"></i>' + STAVY[k].nazev + "</span>"; }).join("") + "</div>" +
    "</div>";
  var seznam = panel.querySelector(".krp-seznam");

  function pripojit() {
    document.body.appendChild(vrstva);
    document.body.appendChild(fab);
    document.body.appendChild(panel);
  }

  /* ---------- seznam + značky ---------- */
  var zalozka = "tato";
  function geoZ(i) { var g = i.geo; if (typeof g === "string") { try { g = JSON.parse(g); } catch (e) { g = null; } } return g; }
  function zarizeni(i) { var g = geoZ(i); return g && g.w ? " · " + (g.w > 820 ? "na počítači" : "na mobilu") : ""; }
  function mojePolozky() { return polozky.filter(function (i) { return i.stranka === STRANKA; }); }
  function otevrene(list) { return list.filter(function (i) { return stavKlic(i.stav) !== "hotovo"; }).length; }
  function vykreslitSeznam(zvyraznit) {
    var list = zalozka === "tato" ? mojePolozky() : polozky.slice();
    list.sort(function (a, b) { return (+b.c || 0) - (+a.c || 0); });
    panel.querySelector(".krp-h3").textContent = "Poznámky k této stránce (" + mojePolozky().length + ")";
    var html = "";
    if (chybaNacteni) html += '<li class="krp-prazdne">' + esc(chybaNacteni) + "</li>";
    else if (!nacteno) html += '<li class="krp-prazdne">Načítám…</li>';
    else if (!list.length) html += '<li class="krp-prazdne">' + (zalozka === "tato" ? "K této stránce zatím nejsou žádné poznámky." : "Zatím nejsou žádné poznámky.") + "</li>";
    list.forEach(function (i) {
      var s = STAVY[stavKlic(i.stav)], tady = i.stranka === STRANKA;
      var stavTxt = s.znak + " " + s.nazev + (stavKlic(i.stav) === "hotovo" && i.hotovo ? " " + datum(i.hotovo) : "");
      html += '<li class="krp-polozka" data-c="' + esc(i.c) + '" tabindex="0" aria-label="Poznámka ' + esc(i.c) + ", " + esc(s.nazev) + '">' +
        '<span class="krp-c ' + s.tr + '" aria-hidden="true">' + esc(i.c) + "</span>" +
        '<p class="krp-text">' + esc(i.text) + "</p>" +
        '<p class="krp-meta">' + esc(i.kdo || "") + (i.kdo ? " · " : "") + esc(datum(i.datum)) + (tady ? "" : " · " + esc(i.stranka)) + zarizeni(i) + "</p>" +
        '<span class="krp-stav ' + s.tr + '">' + esc(stavTxt) + "</span>" +
        (i.poznamka ? '<p class="krp-odpoved"><b>Odpověď:</b> ' + esc(i.poznamka) + "</p>" : "") +
        (!tady ? '<p style="grid-column:2"><a href="' + esc(i.stranka) + "#pripominka-" + esc(i.c) + '">Otevřít stránku →</a></p>' : "") +
        (i.snimek && /^data:image\//.test(i.snimek) ? '<p style="grid-column:2"><a href="#" data-snimek="' + esc(i.c) + '">Zobrazit snímek</a></p>' : "") +
        "</li>";
    });
    seznam.innerHTML = html;
    if (zvyraznit != null) {
      var li = seznam.querySelector('[data-c="' + zvyraznit + '"]');
      if (li) { li.classList.add("krp-zvyraznit"); li.scrollIntoView({ block: "nearest" }); }
    }
    var n = otevrene(mojePolozky()), b = fab.querySelector(".krp-pocet");
    b.textContent = n; b.hidden = !n;
    fab.setAttribute("aria-label", "Poznámky" + (n ? ", " + n + " nevyřízené na této stránce" : ""));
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
    var p = el("button", { type: "button", class: "krp-pin", "data-pripom": "", "aria-label": label || "Nová poznámka" });
    p.style.left = x + "px"; p.style.top = y + "px";
    p.innerHTML = ikona('<path d="M17 1C8.2 1 1.5 7.6 1.5 16c0 9.8 13.2 23 14.6 24.4.5.5 1.3.5 1.8 0C19.3 39 32.5 25.8 32.5 16 32.5 7.6 25.8 1 17 1z" fill="' + barva + '" stroke="#fff" stroke-width="2"/>', "0 0 34 42") + (cislo != null ? "<b>" + esc(cislo) + "</b>" : "");
    return p;
  }
  function omezit(x, y, w) {
    var de = document.documentElement, maxX = Math.max(de.clientWidth - (w || 0), 0);
    return [Math.min(Math.max(x, 0), maxX), Math.max(y, 0)];
  }
  function znacka(i) { return (stavKlic(i.stav) === "hotovo" ? "✓" : "") + i.c; }
  function popisek(uzel, i, s, x) { // štítek vedle značky: stav + začátek textu (celý text je v panelu)
    var t = String(i.text || "").replace(/\s+/g, " ").trim(), k = stavKlic(i.stav);
    if (t.length > 70) t = t.slice(0, 68).replace(/\s+\S*$/, "") + "…";
    var sp = el("span", { class: "krp-popisek" + (k === "hotovo" ? " krp-popisek-hotovo" : ""), "aria-hidden": "true" });
    sp.innerHTML = '<i style="color:' + s.barva + '">' + s.znak + " " + esc(k === "hotovo" ? "Opraveno" : s.nazev) + "</i> " + esc(t);
    if (x > document.documentElement.clientWidth - (window.innerWidth > 820 ? 250 : 175)) uzel.classList.add("krp-vlevo");
    uzel.appendChild(sp);
  }
  var koncept = null; // rozdělaná značka (červená)
  function vykreslitZnacky() {
    vrstva.innerHTML = "";
    if (!zapnuto) return;
    mojePolozky().forEach(function (i) {
      var g = i.geo; if (typeof g === "string") { try { g = JSON.parse(g); } catch (e) { g = null; } }
      if (!g || !g.t || g.t === "stránka") return;
      var pts = rozkodovat(g); if (!pts || !pts.length) return;
      var s = STAVY[stavKlic(i.stav)], label = "Poznámka " + i.c + " (" + s.nazev + "): " + String(i.text || "").slice(0, 80);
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
      var cp = koncept.typ === "pin" ? null : svgTvar(koncept.typ, koncept.pts, CERVENA, true);
      if (cp) vrstva.appendChild(cp.uzel);
      else if (koncept.typ === "pin") vrstva.appendChild(pinUzel(koncept.pts[0][0], koncept.pts[0][1], CERVENA, "+"));
    }
  }
  var rafPrekresl = 0;
  function prekreslitPozdeji() { if (!zapnuto || rafPrekresl) return; rafPrekresl = requestAnimationFrame(function () { rafPrekresl = 0; vykreslitZnacky(); }); }

  /* ---------- panel ---------- */
  var zapnuto = false;
  function otevritPanel(zvyraznit) {
    zapnuto = true; document.body.classList.add("krp-zapnuto");
    panel.hidden = false; vrstva.hidden = false; fab.setAttribute("aria-expanded", "true");
    vykreslitSeznam(zvyraznit); vykreslitZnacky();
    if (zvyraznit == null) panel.querySelector('[data-a="misto"]').focus();
    nacist().then(function () { vykreslitSeznam(zvyraznit); vykreslitZnacky(); });
  }
  function zavritPanel() {
    zapnuto = false; document.body.classList.remove("krp-zapnuto");
    panel.hidden = true; vrstva.hidden = true; vrstva.innerHTML = ""; fab.setAttribute("aria-expanded", "false");
    fab.focus();
  }
  function ukazNaStrance(c) {
    var z = document.getElementById("krp-z-" + c);
    if (!z) return;
    var r = z.getBoundingClientRect();
    window.scrollTo({ top: Math.max(r.top + sy() - window.innerHeight * 0.35, 0), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    z.classList.remove("krp-blik"); void z.offsetWidth; z.classList.add("krp-blik");
  }

  panel.addEventListener("click", function (e) {
    var t = e.target.closest("[data-a],[data-snimek],.krp-polozka");
    if (!t) return;
    var a = t.getAttribute("data-a");
    if (a === "zavrit") return zavritPanel();
    if (a === "misto" || a === "cara") return zapnoutRezim(a);
    if (a === "bez") { koncept = { typ: "stránka", pts: [], kotva: document.body }; return otevritOkenko(); }
    if (a === "tab-tato" || a === "tab-vse") {
      zalozka = a === "tab-tato" ? "tato" : "vse";
      panel.querySelector("#krp-z1").setAttribute("aria-selected", zalozka === "tato");
      panel.querySelector("#krp-z2").setAttribute("aria-selected", zalozka === "vse");
      return vykreslitSeznam();
    }
    if (t.hasAttribute("data-snimek")) {
      e.preventDefault();
      var it = polozky.filter(function (i) { return String(i.c) === t.getAttribute("data-snimek"); })[0];
      if (it && it.snimek) { var w = window.open(); if (w) w.document.write('<title>Snímek ' + esc(it.c) + '</title><img src="' + it.snimek + '" style="max-width:100%">'); }
      return;
    }
    if (t.classList.contains("krp-polozka") && !e.target.closest("a")) {
      var c = t.getAttribute("data-c");
      seznam.querySelectorAll(".krp-zvyraznit").forEach(function (n) { n.classList.remove("krp-zvyraznit"); });
      t.classList.add("krp-zvyraznit");
      if (matchMedia("(max-width:820px)").matches && document.getElementById("krp-z-" + c)) { panel.hidden = true; fab.focus(); }
      ukazNaStrance(c);
    }
  });
  panel.addEventListener("keydown", function (e) {
    if ((e.key === "Enter" || e.key === " ") && e.target.classList && e.target.classList.contains("krp-polozka")) { e.preventDefault(); e.target.click(); }
  });
  vrstva.addEventListener("click", function (e) {
    var t = e.target.closest("[data-c]"); if (!t) return;
    panel.hidden = false; vykreslitSeznam(t.dataset.c);
    var li = seznam.querySelector('[data-c="' + t.dataset.c + '"]'); if (li) li.focus();
  });
  fab.addEventListener("click", function () { if (zapnuto) { panel.hidden = false; panel.querySelector('[data-a="misto"]').focus(); } else otevritPanel(); });

  /* ---------- režim kreslení ---------- */
  var rezim = null, tvar = "ovál", chytac = null, lista = null, obrys = null, tah = null;
  function zapnoutRezim(a) {
    rezim = a; panel.hidden = true; koncept = null; vykreslitZnacky();
    lista = el("div", { class: "krp-lista", "data-pripom": "", role: "status" });
    var txt = a === "misto" ? "Klepněte na místo, nebo ho zakroužkujte." : "Nakreslete čáru nebo šipku.";
    lista.innerHTML = "<span>" + txt + "</span>" + '<button type="button" class="krp-zrusit">Zrušit</button>';
    chytac = el("div", { class: "krp-chytac", "data-pripom": "", "aria-hidden": "true" });
    chytac.innerHTML = '<svg aria-hidden="true"></svg>';
    obrys = el("div", { class: "krp-obrys", "data-pripom": "" });
    document.body.appendChild(chytac); document.body.appendChild(obrys); document.body.appendChild(lista);
    lista.querySelector(".krp-zrusit").addEventListener("click", function () { vypnoutRezim(); panel.hidden = false; panel.querySelector('[data-a="' + a + '"]').focus(); });
    lista.querySelectorAll("[data-t]").forEach(function (b) {
      b.addEventListener("click", function () { tvar = b.dataset.t; lista.querySelectorAll("[data-t]").forEach(function (x) { x.setAttribute("aria-pressed", x === b); }); });
    });
    chytac.addEventListener("pointerdown", dolu);
    chytac.addEventListener("pointermove", pohyb);
    chytac.addEventListener("pointerup", nahoru);
    chytac.addEventListener("pointercancel", function () { tah = null; chytac.querySelector("svg").innerHTML = ""; });
    lista.querySelector(".krp-zrusit").focus();
  }
  function vypnoutRezim() {
    [chytac, lista, obrys].forEach(function (n) { if (n && n.parentNode) n.parentNode.removeChild(n); });
    chytac = lista = obrys = null; rezim = null; tah = null;
  }
  function dolu(e) {
    if (e.button !== undefined && e.button !== 0) return;
    tah = { id: e.pointerId, body: [[e.clientX, e.clientY]], start: [e.clientX, e.clientY], posun: false };
    e.preventDefault(); try { chytac.setPointerCapture(e.pointerId); } catch (x) {}
  }
  function pohyb(e) {
    if (rezim === "misto" && e.pointerType === "mouse" && !(tah && tah.posun)) {
      chytac.style.pointerEvents = "none"; var n = prvekNa(e.clientX, e.clientY); chytac.style.pointerEvents = "";
      if (n && n !== document.body) { var r = n.getBoundingClientRect(); obrys.style.cssText = "display:block;left:" + (r.left - 3) + "px;top:" + (r.top - 3) + "px;width:" + (r.width + 6) + "px;height:" + (r.height + 6) + "px"; }
      else obrys.style.display = "none";
    }
    if (!tah || e.pointerId !== tah.id) return;
    var last = tah.body[tah.body.length - 1];
    if (Math.abs(e.clientX - tah.start[0]) + Math.abs(e.clientY - tah.start[1]) > 6) tah.posun = true;
    if (rezim === "misto" && !tah.posun) return;
    if (obrys) obrys.style.display = "none";
    if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) < 3) return;
    tah.body.push([e.clientX, e.clientY]);
    var svg = chytac.querySelector("svg"), b = bboxBodu(rezim === "misto" ? [tah.start, [e.clientX, e.clientY]] : tah.body), s;
    if (rezim === "misto") s = tvar === "ovál" ? '<ellipse cx="' + (b.x + b.w / 2) + '" cy="' + (b.y + b.h / 2) + '" rx="' + b.w / 2 + '" ry="' + b.h / 2 + '"/>' : '<rect x="' + b.x + '" y="' + b.y + '" width="' + b.w + '" height="' + b.h + '" rx="6"/>';
    else s = '<polyline points="' + tah.body.map(function (p) { return p.join(","); }).join(" ") + '"/>';
    svg.innerHTML = '<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="rgba(255,255,255,.9)" stroke-width="8">' + s + '</g><g stroke="' + CERVENA + '" stroke-width="4">' + s + "</g></g>";
  }
  function nahoru(e) {
    if (!tah || e.pointerId !== tah.id) return;
    var t = tah; tah = null;
    var X = sx(), Y = sy();
    if (rezim === "misto" && !t.posun) { // klepnutí = špendlík
      chytac.style.pointerEvents = "none"; var n = prvekNa(e.clientX, e.clientY); chytac.style.pointerEvents = "";
      return hotovyTvar("pin", [[e.clientX + X, e.clientY + Y]], n);
    }
    t.body.push([e.clientX, e.clientY]);
    var pts = rezim === "misto" ? [t.start, [e.clientX, e.clientY]] : t.body;
    var bb = bboxBodu(pts);
    if (bb.w < 12 && bb.h < 12) { chytac.querySelector("svg").innerHTML = ""; return; } // jen ťuknutí
    var doc = pts.map(function (p) { return [p[0] + X, p[1] + Y]; });
    if (rezim === "cara" && doc.length > 160) { var k = Math.ceil(doc.length / 160); doc = doc.filter(function (p, i) { return i % k === 0 || i === doc.length - 1; }); }
    hotovyTvar(rezim === "misto" ? "ovál" : "čára", doc, kotvaPro(bboxBodu(doc)));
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
  /* klávesnice: v režimu špendlíku Tab vybere prvek stránky, Enter ho označí */
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      if (okenko && !okenko.hidden) { e.preventDefault(); return zrusitOkenko(); }
      if (rezim) { e.preventDefault(); var a = rezim; vypnoutRezim(); panel.hidden = false; var b = panel.querySelector('[data-a="' + a + '"]'); if (b) b.focus(); return; }
      if (zapnuto && !panel.hidden) { e.preventDefault(); return zavritPanel(); }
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

  /* ---------- okénko „Co chcete jinak?“ ---------- */
  var okenko = null, snimekSlib = null;
  function otevritOkenko() {
    if (!okenko) {
      okenko = el("div", { class: "krp-dlg", "data-pripom": "", role: "dialog", "aria-modal": "true", "aria-labelledby": "krp-dlg-t", hidden: "" });
      okenko.innerHTML =
        '<form novalidate><h2 id="krp-dlg-t">Co chcete jinak?</h2><p class="krp-kde"></p>' +
        '<div class="krp-pole"><label for="krp-text">Vaše poznámka</label><textarea id="krp-text" name="text" maxlength="3000" required placeholder="Např. Tady bych dal jinou fotku, tahle je moc tmavá."></textarea></div>' +
        '<div class="krp-pole"><label for="krp-jmeno">Vaše jméno</label><input type="text" id="krp-jmeno" name="kdo" maxlength="80" autocomplete="name"></div>' +
        '<label class="krp-zaskrt"><input type="checkbox" name="snimek" checked> Přiložit snímek obrazovky</label>' +
        '<p class="krp-chyba" role="alert" hidden></p>' +
        '<div class="krp-tlac"><button type="submit" class="krp-odeslat">Odeslat poznámku</button><button type="button" class="krp-storno">Zrušit</button></div></form>';
      document.body.appendChild(okenko);
      okenko.querySelector(".krp-storno").addEventListener("click", zrusitOkenko);
      okenko.querySelector("form").addEventListener("submit", odeslat);
      okenko.addEventListener("keydown", function (e) {
        if (e.key !== "Tab") return;
        var f = okenko.querySelectorAll("textarea,input,button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      });
    }
    var f = okenko.querySelector("form");
    f.reset();
    f.kdo.value = lsGet(LS_JMENO) || "";
    var chyba = okenko.querySelector(".krp-chyba"); chyba.hidden = true;
    var bezTvaru = koncept.typ === "stránka";
    okenko.querySelector(".krp-zaskrt").hidden = bezTvaru;
    okenko.querySelector(".krp-kde").textContent = bezTvaru ? "Poznámka k celé stránce" : "Označeno: " + popis(koncept.cil);
    var odes = okenko.querySelector(".krp-odeslat"); odes.disabled = false; odes.textContent = "Odeslat poznámku";
    okenko.hidden = false;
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
    okenko.hidden = true; koncept = null; snimekSlib = null; vykreslitZnacky();
    panel.hidden = false; var b = panel.querySelector('[data-a="misto"]'); if (b) b.focus();
  }
  function odeslat(e) {
    e.preventDefault();
    var f = e.target, chyba = okenko.querySelector(".krp-chyba"), odes = okenko.querySelector(".krp-odeslat");
    var text = f.text.value.trim(), kdo = f.kdo.value.trim();
    if (!text) { chyba.textContent = "Napište prosím, co chcete jinak."; chyba.hidden = false; f.text.focus(); return; }
    if (!kdo) { chyba.textContent = "Napište prosím své jméno, ať víme, od koho poznámka je."; chyba.hidden = false; f.kdo.focus(); return; }
    chyba.hidden = true; lsSet(LS_JMENO, kdo);
    odes.disabled = true; odes.textContent = "Odesílám…";
    var k = koncept;
    var geo = k.typ === "stránka" ? { t: "stránka", w: window.innerWidth, n: titulek() } : zakodovat(k.typ, k.pts, k.kotva);
    geo.s = STRANKA; // záloha: sloupec Stránka v tabulce může obsahovat odkaz/vzorec místo názvu souboru
    var snimek = f.snimek.checked && snimekSlib ? snimekSlib : Promise.resolve(null);
    snimek.then(function (s) {
      return ulozit({ stranka: STRANKA, prvek: k.typ === "stránka" ? "celá stránka" : ({ pin: "Špendlík", "ovál": "Zakroužkováno", "obdélník": "Označená oblast", "čára": "Čára" }[k.typ] || k.typ) + ": " + popis(k.cil), text: text, kdo: kdo, geo: geo, snimek: s || "", sirka: window.innerWidth, prohlizec: navigator.userAgent.slice(0, 160) });
    }).then(function (r) {
      if (!r || !r.ok) throw new Error(r && r.chyba === "klic" ? "klic" : "x");
      okenko.hidden = true; koncept = null; snimekSlib = null;
      toast("Děkujeme, poznámka č. " + r.c + " je uložená.");
      return nacist();
    }).then(function () {
      if (!okenko.hidden) return;
      panel.hidden = false; zalozka = "tato";
      vykreslitSeznam(); vykreslitZnacky();
      var b = panel.querySelector('[data-a="misto"]'); if (b) b.focus();
    }).catch(function (err) {
      odes.disabled = false; odes.textContent = "Odeslat poznámku";
      chyba.textContent = err && err.message === "klic" ? "Poznámky teď nejdou uložit (neplatný klíč). Dejte prosím vědět Markovi." : "Poznámku se nepodařilo odeslat. Zkuste to prosím znovu, text zůstal vyplněný.";
      chyba.hidden = false;
    });
  }
  var toastT = 0;
  function toast(t) {
    var n = document.querySelector(".krp-toast") || el("div", { class: "krp-toast", "data-pripom": "", role: "status" });
    n.textContent = t; if (!n.parentNode) document.body.appendChild(n);
    clearTimeout(toastT); toastT = setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 4000);
  }

  /* ---------- start ---------- */
  function start() {
    pripojit();
    var hash = /^#pripominka-(\d+)$/.exec(location.hash);
    /* odkaz z přehledu nebo z tabulky: otevřít panel a ukázat značku (na mobilu panel zajede, jinak by značku zakryl) */
    function ukazPoznamku(c) {
      otevritPanel(c);
      if (matchMedia("(max-width:820px)").matches && document.getElementById("krp-z-" + c)) panel.hidden = true;
      setTimeout(function () { ukazNaStrance(c); }, 400);
    }
    nacist().then(function () {
      vykreslitSeznam();
      if (hash) ukazPoznamku(hash[1]);
    });
    window.addEventListener("hashchange", function () { // odkaz #pripominka-N v rámci téže stránky
      var h = /^#pripominka-(\d+)$/.exec(location.hash);
      if (h) nacist().then(function () { ukazPoznamku(h[1]); });
    });
    window.addEventListener("resize", prekreslitPozdeji);
    window.addEventListener("load", prekreslitPozdeji);
    if (window.ResizeObserver) new ResizeObserver(prekreslitPozdeji).observe(document.body);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.KRPripominky = { verze: CFG.verze, ukazka: !CFG.api, stranka: STRANKA };
})();
