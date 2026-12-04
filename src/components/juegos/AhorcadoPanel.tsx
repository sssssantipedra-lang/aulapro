/**
 * La mitad de un equipo en «El ahorcado» (docs/JUEGOS_DISENO.md, apartado 16.7): arriba, la escena (el cielo con el
 * personaje colgado de su racimo de globos y, a un lado, la pista: el dibujo en 1.º y 2.º, la definición con su
 * categoría desde 3.º); debajo, la palabra en casillas grandes; abajo, el teclado de su lengua con «¡Lo sé!».
 *
 * La colocación la deciden las consultas de contenedor de `ahorcado.css`: en una mitad estrecha (un móvil en vertical,
 * cara a cara) el teclado va en filas de 7 con «¡Lo sé!» al lado; en una ancha (un móvil en horizontal, una tableta en
 * vertical, «Individual»), en filas de 9 o de 14 y «¡Lo sé!» junto a la palabra. Las teclas no bajan de 40 px.
 *
 * Al acabar la ronda, la tarjeta «La palabra» (16.8): la palabra entera (lo que no se descubrió, marcado), sus sílabas,
 * la pista, la regla de una línea y, si suele escribirse mal y salió sin fallar, «¡Sin caer en la trampa!».
 */
import type { CSSProperties } from 'react';
import { Volume2 } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  MAX_DESEMPATE, aciertoTrampa, alturaDe, casillasDe, esperaDe, puedeComprobar, puedeTocar, restanteTope, terminada,
  type AccionAhorcado, type EquipoAhorcado, type IndiceEquipo, type PartidaAhorcado,
} from '../../lib/juegos/ahorcado';
import { langAhorcado } from '../../lib/juegos/ahorcadoAjustes';
import { textoRegla } from '../../lib/juegos/bancos/ahorcado';
import { CATEGORIAS, TECLADO, type EntradaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import { rutaDibujo } from '../../lib/juegos/dibujos';
import { esEso } from '../../lib/juegos/tramos';
import { Boton } from './Boton';
import { conDibujo, enLetra, figuraDe, silabasDe, sueloDe, textoDePista } from '../../lib/juegos/ahorcadoVista';
import { Casillas, Cielo, Teclado } from './AhorcadoPiezas';

/** La pista: el dibujo, la definición y la categoría, con el altavoz si hay voz. */
function Pista({ it, decir, prisa }: { it: EntradaAhorcado; decir: ((texto: string) => void) | null; prisa: string | null }) {
  const { t } = useI18n();
  const cat = CATEGORIAS[it.categoria];
  const lang = langAhorcado(it.lengua);
  const dibujo = conDibujo(it);
  return (
    <div className={`ah-pista${dibujo ? ' con-dibujo' : ''}${it.definicion ? ' con-def' : ''}`}>
      {dibujo && <img className="ah-dibujo" src={rutaDibujo(it.dibujo!)} alt={t('El dibujo de la palabra')} draggable={false} />}
      {it.tramo !== 'p12' && (
        <span className="ah-cat jg-contenido" lang={lang}><span aria-hidden="true">{cat.emoji}</span> {cat[it.lengua]}</span>
      )}
      {it.definicion && <p className="ah-def jg-contenido" lang={lang}>{it.definicion}</p>}
      {prisa && <span className="ah-prisa" role="timer">{prisa}</span>}
      {decir && (
        <Boton alSoltar className="ah-voz" aria-label={t('Leer la pista en voz alta')} title={t('Leer la pista en voz alta')} onPulsar={() => decir(textoDePista(it))}>
          <Volume2 size={20} aria-hidden="true" />
        </Boton>
      )}
    </div>
  );
}

/**
 * La regla, sin partir las terminaciones con guion («-ivo e -iva», «-aje»): el navegador cortaba la línea justo después
 * del guion y dejaba «-» al final de una línea y «iva» al principio de la siguiente.
 */
function SinCortarGuiones({ texto }: { texto: string }) {
  const trozos = texto.split(/(-\p{L}+)/u);
  return <>{trozos.map((x, k) => (k % 2 === 1 ? <span key={k} className="ah-sin-corte">{x}</span> : x))}</>;
}

/** El título de la tarjeta «La palabra» según cómo acabó. */
const TITULO: Record<'resuelta' | 'aterriza' | 'cortada' | 'saltada', string> = {
  resuelta: '¡Resuelta!',
  aterriza: 'Sin globos',
  cortada: 'Se acabó el tiempo',
  saltada: 'Palabra saltada',
};

/** La tarjeta «La palabra», al acabar la ronda. */
export function TarjetaLaPalabra({ e, idiomaRegla, minusculas, decir }: {
  e: EquipoAhorcado; idiomaRegla: 'es' | 'ca' | 'en'; minusculas: boolean; decir: ((texto: string) => void) | null;
}) {
  const { t } = useI18n();
  const it = e.item;
  if (!it || !terminada(e.estado)) return null;
  const lang = langAhorcado(it.lengua);
  const silabas = silabasDe(it.palabra, it.lengua);
  const regla = it.regla ? textoRegla(it.lengua, it.regla, idiomaRegla) : null;
  const cat = CATEGORIAS[it.categoria];
  const estado = e.estado as keyof typeof TITULO;
  return (
    <div className={`ah-tarjeta ${estado}`} role="group" aria-label={t('La palabra')}>
      <p className="ah-t-estado">
        <span>{t(TITULO[estado])}</span>
        {estado === 'resuelta' && <b className="ah-t-puntos">{t('+{p} puntos', { p: e.puntosPalabra })}</b>}
      </p>
      <Casillas casillas={casillasDe(e)} escrito={null} minusculas={minusculas} final lang={lang} etiqueta={it.palabra} />
      {silabas && <p className="ah-t-silabas jg-contenido" lang={lang}>{silabas}</p>}
      <p className="ah-t-pista jg-contenido" lang={lang}>
        {conDibujo(it) && <img className="ah-t-dibujo" src={rutaDibujo(it.dibujo!)} alt="" draggable={false} />}
        <span className="ah-t-cat"><span aria-hidden="true">{cat.emoji}</span> {cat[it.lengua]}</span>
        {it.definicion && <span className="ah-t-def">{it.definicion}</span>}
      </p>
      {regla && <p className="ah-t-regla jg-contenido" lang={it.lengua === 'en' ? undefined : lang}><SinCortarGuiones texto={regla} /></p>}
      {aciertoTrampa(e) && <p className="ah-t-trampa">{t('¡Sin caer en la trampa! Esta palabra se suele escribir mal.')}</p>}
      {decir && (
        <Boton alSoltar className="ah-voz" aria-label={t('Escuchar la palabra')} title={t('Escuchar la palabra')} onPulsar={() => decir(it.palabra)}>
          <Volume2 size={20} aria-hidden="true" />
        </Boton>
      )}
    </div>
  );
}

export function PanelAhorcado({ equipo, partida: p, personaje, nombre, reducirMov, quieta, oculta, minusculas, ancho, girada, idiomaRegla, decir, on }: {
  equipo: IndiceEquipo; partida: PartidaAhorcado; personaje: string; nombre: string; reducirMov: boolean;
  /** En pausa o fuera de juego: el teclado no responde. */
  quieta: boolean;
  /** Durante la cuenta atrás: sin palabra ni pista. */
  oculta: boolean;
  minusculas: boolean;
  /** La mitad es más ancha que alta (para elegir el dibujo del cielo). */
  ancho: boolean;
  girada: boolean;
  idiomaRegla: 'es' | 'ca' | 'en';
  decir: ((texto: string) => void) | null;
  on: (a: AccionAhorcado) => void;
}) {
  const { t } = useI18n();
  const e = p.equipos[equipo];
  const it = e.item;
  const lang = langAhorcado(p.lengua);
  const eso = esEso(p.tramo);
  const fig = figuraDe(p, e);
  const casillas = it ? casillasDe(e) : [];
  const probadas = new Set(e.probadas);
  const noEstaban = new Set(e.falladas);
  const estaban = new Set([...probadas].filter(x => !noEstaban.has(x)));
  const escribiendo = e.estado === 'escribiendo';
  const puede = !quieta && puedeTocar(p, equipo);
  const tope = restanteTope(p);
  const enPalabra = p.fase === 'palabra';
  const huecos = casillas.filter(c => !c.visible).length;
  const n = casillas.filter(c => c.tecla !== null).length;

  return (
    <div
      className={`ah-panel e${equipo}${girada ? ' girada' : ''}${terminada(e.estado) ? ` fin-${e.estado}` : ''}${escribiendo ? ' escribiendo' : ''}`}
      data-tramo={p.tramo}
    >
      <div className="ah-rejilla">
      <div className="ah-escena">
        <Cielo
          personaje={personaje} globosMax={e.globosMax} globos={e.globos} altura={alturaDe(e)} estado={fig.estado} pose={fig.pose}
          suelo={sueloDe(it?.id ?? '')} eso={eso} dorado={e.ayuda} reducir={reducirMov} ancho={ancho}
        />
        {!oculta && it && (
          <Pista it={it} decir={decir} prisa={tope !== null && !terminada(e.estado) ? t('¡Rápido! {s} s', { s: Math.ceil(tope / 1000) }) : null} />
        )}
        {/* Arriba a la izquierda, sin pisar el racimo (que nunca sube hasta ahí): el nombre, los globos y el de ayuda */}
        <span className="ah-rotulo">
          <span className="ah-nombre" aria-hidden="true">{nombre}</span>
          <span className="ah-globos-n" role="img" aria-label={e.globos === 1 ? t('1 globo') : t('{g} globos', { g: e.globos })}>🎈 {e.globos}</span>
          {!oculta && e.ayuda && !terminada(e.estado) && p.fase !== 'previa' && <span className="ah-ayuda">{t('Globo de ayuda')}</span>}
        </span>
        {!oculta && p.fase === 'previa' && (
          <span className="ah-cartel" role="status">
            {p.desempate > 0
              ? t('¡Palabra de desempate! {n} de {m}', { n: p.desempate, m: MAX_DESEMPATE })
              : t('Palabra {n} de {m}', { n: p.ronda, m: p.objetivo })}
          </span>
        )}
        {!oculta && e.estado === 'resuelta' && !enPalabra && (
          <span className="ah-insignia bien" role="status">
            {t('¡Resuelta! +{p}', { p: e.puntosPalabra })}
            {e.primero && <span> · {t('¡Primero!')}</span>}
            {e.conRacha && <span> · {t('¡Racha! +2')}</span>}
          </span>
        )}
        {!oculta && (e.estado === 'aterriza' || e.estado === 'cortada' || e.estado === 'saltada') && !enPalabra && (
          <span className="ah-insignia mal" role="status">{t(TITULO[e.estado])}</span>
        )}
      </div>

      <div className="ah-palabra" style={{ '--n': Math.max(1, casillas.length) } as CSSProperties}>
        {!oculta && it && (
          <Casillas
            casillas={casillas} escrito={escribiendo ? e.escrito : null} minusculas={minusculas} final={false} lang={lang} grande
            etiqueta={escribiendo
              ? t('Escribiendo la palabra: {h} de {n} huecos', { h: e.escrito.length, n: huecos })
              : huecos === 1 ? t('La palabra: {n} letras, falta 1', { n }) : t('La palabra: {n} letras, faltan {h}', { n, h: huecos })}
          />
        )}
        {!oculta && it && e.falladas.length > 0 && (
          <p className="ah-no-estan" lang={lang}>
            <span>{t('No están:')}</span> {e.falladas.map(x => <s key={x}>{enLetra(x, minusculas)}</s>)}
          </p>
        )}
      </div>

      <Teclado
        teclas={TECLADO[p.lengua]} estaban={estaban} noEstaban={noEstaban} escribiendo={escribiendo}
        espera={esperaDe(p, equipo)} quieta={!puede} puedeComprobar={!quieta && puedeComprobar(p, equipo)}
        puedeBorrar={escribiendo && e.escrito.length > 0} minusculas={minusculas} lang={lang}
        onLetra={x => on({ tipo: 'letra', equipo, tecla: x })}
        onLoSe={() => on({ tipo: 'loSe', equipo })}
        onBorrar={() => on({ tipo: 'borrar', equipo })}
        onComprobar={() => on({ tipo: 'comprobar', equipo })}
        onCancelar={() => on({ tipo: 'cancelar', equipo })}
      />
      </div>

      {enPalabra && it && (
        <div className="ah-capa-tarjeta">
          <TarjetaLaPalabra e={e} idiomaRegla={idiomaRegla} minusculas={minusculas} decir={decir} />
        </div>
      )}
    </div>
  );
}
