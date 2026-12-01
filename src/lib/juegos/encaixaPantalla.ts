/**
 * Lo de la pantalla de «Encaixa!» que no es un componente (1-12-2026): dónde están los dibujos del dueño, cuántas
 * bandejas y encargos caben según el tamaño de la pantalla y qué hay debajo de un dedo al soltar una pieza.
 */
import type { IndiceEquipo } from './equipos';
import type { Tramo } from './tramos';

/** Un hueco de imagen de «Encaixa!» (docs/JUEGOS.md): si el dibujo no está, se pinta el de código. */
export const HUECO_ENCAIXA = (nom: string): string => `juegos/encaixa/${nom}.webp`;

/** Cuántas bandejas se ven y cuántos encargos tiene cada taller, por el tamaño de la pantalla. */
export function disposicioPer(w: number, h: number, horitzontal: boolean, tramo: Tramo, solo: boolean): { safates: number; maxEnc: number } {
  const vmin = Math.min(w, h) / 100;
  const pw = Math.min(124, Math.max(76, 10 * vmin));
  const ph = Math.min(96, Math.max(58, 7.5 * vmin));
  const base = tramo === 'p12' ? 6 : 8;
  const llarg = horitzontal ? w - 24 : h - (solo ? 150 : 230);
  const safates = Math.max(4, Math.min(base, Math.floor(llarg / (horitzontal ? pw + 16 : ph + 22))));
  const maxEnc = solo ? 4 : horitzontal && w < 700 ? 2 : 3;
  return { safates, maxEnc };
}


/** Lo que hay debajo de un punto de la pantalla: un encargo de un taller, un cajón o nada. */
export type Desti = { tipo: 'encarrec'; equip: IndiceEquipo; uid: number } | { tipo: 'cajo'; equip: IndiceEquipo } | null;

const MARGE = 28;

/** Dónde se suelta: lo que hay debajo del dedo o, si no, el encargo o el cajón más cercano a menos de 28 px. */
export function destiEn(clientX: number, clientY: number, arrel: ParentNode | null): Desti {
  const llegir = (el: Element | null): Desti => {
    const enc = el?.closest<HTMLElement>('[data-encarrec]');
    if (enc) return { tipo: 'encarrec', equip: Number(enc.dataset.equip) as IndiceEquipo, uid: Number(enc.dataset.encarrec) };
    const cajo = el?.closest<HTMLElement>('[data-cajo]');
    if (cajo) return { tipo: 'cajo', equip: Number(cajo.dataset.cajo) as IndiceEquipo };
    return null;
  };
  if (typeof document.elementsFromPoint === 'function') {
    for (const el of document.elementsFromPoint(clientX, clientY)) {
      if (el.closest('.en-peca')) continue;
      const d = llegir(el);
      if (d) return d;
    }
  }
  let millor: { d: number; el: Element } | null = null;
  for (const el of arrel?.querySelectorAll('[data-encarrec], [data-cajo]') ?? []) {
    const r = el.getBoundingClientRect();
    const dx = Math.max(r.left - clientX, 0, clientX - r.right);
    const dy = Math.max(r.top - clientY, 0, clientY - r.bottom);
    const d = Math.hypot(dx, dy);
    if (d <= MARGE && (!millor || d < millor.d)) millor = { d, el };
  }
  return millor ? llegir(millor.el) : null;
}

