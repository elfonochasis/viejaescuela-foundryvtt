// Auditoría de las capturas (tras render.mjs): cifras que no caben o no están centradas, textos que desbordan su caja
// y controles que salen de la ventana. Uso: node capturas/auditar.mjs [filtro]. Sale con 1 si encuentra algo.
// La Forja alinea sus campos numéricos a la izquierda a propósito, y el área de pulsación ampliada de los iconos
// de título (::after con inset negativo) cuenta como desborde sin serlo: ambos se excluyen.
import { chromium } from "playwright-core";
import fs from "node:fs";
const dir = new URL("./html", import.meta.url).pathname;
const filtro = new RegExp(process.argv[2] || ".");
const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome" });
const p = await b.newPage({ viewport: { width: 1220, height: 900 } });
const total = {};
for (const f of fs.readdirSync(dir).filter(f => f.endsWith(".html") && !f.startsWith("forja") && filtro.test(f))) {
  await p.goto(`file://${dir}/${f}`); await p.waitForTimeout(150);
  const r = await p.evaluate(() => {
    const out = [], cv = document.createElement("canvas").getContext("2d");
    const desc = e => { const c = (e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""); const n = e.getAttribute("name") || ""; return `${e.tagName.toLowerCase()}${c}${n ? `[${n}]` : ""}`; };
    // 1. Inputs numéricos: texto que no cabe o no centrado donde el número va solo
    for (const i of document.querySelectorAll("input[type=number], input.ve-num")) {
      if (!i.offsetParent) continue;
      const s = getComputedStyle(i); cv.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
      const w = cv.measureText(String(i.value || i.placeholder || "")).width;
      const disponible = i.clientWidth - parseFloat(s.paddingLeft) - parseFloat(s.paddingRight);
      if (w > disponible + 0.5) out.push(`corta  ${desc(i)} «${i.value}» texto ${w.toFixed(0)}px > hueco ${disponible.toFixed(0)}px`);
      const h = i.clientHeight - parseFloat(s.paddingTop) - parseFloat(s.paddingBottom);
      if (parseFloat(s.fontSize) * 1.0 > h + 1 && h > 0) out.push(`alto   ${desc(i)} fuente ${s.fontSize} en ${h.toFixed(0)}px`);
      if (s.textAlign !== "center" && !["right","end"].includes(s.textAlign)) out.push(`centro ${desc(i)} text-align:${s.textAlign}`);
    }
    // 2. Cifras de solo lectura en casillas: centradas y sin desborde
    for (const e of document.querySelectorAll(".ve-stat dd, .ve-stat dt, .ve-natural, .ve-total, .ve-mod, .ve-celda, .ve-chip, button, .ve-nav-item, abbr, label, .ve-nombre, h1, h2, h4, dt, dd, .ve-cantidad b")) {
      if (!e.offsetParent) continue;
      const s = getComputedStyle(e);
      if (s.overflow !== "visible" || s.textOverflow === "ellipsis") { if (e.scrollWidth > e.clientWidth + 1 && s.textOverflow !== "ellipsis") out.push(`recorta ${desc(e)} «${e.textContent.trim().slice(0, 30)}» ${e.scrollWidth}>${e.clientWidth}`); continue; }
      if (e.scrollWidth > e.clientWidth + 1 && e.clientWidth > 0 && !["inline"].includes(s.display)) out.push(`desborda ${desc(e)} «${e.textContent.trim().slice(0, 30)}» ${e.scrollWidth}>${e.clientWidth}`);
    }
    // 3. Hijos que salen de su ventana
    for (const w of document.querySelectorAll(".application, .window-app")) {
      const R = w.getBoundingClientRect();
      for (const e of w.querySelectorAll("input, button, select, .ve-stat, .ve-atributo, a:not(.ve-nav-item), label")) {
        if (!e.offsetParent) continue;
        const r = e.getBoundingClientRect(); if (!r.width) continue;
        if (r.right > R.right + 1 || r.left < R.left - 1) out.push(`fuera  ${desc(e)} «${(e.value ?? e.textContent).trim().slice(0, 24)}» x ${r.left.toFixed(0)}-${r.right.toFixed(0)} ventana ${R.left.toFixed(0)}-${R.right.toFixed(0)}`);
      }
    }
    return [...new Set(out)];
  });
  if (r.length) { total[f] = r; }
}
await b.close();
const tipos = {};
for (const [f, l] of Object.entries(total)) for (const x of l) { const k = x.split(" ")[0] + " " + x.split(" ").slice(1, 3).join(" ").replace(/«.*/, ""); (tipos[k] ||= new Set()).add(f.replace(".html", "")); }
for (const [k, s] of Object.entries(tipos).sort((a, b) => b[1].size - a[1].size)) console.log(`${String(s.size).padStart(3)}  ${k}  ← ${[...s].slice(0, 6).join(", ")}${s.size > 6 ? "…" : ""}`);
for (const [f, l] of Object.entries(total)) { console.log(`\n${f}`); for (const x of l) console.log("  " + x); }
process.exitCode = Object.keys(total).length ? 1 : 0;
if (!process.exitCode) console.log("Sin desbordes ni cifras descentradas.");
