/** Lo que la guía de la primera vez deja hecho (`pages/PrimeraVez.tsx`): las clases y las categorías de su cuaderno. */
import type { Class, GradeCategory } from '../types';
import type { CurriculumEntry, Etapa } from './curriculum';
import { propuestasDeCategorias, type IdiomaCategorias } from './categoriasCuaderno';
import { claseDeGrupo, esOficialEnCurso, type GrupoPrevisto } from './variosGrupos';

/**
 * Una clase por grupo con todas las asignaturas marcadas que son de su curso (con varios cursos, «Música» puede no
 * estar en todos). Si ninguna lo es, se quedan todas, como al escribirlas a mano.
 */
export function clasesDeGuia(
  grupos: readonly GrupoPrevisto[], etapa: Etapa, asignaturas: readonly string[], materias: readonly CurriculumEntry[],
  nuevoId: () => string, colores: readonly string[],
): Class[] {
  return grupos.map((g, i) => {
    const suyas = asignaturas.filter(a => esOficialEnCurso(a, etapa, g.curso, materias));
    const extra = { id: nuevoId(), color: colores[i % colores.length] };
    const partes = (suyas.length ? suyas : asignaturas).map(a => claseDeGrupo(g, etapa, a, materias, extra));
    return {
      ...partes[0],
      subjects: partes.flatMap(p => p.subjects),
      materiasOficiales: Object.assign({}, ...partes.map(p => p.materiasOficiales)),
    };
  });
}

/** Las categorías con las que empieza el cuaderno de cada clase y asignatura: las propias de la materia o las habituales. */
export function categoriasDeGuia(
  clases: readonly Class[], yaHay: readonly GradeCategory[], lang: IdiomaCategorias, nuevoId: () => string,
): GradeCategory[] {
  return clases.filter(c => !yaHay.some(g => g.class_id === c.id)).flatMap(c => c.subjects.flatMap(s =>
    propuestasDeCategorias(s, lang, c.materiasOficiales?.[s])[0].categorias
      .map(p => ({ id: nuevoId(), class_id: c.id, name: p.name, weight: p.weight, subject: s }))));
}
