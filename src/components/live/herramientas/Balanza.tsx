import { useState } from 'react';
import { Plus, Minus, Eye, EyeOff, Eraser, Sparkles, ArrowDownUp } from 'lucide-react';
import { useI18n } from '../../../i18n';
import { usePersistido } from '../usePersistido';
import { claveDatos } from '../../../lib/pizarraAula';
import {
  BALANZA_INICIAL, esEstadoBalanza, inclinacion, equilibrada, ecuacionEnTexto, cambiarPieza, quitarDeLosDos,
  sePuedeQuitarDeLosDos, anularParejas, hayParejasQueSeAnulan, xDespejada, vaciarBalanza, cambiarValorX, peso,
  MAX_POR_CLASE, MIN_X, MAX_X, CLASES_PIEZA, type ClasePieza, type Lado, type Platillo,
} from '../../../lib/manipulativos/balanza';
import type { PropsHerramienta } from './tipos';
import { BotonIcono, BotonSuave } from './botonesB';
import '../../../estilos/herramientasB.css';

/* Colores fijos de las piezas (se leen en los dos fondos), con su contorno y su texto. */
const PIEZA: Record<ClasePieza, { relleno: string; borde: string; texto: string; rotulo: string }> = {
  x: { relleno: '#f2b631', borde: '#9a6a00', texto: '#2a1a00', rotulo: 'x' },
  uno: { relleno: '#4a6491', borde: '#2b3d5e', texto: '#ffffff', rotulo: '1' },
  menosX: { relleno: '#e5566f', borde: '#9c2238', texto: '#2b0510', rotulo: '−x' },
  menosUno: { relleno: '#f3a5b6', borde: '#b8506a', texto: '#2b0510', rotulo: '−1' },
};

const NOMBRE_PIEZA: Record<ClasePieza, string> = {
  x: 'una caja de x', uno: 'una pesa de 1', menosX: 'un globo de −x', menosUno: 'un globo de −1',
};

/* La escena: barra de 2 × 145 sobre el pivote (220, 34); cada platillo cuelga 196 por debajo de su punta. */
const W = 440, H = 340, PX = 220, PY = 34, L = 145, CUELGA = 196, ANCHO_PLATO = 142;

function Pesas({ p, cx, base }: { p: Platillo; cx: number; base: number }) {
  const cosas: React.ReactNode[] = [];
  // Cajas de x: hasta 5 por fila, de abajo arriba.
  const anchoX = 25, altoX = 30;
  for (let i = 0; i < p.x; i++) {
    const fila = Math.floor(i / 5), col = i % 5;
    const enFila = Math.min(5, p.x - fila * 5);
    const x = cx - (enFila * (anchoX + 2)) / 2 + col * (anchoX + 2);
    const y = base - (fila + 1) * (altoX + 2);
    cosas.push(
      <g key={`x${i}`}>
        <rect x={x} y={y} width={anchoX} height={altoX} rx={4} fill={PIEZA.x.relleno} stroke={PIEZA.x.borde} strokeWidth={1.5} />
        <text x={x + anchoX / 2} y={y + altoX / 2 + 6} textAnchor="middle" fontSize={17} fontWeight={800} fontStyle="italic" fill={PIEZA.x.texto}>x</text>
      </g>,
    );
  }
  // Pesas de 1 encima de las cajas: hasta 7 por fila.
  const filasX = Math.ceil(p.x / 5);
  const sueloUnos = base - filasX * (altoX + 2);
  const lado1 = 17;
  for (let i = 0; i < p.uno; i++) {
    const fila = Math.floor(i / 7), col = i % 7;
    const enFila = Math.min(7, p.uno - fila * 7);
    const x = cx - (enFila * (lado1 + 2)) / 2 + col * (lado1 + 2);
    const y = sueloUnos - (fila + 1) * (lado1 + 2);
    cosas.push(
      <g key={`u${i}`}>
        <path d={`M${x + 3} ${y + lado1} L${x + lado1 - 3} ${y + lado1} L${x + lado1} ${y + 5} L${x} ${y + 5} Z`} fill={PIEZA.uno.relleno} stroke={PIEZA.uno.borde} strokeWidth={1.2} />
        <rect x={x + lado1 / 2 - 3} y={y} width={6} height={6} rx={2} fill="none" stroke={PIEZA.uno.borde} strokeWidth={1.5} />
        <text x={x + lado1 / 2} y={y + lado1 - 2.5} textAnchor="middle" fontSize={10} fontWeight={800} fill={PIEZA.uno.texto}>1</text>
      </g>,
    );
  }
  return <>{cosas}</>;
}

function Globos({ p, cx, base }: { p: Platillo; cx: number; base: number }) {
  const cosas: React.ReactNode[] = [];
  const techo = base - 108; // por encima de lo que hay en el plato
  const todos: ClasePieza[] = [...Array(p.menosX).fill('menosX'), ...Array(p.menosUno).fill('menosUno')];
  const porFila = 6, paso = 22;
  todos.forEach((clase, i) => {
    const fila = Math.floor(i / porFila), col = i % porFila;
    const enFila = Math.min(porFila, todos.length - fila * porFila);
    const x = cx - ((enFila - 1) * paso) / 2 + col * paso;
    const y = techo - fila * 26;
    const grande = clase === 'menosX';
    const c = PIEZA[clase];
    cosas.push(
      <g key={`g${i}`}>
        <line x1={x} y1={y + (grande ? 13 : 10)} x2={cx} y2={base - 2} className="htb-tinta-trazo" strokeWidth={0.8} strokeOpacity={0.35} />
        <ellipse cx={x} cy={y} rx={grande ? 10.5 : 9} ry={grande ? 13 : 10} fill={c.relleno} stroke={c.borde} strokeWidth={1.2} />
        <text x={x} y={y + 3.5} textAnchor="middle" fontSize={grande ? 9.5 : 9} fontWeight={800} fill={c.texto}>{c.rotulo}</text>
      </g>,
    );
  });
  return <>{cosas}</>;
}

function Plato({ lado, p, giro }: { lado: Lado; p: Platillo; giro: number }) {
  const s = lado === 'izq' ? -1 : 1;
  const rad = (giro * Math.PI) / 180;
  const dx = s * L * Math.cos(rad) - s * L;
  const dy = s * L * Math.sin(rad);
  const cx = PX + s * L, base = PY + CUELGA;
  return (
    <g>
      <g className="htb-bal-mueve" style={{ transform: `translate(${dx}px, ${dy}px)` }}>
        <line x1={cx} y1={PY} x2={cx - ANCHO_PLATO / 2 + 6} y2={base} className="htb-tinta-trazo" strokeWidth={1.4} strokeOpacity={0.5} />
        <line x1={cx} y1={PY} x2={cx + ANCHO_PLATO / 2 - 6} y2={base} className="htb-tinta-trazo" strokeWidth={1.4} strokeOpacity={0.5} />
        <Globos p={p} cx={cx} base={base} />
        <Pesas p={p} cx={cx} base={base} />
        <path d={`M${cx - ANCHO_PLATO / 2} ${base} L${cx + ANCHO_PLATO / 2} ${base} L${cx + ANCHO_PLATO / 2 - 14} ${base + 12} L${cx - ANCHO_PLATO / 2 + 14} ${base + 12} Z`}
          className="htb-tinta-plato" strokeWidth={2} strokeLinejoin="round" />
      </g>
    </g>
  );
}

export default function Balanza({ uid, tono }: PropsHerramienta) {
  const { t } = useI18n();
  const [e, setE] = usePersistido(claveDatos(uid, 'balanza'), BALANZA_INICIAL, esEstadoBalanza);
  const [clase, setClase] = useState<ClasePieza>('x');
  const giro = inclinacion(e);
  const eq = equilibrada(e);
  const despejada = eq ? xDespejada(e) : null;
  const nombrePieza = t(NOMBRE_PIEZA[clase]);

  const estado = eq
    ? t('La balanza está equilibrada')
    : giro > 0 ? t('Pesa más el platillo derecho') : t('Pesa más el platillo izquierdo');

  const controlesLado = (lado: Lado) => (
    <div className="htb-bal-lado" role="group" aria-label={lado === 'izq' ? t('Platillo izquierdo') : t('Platillo derecho')}>
      <BotonIcono
        nombre={lado === 'izq' ? t('Quitar {pieza} del platillo izquierdo', { pieza: nombrePieza }) : t('Quitar {pieza} del platillo derecho', { pieza: nombrePieza })}
        onClick={() => setE(x => cambiarPieza(x, lado, clase, -1))}
        disabled={e[lado][clase] <= 0}
      ><Minus size={18} /></BotonIcono>
      <span className="htb-bal-cuenta" aria-hidden>{e[lado][clase]}</span>
      <BotonIcono
        nombre={lado === 'izq' ? t('Poner {pieza} en el platillo izquierdo', { pieza: nombrePieza }) : t('Poner {pieza} en el platillo derecho', { pieza: nombrePieza })}
        onClick={() => setE(x => cambiarPieza(x, lado, clase, 1))}
        disabled={e[lado][clase] >= MAX_POR_CLASE}
      ><Plus size={18} /></BotonIcono>
    </div>
  );

  return (
    <div className="htb htb-balanza" data-tono={tono}>
      <div className="htb-bal-escena">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img"
          aria-label={t('Balanza: {ecuacion}. {estado}', { ecuacion: ecuacionEnTexto(e), estado })}>
          {/* Pie */}
          <path d={`M${PX - 60} ${H - 4} L${PX + 60} ${H - 4} L${PX + 24} ${H - 22} L${PX - 24} ${H - 22} Z`} className="htb-tinta-plato" strokeWidth={2} strokeLinejoin="round" />
          <line x1={PX} y1={H - 22} x2={PX} y2={PY} className="htb-tinta-trazo" strokeWidth={6} strokeLinecap="round" strokeOpacity={0.7} />
          <Plato lado="izq" p={e.izq} giro={giro} />
          <Plato lado="der" p={e.der} giro={giro} />
          {/* Barra */}
          <g transform={`translate(${PX} ${PY})`}>
            <g className="htb-bal-mueve" style={{ transform: `rotate(${giro}deg)`, transformOrigin: '0px 0px' }}>
              <rect x={-L - 6} y={-4} width={2 * L + 12} height={8} rx={4} className="htb-tinta-relleno" fillOpacity={0.85} />
              <circle cx={-L} cy={0} r={4} className="htb-tinta-relleno" />
              <circle cx={L} cy={0} r={4} className="htb-tinta-relleno" />
              <path d="M0 -4 L-7 -24 L7 -24 Z" fill="var(--pz-accent, #fbbf24)" />
            </g>
            <circle cx={0} cy={0} r={8} className="htb-tinta-relleno" />
          </g>
        </svg>
      </div>

      <div className="htb-bal-ecuacion" aria-live="polite">
        <span className="htb-bal-texto">{ecuacionEnTexto(e)}</span>
        <span className={`htb-bal-estado${eq ? ' htb-ok' : ''}`}>{estado}</span>
        {despejada && <span className="htb-bal-sol">{t('¡Has despejado la x! x = {valor}', { valor: String(despejada.valor).replace('-', '−') })}</span>}
      </div>

      <div className="htb-bal-controles">
        {controlesLado('izq')}
        <div className="htb-bal-piezas" role="radiogroup" aria-label={t('Pieza que pones o quitas')}>
          {CLASES_PIEZA.map(c => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={clase === c}
              aria-label={t(NOMBRE_PIEZA[c])}
              title={t(NOMBRE_PIEZA[c])}
              onClick={() => setClase(c)}
              className={`htb-bal-pieza${clase === c ? ' htb-on' : ''}`}
            >
              <span className={c === 'menosX' || c === 'menosUno' ? 'htb-bal-chip htb-globo' : 'htb-bal-chip'}
                style={{ background: PIEZA[c].relleno, borderColor: PIEZA[c].borde, color: PIEZA[c].texto }}>
                {PIEZA[c].rotulo}
              </span>
            </button>
          ))}
        </div>
        {controlesLado('der')}
      </div>

      <div className="htb-fila htb-bal-acciones">
        <BotonSuave onClick={() => setE(x => quitarDeLosDos(x, clase))} disabled={!sePuedeQuitarDeLosDos(e, clase)}
          nombre={t('Quitar {pieza} de los dos lados', { pieza: nombrePieza })}>
          <ArrowDownUp size={15} />{t('Quitar lo mismo de los dos lados')}
        </BotonSuave>
        {hayParejasQueSeAnulan(e) && (
          <BotonSuave onClick={() => setE(anularParejas)} nombre={t('Quitar las parejas que se anulan (una pesa y un globo iguales)')}>
            <Sparkles size={15} />{t('Anular parejas')}
          </BotonSuave>
        )}
        <BotonSuave onClick={() => setE(vaciarBalanza)} nombre={t('Vaciar los dos platillos')}><Eraser size={15} />{t('Vaciar la balanza')}</BotonSuave>
        <BotonSuave onClick={() => setE(x => ({ ...x, mostrarX: !x.mostrarX }))} pulsado={e.mostrarX}
          nombre={e.mostrarX ? t('Ocultar el valor de x') : t('Mostrar el valor de x')}>
          {e.mostrarX ? <EyeOff size={15} /> : <Eye size={15} />}{e.mostrarX ? t('Ocultar el valor de x') : t('Mostrar el valor de x')}
        </BotonSuave>
        {e.mostrarX && (
          <div className="htb-fila htb-bal-valor" role="group" aria-label={t('Valor de x')}>
            <BotonIcono nombre={t('Bajar el valor de x')} onClick={() => setE(x => cambiarValorX(x, x.valorX - 1))} disabled={e.valorX <= MIN_X}><Minus size={16} /></BotonIcono>
            <span className="htb-bal-valor-n">x = {String(e.valorX).replace('-', '−')}</span>
            <BotonIcono nombre={t('Subir el valor de x')} onClick={() => setE(x => cambiarValorX(x, x.valorX + 1))} disabled={e.valorX >= MAX_X}><Plus size={16} /></BotonIcono>
            <span className="htb-nota">{t('Izquierda {a}, derecha {b}', { a: peso(e.izq, e.valorX), b: peso(e.der, e.valorX) })}</span>
          </div>
        )}
      </div>
    </div>
  );
}
