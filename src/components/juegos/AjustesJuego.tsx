/**
 * La pantalla de ajustes común de los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.2, paso 3), con
 * la lógica de `lib/juegos/ajustes.ts`: siempre en este orden, **tramo** (de partida, el de la clase activa; los que
 * el juego aún no tiene salen como «Próximamente en este tramo», sin poderse elegir), **qué se trabaja** (con su
 * ejemplo y «Mezcla»), **duración**, lo propio del juego y, abajo, dos casillas: «Letra para dislexia» y «Leer en voz
 * alta» (esta, solo si el navegador tiene una voz del idioma del contenido). Debajo de la lista, «Volver» y «Empezar».
 *
 * Un ajuste propio con `tarjetas` (2-12-2026, «Quién juega» de «Saltasílabas») sale como tarjetas grandes con su dibujo
 * (`dibujo`, lo pinta el juego), su nombre y su línea, justo después de la duración; los demás juegos no cambian. Con
 * `ayuda`, una línea bajo el título; con `grupo`, junto a los de su grupo en un pliegue con lo elegido a la vista
 * (revisión del mismo día: con los tiempos nuevos, la lista ocupaba tres pantallas).
 *
 * Dos opciones más, opcionales (4-12-2026, «El ahorcado»): `primero` lleva unos ajustes propios (con tarjetas o no) al
 * principio, antes del nivel, en ese orden; `ocultar` quita el nivel, qué se trabaja o la duración cuando no cuentan
 * (en «Escribe la palabra» no hay banco). Sin ellas, todo sale como siempre.
 *
 * Usa la base de estilos de `cuerda.css` (`.cu-ajustes`, `.cu-opcion`) y la lista se desplaza con el dedo si no cabe.
 * Los nombres de las opciones llegan en castellano y se traducen aquí: cada juego pone sus textos en su archivo de
 * `i18n/tanda/`.
 */
import { useId, useState, type ReactNode } from 'react';
import { ArrowLeft, Check, ChevronDown, Play } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  MEZCLA, cambiarTramo, focosDe, propiasDe, tramoDisponible, type AjustesJuego as Ajustes, type DefinicionAjustes, type OpcionPropia, type ValorAjuste,
} from '../../lib/juegos/ajustes';
import { TRAMOS, type ClaseDelJuego, type Tramo } from '../../lib/juegos/tramos';
import { useVoz } from '../../lib/juegos/voz';
import { Boton } from './Boton';

/** Una casilla grande de los juegos (marcar y desmarcar al soltar el dedo). */
export function Casilla({ marcada, onCambiar, children, explicacion }: {
  marcada: boolean; onCambiar: (si: boolean) => void; children: ReactNode; explicacion?: string;
}) {
  return (
    <Boton alSoltar role="checkbox" aria-checked={marcada} className={`aj-casilla${marcada ? ' sel' : ''}`} onPulsar={() => onCambiar(!marcada)}>
      <span className="aj-caja" aria-hidden="true">{marcada && <Check size={20} strokeWidth={3.5} />}</span>
      <span className="aj-casilla-t">
        <span>{children}</span>
        {explicacion && <small>{explicacion}</small>}
      </span>
    </Boton>
  );
}

/**
 * Un grupo de opciones en tarjetas grandes: el título y, por opción, su dibujo, su nombre y su línea (radio, como los
 * botones; actúa al soltar, para que el dedo que desplaza la lista no elija sin querer).
 */
function GrupoTarjetas({ titulo, opciones, valor, onElegir, dibujo }: {
  titulo: string; opciones: readonly { id: ValorAjuste; nombre: string; linea?: string }[]; valor: ValorAjuste;
  onElegir: (v: ValorAjuste) => void; dibujo?: (id: ValorAjuste, elegida: boolean) => ReactNode;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <>
      <h2 className="cu-h2">{t(titulo)}</h2>
      <div className="aj-tarjetas" role="radiogroup" aria-label={t(titulo)}>
        {opciones.map((o, k) => {
          const sel = valor === o.id;
          return (
            <Boton
              alSoltar key={String(o.id)} role="radio" aria-checked={sel} className={`aj-tarjeta${sel ? ' sel' : ''}`} onPulsar={() => onElegir(o.id)}
              aria-labelledby={`${id}-n${k}`} aria-describedby={o.linea ? `${id}-l${k}` : undefined}
            >
              {dibujo && <span className="aj-tarjeta-dibujo" aria-hidden="true">{dibujo(o.id, sel)}</span>}
              <span className="aj-tarjeta-t">
                <span className="aj-tarjeta-nombre">
                  {/* Un punto redondo, de opción única (no una casilla, que diría que se pueden marcar las dos) */}
                  <span className="aj-punto" aria-hidden="true" />
                  <span id={`${id}-n${k}`}>{t(o.nombre)}</span>
                </span>
                {o.linea && <small id={`${id}-l${k}`}>{t(o.linea)}</small>}
              </span>
            </Boton>
          );
        })}
      </div>
    </>
  );
}

/** Un grupo de opciones: el título, su ayuda (si la hay) y una fila de botones de radio. */
function Grupo<V extends ValorAjuste>({ titulo, opciones, valor, onElegir, corta, lang, pronto, ayuda }: {
  titulo: string; opciones: readonly { id: V; nombre: string; ejemplo?: string }[]; valor: V; onElegir: (v: V) => void; corta?: boolean;
  /** Una línea bajo el título (para `t()`). */
  ayuda?: string;
  /** Los nombres son contenido en esta lengua: tal cual y con su `lang` (salvo «Mezcla»). */
  lang?: string;
  /** Las opciones que aún no se pueden elegir: apagadas, con «Próximamente en este tramo» (o sin nada, si `corta`). */
  pronto?: (v: V) => boolean;
}) {
  const { t } = useI18n();
  const id = useId();
  return (
    <>
      <h2 className="cu-h2">{t(titulo)}</h2>
      {ayuda && <p className="cu-pista aj-ayuda" id={id}>{t(ayuda)}</p>}
      <div className="cu-opciones" role="radiogroup" aria-label={t(titulo)} aria-describedby={ayuda ? id : undefined}>
        {opciones.map(o => {
          const apagada = !!pronto?.(o.id);
          const nombre = lang && o.id !== MEZCLA ? <span lang={lang}>{o.nombre}</span> : t(o.nombre);
          return (
            <Boton
              alSoltar key={String(o.id)} role="radio" aria-checked={valor === o.id} disabled={apagada}
              className={`cu-opcion${corta && !o.ejemplo ? ' corta' : ''}${valor === o.id ? ' sel' : ''}${apagada ? ' aj-pronto' : ''}`}
              onPulsar={() => onElegir(o.id)}
            >
              {o.ejemplo && <span className="cu-signo aj-ejemplo" aria-hidden="true">{o.ejemplo}</span>}
              {apagada && !corta ? <span className="aj-tramo">{nombre}<small>{t('Próximamente en este tramo')}</small></span> : nombre}
            </Boton>
          );
        })}
      </div>
    </>
  );
}

export function AjustesJuego({ def, ajustes, onCambiar, clase, tramoClase, extra, onVolver, textoVolver, onEmpezar, dibujo, primero, ocultar }: {
  def: DefinicionAjustes;
  ajustes: Ajustes;
  onCambiar: (a: Ajustes) => void;
  /** La clase activa, para decir de dónde sale el tramo propuesto. */
  clase?: ClaseDelJuego | null;
  tramoClase?: Tramo | null;
  /** Lo que va al final de la lista (las teclas del juego). */
  extra?: ReactNode;
  onVolver: () => void;
  /** De partida, «Cambiar los personajes». */
  textoVolver?: string;
  onEmpezar: () => void;
  /** El dibujo de cada tarjeta de un ajuste propio con `tarjetas` (la clave del ajuste, la opción y si está elegida). */
  dibujo?: (clave: string, id: ValorAjuste, elegida: boolean) => ReactNode;
  /** Opcional: las claves de los ajustes propios que van al principio, antes del nivel, en este orden. */
  primero?: readonly string[];
  /** Opcional: lo que no se enseña (el nivel, qué se trabaja o la duración). */
  ocultar?: readonly ('tramo' | 'foco' | 'duracion')[];
}) {
  const { t } = useI18n();
  const voz = useVoz(def.idiomaVoz ?? null);
  const nombreTramo = (x: Tramo) => t(TRAMOS.find(y => y.id === x)!.nombre);
  const focos = focosDe(def, ajustes.tramo);
  const todas = propiasDe(def, ajustes.tramo);
  const arriba = (primero ?? []).map(c => todas.find(o => o.clave === c)).filter((o): o is OpcionPropia => !!o);
  const resto = todas.filter(o => !arriba.includes(o));
  const enTarjetas = resto.filter(o => o.tarjetas);
  const propias = resto.filter(o => !o.tarjetas);
  const sin = (que: 'tramo' | 'foco' | 'duracion') => !!ocultar?.includes(que);
  const cambiar = (parcial: Partial<Ajustes>) => onCambiar({ ...ajustes, ...parcial });
  const [abiertos, setAbiertos] = useState<ReadonlySet<string>>(new Set());
  const grupoDe = (o: OpcionPropia) => (o.grupo && def.grupos?.[o.grupo] ? o.grupo : null);
  const tarjetas = (o: OpcionPropia) => (
    <GrupoTarjetas
      key={o.clave} titulo={o.titulo} opciones={o.opciones} valor={ajustes.propias[o.clave]}
      onElegir={v => cambiar({ propias: { ...ajustes.propias, [o.clave]: v } })}
      dibujo={dibujo ? (id, sel) => dibujo(o.clave, id, sel) : undefined}
    />
  );
  const grupo = (o: OpcionPropia) => (
    <Grupo
      key={o.clave} titulo={o.titulo} opciones={o.opciones} valor={ajustes.propias[o.clave]} corta ayuda={o.ayuda?.(ajustes.tramo)}
      onElegir={v => cambiar({ propias: { ...ajustes.propias, [o.clave]: v } })}
    />
  );
  /** Lo propio, con los de un grupo juntos en su pliegue, donde iría el primero. */
  const bloques: ReactNode[] = [];
  const hechos = new Set<string>();
  for (const o of propias) {
    const g = grupoDe(o);
    if (!g) { bloques.push(grupo(o)); continue; }
    if (hechos.has(g)) continue;
    hechos.add(g);
    const delGrupo = propias.filter(x => grupoDe(x) === g);
    const abierto = abiertos.has(g);
    const nombreDe = (x: OpcionPropia) => t(x.opciones.find(y => y.id === ajustes.propias[x.clave])?.nombre ?? '');
    bloques.push(
      <div key={`g-${g}`} className={`aj-pliegue${abierto ? ' abierto' : ''}`}>
        <Boton
          alSoltar className="aj-pliegue-cab" aria-expanded={abierto} aria-controls={`aj-pliegue-${g}`}
          onPulsar={() => setAbiertos(a => { const n = new Set(a); if (n.has(g)) n.delete(g); else n.add(g); return n; })}
        >
          <span className="aj-pliegue-t">
            <span className="aj-pliegue-titulo">{t(def.grupos![g].titulo)}</span>
            <span className="aj-pliegue-resumen">
              {delGrupo.map(x => <span key={x.clave}>{t(x.titulo)}: <b>{nombreDe(x)}</b></span>)}
            </span>
          </span>
          <ChevronDown className="aj-pliegue-flecha" size={26} aria-hidden="true" />
        </Boton>
        {abierto && <div className="aj-pliegue-in" id={`aj-pliegue-${g}`}>{delGrupo.map(grupo)}</div>}
      </div>,
    );
  }

  return (
    <div className="cu-ajustes aj">
      <div className="cu-ajustes-lista">
        <div className="cu-ajustes-in">
          {arriba.map(o => (o.tarjetas ? tarjetas(o) : grupo(o)))}

          {!sin('tramo') && <>
          <h2 className="cu-h2">{t('Elige el nivel')}</h2>
          {tramoClase && clase && (
            <p className="cu-pista">
              {tramoDisponible(def, tramoClase)
                ? t('Propuesto por la clase {clase}: {nivel}', { clase: clase.name, nivel: nombreTramo(tramoClase) })
                : t('La clase {clase} es de {nivel}: este juego aún no tiene ese nivel.', { clase: clase.name, nivel: nombreTramo(tramoClase) })}
            </p>
          )}
          <div className="cu-opciones" role="radiogroup" aria-label={t('Nivel')}>
            {TRAMOS.map(x => {
              const hay = tramoDisponible(def, x.id);
              return (
                <Boton
                  alSoltar key={x.id} role="radio" aria-checked={ajustes.tramo === x.id} disabled={!hay}
                  data-foco={ajustes.tramo === x.id || undefined}
                  className={`cu-opcion${ajustes.tramo === x.id ? ' sel' : ''}${hay ? '' : ' aj-pronto'}`}
                  onPulsar={() => onCambiar(cambiarTramo(def, ajustes, x.id))}
                >
                  <span className="aj-tramo">
                    {t(x.nombre)}
                    {!hay && <small>{t('Próximamente en este tramo')}</small>}
                  </span>
                </Boton>
              );
            })}
          </div>
          </>}

          {!sin('foco') && focos.length > 1 && (
            <Grupo
              titulo={def.tituloFoco ?? 'Qué se trabaja'} opciones={focos} valor={ajustes.foco} onElegir={foco => cambiar({ foco })} lang={def.langFocos}
              pronto={def.focoPronto ? f => def.focoPronto!(ajustes.tramo, f) : undefined}
            />
          )}
          {!sin('foco') && focos.length === 1 && (
            <p className="aj-unico"><span className="cu-signo aj-ejemplo" aria-hidden="true">{focos[0].ejemplo}</span>{def.langFocos ? <span lang={def.langFocos}>{focos[0].nombre}</span> : t(focos[0].nombre)}</p>
          )}

          {!sin('duracion') && <Grupo
            titulo={def.duracion.titulo} opciones={def.duracion.opciones} valor={ajustes.duracion} onElegir={duracion => cambiar({ duracion })} corta
            pronto={def.duracion.disponible ? d => !def.duracion.disponible!(ajustes, d) : undefined}
          />}

          {enTarjetas.map(tarjetas)}

          {bloques}

          <div className="aj-casillas">
            <Casilla marcada={ajustes.dislexia} onCambiar={dislexia => cambiar({ dislexia })} explicacion={t('Lexend, más grande y con más espacio')}>
              {t('Letra para dislexia')}
            </Casilla>
            {voz.disponible && (
              <Casilla marcada={ajustes.voz} onCambiar={v => cambiar({ voz: v })} explicacion={t('Con la voz del navegador; el juego funciona igual sin ella')}>
                {t('Leer en voz alta')}
              </Casilla>
            )}
          </div>
          {extra}
        </div>
      </div>
      <div className="cu-ajustes-pie">
        <Boton alSoltar className="cu-secundario" onPulsar={onVolver}><ArrowLeft size={20} aria-hidden="true" />{textoVolver ?? t('Cambiar los personajes')}</Boton>
        <Boton alSoltar className="cu-jugar" disabled={!tramoDisponible(def, ajustes.tramo)} onPulsar={onEmpezar}><Play size={22} aria-hidden="true" />{t('Empezar')}</Boton>
      </div>
    </div>
  );
}
