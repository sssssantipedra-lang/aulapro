/**
 * «¡Al cajón!», 1.º y 2.º de Primaria (Conocimiento del Medio Natural, Social y Cultural, RD 157/2022, primer
 * ciclo): los animales (cómo comen y cómo nacen), los seres vivos y las cosas, el cuerpo y los alimentos. Todo con
 * dibujo (del catálogo de la app o un emoji) y cajas solo con icono: se juega sin saber leer.
 */
import { caja, coleccion, criterio, type ColeccionBanco } from './tipos';

const ANIMALES = coleccion({
  id: 'p12-animales', tramo: 'p12', nombre: 'Animales', ejemplo: '🐄🦁',
  criterios: [
    criterio('come', 'Qué come', '¡Ahora, por lo que comen!', [
      caja('plantas', 'Plantas', '🌿', 'Come hierba, hojas o frutos'),
      caja('carne', 'Otros animales', '🍖', 'Come otros animales'),
      caja('todo', 'De todo', '🥕🍖', 'Come plantas y también animales'),
    ]),
    criterio('nace', 'Cómo nace', '¡Ahora, por cómo nacen!', [
      caja('huevo', 'De un huevo', '🥚', 'Su madre pone huevos y la cría sale del huevo'),
      caja('barriga', 'De la barriga de su madre', '🤰', 'La cría crece dentro de su madre y nace de ella'),
    ]),
  ],
  ejemplares: [
    ['vaca', 'Vaca', 'ani-vaca', 'plantas', 'barriga'],
    ['caballo', 'Caballo', 'ani-caballo', 'plantas', 'barriga'],
    ['conejo', 'Conejo', 'ani-conejo', 'plantas', 'barriga'],
    ['gallina', 'Gallina', 'ani-gallina', 'todo', 'huevo'],
    ['pato', 'Pato', 'ani-pato', 'todo', 'huevo'],
    ['serpiente', 'Serpiente', 'ani-serpiente', 'carne', 'huevo'],
    ['cocodrilo', 'Cocodrilo', 'ani-cocodrilo', 'carne', 'huevo'],
    ['rana', 'Rana', 'ani-rana', 'carne', 'huevo'],
    ['leon', 'León', 'ani-leon', 'carne', 'barriga'],
    ['oso', 'Oso', 'ani-oso', 'todo', 'barriga'],
    ['cerdo', 'Cerdo', 'ani-cerdo', 'todo', 'barriga'],
    ['delfin', 'Delfín', 'ani-delfin', 'carne', 'barriga'],
  ],
  doradas: [
    ['rana', 'come', 'Come insectos, y los insectos son animales'],
    ['gallina', 'come', 'Come grano y también gusanos e insectos'],
    ['delfin', 'come', 'Come peces, y los peces son animales'],
    ['delfin', 'nace', 'Vive en el agua, pero nace de la barriga de su madre, como tú'],
    ['serpiente', 'nace', 'No tiene patas ni plumas, pero nace de un huevo'],
    ['cocodrilo', 'nace', 'Es muy grande, pero nace de un huevo'],
  ],
});

const SERES = coleccion({
  id: 'p12-seres', tramo: 'p12', nombre: 'Seres vivos y cosas', ejemplo: '🌳⏰',
  criterios: [
    criterio('vivo', '¿Vivo o no vivo?', '¡Ahora, si está vivo!', [
      caja('vivo', 'Ser vivo', '🌱', 'Nace, crece, se alimenta y se reproduce'),
      caja('novivo', 'No vivo', '🪨', 'No nace, no crece y no se alimenta'),
    ]),
    criterio('origen', '¿Natural o hecho por personas?', '¡Ahora, por quién lo ha hecho!', [
      caja('natural', 'De la naturaleza', '🏞️', 'Está en la naturaleza: nadie lo ha fabricado'),
      caja('fabricado', 'Hecho por personas', '🛠️', 'Lo han fabricado las personas'),
    ]),
  ],
  ejemplares: [
    ['arbol', 'Árbol', 'nat-arbol', 'vivo', 'natural'],
    ['flor', 'Flor', 'nat-flor', 'vivo', 'natural'],
    ['seta', 'Seta', 'nat-seta', 'vivo', 'natural'],
    ['perro', 'Perro', 'ani-perro', 'vivo', 'natural'],
    ['mariposa', 'Mariposa', 'ani-mariposa', 'vivo', 'natural'],
    ['sol', 'Sol', 'nat-sol', 'novivo', 'natural'],
    ['rio', 'Río', 'nat-rio', 'novivo', 'natural'],
    ['nube', 'Nube', 'nat-lluvia', 'novivo', 'natural'],
    ['reloj', 'Reloj', 'mat-reloj', 'novivo', 'fabricado'],
    ['coche', 'Coche', 'tra-coche', 'novivo', 'fabricado'],
    ['robot', 'Robot', 'cie-robot', 'novivo', 'fabricado'],
    ['peluche', 'Peluche', 'jue-peluche', 'novivo', 'fabricado'],
  ],
  doradas: [
    ['seta', 'vivo', 'Nace, crece y se reproduce, aunque no se mueva'],
    ['sol', 'vivo', 'Da luz y calor, pero no se alimenta ni se reproduce'],
    ['robot', 'vivo', 'Se mueve, pero no nace, no crece ni se alimenta'],
    ['arbol', 'vivo', 'No se mueve de su sitio, pero nace, crece y se reproduce'],
    ['peluche', 'origen', 'Parece un animal, pero lo han fabricado las personas'],
    ['robot', 'origen', 'Parece que piensa, pero lo han fabricado las personas'],
    ['nube', 'origen', 'Nadie la fabrica: se forma con el agua que sube al cielo'],
  ],
});

const CUERPO = coleccion({
  id: 'p12-cuerpo', tramo: 'p12', nombre: 'El cuerpo', ejemplo: '👀✋',
  criterios: [
    criterio('donde', '¿Dónde está?', '¡Ahora, por dónde está!', [
      caja('cabeza', 'Cabeza', '🙂', 'Está en la cabeza', 'svg:cabeza'),
      caja('tronco', 'Tronco', '👕', 'Está en el tronco: el pecho y la barriga', 'svg:tronco'),
      caja('extremidades', 'Extremidades', '🦵', 'Está en los brazos o en las piernas', 'svg:extremidades'),
    ]),
    criterio('cuantos', '¿Cuántos tenemos?', '¡Ahora, por cuántos tenemos!', [
      caja('uno', 'Uno', '☝️', 'Tenemos solo uno'),
      caja('dos', 'Dos', '✌️', 'Tenemos dos: uno a cada lado'),
    ]),
  ],
  ejemplares: [
    ['ojo', 'Ojo', 'cue-ojo', 'cabeza', 'dos'],
    ['oreja', 'Oreja', 'cue-oreja', 'cabeza', 'dos'],
    ['nariz', 'Nariz', 'cue-nariz', 'cabeza', 'uno'],
    ['boca', 'Boca', 'cue-lengua', 'cabeza', 'uno'],
    ['dientes', 'Dientes', 'cue-dientes', 'cabeza', null],
    ['cerebro', 'Cerebro', 'cue-cerebro', 'cabeza', 'uno'],
    ['corazon', 'Corazón', 'cue-corazon', 'tronco', 'uno'],
    ['pulmones', 'Pulmones', 'cue-pulmones', 'tronco', 'dos'],
    ['estomago', 'Estómago', 'cue-estomago', 'tronco', 'uno'],
    ['mano', 'Mano', 'cue-mano', 'extremidades', 'dos'],
    ['pies', 'Pies', 'cue-huella', 'extremidades', 'dos'],
    ['brazo', 'Brazo', 'cue-musculo', 'extremidades', 'dos'],
  ],
  doradas: [
    ['cerebro', 'donde', 'Está dentro de la cabeza, protegido por el cráneo'],
    ['corazon', 'donde', 'Está dentro del pecho, en el tronco'],
    ['pulmones', 'donde', 'Están dentro del pecho, a los lados del corazón'],
    ['estomago', 'donde', 'Está dentro de la barriga, en el tronco'],
    ['pulmones', 'cuantos', 'Tenemos dos: uno a cada lado del pecho'],
    ['nariz', 'cuantos', 'Tiene dos agujeros, pero es una sola nariz'],
    ['corazon', 'cuantos', 'Tenemos uno solo, en el pecho'],
  ],
});

const ALIMENTOS = coleccion({
  id: 'p12-alimentos', tramo: 'p12', nombre: 'Los alimentos', ejemplo: '🍎🧀',
  criterios: [
    criterio('origen', '¿De dónde viene?', '¡Ahora, de dónde viene!', [
      caja('planta', 'De una planta', '🌱', 'Sale de una planta: un fruto, una hoja, una raíz o una semilla'),
      caja('animal', 'De un animal', '🐄', 'Nos lo da un animal'),
    ]),
    criterio('cuando', '¿Cada día o de vez en cuando?', '¡Ahora, cuándo lo tomamos!', [
      caja('diario', 'Cada día', '☀️', 'Es sano: lo podemos tomar todos los días'),
      caja('aveces', 'De vez en cuando', '🎂', 'Tiene mucho azúcar, sal o grasa: solo a veces'),
    ]),
  ],
  ejemplares: [
    ['manzana', 'Manzana', 'com-manzana', 'planta', 'diario'],
    ['platano', 'Plátano', 'com-platano', 'planta', 'diario'],
    ['brocoli', 'Brócoli', 'com-brocoli', 'planta', 'diario'],
    ['zanahoria', 'Zanahoria', 'com-zanahoria', 'planta', 'diario'],
    ['patata', 'Patata', 'com-patata', 'planta', null],
    ['pan', 'Pan', 'com-pan', 'planta', null],
    ['patatas-fritas', 'Patatas fritas', '🍟', 'planta', 'aveces'],
    ['huevo', 'Huevo', 'com-huevo', 'animal', null],
    ['queso', 'Queso', 'com-queso', 'animal', null],
    ['pescado', 'Pescado', 'com-pescado', 'animal', null],
    ['leche', 'Leche', '🥛', 'animal', 'diario'],
    ['miel', 'Miel', '🍯', 'animal', 'aveces'],
    ['agua', 'Agua', 'com-agua', null, 'diario'],
    ['helado', 'Helado', 'com-helado', null, 'aveces'],
    ['tarta', 'Tarta', 'com-tarta', null, 'aveces'],
    ['caramelos', 'Caramelos', '🍬', null, 'aveces'],
  ],
  doradas: [
    ['pan', 'origen', 'Se hace con harina, y la harina sale del trigo'],
    ['queso', 'origen', 'Se hace con leche de vaca, de cabra o de oveja'],
    ['miel', 'origen', 'La fabrican las abejas con el néctar de las flores'],
    ['patata', 'origen', 'Es la parte de la planta que crece bajo la tierra'],
    ['patatas-fritas', 'cuando', 'Vienen de una planta, pero llevan mucho aceite y sal'],
    ['miel', 'cuando', 'Es natural, pero tiene mucho azúcar'],
    ['agua', 'cuando', 'La necesitamos todos los días para vivir'],
  ],
});

export const COLECCIONES_P12: readonly ColeccionBanco[] = [ANIMALES, SERES, CUERPO, ALIMENTOS];
