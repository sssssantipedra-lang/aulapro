// @vitest-environment jsdom
/**
 * Arrastrar en los juegos (30-11-2026): la posición dentro de la zona (también girada), cada cosa con su dedo, dos a
 * la vez, un segundo dedo no la coge y nunca se sale de la zona.
 */
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { render, fireEvent, cleanup, act } from '@testing-library/react';
import { useRef } from 'react';
import { puntoEnZona, useArrastre, type PuntoArrastre } from './useArrastre';

class PointerEventFalso extends MouseEvent {
  pointerId: number; pointerType: string;
  constructor(tipo: string, init: PointerEventInit = {}) { super(tipo, init); this.pointerId = init.pointerId ?? 1; this.pointerType = init.pointerType ?? 'touch'; }
}
beforeEach(() => {
  vi.stubGlobal('PointerEvent', PointerEventFalso);
  vi.stubGlobal('requestAnimationFrame', undefined);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue({ left: 100, top: 0, width: 400, height: 200, right: 500, bottom: 200, x: 100, y: 0, toJSON: () => ({}) } as DOMRect);
});
afterEach(() => { cleanup(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('puntoEnZona', () => {
  it('en píxeles y en fracción, sin salirse, y dado la vuelta en la mitad girada', () => {
    const caja = { left: 100, top: 0, width: 400, height: 200 };
    expect(puntoEnZona(caja, 200, 50)).toEqual({ x: 100, y: 50, fx: 0.25, fy: 0.25, dentro: true });
    expect(puntoEnZona(caja, 900, -50)).toMatchObject({ fx: 1, fy: 0, dentro: false });
    expect(puntoEnZona(caja, 200, 50, true)).toMatchObject({ fx: 0.75, fy: 0.75 });
  });
});

function Prueba({ registro }: { registro: string[] }) {
  const zona = useRef<HTMLDivElement>(null);
  const { asas, arrastrando } = useArrastre<string>({
    zona,
    alEmpezar: (d, _p, id) => { registro.push(`coge ${d} ${id}`); return d !== 'fija'; },
    alMover: (d, p: PuntoArrastre) => registro.push(`mueve ${d} ${p.fx.toFixed(2)}`),
    alSoltar: (d, p, c) => registro.push(`suelta ${d} ${p.fx.toFixed(2)}${c ? ' cancelado' : ''}`),
  });
  return (
    <div ref={zona}>
      {['a', 'b', 'fija'].map(d => <span key={d} data-testid={d} data-cogida={arrastrando(d) || undefined} {...asas(d)} />)}
    </div>
  );
}

describe('useArrastre', () => {
  it('cada cosa con su dedo, dos a la vez; un segundo dedo no la coge; lo rechazado no se coge', () => {
    const registro: string[] = [];
    const { getByTestId } = render(<Prueba registro={registro} />);
    const a = getByTestId('a'), b = getByTestId('b');
    fireEvent.pointerDown(a, { pointerId: 1, clientX: 140 });
    fireEvent.pointerDown(b, { pointerId: 2, clientX: 300 });
    fireEvent.pointerDown(a, { pointerId: 3, clientX: 400 });
    expect(a.dataset.cogida).toBe('true');
    expect(b.dataset.cogida).toBe('true');
    fireEvent.pointerMove(a, { pointerId: 1, clientX: 200 });
    // Un dedo que no es el suyo no mueve la otra
    fireEvent.pointerMove(b, { pointerId: 1, clientX: 100 });
    fireEvent.pointerMove(b, { pointerId: 2, clientX: 900 });
    fireEvent.pointerUp(a, { pointerId: 1, clientX: 220 });
    fireEvent.pointerCancel(b, { pointerId: 2 });
    fireEvent.pointerDown(getByTestId('fija'), { pointerId: 4, clientX: 140 });
    expect(registro).toEqual([
      'coge a 1', 'coge b 2', 'mueve a 0.25', 'mueve b 1.00', 'mueve a 0.30', 'suelta a 0.30', 'suelta b 1.00 cancelado', 'coge fija 4',
    ]);
    expect(a.dataset.cogida).toBeUndefined();
    expect(getByTestId('fija').dataset.cogida).toBeUndefined();
  });
});

function Desmontable({ registro, ver, activo }: { registro: string[]; ver: boolean; activo: boolean }) {
  const zona = useRef<HTMLDivElement>(null);
  const { asas, arrastrando } = useArrastre<string>({
    zona, activo,
    alSoltar: (d, _p, c) => registro.push(`suelta ${d}${c ? ' cancelado' : ''}`),
  });
  return (
    <div ref={zona} data-testid="zona" data-cogida={arrastrando('a') || undefined}>
      {ver && <span data-testid="a" {...asas('a')} />}
    </div>
  );
}

describe('useArrastre: nada se queda colgado', () => {
  it('si la cosa se desmonta a medio arrastre, al levantar el dedo se suelta cancelada', () => {
    const registro: string[] = [];
    const { getByTestId, rerender } = render(<Desmontable registro={registro} ver activo />);
    fireEvent.pointerDown(getByTestId('a'), { pointerId: 7, clientX: 140 });
    expect(getByTestId('zona').dataset.cogida).toBe('true');
    rerender(<Desmontable registro={registro} ver={false} activo />);
    act(() => { window.dispatchEvent(new PointerEventFalso('pointerup', { pointerId: 7 })); });
    expect(registro).toEqual(['suelta a cancelado']);
    expect(getByTestId('zona').dataset.cogida).toBeUndefined();
  });

  it('si el juego deja de estar activo (la pausa), lo que se arrastraba se suelta cancelado y no se puede soltar después', () => {
    const registro: string[] = [];
    const { getByTestId, rerender } = render(<Desmontable registro={registro} ver activo />);
    fireEvent.pointerDown(getByTestId('a'), { pointerId: 8, clientX: 140 });
    rerender(<Desmontable registro={registro} ver activo={false} />);
    fireEvent.pointerUp(getByTestId('a'), { pointerId: 8, clientX: 300 });
    expect(registro).toEqual(['suelta a cancelado']);
  });
});
