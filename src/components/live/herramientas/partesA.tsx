/**
 * Piezas comunes de las herramientas en ventana del grupo A (recta numérica, marco de diez, tabla del 100, ábaco,
 * reloj de agujas y geoplano), con el aspecto de las de siempre (`PizarraWidgets.tsx`): sin tarjeta, cristal con la
 * tinta de la pizarra (`rgba(var(--pz-rgb), x)`) y botones de 44 px para el dedo.
 */
import type { ReactNode } from 'react';
import '../../../estilos/herramientasA.css';

interface PropsBoton {
  /** Lo que dice el botón al lector de pantalla y al pasar el ratón. */
  titulo: string;
  onClick: () => void;
  /** Con un valor, el botón es un interruptor (`aria-pressed`). */
  activo?: boolean;
  disabled?: boolean;
  /** Texto visible al lado del icono. */
  texto?: string;
  /** El botón de la acción principal, con el color de la herramienta. */
  principal?: boolean;
  children?: ReactNode;
}

export function BotonA({ titulo, onClick, activo, disabled, texto, principal, children }: PropsBoton) {
  const clase = ['hta-boton', texto ? 'hta-boton-texto' : '', principal ? 'hta-principal' : '', activo ? 'hta-activo' : ''].filter(Boolean).join(' ');
  return (
    <button
      type="button"
      className={clase}
      onClick={onClick}
      disabled={disabled}
      title={titulo}
      aria-label={titulo}
      aria-pressed={activo === undefined ? undefined : activo}
    >
      {children}
      {texto && <span aria-hidden="true">{texto}</span>}
    </button>
  );
}

export interface ColorA { hex: string; nombre: string }

/** Muestras de color para elegir (una pulsada a la vez). `nombre` ya traducido. */
export function ColoresA({ colores, elegido, onElegir, grupo, extra }: {
  colores: readonly ColorA[];
  elegido: number;
  onElegir: (i: number) => void;
  /** Nombre del grupo de muestras, ya traducido. */
  grupo: string;
  /** Algo más dentro del grupo (la goma de borrar de la tabla). */
  extra?: ReactNode;
}) {
  return (
    <div className="hta-colores" role="group" aria-label={grupo}>
      {colores.map((c, i) => (
        <button
          key={c.hex}
          type="button"
          className={`hta-muestra${elegido === i ? ' hta-muestra-on' : ''}`}
          title={c.nombre}
          aria-label={c.nombre}
          aria-pressed={elegido === i}
          onClick={() => onElegir(i)}
        >
          <span style={{ background: c.hex }} />
        </button>
      ))}
      {extra}
    </div>
  );
}

/** Una fila de controles que se parte en varias si la ventana es estrecha. */
export function BarraA({ children, etiqueta }: { children: ReactNode; etiqueta: string }) {
  return <div className="hta-barra" role="toolbar" aria-label={etiqueta}>{children}</div>;
}

/** Un desplegable con el aspecto de los botones. */
export function ElegirA({ titulo, valor, opciones, onCambiar }: {
  titulo: string;
  valor: string;
  opciones: readonly { valor: string; texto: string }[];
  onCambiar: (v: string) => void;
}) {
  return (
    <select className="hta-elegir" value={valor} onChange={e => onCambiar(e.target.value)} title={titulo} aria-label={titulo}>
      {opciones.map(o => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
    </select>
  );
}
