/**
 * La mitad de un equipo en «Caça l'error» (components/juegos/CacaLError.tsx): la torre con su personaje y el lote de
 * la ronda.
 *
 * - **Decidir**: la frase con sus tres trozos que se tocan y el sello «Tot correcte»; al tocar un trozo, sus tres
 *   fichas (la elegida se escribe dentro de la frase con el color del equipo, y se puede cambiar); después, 1, 2 o 3
 *   bloques, y ese toque fija la respuesta, que se tapa con «Llest!» (nadie copia). En 1.º y 2.º, el dibujo y la
 *   palabra, «Sí, es diu així» o «No» y «Llest!».
 * - **Revelar**: a la vez en los dos paneles, el resultado con su sello, la frase buena (el trozo malo tachado y la
 *   forma buena), el sello «Valencià genuí» en la forma que suena rara y es correcta, la regla y las otras formas que
 *   la AVL acepta («També: …»).
 * Las teclas del equipo actúan al tocarlas (`Boton` sin `alSoltar`): con dos dedos a la vez, el navegador no da `click`.
 */
import { memo, type CSSProperties, type ReactNode } from 'react';
import { Check, Lock, Volume2, X } from 'lucide-react';
import { useI18n } from '../../i18n';
import { candidatsDe, liniaDe, textCorrecte, type LotCaca } from '../../lib/juegos/bancos/valenciano/caca';
import {
  apostaMaxima, esLotDor, esP12, potApostar, potDecidir, type AccionCaca, type EquipCaca, type IndiceEquipo, type PartidaCaca,
} from '../../lib/juegos/caca';
import { Boton } from './Boton';
import { Bloc, Torre } from './CacaPiezas';
import type { PosePersonaje } from './Personaje';
import { Sello } from './Efectos';

const LANG = 'ca-ES-valencia';

/** Lo que se ve de cada trozo: el texto o la ficha elegida, y el espacio detrás de un apóstrofo, fuera. */
function partsVisibles(l: LotCaca, e: Pick<EquipCaca, 'triat' | 'fitxa'> | null): string[] {
  return l.trossos.map((t, i) => (e && e.triat === i && e.fitxa ? e.fitxa : t.text));
}
/** Las partes tal como se pintan (sin el espacio que sigue a un apóstrofo). */
function ajusta(parts: readonly string[]): string[] {
  const out: string[] = [];
  parts.forEach((p, i) => out.push(i > 0 && /[’']$/.test(out[i - 1]) && p.startsWith(' ') ? p.slice(1) : p));
  return out;
}

const poseDe = (e: EquipCaca, fase: PartidaCaca['fase']): PosePersonaje => {
  if (fase !== 'revelat') return 'quieto';
  if (e.dePou > 0 || e.resultat === 'perfecte') return 'celebra';
  if (e.resultat === 'fallo') return 'triste';
  return 'quieto';
};

interface Props {
  p: PartidaCaca;
  i: IndiceEquipo;
  nom: string;
  personatge: string;
  reduir: boolean;
  /** El trozo que el teclado del equipo tiene marcado (índice en `[...candidatos, 'ok']`). */
  cursor: number | null;
  onAccio: (a: AccionCaca) => void;
  decir: ((s: string) => void) | null;
  /** La mitad es estrecha (cara a cara en un móvil): la torre, más fina. */
  estret: boolean;
  alt: number;
}

export const CacaPanel = memo(function CacaPanel({ p, i, nom, personatge, reduir, cursor, onAccio, decir, estret, alt }: Props) {
  const { t } = useI18n();
  const e = p.equips[i];
  const eso = p.tramo.startsWith('e');
  const revelat = p.fase === 'revelat';
  const pose = poseDe(e, p.fase);
  const guanyats = revelat ? Math.max(0, e.canvi) + e.dePou : 0;
  const perduts = revelat ? Math.max(0, -e.canvi) : 0;
  return (
    <div className={`ce-panel e${i}${eso ? ' jg-eso' : ''}${estret ? ' estret' : ''}${revelat && e.resultat === 'fallo' && !reduir ? ' jg-tiembla' : ''}`}>
      <div className="ce-cap">
        <span className="ce-nom"><span className={`eq-forma e${i}`} aria-hidden="true">{i === 0 ? '●' : '◆'}</span>{nom}</span>
        <span className="ce-compte" aria-label={t(e.torre === 1 ? '{n} bloque' : '{n} bloques', { n: e.torre })}>
          <Bloc equip={i} k={0} />{e.torre}
        </span>
      </div>
      <div className="ce-cos">
        <Torre
          equip={i} n={e.torre} nous={guanyats} perduts={perduts} cap={i === 0 ? 'dre' : 'esq'} personatge={personatge} pose={pose}
          reduir={reduir} eso={eso} alt={alt} fusta={e.fusta && !revelat}
        />
        <div className="ce-lot">
          {p.fase === 'decidir' && !e.fixat && <Decidir p={p} i={i} e={e} cursor={cursor} onAccio={onAccio} decir={decir} />}
          {p.fase === 'decidir' && e.fixat && (
            <div className="ce-tapa" role="status">
              <Lock size={28} aria-hidden="true" />
              <b>{t('¡Listo!')}</b>
              <span>{t('Esperando al otro equipo')}</span>
            </div>
          )}
          {p.fase === 'cortina' && <div className="ce-tapa cortina"><b>{t('¡Veámoslo!')}</b></div>}
          {revelat && <Revelar p={p} e={e} decir={decir} />}
        </div>
      </div>
    </div>
  );
});

/** La frase con sus trozos; en la revelación, sin tocar. */
function Frase({ l, e, cursor, onTros, actiu }: {
  l: LotCaca; e: EquipCaca | null; cursor: number | null; onTros?: (k: number) => void; actiu: boolean;
}) {
  const { t } = useI18n();
  const parts = ajusta(partsVisibles(l, e));
  const cands = candidatsDe(l);
  return (
    <p className="ce-frase jg-contenido" lang={LANG}>
      {l.trossos.map((tr, k) => {
        if (!tr.candidat) return <span key={k}>{parts[k]}</span>;
        const triat = e?.triat === k;
        const amb = triat && !!e?.fitxa;
        return (
          <Boton
            key={k} className={`ce-tros${triat ? ' triat' : ''}${amb ? ' canviat' : ''}${cursor === cands.indexOf(k) ? ' cursor' : ''}${k > 0 && /[’']$/.test(parts[k - 1]) ? ' ap' : ''}`}
            disabled={!actiu} aria-pressed={triat}
            aria-label={amb ? t('{tros}, cambiado por {fitxa}', { tros: tr.text, fitxa: e!.fitxa! }) : tr.text}
            onPulsar={() => onTros?.(k)}
          >{parts[k]}</Boton>
        );
      })}
    </p>
  );
}

function Decidir({ p, i, e, cursor, onAccio, decir }: {
  p: PartidaCaca; i: IndiceEquipo; e: EquipCaca; cursor: number | null; onAccio: (a: AccionCaca) => void; decir: ((s: string) => void) | null;
}) {
  const { t } = useI18n();
  const actiu = potDecidir(p, i);
  const llest = potApostar(p, i);
  const l = e.lot;
  if (esP12(p.tramo)) {
    return (
      <div className="ce-p12">
        <div className="ce-dibuix">
          <img src={`ilustraciones/${l.dibuix}.webp`} alt="" draggable={false} />
        </div>
        <p className="ce-paraula jg-contenido" lang={LANG}>
          {l.trossos[0].text}
          {decir && (
            <Boton alSoltar className="ce-veu" aria-label={t('Escuchar: {texto}', { texto: l.trossos[0].text })} onPulsar={() => decir(l.trossos[0].text.toLocaleLowerCase('ca'))}>
              <Volume2 size={22} aria-hidden="true" />
            </Boton>
          )}
        </p>
        <div className="ce-sino" role="radiogroup" aria-label={t('¿Se dice así en valenciano?')}>
          <Boton role="radio" aria-checked={e.triat === 'ok'} disabled={!actiu} className={`ce-si${e.triat === 'ok' ? ' sel' : ''}${cursor === 0 ? ' cursor' : ''}`} onPulsar={() => onAccio({ tipo: 'triar', equipo: i, triat: 'ok' })}>
            <Check size={30} aria-hidden="true" /><span>{t('Sí, se dice así')}</span>
          </Boton>
          <Boton role="radio" aria-checked={e.triat === 'no'} disabled={!actiu} className={`ce-no${e.triat === 'no' ? ' sel' : ''}${cursor === 1 ? ' cursor' : ''}`} onPulsar={() => onAccio({ tipo: 'triar', equipo: i, triat: 'no' })}>
            <X size={30} aria-hidden="true" /><span>{t('No@@caca')}</span>
          </Boton>
        </div>
        <Boton className="ce-llest" disabled={!llest} onPulsar={() => onAccio({ tipo: 'apostar', equipo: i, n: 1 })}>{t('¡Listo!')}</Boton>
      </div>
    );
  }
  const cands = candidatsDe(l);
  const fitxes = typeof e.triat === 'number' ? e.fitxes[e.triat] ?? [] : [];
  const max = apostaMaxima(e.torre);
  const fusta = e.torre === 0 && !p.solo;
  return (
    <div className="ce-decidir">
      <div className="ce-zona">
        <Frase l={l} e={e} cursor={cursor} actiu={actiu} onTros={k => onAccio({ tipo: 'triar', equipo: i, triat: k })} />
        <div className="ce-fila">
          <Boton
            className={`ce-totbe${e.triat === 'ok' ? ' sel' : ''}${cursor === cands.length ? ' cursor' : ''}`} disabled={!actiu} aria-pressed={e.triat === 'ok'}
            onPulsar={() => onAccio({ tipo: 'triar', equipo: i, triat: 'ok' })}
          ><Check size={20} aria-hidden="true" />{t('Todo correcto')}</Boton>
        </div>
      </div>
      <div
        className={`ce-fitxes${fitxes.length ? '' : ' buides'}`} role="group" aria-label={t('Cómo se arregla')}
        style={{ '--llarg': Math.max(6, ...fitxes.flatMap(f => f.split(/\s+/).map(w => w.length))) } as CSSProperties}
      >
        {fitxes.length ? fitxes.map((f, k) => (
          <Boton key={f} className={`ce-fitxa${e.fitxa === f ? ' sel' : ''}`} disabled={!actiu} aria-pressed={e.fitxa === f} lang={LANG} onPulsar={() => onAccio({ tipo: 'fitxa', equipo: i, fitxa: f })}>
            <small aria-hidden="true">{(i === 0 ? ['Q', 'W', 'E'] : ['I', 'O', 'P'])[k]}</small>{f}
          </Boton>
        )) : <span className="ce-pista">{t('Toca el trozo que está mal, o «Todo correcto»')}</span>}
      </div>
      <div className="ce-aposta" role="group" aria-label={t('Apostad')}>
        <span className="ce-aposta-t">{fusta ? t('Bloque de madera prestado') : esLotDor(p) ? t('Apostad (cuenta doble)') : t('Apostad')}</span>
        {[1, 2, 3].map(n => (
          <Boton
            key={n} className={`ce-apostar n${n}`} disabled={!llest || n > max}
            aria-label={t(n === 1 ? 'Apostar {n} bloque' : 'Apostar {n} bloques', { n })} onPulsar={() => onAccio({ tipo: 'apostar', equipo: i, n })}
          >
            <span className="ce-apostar-blocs" aria-hidden="true">{Array.from({ length: n }, (_, k) => <Bloc key={k} equip={i} k={k} fusta={fusta} />)}</span>
            <b>{n}</b>
          </Boton>
        ))}
      </div>
    </div>
  );
}

/** La revelación de un equipo: el sello, la frase buena, lo que puso, la regla y las otras formas. */
function Revelar({ p, e, decir }: { p: PartidaCaca; e: EquipCaca; decir: ((s: string) => void) | null }) {
  const { t } = useI18n();
  const l = e.lot;
  const r = e.resultat;
  const p12 = esP12(p.tramo);
  const titol = r === 'perfecte' ? t('¡Perfecto!') : r === 'gairebe' ? t('Casi') : r === 'fallo' ? t('Fallo') : t('Sin respuesta');
  const color = r === 'perfecte' ? (p.tramo.startsWith('e') ? '#facc15' : '#15803d') : r === 'gairebe' ? '#b45309' : r === 'fallo' ? '#b91c1c' : '#475569';
  const canvi = e.canvi;
  const xifra = canvi > 0 ? `+${canvi}` : canvi < 0 ? `−${-canvi}` : '0';
  // Lo que puso, si no era lo bueno
  let posat: string | null = null;
  if (r !== 'perfecte' && r !== 'nofix') {
    if (p12) posat = e.triat === 'ok' ? t('Dijisteis que sí') : t('Dijisteis que no');
    else if (e.triat === 'ok') posat = t('Dijisteis «Todo correcto»');
    else if (typeof e.triat === 'number') posat = t('Pusisteis: {forma}', { forma: e.fitxa ? `${l.trossos[e.triat].text} → ${e.fitxa}` : l.trossos[e.triat].text });
  }
  const genui = l.trossos.find(x => x.genui);
  let cos: ReactNode;
  if (p12) {
    cos = (
      <div className="ce-rev-p12">
        <img src={`ilustraciones/${l.dibuix}.webp`} alt="" draggable={false} />
        <p className="ce-paraula jg-contenido" lang={LANG}>
          {l.error !== null && <del>{l.trossos[0].text}</del>}
          <span className="ce-bona">{l.bona ?? l.trossos[0].text}</span>
        </p>
      </div>
    );
  } else {
    const parts = partsRevelades(l);
    cos = (
      <p className="ce-frase rev jg-contenido" lang={LANG}>
        {l.trossos.map((tr, k) => {
          if (k === l.error) return <span key={k} className="ce-arreglat"><del>{parts[k]}</del> <ins>{l.bona}</ins></span>;
          if (tr.genui) return <span key={k} className="ce-genui">{parts[k]}</span>;
          return <span key={k}>{parts[k]}</span>;
        })}
      </p>
    );
  }
  return (
    <div className={`ce-rev r-${r}${p12 ? ' p12' : ''}`}>
      <div className="ce-rev-cap">
        <Sello color={color}>{titol}</Sello>
        {!p12 || canvi !== 0 ? <span className={`ce-xifra${canvi > 0 ? ' mes' : canvi < 0 ? ' menys' : ''}`}>{xifra}</span> : null}
        {e.dePou > 0 && <span className="ce-xifra mes pou">{t('+{n} del pozo', { n: e.dePou })}</span>}
      </div>
      <div className="ce-rev-cos">
      {cos}
      {genui && l.error === null && !p12 && <p className="ce-genui-l" lang={LANG}><span className="ce-segell" aria-hidden="true" />{t('Valenciano genuino')}: {liniaDe(genui)}</p>}
      {(l.error !== null || p12) && <p className="ce-regla" lang={LANG}>{l.regla}</p>}
      {l.alternatives.length > 0 && <p className="ce-tambe" lang={LANG}>{t('También: {formas}', { formas: l.alternatives.join(', ') })}</p>}
      {posat && <p className="ce-posat">{posat}</p>}
      </div>
      {decir && !p12 && (
        <Boton alSoltar className="ce-veu" aria-label={t('Escuchar: {texto}', { texto: textCorrecte(l) })} onPulsar={() => decir(textCorrecte(l))}>
          <Volume2 size={20} aria-hidden="true" />
        </Boton>
      )}
    </div>
  );
}

/**
 * Las partes de la revelación: la del error lleva la forma buena (que puede acabar en apóstrofo aunque la mala no:
 * «Tinc que» → «He d’»), y el espacio de detrás se ajusta a la buena.
 */
function partsRevelades(l: LotCaca): string[] {
  const parts = l.trossos.map(x => x.text);
  if (l.error !== null && l.bona) {
    const seg = l.error + 1;
    const bonaAp = /[’']$/.test(l.bona);
    if (seg < parts.length) parts[seg] = bonaAp ? parts[seg].replace(/^ /, '') : /[’']$/.test(parts[l.error]) && !parts[seg].startsWith(' ') ? ` ${parts[seg]}` : parts[seg];
  }
  return ajusta(parts.map((x, k) => (k === l.error ? l.bona ?? x : x))).map((x, k) => (k === l.error ? l.trossos[k].text : x));
}
