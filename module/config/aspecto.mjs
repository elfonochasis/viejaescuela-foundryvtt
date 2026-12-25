/** Sin dependencias de Foundry: lo usan el sistema y el banco de capturas (tools/capturas/render.mjs). */
/** Variables CSS con las que una ambientación personalizada ajusta su tema base (colores, fuentes, bordes). */
export function variablesAspecto(a) {
  const c = a.colores ?? {}, f = a.fuentes ?? {}, v = [];
  const col = { papel: "--ve-papel", tinta: "--ve-tinta", tintaSuave: "--ve-tinta-suave", acento: "--ve-acento", acento2: "--ve-acento-2", linea: "--ve-linea" };
  for (const [k, varName] of Object.entries(col)) if (/^#[0-9a-f]{3,8}$/i.test(c[k] ?? "")) v.push(`${varName}:${c[k]}`);
  if (/^#[0-9a-f]{3,8}$/i.test(c.tinta ?? "") && !c.linea) v.push(`--ve-linea-suave:color-mix(in srgb, ${c.tinta} 22%, transparent)`);
  const fam = (x) => `'${String(x).replace(/['";{}<>]/g, "")}', serif`;
  if (f.titulo) v.push(`--ve-fuente-titulo:${fam(f.titulo)}`);
  if (f.texto) v.push(`--ve-fuente-texto:${fam(f.texto)}`);
  if (f.numeros) v.push(`--ve-fuente-num:${fam(f.numeros)}`);
  if (a.aspecto?.mayusculas === true) v.push("--ve-mayus-titulo:uppercase");
  if (a.aspecto?.mayusculas === false) v.push("--ve-mayus-titulo:none");
  if (Number.isFinite(Number(a.aspecto?.radio)) && a.aspecto?.radio !== "" && a.aspecto?.radio !== null) v.push(`--ve-radio:${Number(a.aspecto.radio)}px`);
  if (a.aspecto?.sinTextura) v.push("--ve-textura:none");
  return v;
}
