/**
 * Los dibujos de «El tren de las frases» (components/juegos/TrenPiezas.tsx): los huecos de imagen
 * (`public/juegos/tren/`, tabla en docs/JUEGOS.md) y qué dibujos del catálogo (`public/ilustraciones/`) forman la escena
 * de la estación: el sujeto (una vez en singular, tres en plural), el objeto si tiene dibujo y el lugar. Puro: sin
 * React.
 */
import type { Analisis, Vagon } from './trenFrase';

export const HUECO_TREN = (nombre: string): string => `juegos/tren/${nombre}.webp`;

/** Los seres sin dibujo propio, con el dibujo de una persona del catálogo. */
const PERSONAS: Readonly<Record<string, string>> = {
  hermana: 'per-nina', hermanas: 'per-nina', prima: 'per-nina', primas: 'per-nina', vecina: 'per-nina', vecinas: 'per-nina',
  amiga: 'per-nina', amigas: 'per-nina', maestra: 'per-nina', maestras: 'per-nina', exploradora: 'per-nina', exploradoras: 'per-nina',
  jugadora: 'per-nina', jugadoras: 'per-nina',
  hermano: 'per-nino', hermanos: 'per-nino', primo: 'per-nino', primos: 'per-nino', vecino: 'per-nino', vecinos: 'per-nino',
  amigo: 'per-nino', amigos: 'per-nino', maestro: 'per-nino', maestros: 'per-nino', marinero: 'per-nino', marineros: 'per-nino',
  gigante: 'per-nino', gigantes: 'per-nino',
};
/** Los pronombres: quien habla es el personaje del equipo; los demás, una niña o un niño del catálogo. */
const PRONOMBRE: Readonly<Record<string, string | null>> = {
  yo: null, nosotros: null, nosotras: null, tú: 'per-nino', vosotros: 'per-nino', vosotras: 'per-nina',
  él: 'per-nino', ellos: 'per-nino', ella: 'per-nina', ellas: 'per-nina',
};

/** Lo que dice cada animación de verbo (un signo pequeño que acompaña al dibujo). */
export const SIGNO: Readonly<Record<string, string>> = { dormir: 'z z z', cantar: '♪ ♫', leer: '📖', pintar: '🖌️', comer: '😋', reir: '😄', buscar: '🔍' };

export interface Actor { src: string | null; personaje?: boolean }

/** Los dibujos de la escena: el sujeto (una vez en singular, dos o tres en plural) y el objeto, si tiene dibujo. */
export function actoresDe(vs: readonly Vagon[], a: Analisis): { sujeto: Actor[]; objeto: string | null; lugar: Vagon | null } {
  const suj = a.sujeto !== null ? vs[a.sujeto] : null;
  let uno: Actor | null = null;
  let plural = false;
  if (suj?.cat === 'nom') {
    uno = { src: suj.dibujo ?? PERSONAS[suj.texto] ?? null };
    plural = suj.n === 'p';
  } else if (suj?.cat === 'pro') {
    const d = PRONOMBRE[suj.texto];
    uno = d ? { src: d } : { src: null, personaje: true };
    plural = suj.n === 'p';
  } else if (a.omitido) {
    uno = { src: null, personaje: true };
    plural = a.omitido.endsWith('p');
  }
  const sujeto = uno ? Array.from({ length: plural ? 3 : 1 }, () => uno!) : [];
  const verbo = vs.findIndex(v => v.cat === 'ver');
  const obj = vs.find((v, k) => k > verbo && v.cat === 'nom' && !v.ser && !!v.dibujo);
  const lugar = vs.find(v => v.cat === 'sp' && (!!v.dibujo || !!v.fondo)) ?? null;
  return { sujeto, objeto: obj?.dibujo ?? null, lugar };
}

