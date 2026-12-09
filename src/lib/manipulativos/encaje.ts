/**
 * El imán de las piezas libres (`lib/manipulativos/tipos.ts`, `Encaje`): al soltar un grupo de piezas cerca de otras,
 * cuánto hay que moverlo (y, si hace falta, girarlo un poco) para que encaje. Puro: la capa aplica el resultado.
 *
 *  - `bordes` (regletas, bloques de base 10, barras de fracción, fichas): dos lados paralelos y enfrentados a menos de
 *    `umbral` se juntan y, si además un extremo queda cerca del otro, se alinean (las regletas en tren o una encima
 *    de otra). Solo entre piezas con giros compatibles (la diferencia, múltiplo de 90°).
 *  - `vertices` (bloques de patrón, tangram, pentominós): el vértice más cercano a otro se junta con él y, si un lado
 *    que sale de él queda casi encima de otro (menos de 10°), se gira para que coincidan.
 *  - `sector` (círculos de fracciones): centro con centro si están a menos de 24 y, si el borde de inicio de uno queda
 *    a menos de 12° del borde final del otro, se gira para que se toquen. **Convenio para las definiciones de
 *    sector:** `contorno[0]` es el centro del círculo, `contorno[1]` un punto del borde de inicio y el último, uno del
 *    borde final (el arco va del inicio al final en el sentido de las agujas del reloj).
 *
 * Una pieza `vertices` también encaja por vértices con una de `bordes` (sus esquinas son vértices).
 */
import type { DefinicionPieza, Pieza, Punto } from './tipos';
import { centroDeGrupo, contornoDe, difAngulo, girarPunto, normalizarGrados, puntoAPizarra } from './geometria';

/** Lo que hay que añadir al grupo que se suelta: primero se traslada `dx`, `dy` y después gira `giro` grados alrededor de `centro`. */
export interface AjusteEncaje { dx: number; dy: number; giro?: number; centro?: Punto }

type Defs = Readonly<Record<string, DefinicionPieza>>;

/** Hasta dónde se junta un centro de sector con otro. */
export const UMBRAL_SECTOR = 24;
/** Cuánto se gira como mucho un sector para que toque al otro. */
export const GIRO_SECTOR = 12;
/** Cuánto se gira como mucho un polígono para que un lado quede sobre otro. */
export const GIRO_VERTICES = 10;

interface Candidato { ajuste: AjusteEncaje; dist: number }

const sub = (a: Punto, b: Punto): Punto => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: Punto, b: Punto) => a.x * b.x + a.y * b.y;
const cross = (a: Punto, b: Punto) => a.x * b.y - a.y * b.x;
const largo = (a: Punto) => Math.hypot(a.x, a.y);
const angulo = (v: Punto) => (Math.atan2(v.y, v.x) * 180) / Math.PI;

function centroide(pol: readonly Punto[]): Punto {
  let x = 0, y = 0;
  for (const p of pol) { x += p.x; y += p.y; }
  return { x: x / (pol.length || 1), y: y / (pol.length || 1) };
}

/** Los lados de un polígono, con su dirección y su normal hacia fuera. */
function lados(pol: readonly Punto[]) {
  const c = centroide(pol);
  const out: { a: Punto; b: Punto; d: Punto; n: Punto; l: number }[] = [];
  for (let i = 0; i < pol.length; i++) {
    const a = pol[i], b = pol[(i + 1) % pol.length];
    const v = sub(b, a), l = largo(v);
    if (l < 1e-6) continue;
    const d = { x: v.x / l, y: v.y / l };
    let n = { x: -d.y, y: d.x };
    const medio = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    if (dot(n, sub(medio, c)) < 0) n = { x: -n.x, y: -n.y };
    out.push({ a, b, d, n, l });
  }
  return out;
}

function girosCompatibles(a: Pieza, b: Pieza): boolean {
  const rel = normalizarGrados(a.rot - b.rot);
  return Math.abs(difAngulo(rel, Math.round(rel / 90) * 90)) < 0.5;
}

function candidatoBordes(m: Pieza, dm: DefinicionPieza, o: Pieza, dor: DefinicionPieza, umbral: number): Candidato | null {
  if (!girosCompatibles(m, o)) return null;
  let mejor: Candidato | null = null;
  const lm = lados(contornoDe(m, dm)), lo = lados(contornoDe(o, dor));
  for (const em of lm) {
    for (const eo of lo) {
      if (Math.abs(cross(em.d, eo.d)) > 0.02 || dot(em.n, eo.n) > -0.9) continue;
      // Distancia (con signo) del lado de la pieza que se suelta a la recta del otro lado.
      const medio = { x: (em.a.x + em.b.x) / 2, y: (em.a.y + em.b.y) / 2 };
      const s = dot(sub(medio, eo.a), eo.n);
      if (Math.abs(s) >= umbral) continue;
      // Qué parte del lado comparten, a lo largo del lado de la otra.
      const p1 = dot(sub(em.a, eo.a), eo.d), p2 = dot(sub(em.b, eo.a), eo.d);
      const desde = Math.min(p1, p2), hasta = Math.max(p1, p2);
      if (Math.min(hasta, eo.l) - Math.max(desde, 0) <= 0) continue;
      let t = { x: -s * eo.n.x, y: -s * eo.n.y };
      // Alinear el extremo más cercano, si también está cerca.
      let corr = Infinity;
      for (const pm of [desde, hasta]) for (const q of [0, eo.l]) if (Math.abs(q - pm) < Math.abs(corr)) corr = q - pm;
      if (Math.abs(corr) < umbral) t = { x: t.x + corr * eo.d.x, y: t.y + corr * eo.d.y };
      const dist = largo(t);
      if (!mejor || dist < mejor.dist) mejor = { ajuste: { dx: t.x, dy: t.y }, dist };
    }
  }
  return mejor;
}

function candidatoVertices(m: Pieza, dm: DefinicionPieza, o: Pieza, dor: DefinicionPieza, umbral: number): Candidato | null {
  const pm = contornoDe(m, dm), po = contornoDe(o, dor);
  let im = -1, io = -1, d = umbral;
  for (let i = 0; i < pm.length; i++) {
    for (let j = 0; j < po.length; j++) {
      const dd = largo(sub(po[j], pm[i]));
      if (dd < d) { d = dd; im = i; io = j; }
    }
  }
  if (im < 0) return null;
  const vm = pm[im], vo = po[io];
  const ajuste: AjusteEncaje = { dx: vo.x - vm.x, dy: vo.y - vm.y };
  // Los lados que salen de cada vértice: si dos quedan casi encima, se gira para que coincidan.
  const vecinos = (pol: readonly Punto[], i: number) => [pol[(i + pol.length - 1) % pol.length], pol[(i + 1) % pol.length]];
  let giro = 0, mejorDif = GIRO_VERTICES;
  for (const a of vecinos(pm, im)) {
    for (const b of vecinos(po, io)) {
      const da = sub(a, vm), db = sub(b, vo);
      if (largo(da) < 1e-6 || largo(db) < 1e-6) continue;
      const dif = difAngulo(angulo(db), angulo(da));
      if (Math.abs(dif) < Math.abs(mejorDif)) { mejorDif = dif; giro = dif; }
    }
  }
  if (Math.abs(giro) > 0.01) { ajuste.giro = giro; ajuste.centro = { x: vo.x, y: vo.y }; }
  return { ajuste, dist: d };
}

/** Centro, borde de inicio y borde final de un sector en la pizarra (el volteo los cambia de sitio). */
function bordesDeSector(p: Pieza, def: DefinicionPieza): { c: Punto; inicio: number; fin: number } | null {
  const pol = def.contorno(p);
  if (pol.length < 3) return null;
  const c = puntoAPizarra(pol[0], p);
  const a = angulo(sub(puntoAPizarra(pol[1], p), c)), b = angulo(sub(puntoAPizarra(pol[pol.length - 1], p), c));
  return p.volteada ? { c, inicio: b, fin: a } : { c, inicio: a, fin: b };
}

function candidatoSector(m: Pieza, dm: DefinicionPieza, o: Pieza, dor: DefinicionPieza): Candidato | null {
  const sm = bordesDeSector(m, dm), so = bordesDeSector(o, dor);
  if (!sm || !so) return null;
  const d = largo(sub(so.c, sm.c));
  if (d >= UMBRAL_SECTOR) return null;
  const ajuste: AjusteEncaje = { dx: so.c.x - sm.c.x, dy: so.c.y - sm.c.y };
  const g1 = difAngulo(so.fin, sm.inicio), g2 = difAngulo(so.inicio, sm.fin);
  const g = Math.abs(g1) <= Math.abs(g2) ? g1 : g2;
  if (Math.abs(g) < GIRO_SECTOR && Math.abs(g) > 0.01) { ajuste.giro = g; ajuste.centro = { x: so.c.x, y: so.c.y }; }
  return { ajuste, dist: d };
}

/**
 * Cuánto hay que mover (y girar) el grupo `movidas` para que encaje con alguna de `otras`. `null` si nada queda lo
 * bastante cerca. Se queda con el encaje que menos mueve.
 */
export function encajar(movidas: readonly Pieza[], otras: readonly Pieza[], defs: Defs, umbral = 14): AjusteEncaje | null {
  let mejor: Candidato | null = null;
  for (const m of movidas) {
    const dm = defs[m.tipo];
    if (!dm || dm.encaje === 'ninguno') continue;
    for (const o of otras) {
      const dor = defs[o.tipo];
      if (!dor || dor.encaje === 'ninguno') continue;
      let c: Candidato | null = null;
      if (dm.encaje === 'sector' || dor.encaje === 'sector') {
        if (dm.encaje === 'sector' && dor.encaje === 'sector') c = candidatoSector(m, dm, o, dor);
      } else if (dm.encaje === 'bordes' && dor.encaje === 'bordes') {
        c = candidatoBordes(m, dm, o, dor, umbral);
      } else {
        c = candidatoVertices(m, dm, o, dor, umbral);
      }
      if (c && (!mejor || c.dist < mejor.dist)) mejor = c;
    }
  }
  return mejor ? mejor.ajuste : null;
}

/** Aplica un ajuste a unas piezas (para comprobarlo o para la vista previa): traslada y después gira. */
export function aplicarAjuste(piezas: readonly Pieza[], ajuste: AjusteEncaje): Pieza[] {
  const movidas = piezas.map(p => ({ ...p, x: p.x + ajuste.dx, y: p.y + ajuste.dy }));
  if (!ajuste.giro) return movidas;
  const c = ajuste.centro ?? centroDeGrupo(movidas);
  return movidas.map(p => {
    const q = girarPunto(p, ajuste.giro!, c);
    return { ...p, x: q.x, y: q.y, rot: normalizarGrados(p.rot + ajuste.giro!) };
  });
}
