/**
 * La mitad de un equipo en «Saltasílabas» (components/juegos/Saltasilabas.tsx): el río con sus piedras, una por
 * sílaba, el personaje del equipo que las cruza y, abajo, lo que se toca en cada momento.
 *
 * - **«Palabras»** (desde 3.º): la palabra sale sobre las piedras **sin tildes**; se toca la piedra del salto grande
 *   (en `pointerdown`, cada piedra es un botón con su sílaba) mientras el personaje no haya pisado la de antes. En la
 *   vista previa late el Turbo. Si el salto sale bien, el tipo («¡Aguda! Última sílaba») sale sobre la orilla y se
 *   decide la tilde («Con tilde» o «Sin tilde» y, en 5.º y 6.º, la vocal).
 * - **«Contar sílabas»** (1.º y 2.º): el dibujo y su palabra arriba; «¡Salta!» pone una piedra nueva y el personaje
 *   salta a ella con un golpe de tambor; «¡Orilla!» acaba. Las piedras no dicen cuántas hacen falta.
 * - **Tras un fallo** se ve dónde y por qué: la piedra buena se enciende, la palabra sale bien escrita en dorado con la
 *   sílaba fuerte en negrita, más grande y subrayada (nunca solo con color), y la regla de una línea. En «Contar
 *   sílabas», las piedras buenas se encienden una a una con su sílaba y su tambor, para volver a palmear.
 * Todo se dibuja con código; los huecos de imagen (`public/juegos/saltasilabas/`) lo sustituyen si están. Con
 * «reducir movimiento», el personaje aparece en cada piedra, sin arcos, salpicaduras ni latidos.
 */
import { memo, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { Feather, SkipForward, Volume2, Zap } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  HUECO_SALTA, MAX_PIEDRAS, PIENSA_TILDE, POR_SILABA, analisisDe, erroresOrdenados, figuraDe, previaDe, fijada, reglaDeItem, reglaFrase,
  sanearPalabra, silabasSinTilde, vocalesSinTilde,
  type AccionSalta, type Figura, type IndiceEquipo, type ItemSalta, type PartidaSalta,
} from '../../lib/juegos/saltasilabas';
import { CARTEL_TIPO } from '../../lib/juegos/silabas';
import { esEso } from '../../lib/juegos/tramos';
import { EscenaFrase, FraseOro } from './SaltasilabasFrase';
import { rutaDibujo } from '../../lib/juegos/dibujos';
import type { Efecto } from '../../lib/juegos/efectos';
import { Boton } from './Boton';
import { MarcaEquipo } from './DosEquipos';
import { Chispas, Sello } from './Efectos';
import { Personaje } from './Personaje';
import { useHueco } from './usoJuego';

/** Las orillas, en % del ancho de la escena. */
const SALIDA = 10;
const LLEGADA = 90;

/** Dónde va la piedra `j` de `n` (en «Contar sílabas», siempre seis huecos, para no delatar cuántas hacen falta). */
function xPiedra(j: number, n: number): number {
  return SALIDA + ((LLEGADA - SALIDA) * (j + 1)) / (n + 1);
}

/** La posición del personaje en % a partir de su `x` en piedras (-1 salida, n llegada), interpolando entre anclas. */
function xPersonaje(x: number, n: number, llegada: number): number {
  const ancla = (k: number) => (k <= -1 ? SALIDA : k >= n ? llegada : xPiedra(k, n));
  const a = Math.floor(x), f = x - a;
  return ancla(a) + (ancla(a + 1) - ancla(a)) * f;
}

/** La palabra con la sílaba fuerte en negrita, más grande y subrayada: «ca-MIÓN». */
export function PalabraTonica({ item, conGuiones = true, mayus }: { item: ItemSalta; conGuiones?: boolean; mayus?: boolean }) {
  if (item.frase) return <FraseOro item={item} />;
  return (
    <span className="ss-tonica-palabra jg-contenido" lang="es">
      {item.silabas.map((s, k) => (
        <span key={k}>
          {k > 0 && conGuiones && <span className="ss-guion" aria-hidden="true">-</span>}
          {k === item.tonica ? <b className="ss-fuerte">{s.toLocaleUpperCase('es')}</b> : <span>{mayus ? s.toLocaleUpperCase('es') : s}</span>}
        </span>
      ))}
      {/* Un adverbio en -mente: el adjetivo y su cola */}
      {item.base && <span className="ss-mente">{conGuiones && <span className="ss-guion" aria-hidden="true">-</span>}mente</span>}
    </span>
  );
}

/** El fondo de la escena: el dibujo del dueño, si está, o uno de código (cielo, sol, colinas y nubes). */
function Fondo({ tramo, forma }: { tramo: string; forma: 'ancho' | 'alto' }) {
  const src = useHueco(HUECO_SALTA(`fondo-${tramo}-${forma}`));
  if (src) return <img className="ss-fondo-img" src={src} alt="" draggable={false} />;
  return (
    <div className="ss-fondo" aria-hidden="true">
      <span className="ss-sol" />
      <span className="ss-nube n1" /><span className="ss-nube n2" />
      <span className="ss-colina c1" /><span className="ss-colina c2" />
    </div>
  );
}

/** Lo que se ve tras cada evento hasta que se retira solo. */
interface Efectos { n: number; tiembla: number; chispas: number; salpica: { n: number; x: number } | null }

export interface PropsPanelSalta {
  equipo: IndiceEquipo;
  partida: PartidaSalta;
  girada: boolean;
  forma: 'ancho' | 'alto';
  personaje: string;
  nombre: string;
  reducirMov: boolean;
  /** En pausa o detrás de un cartel: sin toques. */
  quieta: boolean;
  /** La cuenta atrás: el contenido, escondido. */
  oculta: boolean;
  /** Lo que tiene el foco del teclado (piedra, botón de la tilde o vocal), o nada. */
  cursor: number | null;
  letra: unknown;
  efecto: (e: Efecto) => void;
  decir: ((texto: string) => void) | null;
  on: (a: AccionSalta) => void;
  /** Las teclas del equipo, para la pista: mover, elegir y la acción (Turbo u «¡Orilla!»). */
  teclas: { mover: string; elegir: string; accion: string };
}

export const PanelSalta = memo(function PanelSalta(props: PropsPanelSalta) {
  const { equipo: i, partida: p, girada, forma, personaje, nombre, reducirMov, quieta, oculta, cursor, efecto, decir, on } = props;
  const { t } = useI18n();
  const e = p.equipos[i];
  const item = e.item;
  const contar = p.modo === 'contar';
  const frase = !!item?.frase;
  const eso = esEso(p.tramo);
  const n = item?.silabas.length ?? 1;
  const tiempoFase = p.ahora - e.desde;

  /* ── Los eventos de este equipo: sonidos, temblor, chispas y salpicadura ── */
  const [fx, setFx] = useState<Efectos>({ n: 0, tiembla: 0, chispas: 0, salpica: null });
  const visto = useRef(0);
  // El sonido de la salpicadura llega un poco después de caer: no suena si antes se pausa, se sale o se vuelve al inicio
  const salpicadura = useRef(0);
  useEffect(() => () => window.clearTimeout(salpicadura.current), []);
  useEffect(() => { if (quieta) window.clearTimeout(salpicadura.current); }, [quieta]);
  useLayoutEffect(() => {
    // Una partida nueva empieza a contar desde sus propios eventos
    if (p.nEvento < visto.current) visto.current = 0;
  }, [p.nEvento]);
  useEffect(() => {
    const nuevos = p.eventos.filter(ev => ev.equipo === i && ev.n > visto.current);
    if (nuevos.length === 0) return;
    visto.current = nuevos[nuevos.length - 1].n;
    let tiembla = 0, chispas = 0, salpica: Efectos['salpica'] = null;
    for (const ev of nuevos) {
      switch (ev.tipo) {
        case 'pisada': case 'piedra': efecto('tambor'); break;
        case 'salto': efecto('pop'); break;
        case 'cae':
          window.clearTimeout(salpicadura.current);
          salpicadura.current = window.setTimeout(() => efecto('salpicadura'), e.motivo === 'muchas' ? 0 : 420);
          tiembla = ev.n; salpica = e.item?.frase ? null : { n: ev.n, x: (e.dondeCae ?? -1) + (e.motivo === 'piedra' ? 0.75 : e.motivo === 'muchas' ? 0 : 0.5) }; break;
        case 'fallo': if (!nuevos.some(x => x.tipo === 'cae')) { efecto('fallo'); tiembla = ev.n; } break;
        case 'bien': efecto('acierto'); chispas = ev.n; break;
        case 'turbo': efecto('turbo'); break;
        case 'marca': efecto('fijar'); break;
        case 'gigante': efecto('campana'); break;
        case 'pasa': efecto('pop'); break;
        case 'pluma': efecto('fijar'); break;
        case 'oro': efecto('arpegio'); break;
        case 'resbala': case 'tropieza': efecto('caer'); tiembla = ev.n; break;
        default: break;
      }
    }
    // Contar sílabas con voz: la palabra se dice una vez al salir
    if (contar && decir && item && nuevos.some(ev => ev.tipo === 'nueva')) decir(item.palabra);
    const id = window.setTimeout(() => setFx(f => ({
      n: visto.current, tiembla: tiembla || f.tiembla, chispas: chispas || f.chispas, salpica: salpica ?? f.salpica,
    })), 0);
    return () => window.clearTimeout(id);
  }, [p.nEvento]); // eslint-disable-line react-hooks/exhaustive-deps

  /* ── «Saltar palabra»: el primer toque arma el botón 3 s ── */
  const [pasarArmado, setPasarArmado] = useState(false);
  useEffect(() => {
    if (!pasarArmado) return;
    const id = window.setTimeout(() => setPasarArmado(false), 3000);
    return () => window.clearTimeout(id);
  }, [pasarArmado]);

  /* ── En «Contar sílabas», tras un fallo, cada piedra buena se enciende con su tambor ── */
  const encendidas = e.fase === 'explica' && contar && item ? Math.min(n, Math.floor(tiempoFase / POR_SILABA) + 1) : 0;
  const yaSonadas = useRef(0);
  useEffect(() => {
    if (encendidas === 0) { yaSonadas.current = 0; return; }
    if (encendidas > yaSonadas.current) { yaSonadas.current = encendidas; efecto('tambor'); }
  }, [encendidas, efecto]);

  /* ── El personaje ── */
  let fig: Figura = figuraDe(p, i);
  if (reducirMov) {
    const destino = e.fase === 'vuelo' ? n : e.fase === 'cae' ? fig.x : Math.floor(fig.x + 1e-6);
    fig = { ...fig, x: destino, alto: fig.agua ? -0.3 : 0, giro: 0, estela: false };
  }
  // En «Contar sílabas» la orilla de llegada está lejos hasta que se acierta: entonces se acerca
  const nGeo = contar ? MAX_PIEDRAS : n;
  const llegadaX = contar && (e.fase === 'vuelo' || e.fase === 'bien' || (e.fase === 'espera' && e.exito)) ? xPiedra(n, nGeo) + 4 : LLEGADA;
  const xFigura = (x: number) => (contar && x >= n && llegadaX !== LLEGADA ? llegadaX : xPersonaje(x, nGeo, contar ? LLEGADA : LLEGADA));
  const estela = fig.estela && !reducirMov
    ? [1, 2, 3, 4].map(k => figuraDe({ ...p, ahora: p.ahora - k * 45 }, i)).filter(f => f.x !== fig.x)
    : [];

  /* ── Las piedras ── */
  const silabas = item ? silabasSinTilde(item) : [];
  const mostrarTonica = !contar && !!item && ['vuelo', 'tilde', 'vocal', 'bien', 'explica'].includes(e.fase);
  const piedrasContar = contar ? (e.fase === 'explica' ? n : e.pisadas) : 0;
  const hundida = contar && e.motivo === 'muchas' && (e.fase === 'cae' || e.fase === 'explica') ? e.pisadas - 1 : -1;
  const jugando = !quieta && !oculta;

  const errores = frase && item ? erroresOrdenados(item, e.plumas) : [];
  const pista = (() => {
    if (!item || oculta) return '';
    if (frase) {
      const w = errores.length ? item.frase!.palabras[errores[0]] : null;
      switch (e.fase) {
        case 'previa': return t('Leed la frase: ¿qué palabras llevan tilde?');
        case 'carrera': return t('¡Poned la plumita en las que llevan tilde!');
        case 'bien': return e.turbo ? t('¡Frase perfecta! +2 orillas con el Turbo') : t('¡Frase perfecta! +1 orilla');
        case 'cae': case 'explica':
          if (e.motivo !== 'frase' || !w) return '';
          return w.tilde ? t('A «{p}» le faltaba la tilde', { p: w.limpia }) : t('«{p}» no lleva tilde', { p: w.sinTilde.replace(/[¿?¡!,.;:]/g, '') });
        case 'espera': return p.fase === 'desempate' ? t('Esperad al otro equipo') : '';
        default: return '';
      }
    }
    switch (e.fase) {
      case 'previa': return item.base ? t('En -mente manda el adjetivo: ¿qué sílaba suena fuerte?') : t('¿Qué sílaba suena fuerte?');
      case 'carrera': return t('¡Toca la piedra del salto grande!');
      case 'tilde': return t('¿Lleva tilde?');
      case 'vocal': return t('¿En qué vocal va la tilde?');
      case 'contar': return t('Una palmada y un salto por sílaba');
      case 'espera': return p.fase === 'desempate' ? t('Esperad al otro equipo') : '';
      case 'bien': return contar ? (n === 1 ? t('¡+1 orilla! 1 sílaba') : t('¡+1 orilla! {n} sílabas', { n })) : e.turbo ? t('¡+2 orillas con el Turbo!') : t('¡+1 orilla!');
      case 'cae': case 'explica': {
        const fuerte = item.silabas[item.tonica].toLocaleUpperCase('es');
        switch (e.motivo) {
          case 'piedra': return t('El salto grande iba en {s}', { s: fuerte });
          case 'sin-marca': return t('No habéis marcado la sílaba fuerte: {s}', { s: fuerte });
          case 'tilde': return item.tilde ? t('Sí lleva tilde') : t('No lleva tilde');
          case 'tiempo': return t('Se acabó el tiempo para la tilde');
          case 'vocal': return t('La tilde va en otra vocal');
          case 'pocas': return n === 1 ? t('Faltaban piedras: 1 sílaba') : t('Faltaban piedras: {n} sílabas', { n });
          case 'muchas': return n === 1 ? t('Sobraban piedras: 1 sílaba') : t('Sobraban piedras: {n} sílabas', { n });
          default: return '';
        }
      }
      default: return '';
    }
  })();
  const tonoPista = e.fase === 'bien' ? ' bien' : e.fase === 'cae' || e.fase === 'explica' ? ' mal' : '';

  const piedras: ReactNode[] = [];
  if (contar) {
    for (let j = 0; j < Math.max(piedrasContar, hundida + 1); j++) {
      const lit = e.fase === 'explica' && j < encendidas;
      const buena = e.fase === 'bien' || lit;
      piedras.push(
        <span
          key={j} className={`ss-piedra contar${buena ? ' buena' : ''}${j === hundida ? ' hundida' : ''}${j >= n && e.fase === 'explica' ? ' sobra' : ''}`}
          style={{ '--x': `${xPiedra(j, nGeo)}%`, '--wn': 70 / (nGeo + 1) } as CSSProperties}
        >
          {(e.fase === 'bien' || lit) && j < n && <span className="ss-silaba jg-contenido" lang="es">{sanearPalabra(item!.silabas[j], props.letra)}</span>}
        </span>,
      );
    }
  } else if (item && !frase) {
    for (let j = 0; j < n; j++) {
      const marcada = e.marca === j;
      const tonica = mostrarTonica && j === item.tonica;
      const buena = e.fase === 'explica' && j === item.tonica;
      const mala = e.fase === 'explica' && marcada && j !== item.tonica;
      const pisada = e.fase === 'carrera' && j < e.pisadas;
      const bloqueada = e.fase === 'carrera' && fijada(e, j);
      const conCursor = cursor === j && (e.fase === 'previa' || e.fase === 'carrera');
      // La tilde solo se ve cuando ya está decidida (bien o explicada): antes, delataría la respuesta
      const conTilde = (tonica || buena) && (e.fase === 'bien' || e.fase === 'explica');
      piedras.push(
        <Boton
          key={`${item.id}-${j}`}
          className={`ss-piedra${marcada ? ' marcada' : ''}${tonica ? ' tonica' : ''}${buena ? ' buena' : ''}${mala ? ' mala' : ''}${pisada ? ' pisada' : ''}${bloqueada ? ' fijada' : ''}${conCursor ? ' cursor' : ''}`}
          style={{ '--x': `${xPiedra(j, n)}%`, '--wn': 74 / (n + 1) } as CSSProperties}
          aria-label={t('Piedra {n}: {silaba}', { n: j + 1, silaba: oculta ? '…' : silabas[j] })}
          aria-pressed={marcada}
          disabled={!jugando || !(e.fase === 'previa' || e.fase === 'carrera') || bloqueada}
          onPulsar={() => on({ tipo: 'marcar', equipo: i, piedra: j })}
        >
          {marcada && <span className="ss-marca" aria-hidden="true"><MarcaEquipo equipo={i} /><span className="ss-flecha">⤴</span></span>}
          <span className="ss-silaba jg-contenido" lang="es">{oculta ? '' : conTilde ? item.silabas[j].toLocaleUpperCase('es') : tonica ? silabas[j].toLocaleUpperCase('es') : silabas[j]}</span>
          {mala && <span className="ss-x" aria-hidden="true">✕</span>}
        </Boton>,
      );
    }
  }

  const regla = item && (e.fase === 'explica' || e.fase === 'bien')
    ? (frase ? reglaFrase(item, e.fase === 'explica' && errores.length ? errores[0] : undefined) : reglaDeItem(item)) : null;
  const cartel = item && !contar && !frase && ['tilde', 'vocal', 'bien'].includes(e.fase) ? CARTEL_TIPO[item.tipo] : null;
  const restaTilde = e.fase === 'tilde' || e.fase === 'vocal' ? Math.max(0, e.hasta - p.ahora) : 0;
  const totalTilde = e.fase === 'vocal' ? Math.max(1, e.hasta - e.desde) : PIENSA_TILDE;

  return (
    <div
      className={`ss-panel e${i}${e.turbo ? ' turbo' : ''}${e.gigante ? ' gigante' : ''}${fx.tiembla && e.fase === 'cae' && !reducirMov ? ' jg-tiembla' : ''}`}
      data-fase={e.fase} data-forma={forma} data-girada={girada || undefined}
    >
      <div className="ss-cab">
        <span className="ss-equipo">{!p.solo && <MarcaEquipo equipo={i} />}{nombre}</span>
        {e.racha >= 2 && <span className="ss-racha" title={t('Orillas seguidas')}>🔥 {e.racha}</span>}
        <span className="ss-orillas" aria-label={t('{n} de {m} orillas', { n: e.orillas, m: p.objetivo })}>
          <b>{e.orillas}</b><small>/{p.objetivo}</small>
        </span>
        {contar && decir && item && !oculta && (
          <Boton alSoltar className="ss-mini" aria-label={t('Oír la palabra')} title={t('Oír la palabra')} onPulsar={() => decir(item.palabra)}><Volume2 size={20} /></Boton>
        )}
        {p.fase === 'juego' && item && !['bien', 'espera'].includes(e.fase) && (
          // Del docente: con el dedo, dos toques (para que no se salte una palabra difícil sin querer)
          <Boton
            alSoltar className={`ss-mini${pasarArmado ? ' armada' : ''}`} disabled={!jugando}
            aria-label={t('Saltar palabra (sin puntos)')} title={pasarArmado ? t('Toca otra vez para saltar la palabra') : t('Saltar palabra (sin puntos)')}
            onPulsar={porTeclado => {
              if (!porTeclado && !pasarArmado) { setPasarArmado(true); return; }
              setPasarArmado(false);
              on({ tipo: 'pasar', equipo: i });
            }}
          >
            <SkipForward size={20} />
          </Boton>
        )}
      </div>

      <div className={`ss-escena${contar ? ' contar' : ''}${frase ? ' frase' : ''}`}>
        {!eso && <Fondo tramo={p.tramo} forma={forma} />}
        {!frase && (
          <>
            <span className="ss-orilla salida" aria-hidden="true" />
            <span className="ss-orilla llegada" aria-hidden="true" style={{ '--x': `${llegadaX}%` } as CSSProperties} />
            <span className="ss-rio" aria-hidden="true"><span className="ss-olas" /></span>
          </>
        )}
        {/* Un adverbio en -mente: «-mente» espera en la orilla de llegada */}
        {item?.base && !oculta && <span className="ss-cola-mente jg-contenido" lang="es" aria-hidden="true">-mente</span>}

        {e.gigante && !oculta && e.fase !== 'espera' && <span className="ss-gigante">{frase ? t('¡Frase gigante!') : t('¡Palabra gigante!')}</span>}
        {frase && item && (
          <EscenaFrase
            equipo={i} e={e} item={item} figura={fig} personaje={personaje} reducirMov={reducirMov} jugando={jugando}
            oculta={oculta} cursor={cursor} on={on}
          />
        )}

        {/* «Contar sílabas»: el dibujo con su palabra */}
        {contar && item?.dibujo && !oculta && (
          <span className={`ss-dibujo${e.fase === 'bien' ? ' bien' : ''}`}>
            <img src={rutaDibujo(item.dibujo)} alt="" draggable={false} />
            {e.fase === 'explica' || e.fase === 'bien'
              ? (
                <span className="ss-dibujo-palabra ss-dibujo-silabas jg-contenido" lang="es" aria-label={item.silabas.join('-')}>
                  {item.silabas.map((s, k) => (
                    <span key={k}>
                      {k > 0 && <span className="ss-guion" aria-hidden="true">·</span>}
                      {k < encendidas || e.fase === 'bien' ? <b>{sanearPalabra(s, props.letra)}</b> : <span>{sanearPalabra(s, props.letra)}</span>}
                    </span>
                  ))}
                </span>
              )
              : <span className="ss-dibujo-palabra jg-contenido" lang="es">{sanearPalabra(item.palabra, props.letra)}</span>}
          </span>
        )}

        {/* «Palabras»: la vista previa, con su barra */}
        {!contar && e.fase === 'previa' && !oculta && (
          <span className="ss-barra-previa" aria-hidden="true" style={{ '--f': `${Math.min(1, tiempoFase / previaDe(p, item))}` } as CSSProperties} />
        )}

        {piedras}

        {/* El personaje, con su estela en el salto grande (en una frase lo pone la escena de la frase) */}
        {!frase && estela.map((f, k) => (
          <span key={k} className="ss-estela" aria-hidden="true" style={{ left: `${xFigura(f.x)}%`, bottom: `calc(var(--ss-suelo) + var(--ss-salto) * ${f.alto})`, opacity: 0.5 - k * 0.1 } as CSSProperties} />
        ))}
        {!frase && <span
          className={`ss-pj${fig.agua ? ' agua' : ''}`}
          style={{
            left: `${xFigura(fig.x)}%`, bottom: `calc(var(--ss-suelo) + var(--ss-salto) * ${fig.alto})`, '--giro': `${fig.giro}deg`,
            // En el agua, lo que queda por debajo de la superficie no se ve
            ...(fig.agua ? { clipPath: `inset(-50% -50% calc(var(--ss-salto) * ${Math.max(0, -fig.alto)} + 2px) -50%)` } : {}),
          } as CSSProperties}
          aria-hidden="true"
        >
          <span className="ss-pj-giro">
            <Personaje id={personaje} pose={fig.pose} alto="var(--ss-pj)" reducir={reducirMov} />
          </span>
        </span>}
        {!frase && <span className="ss-agua-frente" aria-hidden="true" />}
        {!frase && !eso && <><span className="ss-nenufar n1" aria-hidden="true" /><span className="ss-nenufar n2" aria-hidden="true" /></>}
        {fx.salpica && e.fase === 'cae' && fig.agua && !reducirMov && (
          <span key={fx.salpica.n} className="ss-salpica" aria-hidden="true" style={{ left: `${xFigura(fx.salpica.x)}%` } as CSSProperties}>
            <i className="ss-onda" />
            {Array.from({ length: 9 }, (_, k) => <span key={k} style={{ '--k': k } as CSSProperties} />)}
          </span>
        )}

        {/* Sobre la orilla: el tipo, que ayuda a decidir la tilde */}
        {cartel && (
          <span className="ss-cartel" key={`${item!.id}-cartel`}>
            <Sello color="#15803d">{cartel.titulo}</Sello>
            <small className="jg-contenido" lang="es">{item?.base ? `${cartel.sub} de «${item.base}»` : cartel.sub}</small>
          </span>
        )}
        {e.fase === 'bien' && fx.chispas > 0 && !reducirMov && (
          <span key={fx.chispas} className="ss-chispas"><Chispas x={xFigura(n)} y={55} n={14} alcance={80} /></span>
        )}

        {/* Bien escrita, en dorado: tras acertar y tras fallar, con la regla */}
        {item && !contar && (e.fase === 'bien' || e.fase === 'explica') && (
          <span className={`ss-explica${e.fase === 'bien' ? ' bien' : ''}${frase ? ' de-frase' : ''}`}>
            <span className="ss-oro">{frase ? <FraseOro item={item} mal={e.fase === 'explica' ? errores : []} /> : <PalabraTonica item={item} />}</span>
            {e.fase === 'explica' && regla && <span className="ss-regla jg-contenido" lang="es">{regla.texto}</span>}
            {e.fase === 'explica' && frase && errores.length > 1 && (
              <span className="ss-regla mas">{errores.length === 2 ? t('Y una palabra más') : t('Y {n} palabras más', { n: errores.length - 1 })}</span>
            )}
            {e.fase === 'bien' && item.trampa && regla && <span className="ss-regla trampa jg-contenido" lang="es">{t('¡Bien!')} {regla.texto}</span>}
          </span>
        )}
      </div>

      <div className="ss-pie">
        {pista && <span className={`ss-pista${tonoPista}`}>{pista}</span>}
        <div className="ss-controles">
          {contar && (
            <>
              <Boton className="ss-gordo salta" disabled={!jugando || e.fase !== 'contar'} aria-label={t('¡Salta!')} onPulsar={() => on({ tipo: 'saltar', equipo: i })}>
                <span aria-hidden="true">👏</span>{t('¡Salta!')}
              </Boton>
              <Boton className="ss-gordo orilla" disabled={!jugando || e.fase !== 'contar'} aria-label={t('¡Orilla!')} onPulsar={() => on({ tipo: 'orilla', equipo: i })}>
                <span aria-hidden="true">🏁</span>{t('¡Orilla!')}
              </Boton>
            </>
          )}
          {!contar && e.fase === 'previa' && p.turboPermitido && p.fase === 'juego' && !oculta && (
            <Boton
              className={`ss-turbo${e.turbo ? ' puesto' : ' jg-latido'}`} disabled={!jugando || e.turbo} aria-pressed={e.turbo}
              aria-label={t('Turbo: la palabra vale doble y el personaje corre más')}
              onPulsar={() => on({ tipo: 'turbo', equipo: i })}
            >
              <Zap size={22} aria-hidden="true" />{e.turbo ? t('¡Turbo!') : t('Turbo ×2')}
            </Boton>
          )}
          {!contar && e.fase === 'tilde' && (
            <>
              <Boton className={`ss-tilde con${cursor === 0 ? ' cursor' : ''}`} disabled={!jugando} onPulsar={() => on({ tipo: 'tilde', equipo: i, con: true })}>
                <Feather size={24} aria-hidden="true" />{t('Con tilde')}
              </Boton>
              <Boton className={`ss-tilde sin${cursor === 1 ? ' cursor' : ''}`} disabled={!jugando} onPulsar={() => on({ tipo: 'tilde', equipo: i, con: false })}>
                {t('Sin tilde')}
              </Boton>
            </>
          )}
          {!contar && e.fase === 'vocal' && item && <ElegirVocal item={item} equipo={i} cursor={cursor} activo={jugando} on={on} />}
        </div>
        {(e.fase === 'tilde' || e.fase === 'vocal') && (
          <span className="ss-reloj" aria-hidden="true" style={{ '--f': `${restaTilde / totalTilde}` } as CSSProperties} />
        )}
      </div>
    </div>
  );
});

/** Las vocales de la sílaba tónica, cada una un botón; las consonantes, quietas. */
function ElegirVocal({ item, equipo, cursor, activo, on }: {
  item: ItemSalta; equipo: IndiceEquipo; cursor: number | null; activo: boolean; on: (a: AccionSalta) => void;
}) {
  const { t } = useI18n();
  const a = analisisDe(item);
  const sil = silabasSinTilde(item)[a.tonica];
  const vocales = new Set(vocalesSinTilde(sil));
  let k = -1;
  return (
    <span className="ss-vocales jg-contenido" lang="es" role="group" aria-label={t('¿En qué vocal va la tilde?')}>
      {[...sil].map((c, pos) => {
        if (!vocales.has(pos)) return <span key={pos} className="ss-letra">{c.toLocaleUpperCase('es')}</span>;
        k++;
        const n = k;
        return (
          <Boton key={pos} className={`ss-vocal${cursor === n ? ' cursor' : ''}`} disabled={!activo} aria-label={t('La {v}', { v: c })} onPulsar={() => on({ tipo: 'vocal', equipo, indice: pos })}>
            {c.toLocaleUpperCase('es')}
          </Boton>
        );
      })}
    </span>
  );
}
