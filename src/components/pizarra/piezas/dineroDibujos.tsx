/**
 * Dibujos de las monedas y los billetes (7-12-2026). Son esquemáticos y propios: el metal, el tamaño y el valor
 * bien grande, con un adorno geométrico que no copia ningún diseño oficial (nada de puentes, ventanas ni mapas).
 * Va aparte de `dinero.tsx` para que este archivo solo exporte componentes (fast refresh de Vite).
 */

import type { PropsDibujo } from '../../../lib/manipulativos/tipos';
import {
  DIAMETRO_MONEDA, MEDIDA_BILLETE, COLORES_BILLETE, centDeMoneda, eurosDeBillete, metalesDe, textoValor,
} from '../../../lib/manipulativos/dinero';

/** Las rayitas del canto, cada `paso` grados. */
function canto(r: number, paso: number, color: string) {
  const out = [];
  for (let a = 0; a < 360; a += paso) {
    const rad = (a * Math.PI) / 180;
    const c = Math.cos(rad), s = Math.sin(rad);
    out.push(
      <line
        key={a} x1={c * (r - 3.5)} y1={s * (r - 3.5)} x2={c * (r - 1)} y2={s * (r - 1)}
        stroke={color} strokeWidth={1} opacity={0.55}
      />,
    );
  }
  return out;
}

export function DibujoMoneda({ pieza, lang, seleccionada }: PropsDibujo) {
  const cent = centDeMoneda(pieza);
  const d = DIAMETRO_MONEDA[cent];
  const r = d / 2;
  const { centro, aro } = metalesDe(cent);
  const bimetalica = centro !== aro;
  const rc = bimetalica ? r * 0.7 : r - 4;
  // El número grande y la unidad («c» o «€») más pequeña, para que quepa bien grande hasta en la de 1 céntimo.
  const n = cent < 100 ? cent : cent / 100;
  const unidad = cent < 100 ? 'c' : '€';
  const cifras = String(n).length;
  const letra = Math.min(r * (bimetalica ? 0.78 : 0.85), (2 * rc * 0.9) / (cifras * 0.58 + 0.34));
  return (
    <g>
      <circle r={r - 1} fill={aro.relleno} stroke={aro.borde} strokeWidth={seleccionada ? 3 : 2} />
      {canto(r, cent >= 100 ? 10 : 15, aro.borde)}
      <circle r={rc} fill={centro.relleno} stroke={bimetalica ? aro.borde : centro.borde} strokeWidth={1.2} opacity={bimetalica ? 1 : 0.9} />
      {/* Un brillo arriba a la izquierda: se lee como metal. */}
      <path
        d={`M ${-rc * 0.72} ${-rc * 0.2} A ${rc * 0.78} ${rc * 0.78} 0 0 1 ${-rc * 0.2} ${-rc * 0.72}`}
        fill="none" stroke="#FFFFFF" strokeWidth={2} strokeLinecap="round" opacity={0.45}
      />
      <text
        x={0} y={0} textAnchor="middle" dominantBaseline="central"
        fontSize={letra} fontWeight={800} fill={centro.texto} style={{ fontFamily: 'inherit' }}
      >
        {lang === 'en' && <tspan fontSize={letra * 0.62}>{unidad}</tspan>}
        <tspan>{n}</tspan>
        {lang !== 'en' && <tspan fontSize={letra * 0.62} dx={1}>{unidad}</tspan>}
      </text>
    </g>
  );
}

export function DibujoBillete({ pieza, lang, seleccionada }: PropsDibujo) {
  const euros = eurosDeBillete(pieza);
  const { ancho, alto } = MEDIDA_BILLETE[euros];
  const c = COLORES_BILLETE[euros];
  const x0 = -ancho / 2, y0 = -alto / 2;
  const valor = textoValor(euros * 100, lang);
  const grande = alto * 0.27;
  const franja = ancho * 0.16;
  // El adorno: una roseta de círculos que se cortan, en el centro (lejos de los dos valores), y una retícula de rombos en la franja.
  const cx = -ancho * 0.05, cy = alto * 0.05, rr = alto * 0.17;
  const petalos = [];
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    petalos.push(
      <circle key={i} cx={cx + Math.cos(a) * rr * 0.55} cy={cy + Math.sin(a) * rr * 0.55} r={rr * 0.55}
        fill="none" stroke={c.franja} strokeWidth={1.4} opacity={0.75} />,
    );
  }
  const rombos = [];
  const paso = 14;
  for (let yy = y0 + 10; yy < -y0 - 6; yy += paso) {
    rombos.push(
      <path key={yy}
        d={`M ${x0 + franja / 2} ${yy} l 6 ${paso / 2} l -6 ${paso / 2} l -6 ${-paso / 2} Z`}
        fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={0.5} />,
    );
  }
  return (
    <g>
      <rect x={x0 + 1} y={y0 + 1} width={ancho - 2} height={alto - 2} rx={8}
        fill={c.fondo} stroke={c.franja} strokeWidth={seleccionada ? 3 : 2} />
      <rect x={x0 + 1} y={y0 + 1} width={franja} height={alto - 2} rx={8} fill={c.franja} />
      <rect x={x0 + franja - 8} y={y0 + 1} width={8} height={alto - 2} fill={c.franja} />
      {rombos}
      <circle cx={cx} cy={cy} r={rr * 1.18} fill="none" stroke={c.franja} strokeWidth={1} opacity={0.5} />
      {petalos}
      <rect x={x0 + franja + 10} y={-y0 - 22} width={ancho * 0.3} height={5} rx={2.5} fill={c.franja} opacity={0.6} />
      <text x={x0 + franja + 10} y={y0 + 8} dominantBaseline="hanging"
        fontSize={grande} fontWeight={800} fill={c.texto} style={{ fontFamily: 'inherit' }}>
        {valor}
      </text>
      <text x={-x0 - 10} y={-y0 - 8} textAnchor="end"
        fontSize={grande} fontWeight={800} fill={c.texto} style={{ fontFamily: 'inherit' }}>
        {valor}
      </text>
    </g>
  );
}
