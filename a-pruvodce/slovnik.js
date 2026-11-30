/* Slovníček pojmů (kap. 1.8 SPEC-PREDELAVKY, dávka A). Jedno místo s vysvětlením pojmů.
   Texty jen z katalogů a starého webu; znění potvrdí klient (O-UX-11).
   API: KRslovnik.data (pole {k, n, t}), KRslovnik.text(klic), KRslovnik.sekce(el) vykreslí seznam pojmů do prvku,
        <button class="vy" data-vy="combi">Combi</button> otevře bublinu s vysvětlením (Esc / klik mimo zavře, fokus se vrací na pojem). */
(() => {
  if (window.KRslovnik) return;
  const D = [
    ["sezonni", "Sezonní zimní zahrada", "Zastřešená a zasklená terasa s jednoduchým sklem nebo polykarbonátem na hliníkové konstrukci."],
    ["celorocni", "Celoroční zimní zahrada", "Temperovaná zahrada s izolačním dvojsklem a konstrukcí z lepeného dřeva; sklo se nerosí."],
    ["move", "Patio Living Move", "Bezrámové posuvné zasklení: skleněná křídla bez svislých rámů, otevírání z obou stran."],
    ["combi", "Combi", "Rámové posuvné zasklení s kaleným sklem, šířka do 300 cm."],
    ["plus", "Plus", "Rámové posuvné zasklení s úzkým rámečkem 30 mm, do šířky 220 cm."],
    ["therm", "Patio Living Therm", "Izolační posuvné zasklení s dvojsklem a přerušeným tepelným mostem pro temperované prostory."],
    ["tilt", "Patio Living Tilt", "Posuvné stěny z naklápěcích lamel, chrání před sluncem a pohledy."],
    ["esg", "Kalené sklo ESG", "Bezpečnostní sklo; když se rozbije, rozpadne se na malé neostré úlomky."],
    ["connex", "Sklo Connex", "Vrstvené bezpečnostní sklo do střechy."],
    ["pcd", "Polykarbonát (PCD)", "Lehká plastová komůrková deska do střechy, propouští světlo a cloní ostré slunce."],
    ["dvojsklo", "Izolační dvojsklo", "Dvě skla s mezerou, lépe drží teplo."],
    ["most", "Přerušený tepelný most", "Profil s izolační vložkou, kterou neprochází chlad zvenku dovnitř."],
    ["bsh", "Lepené dřevo BSH", "Lepené lamelové dřevo, rozměrově stálé, u nás zpracované na CNC."],
    ["zlab", "Skrytý žlab", "Okap schovaný v předním profilu konstrukce, zvenku není vidět."],
    ["bioklima", "Lamelová (bioklimatická) pergola", "Pergola se střechou z otočných lamel; natočením pustíte světlo, nebo střechu zavřete proti dešti."],
    ["zip", "Screenové rolety ZIP", "Látkové rolety vedené v bočních lištách, drží i ve větru a chrání před sluncem a hmyzem."],
    ["somfy", "Motor Somfy", "Motor k ovládání stínění dálkovým ovladačem nebo aplikací."],
    ["ral", "RAL 7016 (antracit)", "Označení barvy podle vzorníku RAL; 7016 je tmavě šedá „antracit“."],
    ["alinox", "Alinox", "Povrch hliníku, který napodobuje nerez."],
    ["kolejnice", "Kolejnice", "Spodní lišta, po které jezdí posuvná křídla; u Move 3.0 jde zapustit do podlahy."],
    ["baldachyn", "Baldachýn", "Látkové stínění natažené pod střechou zimní zahrady nebo pergoly."],
    ["carport", "Carport", "Přístřešek pro auto na konstrukci pergoly."]
  ].map(([k, n, t]) => ({ k, n, t }));
  const M = Object.fromEntries(D.map(d => [d.k, d]));
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const css = `
.vy{display:inline;padding:0;margin:0;border:0;background:none;font:inherit;font-weight:inherit;color:inherit;cursor:help;text-decoration:underline dotted;text-decoration-thickness:2px;text-decoration-color:var(--modra,#0869eb);text-underline-offset:5px}
.vy:focus-visible{outline:3px solid var(--modra,#0869eb);outline-offset:2px;border-radius:3px}
@media (pointer:coarse){ .vy{padding:12px 2px;margin:-12px -2px} }
.vy-b{position:absolute;z-index:150;width:min(340px,calc(100vw - 24px));padding:16px 18px;border-radius:12px;background:#fff;color:var(--ink,#0f1418);box-shadow:0 0 0 1px var(--line,#d6e4f5),0 14px 36px rgba(3,34,77,.22);font:500 16px/1.5 var(--f,inherit)}
.vy-b b{display:block;margin-bottom:4px;font-size:17px;font-weight:700}
.vy-b p{margin:0}
.vy-l{margin:0;display:grid;gap:12px 32px;grid-template-columns:repeat(2,minmax(0,1fr))}
.vy-l div{padding:14px 0;border-top:1px solid var(--line,#d6e4f5)}
.vy-l dt{font-size:18px;font-weight:700}
.vy-l dd{margin:4px 0 0;font-size:16px;line-height:1.5;color:var(--muted,#4a545c)}
@media (max-width:820px){ .vy-l{grid-template-columns:1fr} }`;
  const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  let bub = null, opener = null;
  const zavri = vratFokus => {
    if (!bub) return;
    bub.remove(); bub = null;
    if (opener) { opener.setAttribute("aria-expanded", "false"); if (vratFokus) opener.focus({ preventScroll: true }); }
    opener = null;
  };
  const otevri = btn => {
    const d = M[btn.dataset.vy]; if (!d) return;
    const stejny = opener === btn; zavri(false);
    if (stejny) return;
    bub = document.createElement("div");
    bub.className = "vy-b"; bub.setAttribute("role", "dialog"); bub.setAttribute("aria-label", d.n);
    bub.innerHTML = `<b>${esc(d.n)}</b><p>${esc(d.t)}</p>`;
    document.body.appendChild(bub);
    opener = btn; btn.setAttribute("aria-expanded", "true");
    const r = btn.getBoundingClientRect(), w = bub.offsetWidth;
    bub.style.top = (scrollY + r.bottom + 8) + "px";
    bub.style.left = Math.max(12 + scrollX, Math.min(scrollX + r.left, scrollX + document.documentElement.clientWidth - w - 12)) + "px";
  };
  document.addEventListener("click", e => {
    const b = e.target.closest(".vy[data-vy]");
    if (b) { e.preventDefault(); otevri(b); return; }
    if (bub && !e.target.closest(".vy-b")) zavri(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && bub) { e.stopPropagation(); zavri(true); } }, true);
  window.KRslovnik = {
    data: D,
    text: k => M[k] ? M[k].t : "",
    sekce: el => { el.innerHTML = `<dl class="vy-l">${D.map(d => `<div><dt>${esc(d.n)}</dt><dd>${esc(d.t)}</dd></div>`).join("")}</dl>`; return el; },
    oznac: el => oznac(el)
  };
  /* testovací zákazníci 30. 11.: odborné slovo vysvětlit na místě. V prvcích [data-vy-auto] se první výskyt pojmu
     změní na tlačítko .vy s bublinou. Text se nemění, mimo odkazy, tlačítka a nadpisy. */
  const VZ = [["kolejnice", /kolejnic\w*/i], ["alinox", /alinox\w*/i], ["esg", /\bESG\b/], ["connex", /\bConnex\b/i], ["combi", /\bCombi\b/],
    ["therm", /Patio Living Therm|\bTherm\b/], ["move", /Patio Living Move/], ["tilt", /Patio Living Tilt/], ["bsh", /\bBSH\b/], ["ral", /RAL 7016/],
    ["somfy", /\bSomfy\b/], ["pcd", /\bPCD\b/], ["zlab", /skryt\w* žlab\w*/i], ["zip", /\bZIP\b/], ["dvojsklo", /dvojskl\w*/i],
    ["most", /přerušen\w* tepeln\w* most\w*/i], ["baldachyn", /baldach[ýy]n\w*/i]].filter(([k]) => M[k]);
  function oznac(root) {
    if (!root) return;
    const hotovo = new Set();
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n =>
      n.parentElement.closest("a,button,h1,h2,h3,summary,.vy,script,style") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
    const uzly = []; while (w.nextNode()) uzly.push(w.currentNode);
    uzly.forEach(uz => {
      let t = uz.nodeValue, frag = null;
      for (const [k, re] of VZ) {
        if (hotovo.has(k)) continue;
        const m = re.exec(t); if (!m) continue;
        hotovo.add(k);
        frag = frag || document.createDocumentFragment();
        const pred = t.slice(0, m.index), b = document.createElement("button");
        b.type = "button"; b.className = "vy"; b.dataset.vy = k; b.setAttribute("aria-expanded", "false"); b.textContent = m[0];
        frag.append(pred, b); t = t.slice(m.index + m[0].length);
      }
      if (frag) { frag.append(t); uz.replaceWith(frag); }
    });
  }
  const auto = () => document.querySelectorAll("[data-vy-auto]").forEach(oznac);
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", auto); else auto();
})();
