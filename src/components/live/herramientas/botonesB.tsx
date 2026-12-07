/**
 * Botones de las herramientas en ventana del grupo B (balanza, ejes, máquina de funciones, monedas, ruleta de
 * colores y recuento), con el aspecto de los de siempre (`PizarraWidgets.tsx`): cristal con la tinta de la pizarra
 * y el botón principal con el color de la herramienta. Algo más grandes, para el dedo en una pantalla digital.
 */
import type { ReactNode } from 'react';

/** Un botón de solo icono, de 44 px, con su nombre en `aria-label` y `title`. */
export function BotonIcono({ onClick, nombre, children, disabled, pulsado, pequeno }: {
  onClick: () => void; nombre: string; children: ReactNode; disabled?: boolean; pulsado?: boolean; pequeno?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={nombre}
      aria-label={nombre}
      aria-pressed={pulsado}
      disabled={disabled}
      className={`htb-icono${pequeno ? ' htb-icono-peq' : ''}`}
    >
      {children}
    </button>
  );
}

/** El botón principal de la herramienta (lanzar, girar, meter el número). */
export function BotonPrincipal({ onClick, children, disabled, nombre }: { onClick: () => void; children: ReactNode; disabled?: boolean; nombre?: string }) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="htb-principal" aria-label={nombre} title={nombre}>
      {children}
    </button>
  );
}

/** Un botón con texto, sin el color de la herramienta (empezar de nuevo, vaciar, opciones). */
export function BotonSuave({ onClick, children, disabled, pulsado, nombre, expandido }: {
  onClick: () => void; children: ReactNode; disabled?: boolean; pulsado?: boolean; nombre?: string; expandido?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={pulsado}
      aria-expanded={expandido}
      aria-label={nombre}
      title={nombre}
      className={`htb-suave${pulsado ? ' htb-on' : ''}`}
    >
      {children}
    </button>
  );
}
