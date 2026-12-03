/**
 * El banco de 1.º y 2.º de ESO de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4): oraciones
 * simples escritas a mano, sintagma a sintagma, con su función y sus rasgos. Cada vagón es un sintagma («Mi hermana»,
 * «regaló», «un libro», «a su amiga», «en la biblioteca»). Las trampas las fabrica el código (`lib/juegos/trenManos.ts`):
 * el verbo en el otro número, el atributo o el predicativo que no concuerda y el complemento de persona sin «a».
 *
 * - `VALENCIAS_E12`: lo que admite cada verbo (complemento directo de cosa o de persona, indirecto, si es copulativo o
 *   estrictamente intransitivo). La conjugación sale de `conjugar.ts`.
 * - `ADJETIVOS_E12`: las cuatro formas de los atributos y predicativos.
 * - `ORACIONES_E12`: la oración, la consigna a la que sirve y un complemento más que encaja (sitio para la
 *   creatividad). Los términos de las funciones son los del «Glosario de términos gramaticales» (RAE y ASALE, 2019), y
 *   solo casos claros: nada de predicativo frente a complemento circunstancial de modo.
 * Sin nombres de personas: «mi hermana», «la directora», «los alumnos».
 */
import type { FormasAdj } from '../../trenFrase';
import type { OracionE12, SintagmaE12, ValenciaE12 } from './tren-tipos';
import type { Tiempo } from '../../conjugar';

const val = (lema: string, o: Omit<ValenciaE12, 'lema'>): ValenciaE12 => ({ lema, ...o });

export const VALENCIAS_E12: Readonly<Record<string, ValenciaE12>> = Object.fromEntries([
  // Con complemento directo de cosa y complemento indirecto
  val('regalar', { cd: 'cosa', ci: true, cdOblig: true }), val('contar', { cd: 'cosa', ci: true }), val('explicar', { cd: 'cosa', ci: true }),
  val('enviar', { cd: 'cosa', ci: true, cdOblig: true }), val('preparar', { cd: 'cosa', ci: true }), val('entregar', { cd: 'cosa', ci: true, cdOblig: true }),
  val('escribir', { cd: 'cosa', ci: true }), val('prestar', { cd: 'cosa', ci: true, cdOblig: true }), val('traer', { cd: 'cosa', ci: true }),
  val('dar', { cd: 'cosa', ci: true, cdOblig: true }), val('mostrar', { cd: 'cosa', ci: true, cdOblig: true }), val('comprar', { cd: 'cosa', ci: true }),
  val('enseñar', { cd: 'cosa', ci: true }), val('devolver', { cd: 'cosa', ci: true, cdOblig: true }),
  // Con complemento directo de persona (con «a»)
  val('felicitar', { cd: 'persona', cdOblig: true }), val('rescatar', { cd: 'persona', cdOblig: true }), val('atender', { cd: 'persona' }),
  val('saludar', { cd: 'persona' }), val('ayudar', { cd: 'persona' }), val('invitar', { cd: 'persona' }), val('aplaudir', { cd: 'persona' }),
  val('llamar', { cd: 'persona' }), val('acompañar', { cd: 'persona' }),
  // De cosa o de persona
  val('esperar', { cd: 'ambos' }), val('visitar', { cd: 'ambos', cdOblig: true }), val('buscar', { cd: 'ambos', cdOblig: true }),
  // Copulativos
  val('ser', { cd: null, cop: true }), val('estar', { cd: null, cop: true }), val('parecer', { cd: null, cop: true }),
  // Sin complemento directo
  val('llegar', { cd: null, intransitivo: true }), val('volver', { cd: null, intransitivo: true }), val('salir', { cd: null, intransitivo: true }),
  val('regresar', { cd: null, intransitivo: true }), val('entrar', { cd: null, intransitivo: true }), val('caminar', { cd: null }),
  val('dormir', { cd: null }), val('nadar', { cd: null }), val('trabajar', { cd: null }), val('estudiar', { cd: 'cosa' }), val('jugar', { cd: null }),
  val('parar', { cd: null }), val('terminar', { cd: 'cosa' }),
  // Con complemento directo de cosa
  val('leer', { cd: 'cosa', ci: true }), val('tocar', { cd: 'cosa' }), val('construir', { cd: 'cosa', cdOblig: true }), val('vender', { cd: 'cosa', ci: true }),
  val('celebrar', { cd: 'cosa', cdOblig: true }),
].map(v => [v.lema, v]));

/** Las cuatro formas: masculino y femenino, singular y plural. */
const o = (ms: string): FormasAdj => { const r = ms.slice(0, -1); return { ms, fs: `${r}a`, mp: `${ms}s`, fp: `${r}as` }; };
const inv = (s: string, p: string): FormasAdj => ({ ms: s, fs: s, mp: p, fp: p });

export const ADJETIVOS_E12: Readonly<Record<string, FormasAdj>> = {
  delicioso: o('delicioso'), nevado: o('nevado'), simpático: o('simpático'), aburrido: o('aburrido'), difícil: inv('difícil', 'difíciles'),
  cansado: o('cansado'), caliente: inv('caliente', 'calientes'), luminoso: o('luminoso'), vacío: o('vacío'), enorme: inv('enorme', 'enormes'),
  nuevo: o('nuevo'), abierto: o('abierto'), fácil: inv('fácil', 'fáciles'), nervioso: o('nervioso'), contento: o('contento'),
  agotado: o('agotado'), feliz: inv('feliz', 'felices'), hambriento: o('hambriento'), emocionado: o('emocionado'), mojado: o('mojado'),
  sucio: o('sucio'), tranquilo: o('tranquilo'), sonriente: inv('sonriente', 'sonrientes'), empapado: o('empapado'), limpio: o('limpio'),
  silencioso: o('silencioso'), preocupado: o('preocupado'), satisfecho: o('satisfecho'), orgulloso: o('orgulloso'), frío: o('frío'),
};

type GN = 'ms' | 'fs' | 'mp' | 'fp';
const gn = (x: GN) => ({ g: x[0] as 'm' | 'f', n: x[1] as 's' | 'p' });
const sn = (texto: string, x: GN, ser = true, pers?: 1 | 2): SintagmaE12 => ({ cat: 'sn', texto, ...gn(x), ser, ...(pers ? { pers } : {}) });
const cosa = (texto: string, x: GN): SintagmaE12 => sn(texto, x, false);
const a = (texto: string, x: GN): SintagmaE12 => ({ cat: 'a', texto, ...gn(x) });
const cc = (texto: string, funcion: Extract<SintagmaE12, { cat: 'cc' }>['funcion']): SintagmaE12 => ({ cat: 'cc', texto, funcion });
const atr = (adj: string, x: GN): SintagmaE12 => ({ cat: 'atr', adj, ...gn(x) });
const v = (lema: string, tiempo: Tiempo, p: '1s' | '2s' | '3s' | '1p' | '2p' | '3p'): SintagmaE12 =>
  ({ cat: 'ver', lema, tiempo, pers: Number(p[0]) as 1 | 2 | 3, n: p[1] === 'p' ? 'p' : 's' });
const or = (id: string, consigna: OracionE12['consigna'], sintagmas: SintagmaE12[], extra?: SintagmaE12): OracionE12 =>
  ({ id: `e12-${id}`, consigna, sintagmas, ...(extra ? { extra: [extra] } : {}) });

export const ORACIONES_E12: readonly OracionE12[] = [
  /* Con complemento indirecto */
  or('ci1', 'ci', [sn('mi hermana', 'fs'), v('regalar', 'pret', '3s'), cosa('un libro', 'ms'), a('a su amiga', 'fs'), cc('en la biblioteca', 'lugar')], cc('el sábado', 'tiempo')),
  or('ci2', 'ci', [sn('el abuelo', 'ms'), v('contar', 'pret', '3s'), cosa('un cuento', 'ms'), a('a sus nietos', 'mp')], cc('por la noche', 'tiempo')),
  or('ci3', 'ci', [sn('la profesora', 'fs'), v('explicar', 'pret', '3s'), cosa('el problema', 'ms'), a('a los alumnos', 'mp')], cc('en la pizarra', 'lugar')),
  or('ci4', 'ci', [sn('los vecinos', 'mp'), v('enviar', 'pret', '3p'), cosa('una postal', 'fs'), a('a mi familia', 'fs')], cc('desde la playa', 'lugar')),
  or('ci5', 'ci', [sn('mi madre', 'fs'), v('preparar', 'pret', '3s'), cosa('un bocadillo', 'ms'), a('a mi hermano', 'ms')], cc('por la mañana', 'tiempo')),
  or('ci6', 'ci', [sn('el cartero', 'ms'), v('entregar', 'pret', '3s'), cosa('el paquete', 'ms'), a('a la vecina', 'fs')], cc('por la tarde', 'tiempo')),
  or('ci7', 'ci', [sn('las alumnas', 'fp'), v('escribir', 'pret', '3p'), cosa('una carta', 'fs'), a('al alcalde', 'ms')], cc('con mucho cuidado', 'modo')),
  or('ci8', 'ci', [sn('mi primo', 'ms'), v('prestar', 'pret', '3s'), cosa('su bicicleta', 'fs'), a('a un amigo', 'ms')], cc('durante las vacaciones', 'tiempo')),
  or('ci9', 'ci', [sn('el camarero', 'ms'), v('traer', 'pret', '3s'), cosa('la cuenta', 'fs'), a('a los clientes', 'mp')], cc('en la terraza', 'lugar')),
  or('ci10', 'ci', [sn('nosotros', 'mp', true, 1), v('dar', 'pret', '1p'), cosa('un regalo', 'ms'), a('a la conductora', 'fs')], cc('al bajar del autobús', 'tiempo')),
  or('ci11', 'ci', [sn('la entrenadora', 'fs'), v('mostrar', 'pret', '3s'), cosa('la jugada', 'fs'), a('a las jugadoras', 'fp')], cc('en el vestuario', 'lugar')),
  or('ci12', 'ci', [sn('mis tíos', 'mp'), v('comprar', 'pret', '3p'), cosa('un regalo', 'ms'), a('a mi abuela', 'fs')], cc('en el mercado', 'lugar')),
  or('ci13', 'ci', [sn('el guía', 'ms'), v('enseñar', 'pret', '3s'), cosa('el castillo', 'ms'), a('a los turistas', 'mp')], cc('con mucha paciencia', 'modo')),
  or('ci14', 'ci', [sn('mi hermano', 'ms'), v('devolver', 'pret', '3s'), cosa('los libros', 'mp'), a('a su compañera', 'fs')], cc('después del recreo', 'tiempo')),
  or('ci15', 'ci', [sn('los pescadores', 'mp'), v('vender', 'pret', '3p'), cosa('el pescado', 'ms'), a('a una cocinera', 'fs')], cc('en el puerto', 'lugar')),
  or('ci16', 'ci', [sn('la abuela', 'fs'), v('leer', 'pres', '3s'), cosa('un poema', 'ms'), a('a sus nietas', 'fp')], cc('antes de dormir', 'tiempo')),

  /* Con complemento directo de persona */
  or('cd1', 'cdPersona', [sn('la directora', 'fs'), v('felicitar', 'pret', '3s'), a('a los ganadores', 'mp')], cc('en el salón de actos', 'lugar')),
  or('cd2', 'cdPersona', [sn('los bomberos', 'mp'), v('rescatar', 'pret', '3p'), a('a una excursionista', 'fs')], cc('en la montaña', 'lugar')),
  or('cd3', 'cdPersona', [sn('mi abuela', 'fs'), v('esperar', 'pret', '3s'), a('a sus nietas', 'fp'), cc('en la estación', 'lugar')], cc('toda la tarde', 'tiempo')),
  or('cd4', 'cdPersona', [sn('el médico', 'ms'), v('atender', 'pret', '3s'), a('a los pacientes', 'mp')], cc('con mucha amabilidad', 'modo')),
  or('cd5', 'cdPersona', [sn('las niñas', 'fp'), v('saludar', 'pret', '3p'), a('a la conserje', 'fs')], cc('por la mañana', 'tiempo')),
  or('cd6', 'cdPersona', [sn('mi tía', 'fs'), v('visitar', 'pret', '3s'), a('a su hermana', 'fs'), cc('en el hospital', 'lugar')], cc('el lunes', 'tiempo')),
  or('cd7', 'cdPersona', [sn('el socorrista', 'ms'), v('ayudar', 'pret', '3s'), a('a un bañista', 'ms')], cc('en la playa', 'lugar')),
  or('cd8', 'cdPersona', [sn('nosotras', 'fp', true, 1), v('invitar', 'pret', '1p'), a('a nuestras vecinas', 'fp')], cc('el sábado', 'tiempo')),
  or('cd9', 'cdPersona', [sn('el público', 'ms'), v('aplaudir', 'pret', '3s'), a('a los actores', 'mp')], cc('con entusiasmo', 'modo')),
  or('cd10', 'cdPersona', [sn('la policía', 'fs'), v('buscar', 'pret', '3s'), a('a los excursionistas', 'mp')], cc('durante toda la noche', 'tiempo')),
  or('cd11', 'cdPersona', [sn('mi padre', 'ms'), v('llamar', 'pret', '3s'), a('a la fontanera', 'fs')], cc('por teléfono', 'instrumento')),
  or('cd12', 'cdPersona', [sn('la enfermera', 'fs'), v('acompañar', 'pret', '3s'), a('a los niños', 'mp'), cc('hasta la puerta', 'lugar')], cc('con cuidado', 'modo')),
  or('cd13', 'cdPersona', [sn('los alumnos', 'mp'), v('esperar', 'pres', '3p'), a('a la profesora', 'fs')], cc('en el patio', 'lugar')),
  or('cd14', 'cdPersona', [sn('mis padres', 'mp'), v('visitar', 'pret', '3p'), a('a mis abuelos', 'mp')], cc('en verano', 'tiempo')),

  /* Con atributo */
  or('at1', 'atributo', [sn('este pastel', 'ms', false), v('parecer', 'pres', '3s'), atr('delicioso', 'ms')]),
  or('at2', 'atributo', [sn('las montañas', 'fp', false), v('estar', 'impf', '3p'), atr('nevado', 'fp')], cc('en enero', 'tiempo')),
  or('at3', 'atributo', [sn('mis primas', 'fp'), v('ser', 'pres', '3p'), atr('simpático', 'fp')]),
  or('at4', 'atributo', [sn('la película', 'fs', false), v('parecer', 'pret', '3s'), atr('aburrido', 'fs')]),
  or('at5', 'atributo', [sn('el examen', 'ms', false), v('parecer', 'impf', '3s'), atr('difícil', 'ms')], cc('al principio', 'tiempo')),
  or('at6', 'atributo', [sn('los jugadores', 'mp'), v('estar', 'impf', '3p'), atr('cansado', 'mp')], cc('después del partido', 'tiempo')),
  or('at7', 'atributo', [sn('la sopa', 'fs', false), v('estar', 'pres', '3s'), atr('caliente', 'fs')], cc('en la olla', 'lugar')),
  or('at8', 'atributo', [sn('nuestra clase', 'fs', false), v('ser', 'pres', '3s'), atr('luminoso', 'fs')]),
  or('at9', 'atributo', [sn('las calles', 'fp', false), v('estar', 'impf', '3p'), atr('vacío', 'fp')], cc('por la noche', 'tiempo')),
  or('at10', 'atributo', [sn('el museo', 'ms', false), v('ser', 'impf', '3s'), atr('enorme', 'ms')]),
  or('at11', 'atributo', [sn('tus zapatillas', 'fp', false), v('parecer', 'pres', '3p'), atr('nuevo', 'fp')]),
  or('at12', 'atributo', [sn('la biblioteca', 'fs', false), v('estar', 'impf', '3s'), atr('abierto', 'fs')], cc('aquella tarde', 'tiempo')),
  or('at13', 'atributo', [sn('los ejercicios', 'mp', false), v('ser', 'impf', '3p'), atr('fácil', 'mp')]),
  or('at14', 'atributo', [sn('mi hermano', 'ms'), v('estar', 'pres', '3s'), atr('nervioso', 'ms')], cc('antes del examen', 'tiempo')),
  or('at15', 'atributo', [sn('el agua del río', 'fs', false), v('estar', 'impf', '3s'), atr('frío', 'fs')], cc('en primavera', 'tiempo')),
  or('at16', 'atributo', [sn('los platos', 'mp', false), v('estar', 'impf', '3p'), atr('limpio', 'mp')], cc('en el armario', 'lugar')),

  /* Con complemento predicativo */
  or('pv1', 'predicativo', [sn('los alumnos', 'mp'), v('llegar', 'pret', '3p'), atr('cansado', 'mp')], cc('de la excursión', 'lugar')),
  or('pv2', 'predicativo', [sn('mi abuelo', 'ms'), v('volver', 'pret', '3s'), atr('contento', 'ms')], cc('del mercado', 'lugar')),
  or('pv3', 'predicativo', [sn('las jugadoras', 'fp'), v('salir', 'pret', '3p'), atr('agotado', 'fp')], cc('del campo', 'lugar')),
  or('pv4', 'predicativo', [sn('la niña', 'fs'), v('salir', 'pret', '3s'), atr('feliz', 'fs')], cc('del colegio', 'lugar')),
  or('pv5', 'predicativo', [sn('los excursionistas', 'mp'), v('regresar', 'pret', '3p'), atr('hambriento', 'mp')], cc('al anochecer', 'tiempo')),
  or('pv6', 'predicativo', [sn('el equipo', 'ms'), v('regresar', 'pret', '3s'), atr('emocionado', 'ms')], cc('al vestuario', 'lugar')),
  or('pv7', 'predicativo', [sn('las nadadoras', 'fp'), v('salir', 'pret', '3p'), atr('mojado', 'fp')], cc('de la piscina', 'lugar')),
  or('pv8', 'predicativo', [sn('mi perro', 'ms'), v('llegar', 'pret', '3s'), atr('sucio', 'ms')], cc('del parque', 'lugar')),
  or('pv9', 'predicativo', [sn('los turistas', 'mp'), v('caminar', 'impf', '3p'), atr('tranquilo', 'mp')], cc('por la playa', 'lugar')),
  or('pv10', 'predicativo', [sn('la profesora', 'fs'), v('entrar', 'pret', '3s'), atr('sonriente', 'fs')], cc('en clase', 'lugar')),
  or('pv11', 'predicativo', [sn('nosotros', 'mp', true, 1), v('volver', 'pret', '1p'), atr('empapado', 'mp')], cc('a casa', 'lugar')),
  or('pv12', 'predicativo', [sn('los ciclistas', 'mp'), v('llegar', 'pret', '3p'), atr('agotado', 'mp')], cc('a la meta', 'lugar')),
  or('pv13', 'predicativo', [sn('mi hermana', 'fs'), v('dormir', 'pret', '3s'), atr('tranquilo', 'fs')], cc('toda la noche', 'tiempo')),
  or('pv14', 'predicativo', [sn('las montañeras', 'fp'), v('regresar', 'pret', '3p'), atr('satisfecho', 'fp')], cc('de la cima', 'lugar')),

  /* Con complemento circunstancial de lugar */
  or('lu1', 'cclugar', [sn('mi abuelo', 'ms'), v('leer', 'pres', '3s'), cosa('el periódico', 'ms'), cc('en el parque', 'lugar')], cc('todas las mañanas', 'tiempo')),
  or('lu2', 'cclugar', [sn('los niños', 'mp'), v('jugar', 'pres', '3p'), cc('en el patio', 'lugar')], cc('durante el recreo', 'tiempo')),
  or('lu3', 'cclugar', [sn('la orquesta', 'fs'), v('tocar', 'pret', '3s'), cosa('una sinfonía', 'fs'), cc('en el teatro', 'lugar')], cc('el domingo', 'tiempo')),
  or('lu4', 'cclugar', [sn('mis padres', 'mp'), v('comprar', 'pret', '3p'), cosa('fruta', 'fs'), cc('en el mercado', 'lugar')], cc('el sábado', 'tiempo')),
  or('lu5', 'cclugar', [sn('las cigüeñas', 'fp'), v('construir', 'pret', '3p'), cosa('su nido', 'ms'), cc('en el campanario', 'lugar')], cc('en primavera', 'tiempo')),
  or('lu6', 'cclugar', [sn('el tren', 'ms', false), v('parar', 'pret', '3s'), cc('en la estación', 'lugar')], cc('durante diez minutos', 'tiempo')),
  or('lu7', 'cclugar', [sn('nosotras', 'fp', true, 1), v('estudiar', 'pres', '1p'), cc('en la biblioteca', 'lugar')], cc('por la tarde', 'tiempo')),
  or('lu8', 'cclugar', [sn('los científicos', 'mp'), v('trabajar', 'pres', '3p'), cc('en el laboratorio', 'lugar')], cc('con mucho cuidado', 'modo')),
  or('lu9', 'cclugar', [sn('mi prima', 'fs'), v('nadar', 'pret', '3s'), cc('en el lago', 'lugar')], cc('con sus amigas', 'compania')),
  or('lu10', 'cclugar', [sn('el gato', 'ms'), v('dormir', 'pres', '3s'), cc('en el sofá', 'lugar')], cc('toda la tarde', 'tiempo')),
  or('lu11', 'cclugar', [sn('la cocinera', 'fs'), v('preparar', 'pret', '3s'), cosa('una paella', 'fs'), cc('en la cocina', 'lugar')], cc('para la fiesta', 'finalidad')),
  or('lu12', 'cclugar', [sn('los vecinos', 'mp'), v('celebrar', 'pret', '3p'), cosa('la fiesta', 'fs'), cc('en la plaza', 'lugar')], cc('con mucha alegría', 'modo')),
];
