/**
 * «Repaso», al final de cada partida (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md, apartado 2.5): por equipo, hasta
 * cinco cosas que ha fallado, bien escritas y con su regla de una línea. Es el momento de comentar con la clase lo
 * que ha costado: el docente toca una y se amplía en grande (con su altavoz, si el navegador tiene voz del idioma del
 * contenido). Nada se guarda: es lo de esta partida.
 *
 * Cada juego decide qué es un ítem del repaso (la cuerda, la cuenta resuelta; la recta, el número y la referencia que
 * ayudaba) y se lo pasa ya escrito. `idioma` pone el `lang` del contenido (lector de pantalla, voz) y `idiomaRegla`,
 * el de la regla, si es otro (en «Monstruos glotones» el contenido es inglés y la regla, de la interfaz): entonces el
 * altavoz solo lee el contenido, que la voz inglesa no lee bien una regla en castellano (revisión del 1-12-2026).
 */
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { Volume2, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { LANG_CONTENIDO, useVoz, type IdiomaVoz } from '../../lib/juegos/voz';
import { Boton } from './Boton';
import { MarcaEquipo, type IndiceEquipo } from './DosEquipos';

/** Cuántos ítems de cada equipo salen como mucho. */
export const MAX_REPASO = 5;

export interface ItemRepaso {
  /** Único dentro de su equipo. */
  id: string;
  /** Lo que se falló, bien escrito: «7 + 9 = 16», «ca-MIÓN». */
  texto: ReactNode;
  /** El texto plano (para la voz y el lector de pantalla), si `texto` no es una cadena. */
  etiqueta?: string;
  /** La regla, de una línea (15 palabras como mucho). */
  regla?: string;
  /** Una nota debajo: «Quedasteis a 120». */
  detalle?: string;
}

const plano = (it: ItemRepaso): string => it.etiqueta ?? (typeof it.texto === 'string' ? it.texto : '');

export function Repaso({ items, nombres, idioma = null, idiomaRegla, conVoz = true }: {
  items: readonly [readonly ItemRepaso[], readonly ItemRepaso[]];
  nombres: readonly [string, string];
  /** El idioma del contenido (castellano, valenciano o inglés); sin él, el de la app y sin voz. */
  idioma?: IdiomaVoz | null;
  /** El idioma de la regla, si no es el del contenido (`null`: el de la app). Sin él, el del contenido. */
  idiomaRegla?: IdiomaVoz | null;
  /** Si se ofrece el altavoz (la casilla «Leer en voz alta» de los ajustes). */
  conVoz?: boolean;
}) {
  const { t } = useI18n();
  // El ampliado va encima de todo el juego (no dentro de la caja del final, que se desplaza): en su raíz
  const [abierto, setAbierto] = useState<{ equipo: IndiceEquipo; id: string; raiz: HTMLElement } | null>(null);
  const seccion = useRef<HTMLElement>(null);
  const voz = useVoz(conVoz ? idioma : null);
  const lang = idioma ? LANG_CONTENIDO[idioma] : undefined;
  const reglaAparte = idiomaRegla !== undefined && idiomaRegla !== idioma;
  const langRegla = reglaAparte ? (idiomaRegla ? LANG_CONTENIDO[idiomaRegla] : undefined) : lang;
  const ampliado = abierto ? items[abierto.equipo].find(x => x.id === abierto.id) ?? null : null;
  const total = items[0].length + items[1].length;

  return (
    <section ref={seccion} className="rp" aria-label={t('Repaso')}>
      <h3 className="rp-titulo">{t('Repaso')}</h3>
      {total === 0 ? (
        <p className="rp-vacio">{t('¡Ningún fallo! No hay nada que repasar.')}</p>
      ) : (
        <div className="rp-equipos">
          {/* «Toda la clase» (un solo equipo, sin nombre ni nada en el segundo): una sola columna */}
          {([0, 1] as const).filter(i => i === 0 || nombres[1] !== '' || items[1].length > 0).map(i => (
            <div key={i} className={`rp-equipo e${i}`}>
              {/* Sin nombre («Individual» de «Saltasílabas»), sin cabecera de columna */}
              {nombres[i] !== '' && <span className="rp-nombre"><MarcaEquipo equipo={i} />{nombres[i]}</span>}
              {items[i].length === 0
                ? <span className="rp-nada">{t('Sin fallos')}</span>
                : (
                  <ul className="rp-lista">
                    {items[i].slice(0, MAX_REPASO).map(it => (
                      <li key={it.id}>
                        <Boton
                          alSoltar className="rp-item"
                          aria-label={t('Ampliar: {texto}', { texto: plano(it) || t('Repaso') })}
                          onPulsar={() => setAbierto({ equipo: i, id: it.id, raiz: seccion.current?.closest<HTMLElement>('.juego-abierto') ?? document.body })}
                        >
                          <span className="rp-texto" lang={lang}>{it.texto}</span>
                          {it.regla && <span className="rp-regla" lang={langRegla}>{it.regla}</span>}
                        </Boton>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          ))}
        </div>
      )}
      {ampliado && abierto && createPortal(
        <Ampliado
          item={ampliado} equipo={abierto.equipo} nombre={nombres[abierto.equipo]} lang={lang} langRegla={langRegla}
          onVoz={voz.disponible ? () => voz.decir([plano(ampliado), reglaAparte ? '' : ampliado.regla].filter(Boolean).join('. ')) : null}
          onCerrar={() => setAbierto(null)}
        />,
        abierto.raiz,
      )}
    </section>
  );
}

/** Un ítem del repaso en grande, para comentarlo con la clase. Escape, la X o tocar fuera lo cierran (no el juego). */
function Ampliado({ item, equipo, nombre, lang, langRegla, onVoz, onCerrar }: {
  item: ItemRepaso; equipo: IndiceEquipo; nombre: string; lang?: string; langRegla?: string; onVoz: (() => void) | null; onCerrar: () => void;
}) {
  const { t } = useI18n();
  const cerrar = useRef(onCerrar);
  useLayoutEffect(() => { cerrar.current = onCerrar; }, [onCerrar]);
  const caja = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Escape cierra esto y no el juego: se atiende antes (en la captura) y no sigue
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); e.preventDefault(); cerrar.current(); } };
    window.addEventListener('keydown', tecla, true);
    caja.current?.querySelector<HTMLElement>('button')?.focus({ preventScroll: true });
    return () => window.removeEventListener('keydown', tecla, true);
  }, []);
  return (
    <div className="rp-fondo" onClick={e => { if (e.target === e.currentTarget) onCerrar(); }}>
      <div ref={caja} className={`rp-ampliado e${equipo}`} role="dialog" aria-modal="true" aria-label={nombre ? t('Repaso de {nombre}', { nombre }) : t('Repaso')}>
        <div className="rp-amp-cab">
          {nombre && <span className="rp-nombre"><MarcaEquipo equipo={equipo} />{nombre}</span>}
          {onVoz && (
            <Boton alSoltar className="cu-ico rp-voz" aria-label={t('Leer en voz alta')} title={t('Leer en voz alta')} onPulsar={onVoz}><Volume2 size={24} /></Boton>
          )}
          <Boton alSoltar className="cu-ico rp-cerrar" aria-label={t('Cerrar')} title={t('Cerrar')} onPulsar={onCerrar}><X size={24} /></Boton>
        </div>
        <p className="rp-amp-texto" lang={lang}>{item.texto}</p>
        {item.regla && <p className="rp-amp-regla" lang={langRegla}>{item.regla}</p>}
        {item.detalle && <p className="rp-amp-detalle">{item.detalle}</p>}
      </div>
    </div>
  );
}
