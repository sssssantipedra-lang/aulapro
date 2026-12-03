import { useCallback, useRef, useState } from 'react';

/**
 * Mientras se prepara una descarga (1-12-2026, «Exportar a Excel»): la primera vez carga SheetJS, unos 400 KB, y en
 * un móvil lento tarda. El botón se desactiva, dice que se está preparando y lleva `aria-busy`; un segundo toque no
 * descarga otro archivo.
 */
export function useExportando(): [boolean, (fn: () => Promise<void>) => Promise<void>] {
  const [ocupado, setOcupado] = useState(false);
  const enCurso = useRef(false);
  const ejecutar = useCallback(async (fn: () => Promise<void>) => {
    if (enCurso.current) return;
    enCurso.current = true;
    setOcupado(true);
    try {
      await fn();
    } finally {
      enCurso.current = false;
      setOcupado(false);
    }
  }, []);
  return [ocupado, ejecutar];
}
