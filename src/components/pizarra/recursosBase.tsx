/**
 * Las herramientas de siempre de «Pizarra y herramientas», como recursos del menú lateral (7-12-2026): los mismos
 * identificadores, iconos y colores que `APPS` de `SecClassroom.tsx`, con una línea que dice para qué sirve cada una,
 * y las dos entradas de «Proyectar y jugar». Si cambia `APPS`, cambia también esto.
 */

import {
  Clock3, Disc3, Calculator, Volume2, ExternalLink, Timer as TimerIcon, Car, Hand, Dices, Users, Medal, ListChecks,
  StickyNote, QrCode, Flag, Gamepad2,
} from 'lucide-react';
import type { Categoria, ElementoRecurso } from '../../lib/manipulativos/tipos';

const ventana = (
  id: string, categoria: Categoria, nombre: string, descripcion: string, icono: ElementoRecurso['icono'], acento: string,
  palabras?: readonly string[],
): ElementoRecurso => ({ id, categoria, nombre, descripcion, icono, acento, palabras, que: { clase: 'ventana', tipo: id } });

export const RECURSOS_BASE: ElementoRecurso[] = [
  ventana('timer', 'tiempo', 'Temporizador', 'Cuenta atrás con aviso al terminar.', <Clock3 size={19} />, '#22d3ee', ['tiempo', 'minutos', 'cuenta atrás']),
  ventana('stopwatch', 'tiempo', 'Cronómetro', 'Mide cuánto se tarda, con vueltas.', <TimerIcon size={19} />, '#fb923c', ['tiempo', 'segundos']),
  ventana('clock', 'tiempo', 'Reloj y fecha', 'La hora y el día, en grande.', <Clock3 size={19} />, '#60a5fa', ['hora', 'día']),

  ventana('traffic', 'clase', 'Semáforo', 'Rojo, ámbar o verde para el ritmo de la clase.', <Car size={19} />, '#4ade80', ['ruido', 'silencio']),
  ventana('symbols', 'clase', 'Símbolos de trabajo', 'Cómo se trabaja ahora: en silencio, en pareja, en grupo.', <Hand size={19} />, '#c084fc', ['normas', 'silencio']),
  ventana('agenda', 'clase', 'Plan del día', 'Lo que se hará hoy, con casillas para marcar.', <ListChecks size={19} />, '#a3e635', ['sesión', 'agenda']),
  ventana('note', 'clase', 'Nota', 'Un texto corto a la vista de todos.', <StickyNote size={19} />, '#facc15', ['texto', 'aviso']),

  ventana('wheel', 'participacion', 'Ruleta', 'Elige al azar quién sale, sin repetir.', <Disc3 size={19} />, '#a78bfa', ['azar', 'sorteo', 'nombres']),
  ventana('groups', 'participacion', 'Grupos', 'Reparte la clase en grupos al azar.', <Users size={19} />, '#f472b6', ['equipos']),
  ventana('dice', 'participacion', 'Dados', 'Lanza uno o varios dados.', <Dices size={19} />, '#f87171', ['azar']),
  ventana('score', 'participacion', 'Marcador', 'Los puntos de cada equipo.', <Medal size={19} />, '#2dd4bf', ['puntos', 'equipos']),

  ventana('calc', 'utilidades', 'Calculadora', 'Cuentas en grande, para que se vean.', <Calculator size={19} />, '#f472b6', ['operaciones']),
  ventana('noise', 'utilidades', 'Sonómetro', 'Mide el ruido de la clase con el micrófono.', <Volume2 size={19} />, '#34d399', ['ruido', 'micrófono']),
  ventana('embed', 'utilidades', 'Contenido', 'Un vídeo, una imagen o una web dentro de la pizarra.', <ExternalLink size={19} />, '#fbbf24', ['vídeo', 'imagen', 'web']),
  ventana('qr', 'utilidades', 'Código QR', 'Un enlace en código QR para abrirlo con el móvil.', <QrCode size={19} />, '#e2e8f0', ['enlace']),

  {
    id: 'reto', categoria: 'proyectar', nombre: 'Proyectar una ficha',
    descripcion: 'Una ficha, un escape room o unas tarjetas, a pantalla completa.',
    icono: <Flag size={19} />, acento: '#fb923c', palabras: ['escape room', 'tarjetas'], que: { clase: 'accion', accion: 'reto' },
  },
  {
    id: 'juegos', categoria: 'proyectar', nombre: 'Juegos para la clase',
    descripcion: 'Juegos por áreas para jugar por equipos.',
    icono: <Gamepad2 size={19} />, acento: '#f87171', palabras: ['jugar', 'equipos'], que: { clase: 'accion', accion: 'juegos' },
  },
];
