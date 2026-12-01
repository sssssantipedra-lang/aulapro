/**
 * La pantalla de ajustes común de los juegos (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.2, paso 3), con
 * la lógica de `lib/juegos/ajustes.ts`: siempre en este orden, **tramo** (de partida, el de la clase activa; los que
 * el juego aún no tiene salen como «Próximamente en este tramo», sin poderse elegir), **qué se trabaja** (con su
 * ejemplo y «Mezcla»), **duración**, lo propio del juego y, abajo, dos casillas: «Letra para dislexia» y «Leer en voz
 * alta» (esta, solo si el navegador tiene una voz del idioma del contenido). Debajo de la lista, «Volver» y «Empezar».
 *
 * Usa la base de estilos de `cuerda.css` (`.cu-ajustes`, `.cu-opcion`) y la lista se desplaza con el dedo si no cabe.
 * Los nombres de las opciones llegan en castellano y se traducen aquí: cada juego pone sus textos en su archivo de
 * `i18n/tanda/`.
 */
import type { ReactNode } from 'react';
import { ArrowLeft, Check, Play } from 'lucide-react';
import { useI18n } from '../../i18n';
import {
  MEZCLA, cambiarTramo, focosDe, propiasDe, tramoDisponible, type AjustesJuego as Ajustes, type DefinicionAjustes, type ValorAjuste,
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

/** Un grupo de opciones: el título y una fila de botones de radio. */
function Grupo<V extends ValorAjuste>({ titulo, opciones, valor, onElegir, corta, lang, pronto }: {
  titulo: string; opciones: readonly { id: V; nombre: string; ejemplo?: string }[]; valor: V; onElegir: (v: V) => void; corta?: boolean;
  /** Los nombres son contenido en esta lengua: tal cual y con su `lang` (salvo «Mezcla»). */
  lang?: string;
  /** Las opciones que aún no se pueden elegir: apagadas, con «Próximamente en este tramo» (o sin nada, si `corta`). */
  pronto?: (v: V) => boolean;
}) {
  const { t } = useI18n();
  return (
    <>
      <h2 className="cu-h2">{t(titulo)}</h2>
      <div className="cu-opciones" role="radiogroup" aria-label={t(titulo)}>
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

export function AjustesJuego({ def, ajustes, onCambiar, clase, tramoClase, extra, onVolver, textoVolver, onEmpezar }: {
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
}) {
  const { t } = useI18n();
  const voz = useVoz(def.idiomaVoz ?? null);
  const nombreTramo = (x: Tramo) => t(TRAMOS.find(y => y.id === x)!.nombre);
  const focos = focosDe(def, ajustes.tramo);
  const propias = propiasDe(def, ajustes.tramo);
  const cambiar = (parcial: Partial<Ajustes>) => onCambiar({ ...ajustes, ...parcial });

  return (
    <div className="cu-ajustes aj">
      <div className="cu-ajustes-lista">
        <div className="cu-ajustes-in">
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

          {focos.length > 1 && (
            <Grupo
              titulo={def.tituloFoco ?? 'Qué se trabaja'} opciones={focos} valor={ajustes.foco} onElegir={foco => cambiar({ foco })} lang={def.langFocos}
              pronto={def.focoPronto ? f => def.focoPronto!(ajustes.tramo, f) : undefined}
            />
          )}
          {focos.length === 1 && (
            <p className="aj-unico"><span className="cu-signo aj-ejemplo" aria-hidden="true">{focos[0].ejemplo}</span>{def.langFocos ? <span lang={def.langFocos}>{focos[0].nombre}</span> : t(focos[0].nombre)}</p>
          )}

          <Grupo
            titulo={def.duracion.titulo} opciones={def.duracion.opciones} valor={ajustes.duracion} onElegir={duracion => cambiar({ duracion })} corta
            pronto={def.duracion.disponible ? d => !def.duracion.disponible!(ajustes, d) : undefined}
          />

          {propias.map(o => (
            <Grupo
              key={o.clave} titulo={o.titulo} opciones={o.opciones} valor={ajustes.propias[o.clave]} corta
              onElegir={v => cambiar({ propias: { ...ajustes.propias, [o.clave]: v } })}
            />
          ))}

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
