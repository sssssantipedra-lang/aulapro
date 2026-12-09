import { useEffect, useState } from 'react';

/**
 * Como `useState`, pero recuerda el valor en este dispositivo: una nota, un marcador o un plan del día no
 * deben perderse al cerrar la ventana o la app. Sin almacenamiento (ventana privada), solo dura la sesión.
 * Las herramientas de la pizarra lo usan con `claveDatos(uid, campo)` (`lib/pizarraAula.ts`), que se borra al
 * cerrar la ventana.
 */
export function usePersistido<T>(clave: string, inicial: T, valida: (x: unknown) => x is T): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [valor, setValor] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(clave);
      if (raw) {
        const x: unknown = JSON.parse(raw);
        if (valida(x)) return x;
      }
    } catch { /* sin almacenamiento o dato roto: se parte de cero */ }
    return inicial;
  });
  useEffect(() => {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch { /* solo dura esta sesión */ }
  }, [clave, valor]);
  return [valor, setValor];
}
