import { useI18n, LANGS } from '../i18n';
import { useEffect, useState } from 'react';
import { Sparkles, Plus, ArrowRight, Trash2, HardDrive, Lock } from 'lucide-react';
import { listProfiles, deleteProfile, isDesktop, type TeacherProfile, type NewProfileInput } from '../services/storage';
import { CommunitySelect } from '../components/CommunitySelect';
import { ProvinciaSelect } from '../components/ProvinciaSelect';
import { provinciaDePerfil, type ProvinciaId } from '../lib/provincias';
import type { ComunidadId } from '../lib/curriculum/comunidades';
import { DEMO_COMMUNITY, DEMO_USER } from '../lib/demoData';
import { DEMO_APOYO_USER } from '../lib/demoApoyo';
import { DEMO_EF_USER } from '../lib/demoEF';
import { initials } from '../lib/utils';
import { verifyPassword } from '../lib/password';
import { Modal } from '../components/ui/Modal';
import { Flag } from '../components/ui/Flag';
import { TipoDocentePicker, type TipoDocente } from '../components/TipoDocente';
import { especialidadTexto } from '../lib/apoyo';
import type { Especialidad } from '../types/apoyo';
import { isWebApp } from '../lib/platform';
import { comunidadPorHora, nombreDeCuenta } from '../lib/primeraVez';
import { cuentaActual } from '../platform/cuentaWeb';

/**
 * Selector de idioma flotante, visible en las tres pantallas de este
 * componente (cargando, elegir perfil, crear perfil) — es lo primero que
 * hay que poder cambiar nada más entrar, antes incluso de leer el
 * formulario, no algo escondido dentro de un perfil ya creado en Configuración.
 */
/** `claro`: sobre un fondo claro (la entrada de la versión web), con tinta oscura. */
export function LangSwitch({ claro = false }: { claro?: boolean } = {}) {
  const { lang, setLang } = useI18n();
  return (
    <div style={{ position: 'absolute', top: 18, right: 18, display: 'flex', gap: 6, zIndex: 2 }}>
      {LANGS.map(l => {
        const on = l.id === lang;
        return (
          <button
            key={l.id}
            type="button"
            onClick={() => setLang(l.id)}
            title={l.label}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '6px 11px',
              borderRadius: 99, cursor: 'pointer', fontFamily: 'var(--font)',
              fontSize: 12, fontWeight: on ? 800 : 600,
              background: on ? (claro ? 'var(--card)' : 'rgba(255,255,255,0.16)') : 'transparent',
              border: claro ? `1.5px solid ${on ? 'var(--border-2, var(--border))' : 'transparent'}` : `1.5px solid rgba(255,255,255,${on ? 0.5 : 0.18})`,
              color: claro ? (on ? 'var(--text)' : 'var(--text-2)') : (on ? '#fff' : 'rgba(255,255,255,0.62)'),
            }}
          >
            <Flag lang={l.id} size={15} />{l.label}
          </button>
        );
      })}
    </div>
  );
}

interface Props {
  onOpenProfile: (id: string) => void;
  onCreateProfile: (input: NewProfileInput, options?: { importLegacy?: boolean }) => Promise<unknown>;
  onExploreDemo: (input: NewProfileInput) => void;
}

/** Curso escolar actual: de septiembre a agosto. */
function currentCourse(): string {
  const now = new Date();
  const y = now.getFullYear();
  return now.getMonth() >= 8 ? `${y}-${y + 1}` : `${y - 1}-${y}`;
}

/** ¿Hay trabajo de una versión anterior sin perfiles? */
function hasLegacyData(): boolean {
  try {
    const raw = localStorage.getItem('aulapro_classes');
    const list = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) && list.length > 0;
  } catch {
    return false;
  }
}

export function Welcome({ onOpenProfile, onCreateProfile, onExploreDemo }: Props) {
  const { t } = useI18n();
  const [profiles, setProfiles] = useState<TeacherProfile[] | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  /* ── Desbloquear un perfil con contraseña ── */
  const [unlocking, setUnlocking] = useState<TeacherProfile | null>(null);
  const [unlockPassword, setUnlockPassword] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [unlockBusy, setUnlockBusy] = useState(false);

  function openOrUnlock(p: TeacherProfile) {
    if (!p.passwordHash || !p.passwordSalt) { onOpenProfile(p.id); return; }
    setUnlocking(p);
    setUnlockPassword('');
    setUnlockError('');
  }

  async function submitUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (!unlocking?.passwordHash || !unlocking.passwordSalt) return;
    setUnlockBusy(true);
    const ok = await verifyPassword(unlockPassword, unlocking.passwordSalt, unlocking.passwordHash);
    setUnlockBusy(false);
    if (!ok) { setUnlockError(t('Contraseña incorrecta.')); return; }
    const id = unlocking.id;
    setUnlocking(null);
    onOpenProfile(id);
  }

  // Con la cuenta con la que se ha entrado, el nombre ya está escrito (28-12-2026)
  const [name, setName]       = useState(() => nombreDeCuenta(isWebApp() ? cuentaActual()?.nombre : ''));
  const [school, setSchool]   = useState('');
  const [subject, setSubject] = useState('');
  const [course, setCourse]   = useState(currentCourse());
  const [community, setCommunity] = useState<ComunidadId | ''>(comunidadPorHora);
  const [provincia, setProvincia] = useState<ProvinciaId | ''>('');
  const [tipo, setTipo] = useState<TipoDocente>('aula');
  const [especialidades, setEspecialidades] = useState<Especialidad[]>([]);
  const [tutor, setTutor] = useState(false);
  const [error, setError]     = useState('');
  const [importLegacy, setImportLegacy] = useState(true);

  const legacy = hasLegacyData();

  const refresh = () => listProfiles().then(list => {
    setProfiles(list);
    // Sin perfiles todavía: se va directo a crear el primero
    if (list.length === 0) setCreating(true);
  });

  useEffect(() => { refresh(); }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) { setError(t('Escribe tu nombre para empezar.')); return; }
    if (tipo === 'apoyo' && especialidades.length === 0) { setError(t('Marca si eres de PT, de AL o de las dos.')); return; }
    if (!community) { setError(t('Elige tu comunidad autónoma.')); return; }
    setBusy(true);
    await onCreateProfile(
      {
        name: name.trim(), school: school.trim(), course: course.trim(), community,
        ...(provinciaDePerfil(community, provincia) ? { provincia: provincia as ProvinciaId } : {}),
        ...(tipo === 'apoyo'
          ? { subject: t(especialidadTexto(especialidades)), especialidades }
          : tipo === 'ef'
            ? { subject: subject.trim() || t('Educación Física'), tipoDocente: 'ef' as const, ...(tutor ? { tutor: true } : {}) }
            : { subject: subject.trim() }),
      },
      { importLegacy: legacy && importLegacy && profiles?.length === 0 },
    );
    setBusy(false);
  }

  // Fondo crema y logo de AulaPro, como la entrada de la versión web (petición del dueño, 29-10-2026)
  const shell = (children: React.ReactNode) => (
    <div className="wl-shell">
      <div className="auth-orb" style={{ width: 560, height: 560, background: 'rgba(var(--accent-rgb),0.10)', top: -160, right: -120 }} />
      <div className="auth-orb" style={{ width: 420, height: 420, background: 'rgba(71,191,255,0.10)', bottom: -120, left: -100 }} />
      <LangSwitch claro />
      <img className="wl-logo" src="./favicon.svg" alt="AulaPro" width={96} height={96} />
      <div className="auth-card wl-card">{children}</div>
      {/* Sobre qué currículo está construida: importa saberlo antes de
          empezar a usarla, sobre todo fuera de España. */}
      <p className="wl-pie">
        {t('Diseñada sobre el currículo educativo español (LOMLOE): competencias clave, criterios de evaluación y niveles de logro.')}
      </p>
    </div>
  );

  const header = (title: string, sub: string) => (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 22 }}>
      <img src="./favicon-mini.svg" alt="" width={46} height={46} style={{ borderRadius: 13, flexShrink: 0, boxShadow: '0 8px 24px rgba(71,120,255,0.3)' }} />
      <div>
        <div style={{ fontWeight: 800, fontSize: 19, color: 'var(--text)', letterSpacing: -0.4 }}>{title}</div>
        <div style={{ fontSize: 12.5, color: 'var(--text-2)' }}>{sub}</div>
      </div>
    </div>
  );

  if (profiles === null) {
    return shell(
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, justifyContent: 'center', padding: '30px 0', color: 'var(--text-2)', fontSize: 14 }}>
        <span className="spin" />{t('Cargando perfiles…')}
      </div>
    );
  }

  /* ── Crear perfil ── */
  if (creating) {
    return shell(
      <>
        {header(profiles.length === 0 ? t('Bienvenido/a a AulaPro') : t('Nuevo perfil'), t(isWebApp() ? 'Tu cuaderno docente' : 'Tu cuaderno docente, en tu ordenador'))}

        <p style={{ fontSize: 13, color: 'var(--text-2)', lineHeight: 1.6, marginBottom: 20 }}>
          {isWebApp()
            ? t('Cada perfil guarda su propio trabajo por separado. Tu alumnado no sale hacia ningún servidor de AulaPro.')
            : isDesktop()
            ? t('Cada perfil guarda su propio trabajo en una carpeta separada de este equipo. Sin cuentas ni contraseñas.')
            : t('Los datos se guardan en este navegador. Sin cuentas ni contraseñas.')}
        </p>

        {error && (
          <div style={{ background: 'rgba(239,68,68,0.08)', border: '0.5px solid rgba(239,68,68,0.3)', borderRadius: 8, padding: '10px 14px', fontSize: 13, color: '#ef4444', marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={submit}>
          <div className="fgroup">
            <label className="flabel" htmlFor="welcome-f1">{t('Tu nombre *')}</label>
            <input id="welcome-f1" className="finput" value={name} autoFocus={!name} placeholder={t('Profesor')}
              onChange={e => { setName(e.target.value); if (error) setError(''); }} />
          </div>
          <TipoDocentePicker
            id="welcome-tipo" tipo={tipo} especialidades={especialidades} tutor={tutor}
            onChange={v => { setTipo(v.tipo); setEspecialidades(v.especialidades); setTutor(v.tutor); if (error) setError(''); }}
          />
          <div className="fgroup">
            <label className="flabel" htmlFor="welcome-f5">{t('Comunidad autónoma *')}</label>
            <CommunitySelect id="welcome-f5" value={community} onChange={c => { setCommunity(c); if (error) setError(''); }} />
          </div>
          <ProvinciaSelect id="welcome-provincia" comunidad={community} value={provincia} onChange={setProvincia} />

          {/* Lo que se puede dejar para después (28-12-2026): está también en Configuración › Perfil */}
          <details className="wl-mas">
            <summary>{t('Añadir centro y más datos (opcional)')}</summary>
            <div className="fgroup">
              <label className="flabel" htmlFor="welcome-f2">{t('Centro educativo')}</label>
              <input id="welcome-f2" className="finput" value={school} placeholder={tipo === 'apoyo' ? 'CEIP Ejemplo' : 'IES Ejemplo'} onChange={e => setSchool(e.target.value)} />
            </div>
            <div className="frow fgroup">
              {/* La especialidad de PT y AL y la de EF se escriben solas */}
              {tipo === 'aula' && (
                <div>
                  <label className="flabel" htmlFor="welcome-f3">{t('Especialidad')}</label>
                  <input id="welcome-f3" className="finput" value={subject} placeholder="Matemáticas" onChange={e => setSubject(e.target.value)} />
                </div>
              )}
              <div>
                <label className="flabel" htmlFor="welcome-f4">{t('Curso escolar')}</label>
                <input id="welcome-f4" className="finput" value={course} placeholder="2025-2026" onChange={e => setCourse(e.target.value)} />
              </div>
            </div>
          </details>

          {legacy && profiles.length === 0 && (
            <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '12px 14px', borderRadius: 10, background: 'var(--surface)', cursor: 'pointer', marginBottom: 16 }}>
              <input type="checkbox" checked={importLegacy} onChange={e => setImportLegacy(e.target.checked)}
                style={{ cursor: 'pointer', accentColor: 'var(--accent-d)', width: 16, height: 16, marginTop: 2, flexShrink: 0 }} />
              <span style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.55 }}>
                <strong style={{ color: 'var(--text)' }}>{t('Traer mis datos anteriores.')}</strong>{t(' Hemos encontrado trabajo guardado por una versión anterior. Se copiará a este perfil.')}
              </span>
            </label>
          )}

          <button className="btn-primary" type="submit" disabled={busy}>
            {busy ? <><span className="spin" />&nbsp;{t('Creando…')}</> : t('Empezar a usar AulaPro')}
          </button>
        </form>

        {profiles.length === 0 ? (
          <button
            type="button"
            // Con el tipo elegido: quien es de PT y AL ve el ejemplo de PT y AL
            onClick={() => onExploreDemo(tipo === 'ef'
              ? { name: t(DEMO_EF_USER.full_name), school: t(DEMO_EF_USER.school), course: currentCourse(), community: DEMO_COMMUNITY,
                subject: t('Educación Física'), tipoDocente: 'ef', ...(tutor ? { tutor: true } : {}) }
              : tipo === 'apoyo'
              ? {
                name: t(DEMO_APOYO_USER.full_name), school: t(DEMO_APOYO_USER.school), course: currentCourse(), community: DEMO_COMMUNITY,
                especialidades: especialidades.length ? especialidades : ['PT', 'AL'],
                subject: t(especialidadTexto(especialidades.length ? especialidades : ['PT', 'AL'])),
              }
              : { name: t(DEMO_USER.full_name), school: t(DEMO_USER.school), subject: t(DEMO_USER.subject), course: currentCourse(), community: DEMO_COMMUNITY })}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              width: '100%', marginTop: 14, padding: '11px 0', background: 'none',
              border: '1px dashed var(--border)', borderRadius: 10, cursor: 'pointer',
              fontFamily: 'var(--font)', fontSize: 13, fontWeight: 600, color: 'var(--text-2)',
            }}
          >
            <Sparkles size={14} color="var(--accent-d)" />{t('Explorar con datos de ejemplo')}
          </button>
        ) : (
          <button className="btn-ghost" style={{ width: '100%', marginTop: 12, justifyContent: 'center' }}
            onClick={() => setCreating(false)}>
            {t('Volver a la lista')}
          </button>
        )}
      </>
    );
  }

  /* ── Elegir perfil ── */
  return shell(
    <>
      {header(t('¿Quién va a trabajar?'), t('Elige tu perfil para continuar'))}

      <div style={{ display: 'flex', flexDirection: 'column', gap: 9, marginBottom: 16 }}>
        {profiles.map(p => (
          <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <button
              onClick={() => openOrUnlock(p)}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', gap: 12, padding: '13px 15px',
                background: 'var(--card)', border: '1.5px solid var(--border)', borderRadius: 12,
                cursor: 'pointer', fontFamily: 'var(--font)', textAlign: 'left', minWidth: 0,
                transition: 'border-color 0.18s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-d)'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; }}
            >
              <span style={{
                width: 38, height: 38, borderRadius: '50%', flexShrink: 0,
                background: 'linear-gradient(135deg,var(--accent-d),var(--accent))',
                color: 'white', fontSize: 13.5, fontWeight: 800,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {initials(p.name)}
              </span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, fontWeight: 800, color: 'var(--text)', overflow: 'hidden' }}>
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</span>
                  {p.passwordHash && <Lock size={11} color="var(--text-3)" style={{ flexShrink: 0 }} />}
                </span>
                <span style={{ display: 'block', fontSize: 11.5, color: 'var(--text-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {[p.subject, p.school, p.course].filter(Boolean).join(' · ') || t('Sin datos adicionales')}
                </span>
              </span>
              <ArrowRight size={16} color="var(--text-3)" />
            </button>
            <button
              className="ico-btn"
              title={t('Eliminar este perfil')}
              onClick={() => setConfirmDelete(p.id)}
              style={{ flexShrink: 0 }}
            >
              <Trash2 size={15} color="var(--danger)" />
            </button>
          </div>
        ))}
      </div>

      {confirmDelete && (
        <div style={{ background: 'rgba(239,68,68,0.07)', border: '0.5px solid rgba(239,68,68,0.3)', borderRadius: 10, padding: '13px 15px', marginBottom: 16 }}>
          <p style={{ fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.55, marginBottom: 12 }}>
            {t('Se borrará')} <strong>{t(' toda la carpeta')}</strong>{t(' de')}{' '}
            <strong>{profiles.find(p => p.id === confirmDelete)?.name}</strong>{t(': clases, notas, evaluaciones y copias de seguridad. No se puede deshacer.')}
          </p>
          <div style={{ display: 'flex', gap: 9 }}>
            <button
              className="btn-ghost"
              style={{ color: 'white', background: 'var(--danger)', border: 'none', fontSize: 12.5 }}
              onClick={async () => { await deleteProfile(confirmDelete); setConfirmDelete(null); refresh(); }}
            >
              {t('Sí, borrar el perfil')}
            </button>
            <button className="btn-ghost" style={{ fontSize: 12.5 }} onClick={() => setConfirmDelete(null)}>
              {t('Cancelar')}
            </button>
          </div>
        </div>
      )}

      {/* Versión web: un solo perfil por cuenta, el del propio docente (decisión del dueño, 29-10-2026).
          Para empezar de cero (por ejemplo, tras probar los datos de ejemplo), se borra el perfil y se crea otro. */}
      {isWebApp() ? (
        <p style={{ fontSize: 12, color: 'var(--text-3)', textAlign: 'center', lineHeight: 1.5 }}>
          {t('Tu cuenta tiene un perfil. Para empezar de cero, bórralo con la papelera y crea el tuyo.')}
        </p>
      ) : (
        <button className="btn-primary" onClick={() => { setCreating(true); setName(''); setSchool(''); setSubject(''); setTipo('aula'); setEspecialidades([]); setTutor(false); setError(''); }}>
          <Plus size={16} style={{ display: 'inline', verticalAlign: -3, marginRight: 6 }} />
          {t('Añadir otro perfil')}
        </button>
      )}

      {isDesktop() && (
        <p style={{ fontSize: 11.5, color: 'var(--text-3)', textAlign: 'center', marginTop: 16, lineHeight: 1.5 }}>
          <HardDrive size={12} style={{ display: 'inline', verticalAlign: -2, marginRight: 4 }} />
          {t(isWebApp() ? 'Cada perfil guarda sus datos por separado en este dispositivo.' : 'Cada perfil guarda sus datos en su propia carpeta de este equipo.')}
        </p>
      )}

      {/* Contraseña del perfil, si tiene una fijada en Configuración → Seguridad */}
      <Modal open={!!unlocking} onClose={() => setUnlocking(null)} title={
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Lock size={16} color="var(--accent-d)" />{t('Perfil protegido')}
        </span>
      }>
        <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
          {t('Introduce la contraseña de {name} para continuar.', { name: unlocking?.name ?? '' })}
        </p>
        <form onSubmit={submitUnlock}>
          <div className="fgroup">
            <input
              className="finput" type="password" autoFocus
              value={unlockPassword}
              onChange={e => { setUnlockPassword(e.target.value); if (unlockError) setUnlockError(''); }}
              placeholder={t('Contraseña')}
            />
          </div>
          {unlockError && (
            <div style={{ fontSize: 12.5, color: '#ef4444', marginBottom: 12 }}>{unlockError}</div>
          )}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 4 }}>
            <button type="button" className="btn-ghost" onClick={() => setUnlocking(null)}>{t('Cancelar')}</button>
            <button type="submit" className="btn-accent" disabled={unlockBusy || !unlockPassword}>
              {unlockBusy ? <><span className="spin" />&nbsp;{t('Comprobando…')}</> : t('Entrar')}
            </button>
          </div>
        </form>
      </Modal>
    </>
  );
}
