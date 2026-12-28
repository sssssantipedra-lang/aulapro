/**
 * ¿Lo copiado puede ser una clave? Google tiene varios formatos y cambian, así
 * que aquí no se mira cómo empieza: solo que sea una palabra larga, sin
 * espacios. Si vale o no lo dice la prueba con Google al guardarla.
 */
/**
 * Lo mismo, para pegarla sin que nadie pulse nada (28-12-2026): aquí sí se mira cómo empieza, porque lo copiado puede
 * ser cualquier cosa del docente (una contraseña, por ejemplo) y no se toca si no tiene la forma de una clave de Google.
 */
export const esClaveDeGoogle = (k: string) => /^(AIza|AQ\.)[\w.-]{20,}$/.test(k.trim());

export function looksLikeKey(k: string): boolean {
  return /^\S{20,}$/.test(k.trim());
}
