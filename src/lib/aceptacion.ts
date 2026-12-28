/**
 * Una sola casilla para entrar (28-12-2026, petición del dueño: «muchas pantallas de aceptar cosas»). Mientras dura el
 * acceso anticipado gratuito, la casilla de las condiciones (`components/AceptarCondiciones.tsx`) dice también hasta
 * cuándo es gratis, así que quien la marca no ve después `components/AvisoAccesoAnticipado.tsx`. Ese aviso queda para
 * quien ya tenía la sesión abierta y no ha confirmado la fecha vigente.
 */
import { ACCESO_ANTICIPADO } from '../platform/cuentaWeb';
import { avisoBetaVisto, marcarAvisoBetaVisto } from './avisoBeta';
import { aceptarCondiciones, condicionesAceptadas } from './condiciones';

/** ¿Está ya todo aceptado en este dispositivo? Solo entonces la casilla de la entrada sale marcada. */
export const todoAceptado = () => condicionesAceptadas() && (!ACCESO_ANTICIPADO || avisoBetaVisto());

/** Lo que se guarda al seguir con la casilla marcada. */
export function aceptarTodo() {
  aceptarCondiciones();
  if (ACCESO_ANTICIPADO) marcarAvisoBetaVisto();
}
