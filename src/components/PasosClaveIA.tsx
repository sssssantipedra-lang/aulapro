import { useEffect, useRef, useState } from 'react';
import { Check, Eye, EyeOff, ExternalLink, ClipboardPaste, CheckCircle2, AlertTriangle, Smartphone, ArrowLeft, Copy } from 'lucide-react';
import { getApiKey, paginaDeVerificacion, setApiKey } from '../services/gemini';
import { esClaveDeGoogle, looksLikeKey } from '../lib/apiKey';
import { apuntarVerificacion, paginaPorVerificar } from '../lib/claveIA';
import { useToast } from './ui/Toast';
import { useI18n } from '../i18n';
import { usoIaAceptado, aceptarUsoIa } from '../lib/usoIA';
import { CasillaUsoIA, PanelUsoIA } from './AceptarUsoIA';
import { useHayClaveIA } from '../hooks/useClaveIA';

const AI_STUDIO_URL = 'https://aistudio.google.com/apikey';

/** En un móvil, ir a la página de Google puede recargar esta: al volver tiene que seguir en «Pegar mi clave». */
const IDA = 'aulapro_ia_ida';
const fueAGoogle = () => { try { return sessionStorage.getItem(IDA) === '1'; } catch { return false; } };
const apuntarIda = (v: boolean) => { try { if (v) sessionStorage.setItem(IDA, '1'); else sessionStorage.removeItem(IDA); } catch { /* sin almacenamiento */ } };

type Estado = { state: 'idle' | 'checking' | 'ok' | 'bad'; msg?: string };

/**
 * Comprueba la clave pidiendo la lista de modelos, que no gasta cupo, y después pide una palabra al modelo ligero (una
 * de sus unas 500 al día): solo así se sabe si Google exige antes verificar la cuenta con el móvil. Cualquier otro
 * tropiezo de esa segunda petición no estropea la clave.
 */
async function pideVerificar(key: string): Promise<string | null> {
  try {
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: 'Di hola' }] }], generationConfig: { maxOutputTokens: 16 } }),
    });
    return res.status === 403 ? paginaDeVerificacion(await res.text()) : null;
  } catch { return null; }
}

async function testKey(key: string): Promise<Estado> {
  try {
    // La clave va en la cabecera, que sirve para todos los formatos de clave de Google
    const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=1', { headers: { 'x-goog-api-key': key } });
    if (res.ok) {
      apuntarVerificacion(await pideVerificar(key));
      return { state: 'ok' };
    }
    if (res.status === 400 || res.status === 401 || res.status === 403) return { state: 'bad', msg: 'Google no acepta esta clave. Cópiala de nuevo desde AI Studio.' };
    return { state: 'bad', msg: 'Google no responde ahora mismo. La clave se ha guardado; vuelve a probar en un rato.' };
  } catch {
    return { state: 'bad', msg: 'Sin conexión a internet. La clave se ha guardado; se probará al usarla.' };
  }
}

/**
 * Lo que hay que tocar en la página de Google, dibujado y antes de abrirla (28-12-2026, petición del dueño:
 * «explicándolo previo a que se abra el AI Studio»). Son esquemas de lo que se ve de verdad en AI Studio
 * (`scripts/videos/clips/aistudio.mp4`): si Google cambia su página, cambian aquí.
 */
function DibujosClave() {
  const { t } = useI18n();
  return (
    <ol className="ak-dib">
      <li>
        <span className="ak-dib-img" aria-hidden="true">
          <span className="ak-dib-linea"><span className="ak-dib-marca"><Check size={11} strokeWidth={4} /></span><i /></span>
          <span className="ak-dib-negro">{t('Continuar')}</span>
        </span>
        <span><strong>{t('Entra con tu cuenta de Google')}</strong>{t('Marca la primera casilla y pulsa «Continuar». Solo la primera vez.')}</span>
      </li>
      <li>
        <span className="ak-dib-img" aria-hidden="true">
          <span className="ak-dib-fila"><small>Default Gemini API Key</small><span className="ak-dib-aro"><Copy size={15} /></span></span>
        </span>
        <span><strong>{t('Copia la clave')}</strong>{t('Pulsa este icono. Si no hay ninguna, antes «Crear clave de API».')}</span>
      </li>
      <li>
        <span className="ak-dib-img" aria-hidden="true">
          <span className="ak-dib-azul"><ClipboardPaste size={12} />{t('Pegar mi clave')}</span>
        </span>
        <span><strong>{t('Vuelve a AulaPro')}</strong>{t('La clave se pega sola o con un toque.')}</span>
      </li>
    </ol>
  );
}

/**
 * La clave de Google para la IA, un paso cada vez y sin dar por sabido qué es una clave (28-12-2026, petición del dueño:
 * «es un poco enrevesada si no entiendes qué estás haciendo»):
 *   1. Los tres toques dibujados, la casilla de aceptar el uso de la IA y el botón que abre AI Studio y pasa al paso 2.
 *   2. «¿Ya la has copiado?». Al volver, la clave se pega sola si el navegador deja leer lo copiado; si no,
 *      «Pegar mi clave» o Ctrl+V. Al guardarla se prueba sola.
 * Si Google pide verificar la cuenta con el móvil, un recuadro lleva a su página y vuelve a probar al regresar.
 * Son los mismos pasos en Configuración (`ApiKeySettings`) y en la ventana que se abre sobre cualquier pantalla
 * (`VentanaClaveIA`): por eso viven aparte.
 *
 * Sin aceptar el uso de la IA (`CasillaUsoIA`) no se pasa del primer paso ni se guarda la clave, se abra desde donde se
 * abra. `onLista` avisa de que la clave se ha guardado y Google la ha aceptado.
 */
export function PasosClaveIA({ onLista, sinNumero }: { onLista?: () => void; /** Dentro de otra guía que ya cuenta sus pasos. */ sinNumero?: boolean }) {
  const { toast } = useToast();
  const { t } = useI18n();
  const [key, setKey] = useState(getApiKey());
  const [visible, setVisible] = useState(false);
  const [check, setCheck] = useState<Estado>({ state: 'idle' });
  const [showManual, setShowManual] = useState(false);
  const [aceptado, setAceptado] = useState(usoIaAceptado);
  const [marcada, setMarcada] = useState(false);
  const [segundo, ponSegundo] = useState(fueAGoogle);
  const setSegundo = (v: boolean) => { apuntarIda(v); ponSegundo(v); };
  const [panel, setPanel] = useState(false);

  const puede = aceptado || marcada;
  const aceptar = () => { aceptarUsoIa(); setAceptado(true); };
  const alSegundo = () => { aceptar(); setSegundo(true); };

  const hayClave = useHayClaveIA();
  const saved = hayClave ? getApiKey() : '';
  const dirty = key.trim() !== saved;
  const comprobando = check.state === 'checking';
  /** Con la clave puesta y sin que Google la haya rechazado no hay pasos que enseñar. */
  const verificar = saved ? paginaPorVerificar() : null;
  const lista = !!saved && check.state !== 'bad' && !verificar;
  const enSegundo = !lista && !verificar && aceptado && (segundo || check.state !== 'idle');

  async function save(k: string) {
    const v = k.trim();
    if (v && !puede) return;
    if (v) aceptar();
    setKey(v);
    setApiKey(v);
    if (!v) { apuntarVerificacion(null); setCheck({ state: 'idle' }); setSegundo(false); setShowManual(false); toast(t('Clave eliminada')); return; }
    setCheck({ state: 'checking' });
    const r = await testKey(v);
    setCheck(r);
    const falta = r.state === 'ok' && paginaPorVerificar();
    toast(t(r.state === 'ok' && !falta ? '✅ Clave guardada: la IA ya funciona' : '✅ Clave guardada en este equipo'));
    if (r.state === 'ok' && !falta) { setSegundo(false); setShowManual(false); onLista?.(); }
  }

  function noParece() {
    setShowManual(true);
    setCheck({ state: 'bad', msg: 'Lo que tienes copiado no parece una clave de Google. Vuelve a copiarla en AI Studio o pégala abajo.' });
  }

  async function pasteKey() {
    try {
      const text = (await navigator.clipboard.readText()).trim();
      if (looksLikeKey(text)) await save(text); else noParece();
    } catch {
      // Sin permiso para leer el portapapeles: que la pegue a mano
      setShowManual(true);
    }
  }

  // Ctrl+V en cualquier punto del segundo paso también la pega (sin el permiso del portapapeles que pide el botón)
  const guardar = useRef(save);
  useEffect(() => { guardar.current = save; });
  useEffect(() => {
    if (!enSegundo || comprobando) return;
    const pegar = (e: ClipboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input, textarea')) return;
      const text = e.clipboardData?.getData('text').trim() ?? '';
      if (looksLikeKey(text)) { e.preventDefault(); void guardar.current(text); }
    };
    document.addEventListener('paste', pegar);
    return () => document.removeEventListener('paste', pegar);
  }, [enSegundo, comprobando]);

  // De vuelta de la página de Google (28-12-2026, petición del dueño: lo que se pueda, solo): se mira lo copiado una vez
  // y, si es una clave de Google, se pega sin pulsar nada. Safari y Firefox no dejan leerlo sin un toque: queda el botón.
  const fuera = useRef<'clave' | 'verificar' | null>(null);
  useEffect(() => {
    if (comprobando) return;
    const volver = () => {
      if (!fuera.current || document.visibilityState !== 'visible' || !document.hasFocus()) return;
      if (fuera.current === 'verificar') { fuera.current = null; void guardar.current(getApiKey()); return; }
      if (!enSegundo) return;
      navigator.clipboard?.readText?.().then(txt => {
        if (!fuera.current || !esClaveDeGoogle(txt) || txt.trim() === getApiKey()) return;
        fuera.current = null;
        void guardar.current(txt);
      }).catch(() => { /* sin permiso: el botón */ });
    };
    window.addEventListener('focus', volver);
    document.addEventListener('visibilitychange', volver);
    return () => { window.removeEventListener('focus', volver); document.removeEventListener('visibilitychange', volver); };
  }, [enSegundo, comprobando]);

  const abrir = <>{t('Abrir AI Studio de Google')} <ExternalLink size={14} /></>;

  return (
    <>
      {lista && (
        <div className="ak-ok">
          <CheckCircle2 size={18} color="var(--ok)" />
          <span>{t('La IA está lista para usar en toda la aplicación.')}</span>
        </div>
      )}

      {verificar && (
        <div className="ak-paso" role="status">
          <strong className="ak-paso-ttl">{t('Falta un último paso con el móvil')}</strong>
          <p>{t('Tu clave está bien guardada, pero Google quiere comprobar una vez que eres una persona. No pide tu número ni instalar nada: se escanea un código con la cámara del móvil.')}</p>
          <div className="ak-paso-acts">
            <a href={verificar} target="_blank" rel="noreferrer" className="btn-accent ak-btn" onClick={() => { fuera.current = 'verificar'; }}><Smartphone size={14} />{t('Verificar en la página de Google')}</a>
            <button type="button" className="ak-link" disabled={comprobando} onClick={() => save(getApiKey())}>
              {comprobando && <span className="spin" />}{t('Ya está: probar otra vez')}
            </button>
          </div>
        </div>
      )}

      {!lista && !verificar && !enSegundo && (
        <div className="ak-paso">
          {!sinNumero && <span className="ak-paso-n">{t('Paso {n} de 2', { n: 1 })}</span>}
          <strong className="ak-paso-ttl">{t('Así se activa, gratis')}</strong>
          <p>{t('Google te da una clave personal. No pide tarjeta y solo se hace una vez.')}</p>
          <DibujosClave />
          {!aceptado && <CasillaUsoIA marcada={marcada} onCambio={setMarcada} />}
          <div className="ak-paso-acts">
            {puede
              ? <a href={AI_STUDIO_URL} target="_blank" rel="noreferrer" className="btn-accent ak-btn" onClick={() => { fuera.current = 'clave'; alSegundo(); }}>{abrir}</a>
              : <button type="button" className="btn-accent ak-btn" disabled title={t('Marca la casilla para seguir.')}>{abrir}</button>}
            <button type="button" className="ak-link" disabled={!puede} onClick={alSegundo}>{t('Ya tengo la clave')}</button>
          </div>
          <details className="ak-dudas">
            <summary>{t('¿Qué es una clave?')}</summary>
            <p>{t('La IA es de Google. Para usarla, Google te da una clave: un código personal, como una contraseña. Es gratis, no pide tarjeta y solo se hace una vez.')}</p>
            <p>{t('Los nombres de tu alumnado no se envían: AulaPro los cambia por códigos. La IA propone y tú decides.')}</p>
          </details>
        </div>
      )}

      {enSegundo && (
        <div className="ak-paso">
          {!sinNumero && <span className="ak-paso-n">{t('Paso {n} de 2', { n: 2 })}</span>}
          <strong className="ak-paso-ttl">{t('¿Ya la has copiado?')}</strong>
          <p>{t('Pulsa el botón y ya está. Si el navegador pregunta, elige «Pegar» o «Permitir».')}</p>
          <div className="ak-paso-acts">
            <button type="button" className="btn-accent ak-btn" onClick={pasteKey} disabled={comprobando}>
              {comprobando ? <span className="spin" /> : <ClipboardPaste size={14} />}{t('Pegar mi clave')}
            </button>
            <a href={AI_STUDIO_URL} target="_blank" rel="noreferrer" className="ak-link" onClick={() => { fuera.current = 'clave'; }}>{t('Volver a abrir AI Studio')}</a>
          </div>
          <details className="ak-dudas">
            <summary>{t('Ver otra vez qué hay que copiar')}</summary>
            <DibujosClave />
            <p>{t('Si entras con la cuenta de tu centro y no te deja crear la clave, usa una cuenta personal de Google: no tiene que ser la misma con la que entras en AulaPro.')}</p>
          </details>
        </div>
      )}

      {check.state === 'bad' && check.msg && (
        <div className="ak-warn" role="alert"><AlertTriangle size={15} />{t(check.msg)}</div>
      )}

      <div className="ak-enlaces">
        {enSegundo && check.state === 'idle' && (
          <button type="button" className="ak-link" onClick={() => setSegundo(false)}><ArrowLeft size={13} />{t('Paso anterior')}</button>
        )}
        {(lista || enSegundo || verificar) && (
          <button type="button" className="ak-link" onClick={() => setShowManual(v => !v)} aria-expanded={showManual}>
            {t(lista || verificar ? 'Cambiar o quitar la clave' : 'Prefiero escribirla a mano')}
          </button>
        )}
        {aceptado && (
          <button type="button" className="ak-link" onClick={() => setPanel(true)}>{t('Cómo trata AulaPro lo que envías a la IA')}</button>
        )}
      </div>
      <PanelUsoIA open={panel} onClose={() => setPanel(false)} />

      {showManual && (lista || enSegundo || verificar) && (
        <div className="ak-manual">
          {/* Quien puso la clave antes de que existiera la casilla, o cuando cambia su versión, la marca para cambiarla */}
          {!aceptado && <CasillaUsoIA marcada={marcada} onCambio={setMarcada} />}
          <div style={{ position: 'relative', flex: 1, minWidth: 'min(260px, 100%)' }}>
            <input
              className="finput"
              type={visible ? 'text' : 'password'}
              placeholder={t('Pega aquí tu clave')}
              aria-label={t('Clave de Google')}
              value={key}
              onChange={e => setKey(e.target.value)}
              style={{ paddingRight: 42 }}
              autoComplete="off"
              spellCheck={false}
            />
            <button
              type="button" className="ico-btn"
              onClick={() => setVisible(v => !v)}
              title={t(visible ? 'Ocultar clave' : 'Mostrar clave')}
              aria-label={t(visible ? 'Ocultar clave' : 'Mostrar clave')}
              style={{ position: 'absolute', right: 5, top: '50%', transform: 'translateY(-50%)' }}
            >
              {visible ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          </div>
          <button className="btn-accent" onClick={() => save(key)} disabled={!dirty || comprobando || (!!key.trim() && !puede)} style={{ height: 44 }}>
            {t('Guardar')}
          </button>
        </div>
      )}
    </>
  );
}
