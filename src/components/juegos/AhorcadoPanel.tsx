/**
 * El panel de «El ahorcado» (rehecho el 4-12-2026: un solo jugador, la horca de líneas, dos modos y «Pista»; fondo
 * blanco). Aquí van la partida en juego (la horca con los fallos que quedan, «Pista» y «Resolver», la pista de la
 * palabra, las casillas, «No están» y el teclado), la tarjeta «La palabra» al acabar cada palabra y la pantalla
 * «Escribe la palabra secreta» del modo `escrita`. La partida es el reductor de `lib/juegos/ahorcado.ts`.
 *
 * Colocación (`ahorcado.css`, con `data-orient` en la raíz): en horizontal, la horca a la izquierda con los fallos
 * que quedan, y a la derecha la pista, la palabra con «Pista» y «Resolver» justo debajo, y el teclado; en vertical
 * (móvil), la horca arriba, más pequeña, con los fallos a su lado, y lo demás abajo, al alcance del pulgar. «Pista» va
 * siempre junto a la palabra, que es donde mira la clase.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as TeclaReact } from 'react';
import { flushSync } from 'react-dom';
import { Check, Eye, EyeOff, Lightbulb, Play, SkipForward, Volume2, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  MAX_CARACTERES_ESCRITA, MAX_LETRAS_ESCRITA, MAX_PISTA_ESCRITA, MIN_LETRAS_ESCRITA, casillasDe, enJuego, esUltima, estadoTecla,
  fallosQueQuedan, pistasQueQuedan, puedePista, trazosDe, trazosIniciales, validarPalabraEscrita, validarPistaEscrita,
  type AccionAhorcado, type MotivoPalabraNoValida, type PartidaAhorcado,
} from '../../lib/juegos/ahorcado';
import { langAhorcado } from '../../lib/juegos/ahorcadoAjustes';
import { conDibujo, enLetra, lecturaDeCasillas, silabasDe, textoDePista } from '../../lib/juegos/ahorcadoVista';
import { textoRegla } from '../../lib/juegos/bancos/ahorcado';
import { CATEGORIAS, letrasDe, type LenguaAhorcado } from '../../lib/juegos/bancos/ahorcado/tipos';
import { rutaDibujo } from '../../lib/juegos/dibujos';
import type { Ctx, Lang } from '../../i18n/core';
import { Boton } from './Boton';
import { Casillas, Horca, Teclado } from './AhorcadoPiezas';

/** Cuántos fallos quedan, dicho con su número. */
function textoFallos(t: Ctx['t'], n: number): string {
  return n === 1 ? t('Queda 1 fallo') : t('Quedan {n} fallos', { n });
}

/**
 * La regla, sin partir las terminaciones con guion («-ivo e -iva», «-aje»): el navegador cortaba la línea justo después
 * del guion y dejaba «-» al final de una línea y «iva» al principio de la siguiente.
 */
function SinCortarGuiones({ texto }: { texto: string }) {
  const trozos = texto.split(/(-\p{L}+)/u);
  return <>{trozos.map((x, k) => (k % 2 === 1 ? <span key={k} className="ah-sin-corte">{x}</span> : x))}</>;
}

/* ── La pista de la palabra (arriba de las casillas) ── */

/**
 * En el modo de la definición, la del banco: en 1.º y 2.º, el dibujo con su categoría; desde 3.º, la categoría y la
 * definición, con el altavoz si hay voz. En el modo de la escrita, la pista de quien escribió la palabra, cuando se ha
 * pedido con «Pista»; antes, una línea que dice que existe (o que se puede pedir una letra).
 */
function PistaDeLaPalabra({ p, decir }: { p: PartidaAhorcado; decir: ((texto: string) => void) | null }) {
  const { t } = useI18n();
  const actual = p.actual!;
  const it = actual.entrada;
  if (!it) {
    if (actual.pistaTexto && p.pistaTextoVista) {
      return (
        <div className="ah-pista escrita">
          <div className="ah-pista-t">
            <span className="ah-pista-et"><Lightbulb size={18} aria-hidden="true" />{t('Pista@@ahorcado')}</span>
            <p className="ah-def jg-contenido" lang={langAhorcado(p.lengua)}>{actual.pistaTexto}</p>
          </div>
          {decir && (
            <Boton alSoltar className="ah-voz" aria-label={t('Leer la pista en voz alta')} title={t('Leer la pista en voz alta')} onPulsar={() => decir(actual.pistaTexto!)}>
              <Volume2 size={22} aria-hidden="true" />
            </Boton>
          )}
        </div>
      );
    }
    return (
      <div className="ah-pista escrita vacia">
        <p className="ah-pista-nota">{actual.pistaTexto ? t('Quien ha escrito la palabra ha dejado una pista: pulsa «Pista» para verla.') : t('Adivina la palabra secreta letra a letra.')}</p>
      </div>
    );
  }
  const lang = langAhorcado(it.lengua);
  const cat = CATEGORIAS[it.categoria];
  const dibujo = conDibujo(it);
  return (
    <div className={`ah-pista${dibujo ? ' con-dibujo' : ''}`}>
      {dibujo && <img className="ah-dibujo" src={rutaDibujo(it.dibujo!)} alt={t('El dibujo de la palabra')} draggable={false} />}
      <div className="ah-pista-t">
        <span className="ah-cat jg-contenido" lang={lang}><span aria-hidden="true">{cat.emoji}</span> {cat[it.lengua]}</span>
        {it.definicion && <p className="ah-def jg-contenido" lang={lang}>{it.definicion}</p>}
      </div>
      {decir && (
        <Boton alSoltar className="ah-voz" aria-label={t('Leer la pista en voz alta')} title={t('Leer la pista en voz alta')} onPulsar={() => decir(textoDePista(it))}>
          <Volume2 size={22} aria-hidden="true" />
        </Boton>
      )}
    </div>
  );
}

/* ── «Resolver»: la palabra entera ── */

/** El campo para escribir la palabra entera: Intro o «Comprobar» la prueban; Escape o «Cancelar», vuelta al teclado. */
function Resolver({ lang, onProbar, onCancelar }: { lang: string; onProbar: (texto: string) => void; onCancelar: () => void }) {
  const { t } = useI18n();
  const id = useId();
  const [texto, setTexto] = useState('');
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => { ref.current?.focus({ preventScroll: true }); }, []);
  const probar = () => { if (texto.trim()) onProbar(texto); };
  return (
    <div className="ah-resolver" role="group" aria-labelledby={`${id}-t`}>
      <label className="ah-resolver-t" id={`${id}-t`} htmlFor={`${id}-c`}>{t('Escribe la palabra entera')}</label>
      <div className="ah-resolver-fila">
        <input
          ref={ref} id={`${id}-c`} className="ah-campo jg-contenido" lang={lang} value={texto} maxLength={MAX_CARACTERES_ESCRITA + 20}
          autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} enterKeyHint="done"
          onChange={e => setTexto(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); probar(); } }}
        />
        <Boton alSoltar className="ah-boton primario" disabled={!texto.trim()} onPulsar={probar}><Check size={22} aria-hidden="true" />{t('Comprobar')}</Boton>
        <Boton alSoltar className="ah-boton" onPulsar={onCancelar}><X size={20} aria-hidden="true" />{t('Cancelar')}</Boton>
      </div>
      <p className="ah-resolver-nota">{t('Si no es la palabra, cuenta como un fallo.')}</p>
    </div>
  );
}

/* ── La tarjeta «La palabra», al acabar cada una ── */

export function TarjetaLaPalabra({ p, idiomaRegla, minusculas, decir, on }: {
  p: PartidaAhorcado; idiomaRegla: Lang; minusculas: boolean; decir: ((texto: string) => void) | null; on: (a: AccionAhorcado) => void;
}) {
  const { t } = useI18n();
  const actual = p.actual;
  if (!actual || p.estado === 'jugando') return null;
  const it = actual.entrada;
  const lang = langAhorcado(p.lengua);
  const silabas = silabasDe(actual.palabra, p.lengua);
  const regla = it?.regla ? textoRegla(it.lengua, it.regla, idiomaRegla) : null;
  const acertada = p.estado === 'acertada';
  const titulo = acertada ? (p.conResolver ? t('¡Resuelta!') : t('¡Palabra acertada!')) : t('Se han acabado los fallos');
  const fallos = p.fallos === 0 ? t('Sin fallos') : p.fallos === 1 ? t('1 fallo') : t('{n} fallos', { n: p.fallos });
  const pistas = p.pistas === 0 ? null : p.pistas === 1 ? t('con 1 pista') : t('con {n} pistas', { n: p.pistas });
  const siguiente = p.modo === 'escrita' ? t('Otra palabra') : esUltima(p) ? t('Ver el resumen') : t('Siguiente');
  return (
    <div className={`ah-tarjeta ${acertada ? 'bien' : 'mal'}`} role="group" aria-label={t('La palabra')}>
      <p className="ah-t-estado">{titulo}</p>
      <Casillas casillas={casillasDe(p)} minusculas={minusculas} final={!acertada} lang={lang} etiqueta={actual.palabra} porPista={p.porPista} />
      {silabas && <p className="ah-t-silabas jg-contenido" lang={lang}>{enLetra(silabas, minusculas)}</p>}
      {it && (
        <p className="ah-t-pista jg-contenido" lang={lang}>
          {conDibujo(it) && <img className="ah-t-dibujo" src={rutaDibujo(it.dibujo!)} alt="" draggable={false} />}
          <span className="ah-t-cat"><span aria-hidden="true">{CATEGORIAS[it.categoria].emoji}</span> {CATEGORIAS[it.categoria][it.lengua]}</span>
          {it.definicion && <span className="ah-t-def">{it.definicion}</span>}
        </p>
      )}
      {!it && actual.pistaTexto && <p className="ah-t-pista jg-contenido" lang={lang}><span className="ah-t-def">{t('Pista@@ahorcado')}: {actual.pistaTexto}</span></p>}
      {regla && <p className="ah-t-regla jg-contenido" lang={p.lengua === 'en' ? undefined : lang}><SinCortarGuiones texto={regla} /></p>}
      <p className="ah-t-datos">{pistas ? `${fallos}, ${pistas}` : fallos}</p>
      <div className="ah-t-botones">
        {decir && (
          <Boton alSoltar className="ah-voz" aria-label={t('Escuchar la palabra')} title={t('Escuchar la palabra')} onPulsar={() => decir(actual.palabra)}>
            <Volume2 size={22} aria-hidden="true" />
          </Boton>
        )}
        <Boton alSoltar data-foco className="ah-boton primario grande" onPulsar={() => on({ tipo: 'siguiente' })}>
          <SkipForward size={22} aria-hidden="true" />{siguiente}
        </Boton>
      </div>
    </div>
  );
}

/* ── La partida en juego ── */

export function PanelAhorcado({ p, vertical, minusculas, idiomaRegla, decir, on }: {
  p: PartidaAhorcado; vertical: boolean; minusculas: boolean; idiomaRegla: Lang; decir: ((texto: string) => void) | null;
  on: (a: AccionAhorcado) => void;
}) {
  const { t } = useI18n();
  const raizRef = useRef<HTMLDivElement>(null);
  const [resolviendo, setResolviendo] = useState(false);
  const [vistoPara, setVistoPara] = useState(p.numero);
  // Una palabra nueva o acabada cierra «Resolver» (ajuste durante el pintado, sin efecto)
  if (vistoPara !== p.numero) { setVistoPara(p.numero); setResolviendo(false); }
  const juega = enJuego(p);
  const abierto = resolviendo && juega;
  const lang = langAhorcado(p.lengua);
  const casillas = casillasDe(p);
  const quedan = fallosQueQuedan(p);
  const pistas = pistasQueQuedan(p);
  const hayPista = puedePista(p);

  // Escape, con «Resolver» abierto: vuelve al teclado (antes de que cierre el juego)
  useEffect(() => {
    if (!abierto) return;
    const escape = (ev: KeyboardEvent) => {
      if (ev.key !== 'Escape') return;
      ev.preventDefault();
      ev.stopImmediatePropagation();
      setResolviendo(false);
    };
    window.addEventListener('keydown', escape, true);
    return () => window.removeEventListener('keydown', escape, true);
  }, [abierto]);

  // Al cerrar «Resolver» (Cancelar, Escape o una palabra que no era) con la palabra aún en juego, el foco vuelve a su
  // botón: el campo desaparece y, si no, el foco se quedaba en el body y había que recorrer la pantalla desde arriba.
  // Si la palabra ha acabado, el foco lo lleva `ElAhorcado` a la tarjeta. (`Boton` no reenvía la ref: se busca.)
  const abiertoAntes = useRef(abierto);
  useLayoutEffect(() => {
    if (abiertoAntes.current && !abierto && juega) raizRef.current?.querySelector<HTMLElement>('.ah-boton.resolver')?.focus({ preventScroll: true });
    abiertoAntes.current = abierto;
  }, [abierto, juega]);

  return (
    <div ref={raizRef} className={`ah-panel${juega ? '' : ` fin-${p.estado}`}`} data-resolviendo={abierto || undefined}>
      <div className="ah-izq">
        <div className="ah-horca-caja">
          <Horca trazos={trazosDe(p)} inicial={trazosIniciales(p.fallosPermitidos)} />
        </div>
        {/* Acabada la palabra, sin los fallos que quedan (lo dice la tarjeta); sin mover la horca */}
        <p className={`ah-fallos${quedan <= 2 && juega ? ' pocos' : ''}${juega ? '' : ' oculto'}`} aria-live="off" aria-hidden={!juega || undefined}>
          {textoFallos(t, quedan)}
        </p>
      </div>

      <div className="ah-der">
        {juega ? (
          <>
            <PistaDeLaPalabra p={p} decir={decir} />
            <div className="ah-palabra" data-foco tabIndex={-1}>
              <Casillas
                casillas={casillas} minusculas={minusculas} final={false} lang={lang} porPista={p.porPista}
                etiqueta={lecturaDeCasillas(casillas, t)}
              />
            </div>
            {/* «Pista» y «Resolver», justo debajo de la palabra */}
            <div className="ah-botones">
              <Boton
                alSoltar className={`ah-boton pista${hayPista ? '' : ' agotada'}`} aria-disabled={!hayPista || undefined}
                aria-label={hayPista ? (pistas === 1 ? t('Pista: queda 1') : t('Pista: quedan {n}', { n: pistas })) : t('Ya no quedan pistas')}
                onPulsar={() => { if (hayPista) on({ tipo: 'pista' }); }}
              >
                <Lightbulb size={22} aria-hidden="true" />
                <span>{hayPista ? t('Pista@@ahorcado') : t('Ya no quedan pistas')}</span>
                {hayPista && <span className="ah-cuenta" aria-hidden="true">{pistas}</span>}
              </Boton>
              <Boton
                alSoltar className={`ah-boton resolver${abierto ? ' activo' : ''}`} aria-expanded={abierto}
                onPulsar={() => setResolviendo(x => !x)}
              >
                <Check size={22} aria-hidden="true" /><span>{t('Resolver')}</span>
              </Boton>
            </div>
            <p className="ah-no-estan" lang={lang}>
              {p.noEstan.length > 0 && <><span>{t('No están:')}</span> {p.noEstan.map(x => <s key={x}>{enLetra(x, minusculas)}</s>)}</>}
            </p>
            {abierto
              ? <Resolver lang={lang} onCancelar={() => setResolviendo(false)} onProbar={x => { setResolviendo(false); on({ tipo: 'resolver', texto: x }); }} />
              : (
                <Teclado
                  lengua={p.lengua} porFila={vertical ? 7 : 9} estado={x => estadoTecla(p, x)} quieto={!juega} minusculas={minusculas} lang={lang}
                  onLetra={x => on({ tipo: 'letra', tecla: x })}
                />
              )}
          </>
        ) : (
          <TarjetaLaPalabra p={p} idiomaRegla={idiomaRegla} minusculas={minusculas} decir={decir} on={on} />
        )}
      </div>
    </div>
  );
}

/* ── «Escribe la palabra secreta» (modo `escrita`) ── */

/** El texto de cada motivo por el que no vale la palabra escrita. */
function motivoDe(t: Ctx['t'], motivo: MotivoPalabraNoValida, c?: string): string {
  switch (motivo) {
    case 'vacia': return t('Escribe una palabra.');
    case 'corta': return t('La palabra tiene que tener {n} letras como mínimo.', { n: MIN_LETRAS_ESCRITA });
    case 'larga': return t('La palabra puede tener {n} letras como mucho.', { n: MAX_LETRAS_ESCRITA });
    case 'numero': return t('Sin números: «{c}».', { c: c ?? '' });
    case 'otroTeclado': return t('La «{c}» no está en el teclado de esta lengua.', { c: c ?? '' });
    case 'simbolo': return t('El signo «{c}» no se puede usar: solo letras, espacios, guiones y apóstrofos.', { c: c ?? '' });
    case 'separadores': return t('Un espacio, un guion o un apóstrofo no puede ir al principio, al final ni dos seguidos.');
    case 'puntVolat': return t('El punt volat solo va entre dos eles: l·l.');
    default: return '';
  }
}

/**
 * La palabra secreta y la pista se escriben en campos de contraseña mientras no se pulse su ojo (4-12-2026): ocultarlas
 * solo con CSS (`-webkit-text-security`) tapaba lo que se pinta, pero el lector de pantalla leía la palabra en voz alta
 * por los altavoces del aula y el teclado del móvil o de la tableta podía enseñarla en su barra de sugerencias, que se
 * ve en el proyector. Un campo de contraseña no hace ninguna de las dos cosas. Para que el navegador no ofrezca
 * guardarlas como una contraseña, `autoComplete="off"`, los `data-*-ignore` de los gestores y los campos vacíos antes
 * de empezar (el navegador lo decide con lo que tienen cuando desaparecen).
 */
function CampoSecreto({ id, valor, ver, onVer, onCambiar, onIntro, etiquetaVer, etiquetaOcultar, lang, className, maxLength, placeholder, error, foco, enterKeyHint }: {
  id: string; valor: string; ver: boolean; onVer: () => void; onCambiar: (v: string) => void; onIntro: (e: TeclaReact) => void;
  etiquetaVer: string; etiquetaOcultar: string; lang: string; className?: string; maxLength: number; placeholder?: string;
  error: string | null; foco?: boolean; enterKeyHint: 'next' | 'go';
}) {
  return (
    <div className="ah-campo-fila">
      <input
        id={id} data-foco={foco || undefined} className={`ah-campo jg-contenido${className ? ` ${className}` : ''}`} type={ver ? 'text' : 'password'} lang={lang}
        value={valor} maxLength={maxLength} placeholder={placeholder} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false}
        data-lpignore="true" data-1p-ignore="true" data-bwignore="true" enterKeyHint={enterKeyHint}
        aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-e` : undefined}
        onChange={e => onCambiar(e.target.value)} onKeyDown={onIntro}
      />
      <Boton
        alSoltar className="ah-ojo" aria-pressed={ver} aria-label={ver ? etiquetaOcultar : etiquetaVer}
        title={ver ? etiquetaOcultar : etiquetaVer} onPulsar={onVer}
      >
        {ver ? <EyeOff size={22} aria-hidden="true" /> : <Eye size={22} aria-hidden="true" />}
      </Boton>
    </div>
  );
}

export function EscribirPalabra({ lengua, p, on }: { lengua: LenguaAhorcado; p: PartidaAhorcado; on: (a: AccionAhorcado) => void }) {
  const { t } = useI18n();
  const id = useId();
  const [palabra, setPalabra] = useState('');
  const [pista, setPista] = useState('');
  const [ver, setVer] = useState(false);
  const [verPista, setVerPista] = useState(false);
  const [error, setError] = useState<{ campo: 'palabra' | 'pista'; texto: string } | null>(null);
  const lang = langAhorcado(lengua);
  const empezar = () => {
    const v = validarPalabraEscrita(palabra, lengua);
    if (!v.ok) { setError({ campo: 'palabra', texto: motivoDe(t, v.motivo, v.caracter) }); return; }
    const pv = validarPistaEscrita(pista, v.palabra);
    if (!pv.ok) {
      setError({ campo: 'pista', texto: pv.motivo === 'larga' ? t('La pista puede tener {n} caracteres como mucho.', { n: MAX_PISTA_ESCRITA }) : t('La pista no puede llevar la palabra, ni partida ni con otra terminación.') });
      return;
    }
    setError(null);
    // Vacíos antes de desaparecer (`flushSync`: con el cambio de pantalla en el mismo pintado, el vacío no llegaba a
    // los campos): así el navegador no ofrece guardarlos como una contraseña
    flushSync(() => { setPalabra(''); setPista(''); });
    on({ tipo: 'nuevaPalabraEscrita', palabra: v.palabra, pista: pv.pista });
  };
  const alPulsarIntro = (e: TeclaReact) => { if (e.key === 'Enter') { e.preventDefault(); empezar(); } };
  const letras = letrasDe(validarPalabraEscrita(palabra, lengua).ok ? palabra : '').length;
  const errorPalabra = error?.campo === 'palabra' ? error.texto : null;
  const errorPista = error?.campo === 'pista' ? error.texto : null;
  return (
    <div className="ah-escribir">
      <div className="ah-escribir-caja">
        <h2 className="ah-escribir-titulo">{t('Escribe la palabra secreta')}</h2>
        <p className="ah-escribir-ayuda">{t('La palabra y la pista quedan ocultas mientras se escriben, también en una pantalla proyectada.')}</p>
        {p.jugadas > 0 && <p className="ah-escribir-marcador">{t('Acertadas: {a} de {n}', { a: p.acertadas, n: p.jugadas })}</p>}
        <label className="ah-etiqueta" htmlFor={`${id}-p`}>{t('Palabra secreta')}</label>
        <CampoSecreto
          id={`${id}-p`} foco valor={palabra} ver={ver} onVer={() => setVer(x => !x)} lang={lang} maxLength={MAX_CARACTERES_ESCRITA + 20}
          etiquetaVer={t('Mostrar la palabra')} etiquetaOcultar={t('Ocultar la palabra')} error={errorPalabra} enterKeyHint="next"
          onCambiar={v => { setPalabra(v); if (error?.campo === 'palabra') setError(null); }} onIntro={alPulsarIntro}
        />
        {/* El motivo por el que no vale la palabra, justo debajo de ella (en el sitio de la cuenta de letras) */}
        {errorPalabra
          ? <p className="ah-error" id={`${id}-p-e`} role="alert">{errorPalabra}</p>
          : <p className="ah-escribir-cuenta" aria-live="polite">{letras > 0 ? t('{n} letras', { n: letras }) : ' '}</p>}
        <label className="ah-etiqueta" htmlFor={`${id}-q`}>{t('Pista (opcional)')}</label>
        <CampoSecreto
          id={`${id}-q`} className="pista" valor={pista} ver={verPista} onVer={() => setVerPista(x => !x)} lang={lang} maxLength={MAX_PISTA_ESCRITA}
          placeholder={t('Una frase que ayude a adivinarla')} etiquetaVer={t('Mostrar la pista')} etiquetaOcultar={t('Ocultar la pista')}
          error={errorPista} enterKeyHint="go"
          onCambiar={v => { setPista(v); if (error?.campo === 'pista') setError(null); }} onIntro={alPulsarIntro}
        />
        {errorPista
          ? <p className="ah-error" id={`${id}-q-e`} role="alert">{errorPista}</p>
          : <p className="ah-error" aria-hidden="true" />}
        <Boton alSoltar className="cu-jugar ah-empezar" onPulsar={empezar}><Play size={22} aria-hidden="true" />{t('Empezar')}</Boton>
      </div>
    </div>
  );
}

/** Para la portada y los ajustes: unas casillas de muestra con la mitad descubierta. */
export function CasillasMuestra({ palabra, className, style }: { palabra: string; className?: string; style?: CSSProperties }) {
  return (
    <span className={`ah-muestra${className ? ` ${className}` : ''}`} style={style} aria-hidden="true">
      {[...palabra].map((x, k) => <span key={k} className={`ah-casilla ${k % 2 === 0 ? 'vista' : 'hueco'}`}>{k % 2 === 0 ? x : ''}</span>)}
    </span>
  );
}
