/**
 * El menú lateral derecho de «Pizarra y herramientas» (petición del dueño, 7-12-2026: «organicemos los recursos de
 * manera que se entienda mucho mejor, con un menú en la parte lateral derecha desplegable, con el que se pueda añadir
 * o retirar cosas»).
 *
 * Plegado, es una pestaña vertical en el borde derecho, a media altura (abajo a la derecha está el botón de ayuda).
 * Abierto, un `aside` de arriba abajo con dos pestañas: «Añadir» (los recursos por categorías, plegables, con un
 * buscador; tocar una fila la añade y arrastrarla la suelta donde se quiera) y «En la pizarra» (lo que hay puesto,
 * para mostrarlo o retirarlo). Al final, «Personalizar la barra de abajo». No es un diálogo (`aria-modal`): el
 * botón de atrás del navegador sigue haciendo lo de siempre y `loAbierto` no lo cuenta como ventana.
 *
 * Es un componente controlado: quien lo monta decide qué hay en la pizarra y qué pasa al añadir o retirar. Lo único
 * que guarda él mismo, en el dispositivo, son las categorías plegadas.
 */

import { createPortal } from 'react-dom';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent as PE } from 'react';
import {
  ChevronDown, ChevronRight, ChevronUp, LayoutGrid, PanelRightClose, PanelRightOpen, Search, Star, X, Eye, Trash2, Settings2,
} from 'lucide-react';
import { useI18n } from '../../i18n';
import type { Categoria, ElementoRecurso } from '../../lib/manipulativos/tipos';
import {
  NOMBRE_CATEGORIA, agruparPorCategoria, alternarFavorita, alternarPlegada, buscarRecursos, guardarPlegadas, leerPlegadas,
  moverFavorita, FAVORITAS_DE_PARTIDA, MAX_FAVORITAS,
} from '../../lib/recursosPizarra';
import '../../estilos/panelRecursos.css';

export interface VentanaEnPizarra { id: string; tipo: string; nombre: string; min: boolean }
export interface PiezasEnPizarra { tipo: string; nombre: string; cuantas: number }

export interface PropsPanelRecursos {
  elementos: readonly ElementoRecurso[];
  abierto: boolean;
  onAbierto: (abierto: boolean) => void;
  /**
   * Lo que hay en la pizarra. Los nombres se enseñan tal cual (ya traducidos). `dinero`: el total de las monedas y
   * los billetes puestos, en euros, si hay alguno.
   */
  enPizarra: { ventanas: readonly VentanaEnPizarra[]; piezas: readonly PiezasEnPizarra[]; dinero?: number };
  /** Añadir un recurso; `dondeCliente`, el punto de la pantalla donde se soltó al arrastrarlo. */
  onAnadir: (el: ElementoRecurso, dondeCliente?: { x: number; y: number }) => void;
  onRetirarVentana: (id: string) => void;
  /** Traer una ventana al frente, o restaurarla si está minimizada. */
  onMostrarVentana: (id: string) => void;
  onRetirarPiezas: (tipo: string) => void;
  onRetirarTodo: () => void;
  favoritas: readonly string[];
  onFavoritas: (ids: string[]) => void;
  /** Con todas las ventanas ocupadas, lo que abre una ventana no se puede añadir. */
  llena: boolean;
  telefono: boolean;
}

/** Lo que tiene que moverse el dedo antes de que empiece un arrastre (px). */
const UMBRAL = 8;

interface Arrastre { id: number; el: ElementoRecurso; x0: number; y0: number; tactil: boolean; activo: boolean; boton: HTMLElement }

export function PanelRecursos(props: PropsPanelRecursos) {
  const {
    elementos, abierto, onAbierto, enPizarra, onAnadir, onRetirarVentana, onMostrarVentana, onRetirarPiezas, onRetirarTodo,
    favoritas, onFavoritas, llena, telefono,
  } = props;
  const { t, lang } = useI18n();
  const uid = useId();
  const idPanel = `${uid}-panel`;

  const [pestana, setPestana] = useState<'anadir' | 'pizarra'>('anadir');
  const [busqueda, setBusqueda] = useState('');
  const [plegadas, setPlegadas] = useState<Categoria[]>(() => leerPlegadas());
  const [personalizar, setPersonalizar] = useState(false);
  const [aviso, setAviso] = useState('');
  const [confirmarTodo, setConfirmarTodo] = useState(false);
  const [fantasma, setFantasma] = useState<{ el: ElementoRecurso; x: number; y: number; fuera: boolean } | null>(null);

  const asideRef = useRef<HTMLElement>(null);
  const pestanaRef = useRef<HTMLButtonElement>(null);
  const plegarRef = useRef<HTMLButtonElement>(null);
  const focoAlCambiar = useRef(false);
  const arrastre = useRef<Arrastre | null>(null);
  const sinClic = useRef(false);
  const relojAviso = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const relojTodo = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Al plegarlo o abrirlo desde el teclado o con un toque, el foco va a lo que queda a la vista
  useEffect(() => {
    if (!focoAlCambiar.current) return;
    focoAlCambiar.current = false;
    (abierto ? plegarRef.current : pestanaRef.current)?.focus();
  }, [abierto]);

  useEffect(() => () => { clearTimeout(relojAviso.current); clearTimeout(relojTodo.current); }, []);

  const grupos = useMemo(() => agruparPorCategoria(elementos), [elementos]);
  const resultados = useMemo(() => buscarRecursos(elementos, busqueda, t), [elementos, busqueda, t]);
  const porId = useMemo(() => new Map(elementos.map(e => [e.id, e])), [elementos]);
  const iconoDeTipo = (tipo: string) => {
    const el = elementos.find(e => (e.que.clase === 'ventana' && e.que.tipo === tipo)
      || (e.que.clase === 'piezas' && e.que.piezas.some(p => p.tipo === tipo)));
    return el ? { icono: el.icono, acento: el.acento } : { icono: <LayoutGrid size={19} />, acento: '#cbd5e1' };
  };

  const enLaPizarra = enPizarra.ventanas.length + enPizarra.piezas.reduce((s, p) => s + p.cuantas, 0);

  const cambiar = (b: boolean) => { focoAlCambiar.current = true; onAbierto(b); };

  const avisar = (texto: string) => {
    setAviso(texto);
    clearTimeout(relojAviso.current);
    relojAviso.current = setTimeout(() => setAviso(''), 2600);
  };

  const bloqueado = (el: ElementoRecurso) => llena && el.que.clase === 'ventana';

  const anadir = (el: ElementoRecurso, donde?: { x: number; y: number }) => {
    if (bloqueado(el)) return;
    onAnadir(el, donde);
    if (el.que.clase !== 'accion') avisar(t('Se ha añadido: {nombre}', { nombre: t(el.nombre) }));
  };

  /* ── Arrastrar una fila a la pizarra ── */

  const alBajar = (e: PE<HTMLButtonElement>, el: ElementoRecurso) => {
    sinClic.current = false;
    if (bloqueado(el) || (e.pointerType === 'mouse' && e.button !== 0)) return;
    arrastre.current = { id: e.pointerId, el, x0: e.clientX, y0: e.clientY, tactil: e.pointerType === 'touch', activo: false, boton: e.currentTarget };
  };

  const fueraDelPanel = (x: number, y: number) => {
    const r = asideRef.current?.getBoundingClientRect();
    return !r || x < r.left || x > r.right || y < r.top || y > r.bottom;
  };

  const alMover = (e: PE<HTMLButtonElement>) => {
    const a = arrastre.current;
    if (!a || a.id !== e.pointerId) return;
    if (!a.activo) {
      const dx = Math.abs(e.clientX - a.x0), dy = Math.abs(e.clientY - a.y0);
      if (dx < UMBRAL && dy < UMBRAL) return;
      // Con el dedo, un movimiento vertical es desplazar la lista, no arrastrar
      if (a.tactil && dy >= dx) { arrastre.current = null; return; }
      a.activo = true;
      try { a.boton.setPointerCapture(e.pointerId); } catch { /* ya soltado */ }
    }
    setFantasma({ el: a.el, x: e.clientX, y: e.clientY, fuera: fueraDelPanel(e.clientX, e.clientY) });
  };

  const alSoltar = (e: PE<HTMLButtonElement>) => {
    const a = arrastre.current;
    if (!a || a.id !== e.pointerId) return;
    arrastre.current = null;
    if (!a.activo) return;
    sinClic.current = true;
    setFantasma(null);
    if (fueraDelPanel(e.clientX, e.clientY)) anadir(a.el, { x: e.clientX, y: e.clientY });
  };

  const alCancelar = (e: PE<HTMLButtonElement>) => {
    if (arrastre.current?.id !== e.pointerId) return;
    if (arrastre.current.activo) sinClic.current = true;
    arrastre.current = null;
    setFantasma(null);
  };

  const alClic = (el: ElementoRecurso) => {
    if (sinClic.current) { sinClic.current = false; return; }
    anadir(el);
  };

  /* ── Teclado ── */

  const alTecla = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    // Un buscador con texto se vacía primero
    if (busqueda && (e.target as HTMLElement).matches('input')) { setBusqueda(''); e.stopPropagation(); return; }
    e.stopPropagation();
    cambiar(false);
  };

  const plegar = (cat: Categoria) => {
    const n = alternarPlegada(plegadas, cat);
    setPlegadas(n);
    guardarPlegadas(n);
  };

  const retirarTodo = () => {
    if (!confirmarTodo) {
      setConfirmarTodo(true);
      clearTimeout(relojTodo.current);
      relojTodo.current = setTimeout(() => setConfirmarTodo(false), 4000);
      return;
    }
    clearTimeout(relojTodo.current);
    setConfirmarTodo(false);
    onRetirarTodo();
    avisar(t('Se ha retirado todo de la pizarra.'));
  };

  const fila = (el: ElementoRecurso) => {
    const fav = favoritas.includes(el.id);
    const off = bloqueado(el);
    const sinSitio = !fav && favoritas.length >= MAX_FAVORITAS;
    return (
      <li key={el.id} className="pr-fila">
        <button
          type="button"
          className="pr-anadir"
          disabled={off}
          title={off ? t('Hay demasiadas ventanas abiertas. Cierra alguna.') : t('Añadir {title}', { title: t(el.nombre) })}
          aria-label={off ? `${t(el.nombre)}. ${t('Hay demasiadas ventanas abiertas. Cierra alguna.')}` : t('Añadir {title}', { title: t(el.nombre) })}
          aria-describedby={`${uid}-d-${el.id}`}
          onClick={() => alClic(el)}
          onPointerDown={e => alBajar(e, el)}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alCancelar}
          onLostPointerCapture={alCancelar}
          onDragStart={e => e.preventDefault()}
        >
          <span className="pr-icono" style={{ color: el.acento, background: `${el.acento}22` }} aria-hidden="true">{el.icono}</span>
          <span className="pr-textos">
            <span className="pr-nombre">{t(el.nombre)}</span>
            <span className="pr-desc" id={`${uid}-d-${el.id}`}>{t(el.descripcion)}</span>
          </span>
        </button>
        <button
          type="button"
          className="pr-estrella"
          aria-pressed={fav}
          disabled={sinSitio}
          title={sinSitio ? t('La barra de abajo está llena.') : fav ? t('Quitar de la barra de abajo') : t('Poner en la barra de abajo')}
          aria-label={`${fav ? t('Quitar de la barra de abajo') : t('Poner en la barra de abajo')}: ${t(el.nombre)}`}
          onClick={() => onFavoritas(alternarFavorita(favoritas, el.id))}
        >
          <Star size={18} fill={fav ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>
      </li>
    );
  };

  if (!abierto) {
    return (
      <button
        ref={pestanaRef}
        type="button"
        className="pr-pestana"
        aria-expanded={false}
        aria-controls={idPanel}
        title={t('Abrir el menú de recursos')}
        aria-label={t('Abrir el menú de recursos')}
        onClick={() => cambiar(true)}
      >
        <PanelRightOpen size={18} aria-hidden="true" />
        <span className="pr-pestana-texto">{t('Recursos')}</span>
      </button>
    );
  }

  const formatoDinero = (n: number) => new Intl.NumberFormat(lang === 'en' ? 'en-GB' : lang === 'ca' ? 'ca-ES' : 'es-ES', { style: 'currency', currency: 'EUR' }).format(n);

  return (
    <>
      <aside
        ref={asideRef}
        id={idPanel}
        className={`pr-panel${telefono ? ' pr-movil' : ''}`}
        aria-label={t('Recursos de la pizarra')}
        onKeyDown={alTecla}
      >
        <div className="pr-cabecera">
          <h2 className="pr-titulo">{t('Recursos')}</h2>
          <button
            ref={plegarRef}
            type="button"
            className="pr-boton-icono"
            aria-expanded={true}
            aria-controls={idPanel}
            title={t('Plegar el menú de recursos')}
            aria-label={t('Plegar el menú de recursos')}
            onClick={() => cambiar(false)}
          >
            <PanelRightClose size={20} aria-hidden="true" />
          </button>
        </div>

        <div className="pr-buscador">
          <Search size={17} aria-hidden="true" />
          <input
            type="search"
            value={busqueda}
            onChange={e => { setBusqueda(e.target.value); setPestana('anadir'); }}
            placeholder={t('Buscar un recurso')}
            aria-label={t('Buscar un recurso')}
          />
          {busqueda && (
            <button type="button" className="pr-boton-icono pr-limpiar" onClick={() => setBusqueda('')} title={t('Borrar la búsqueda')} aria-label={t('Borrar la búsqueda')}>
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="pr-pestanas" role="tablist" aria-label={t('Recursos')}>
          <button
            type="button" role="tab" id={`${uid}-t1`} aria-controls={`${uid}-p1`}
            aria-selected={pestana === 'anadir'} tabIndex={pestana === 'anadir' ? 0 : -1}
            className="pr-tab" onClick={() => setPestana('anadir')}
            onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { setPestana('pizarra'); (e.currentTarget.nextElementSibling as HTMLElement | null)?.focus(); } }}
          >{t('Añadir@@recursos')}</button>
          <button
            type="button" role="tab" id={`${uid}-t2`} aria-controls={`${uid}-p2`}
            aria-selected={pestana === 'pizarra'} tabIndex={pestana === 'pizarra' ? 0 : -1}
            className="pr-tab" onClick={() => setPestana('pizarra')}
            onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { setPestana('anadir'); (e.currentTarget.previousElementSibling as HTMLElement | null)?.focus(); } }}
          >{t('En la pizarra ({n})', { n: enLaPizarra })}</button>
        </div>

        {pestana === 'anadir' ? (
          <div className="pr-cuerpo" role="tabpanel" id={`${uid}-p1`} aria-labelledby={`${uid}-t1`}>
            {busqueda.trim() ? (
              resultados.length ? (
                <ul className="pr-lista">{resultados.map(fila)}</ul>
              ) : (
                <p className="pr-vacio">{t('No hay ningún recurso con ese nombre.')}</p>
              )
            ) : (
              <>
                {grupos.map(g => {
                  const cerrada = plegadas.includes(g.categoria);
                  const idLista = `${uid}-c-${g.categoria}`;
                  return (
                    <section key={g.categoria} className="pr-categoria">
                      <h3 className="pr-cat-titulo">
                        <button type="button" className="pr-cat-boton" aria-expanded={!cerrada} aria-controls={idLista} onClick={() => plegar(g.categoria)}>
                          {cerrada ? <ChevronRight size={18} aria-hidden="true" /> : <ChevronDown size={18} aria-hidden="true" />}
                          <span>{t(NOMBRE_CATEGORIA[g.categoria])}</span>
                          <span className="pr-cuenta">{g.elementos.length}</span>
                        </button>
                      </h3>
                      {!cerrada && <ul className="pr-lista" id={idLista}>{g.elementos.map(fila)}</ul>}
                    </section>
                  );
                })}

                <section className="pr-categoria pr-personalizar">
                  <h3 className="pr-cat-titulo">
                    <button type="button" className="pr-cat-boton" aria-expanded={personalizar} aria-controls={`${uid}-barra`} onClick={() => setPersonalizar(p => !p)}>
                      {personalizar ? <ChevronDown size={18} aria-hidden="true" /> : <ChevronRight size={18} aria-hidden="true" />}
                      <Settings2 size={16} aria-hidden="true" />
                      <span>{t('Personalizar la barra de abajo')}</span>
                    </button>
                  </h3>
                  {personalizar && (
                    <div id={`${uid}-barra`}>
                      <p className="pr-ayuda">{t('Marca con la estrella lo que quieres tener a mano en la barra de abajo.')}</p>
                      {favoritas.length === 0 ? (
                        <p className="pr-vacio">{t('La barra de abajo está vacía.')}</p>
                      ) : (
                        <ol className="pr-lista pr-favoritas">
                          {favoritas.map((id, i) => {
                            const el = porId.get(id);
                            if (!el) return null;
                            const nombre = t(el.nombre);
                            return (
                              <li key={id} className="pr-fav">
                                <span className="pr-icono pr-icono-peq" style={{ color: el.acento }} aria-hidden="true">{el.icono}</span>
                                <span className="pr-nombre pr-fav-nombre">{nombre}</span>
                                <button type="button" className="pr-boton-icono" disabled={i === 0} onClick={() => onFavoritas(moverFavorita(favoritas, id, -1))} title={t('Subir {nombre}', { nombre })} aria-label={t('Subir {nombre}', { nombre })}>
                                  <ChevronUp size={18} aria-hidden="true" />
                                </button>
                                <button type="button" className="pr-boton-icono" disabled={i === favoritas.length - 1} onClick={() => onFavoritas(moverFavorita(favoritas, id, 1))} title={t('Bajar {nombre}', { nombre })} aria-label={t('Bajar {nombre}', { nombre })}>
                                  <ChevronDown size={18} aria-hidden="true" />
                                </button>
                                <button type="button" className="pr-boton-icono" onClick={() => onFavoritas(alternarFavorita(favoritas, id))} title={t('Quitar {nombre} de la barra de abajo', { nombre })} aria-label={t('Quitar {nombre} de la barra de abajo', { nombre })}>
                                  <X size={18} aria-hidden="true" />
                                </button>
                              </li>
                            );
                          })}
                        </ol>
                      )}
                      <button type="button" className="pr-boton pr-ancho" onClick={() => onFavoritas([...FAVORITAS_DE_PARTIDA])}>
                        {t('Volver a la barra de partida')}
                      </button>
                    </div>
                  )}
                </section>
              </>
            )}
          </div>
        ) : (
          <div className="pr-cuerpo" role="tabpanel" id={`${uid}-p2`} aria-labelledby={`${uid}-t2`}>
            {enPizarra.dinero != null && enPizarra.dinero > 0 && (
              <p className="pr-dinero">{t('Dinero en la pizarra: {total}', { total: formatoDinero(enPizarra.dinero) })}</p>
            )}
            {enLaPizarra === 0 ? (
              <p className="pr-vacio">{t('La pizarra está vacía. Añade algo desde «Añadir».')}</p>
            ) : (
              <>
                {enPizarra.ventanas.length > 0 && (
                  <>
                    <h3 className="pr-subtitulo">{t('Ventanas')}</h3>
                    <ul className="pr-lista">
                      {enPizarra.ventanas.map(v => {
                        const { icono, acento } = iconoDeTipo(v.tipo);
                        return (
                          <li key={v.id} className="pr-puesto">
                            <span className="pr-icono" style={{ color: acento, background: `${acento}22` }} aria-hidden="true">{icono}</span>
                            <span className="pr-textos">
                              <span className="pr-nombre">{v.nombre}</span>
                              {v.min && <span className="pr-desc">{t('Minimizada')}</span>}
                            </span>
                            <button type="button" className="pr-boton-icono" onClick={() => onMostrarVentana(v.id)} title={t('Mostrar {nombre}', { nombre: v.nombre })} aria-label={t('Mostrar {nombre}', { nombre: v.nombre })}>
                              <Eye size={18} aria-hidden="true" />
                            </button>
                            <button type="button" className="pr-boton-icono pr-retirar" onClick={() => onRetirarVentana(v.id)} title={t('Retirar {nombre}', { nombre: v.nombre })} aria-label={t('Retirar {nombre}', { nombre: v.nombre })}>
                              <Trash2 size={18} aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
                {enPizarra.piezas.length > 0 && (
                  <>
                    <h3 className="pr-subtitulo">{t('Piezas')}</h3>
                    <ul className="pr-lista">
                      {enPizarra.piezas.map(p => {
                        const { icono, acento } = iconoDeTipo(p.tipo);
                        return (
                          <li key={p.tipo} className="pr-puesto">
                            <span className="pr-icono" style={{ color: acento, background: `${acento}22` }} aria-hidden="true">{icono}</span>
                            <span className="pr-textos"><span className="pr-nombre">{p.nombre} · {p.cuantas}</span></span>
                            <button type="button" className="pr-boton-icono pr-retirar" onClick={() => onRetirarPiezas(p.tipo)} title={t('Retirar {nombre}', { nombre: p.nombre })} aria-label={t('Retirar {nombre}', { nombre: p.nombre })}>
                              <Trash2 size={18} aria-hidden="true" />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </>
                )}
                <button
                  type="button"
                  className={`pr-boton pr-ancho pr-peligro${confirmarTodo ? ' pr-confirmar' : ''}`}
                  onClick={retirarTodo}
                  onBlur={() => setConfirmarTodo(false)}
                >
                  {confirmarTodo ? t('Toca otra vez para retirar todo') : t('Retirar todo de la pizarra')}
                </button>
              </>
            )}
          </div>
        )}

        <p className="pr-aviso" role="status" aria-live="polite">{aviso}</p>
      </aside>

      {fantasma && createPortal(
        <div className={`pr-fantasma${fantasma.fuera ? ' pr-fuera' : ''}`} style={{ left: fantasma.x, top: fantasma.y }} aria-hidden="true">
          <span className="pr-icono" style={{ color: fantasma.el.acento, background: `${fantasma.el.acento}22` }}>{fantasma.el.icono}</span>
          <span className="pr-nombre">{t(fantasma.el.nombre)}</span>
        </div>,
        document.body,
      )}
    </>
  );
}
