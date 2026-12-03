/**
 * «¡Al cajón!», 3.º y 4.º de ESO (Física y Química y Biología y Geología, RD 217/2022): el enlace químico y el estado
 * a temperatura ambiente, los seres vivos del ecosistema y su tipo de célula, las magnitudes escalares y vectoriales y
 * los límites de placas. Tarjetas de texto, de seis palabras como mucho.
 */
import { caja, coleccion, criterio, type ColeccionBanco } from './tipos';

const ENLACE = coleccion({
  id: 'e34-enlace', tramo: 'e34', nombre: 'Enlace químico', ejemplo: 'NaCl H₂O',
  criterios: [
    criterio('enlace', 'Tipo de enlace', '¡Ahora, por su enlace!', [
      caja('ionico', 'Iónico', '±', 'Un metal cede electrones a un no metal: se forman iones'),
      caja('covalente', 'Covalente', '⚭', 'Átomos de no metales que comparten electrones'),
      caja('metalico', 'Metálico', '⚙️', 'Átomos de un metal con una nube de electrones libres'),
    ]),
    criterio('estado', 'Estado a 25 °C', '¡Ahora, por su estado a 25 °C!', [
      caja('solido', 'Sólido', '🧊', 'A 25 °C tiene forma y volumen propios'),
      caja('liquido', 'Líquido', '💧', 'A 25 °C tiene volumen fijo, pero no forma propia'),
      caja('gas', 'Gas', '💨', 'A 25 °C ocupa todo el recipiente'),
    ]),
  ],
  ejemplares: [
    ['nacl', 'NaCl (cloruro de sodio)', '', 'ionico', 'solido'],
    ['mgo', 'MgO (óxido de magnesio)', '', 'ionico', 'solido'],
    ['kbr', 'KBr (bromuro de potasio)', '', 'ionico', 'solido'],
    ['caf2', 'CaF₂ (fluoruro de calcio)', '', 'ionico', 'solido'],
    ['cao', 'CaO (óxido de calcio)', '', 'ionico', 'solido'],
    ['h2o', 'H₂O (agua)', '', 'covalente', 'liquido'],
    ['co2', 'CO₂ (dióxido de carbono)', '', 'covalente', 'gas'],
    ['ch4', 'CH₄ (metano)', '', 'covalente', 'gas'],
    ['nh3', 'NH₃ (amoniaco)', '', 'covalente', 'gas'],
    ['o2', 'O₂ (oxígeno)', '', 'covalente', 'gas'],
    ['cl2', 'Cl₂ (cloro)', '', 'covalente', 'gas'],
    ['br2', 'Br₂ (bromo)', '', 'covalente', 'liquido'],
    ['i2', 'I₂ (yodo)', '', 'covalente', 'solido'],
    ['diamante', 'Diamante (carbono)', '', 'covalente', 'solido'],
    ['cuarzo', 'Cuarzo (SiO₂)', '', 'covalente', 'solido'],
    ['cu', 'Cu (cobre)', '', 'metalico', 'solido'],
    ['fe', 'Fe (hierro)', '', 'metalico', 'solido'],
    ['al', 'Al (aluminio)', '', 'metalico', 'solido'],
    ['au', 'Au (oro)', '', 'metalico', 'solido'],
    ['hg', 'Hg (mercurio)', '', 'metalico', 'liquido'],
  ],
  doradas: [
    ['diamante', 'enlace', 'Solo carbono, unido en una red covalente gigante'],
    ['cuarzo', 'enlace', 'No forma moléculas: es una red covalente de silicio y oxígeno'],
    ['hg', 'enlace', 'Es líquido, pero sus átomos están unidos por enlace metálico'],
    ['h2o', 'enlace', 'Hidrógeno y oxígeno son no metales: comparten electrones'],
    ['hg', 'estado', 'Es un metal, pero es líquido a temperatura ambiente'],
    ['br2', 'estado', 'Es un no metal líquido a temperatura ambiente'],
    ['i2', 'estado', 'Es molecular, como el cloro, pero sólido a temperatura ambiente'],
    ['h2o', 'estado', 'Es una molécula pequeña, pero los puentes de hidrógeno la hacen líquida'],
  ],
});

const ECOSISTEMA = coleccion({
  id: 'e34-ecosistema', tramo: 'e34', nombre: 'El ecosistema y la célula', ejemplo: '🌳🦊',
  criterios: [
    criterio('nivel', 'Nivel trófico', '¡Ahora, por su nivel trófico!', [
      caja('productor', 'Productor', '☀️', 'Fabrica su materia orgánica con la luz: fotosíntesis'),
      caja('consumidor', 'Consumidor', '🍴', 'Se alimenta de otros seres vivos'),
      caja('descomponedor', 'Descomponedor', '♻️', 'Transforma los restos de seres vivos en materia mineral'),
    ]),
    criterio('celula', 'Tipo de célula', '¡Ahora, por su tipo de célula!', [
      caja('procariota', 'Procariota', '🦠', 'Célula sin núcleo: las bacterias'),
      caja('animal', 'Eucariota animal', '🐾', 'Con núcleo, sin pared celular ni cloroplastos'),
      caja('vegetal', 'Eucariota vegetal', '🌿', 'Con núcleo, pared de celulosa y cloroplastos'),
      caja('hongo', 'Eucariota de hongo', '🍄', 'Con núcleo, pared de quitina y sin cloroplastos'),
    ]),
  ],
  ejemplares: [
    ['encina', 'Encina', '', 'productor', 'vegetal'],
    ['hierba', 'Hierba de un prado', '', 'productor', 'vegetal'],
    ['musgo', 'Musgo', '', 'productor', 'vegetal'],
    ['girasol', 'Girasol', '', 'productor', 'vegetal'],
    ['pino', 'Pino', '', 'productor', 'vegetal'],
    ['dionea', 'Planta carnívora (dionea)', '', 'productor', 'vegetal'],
    ['cianobacteria', 'Cianobacteria', '', 'productor', 'procariota'],
    ['fitoplancton', 'Fitoplancton', '', 'productor', null],
    ['conejo', 'Conejo', '', 'consumidor', 'animal'],
    ['saltamontes', 'Saltamontes', '', 'consumidor', 'animal'],
    ['zorro', 'Zorro', '', 'consumidor', 'animal'],
    ['aguila', 'Águila', '', 'consumidor', 'animal'],
    ['lince', 'Lince ibérico', '', 'consumidor', 'animal'],
    ['tiburon', 'Tiburón blanco', '', 'consumidor', 'animal'],
    ['garrapata', 'Garrapata', '', 'consumidor', 'animal'],
    ['seta', 'Seta', '', 'descomponedor', 'hongo'],
    ['moho', 'Moho', '', 'descomponedor', 'hongo'],
    ['bacteria-suelo', 'Bacterias del suelo', '', 'descomponedor', 'procariota'],
    ['levadura', 'Levadura', '', null, 'hongo'],
    ['ecoli', 'Bacteria Escherichia coli', '', null, 'procariota'],
  ],
  doradas: [
    ['dionea', 'nivel', 'Atrapa insectos, pero hace la fotosíntesis: es productora'],
    ['cianobacteria', 'nivel', 'Es una bacteria, pero hace la fotosíntesis'],
    ['garrapata', 'nivel', 'Es un parásito que se alimenta de sangre: consumidor'],
    ['fitoplancton', 'nivel', 'Algas microscópicas que hacen la fotosíntesis en el agua'],
    ['seta', 'nivel', 'Parece una planta, pero no hace la fotosíntesis: descompone restos'],
    ['cianobacteria', 'celula', 'Hace la fotosíntesis, pero no tiene núcleo'],
    ['levadura', 'celula', 'Es una sola célula, pero con núcleo: un hongo'],
    ['seta', 'celula', 'Parece una planta, pero sus células no tienen cloroplastos'],
  ],
});

const MAGNITUDES = coleccion({
  id: 'e34-magnitudes', tramo: 'e34', nombre: 'Magnitudes escalares y vectoriales', ejemplo: 'm  v⃗',
  criterios: [
    criterio('tipo', 'Tipo de magnitud', '¡Ahora, por su tipo!', [
      caja('escalar', 'Escalar', '#', 'Queda definida con un número y su unidad'),
      caja('vectorial', 'Vectorial', '→', 'Necesita módulo, dirección y sentido'),
    ]),
  ],
  ejemplares: [
    ['masa', 'Masa', '', 'escalar'],
    ['temperatura', 'Temperatura', '', 'escalar'],
    ['energia', 'Energía', '', 'escalar'],
    ['tiempo', 'Tiempo', '', 'escalar'],
    ['volumen', 'Volumen', '', 'escalar'],
    ['densidad', 'Densidad', '', 'escalar'],
    ['distancia', 'Distancia recorrida', '', 'escalar'],
    ['trabajo', 'Trabajo', '', 'escalar'],
    ['presion', 'Presión', '', 'escalar'],
    ['potencia', 'Potencia', '', 'escalar'],
    ['rapidez', 'Rapidez', '', 'escalar'],
    ['velocidad', 'Velocidad', '', 'vectorial'],
    ['fuerza', 'Fuerza', '', 'vectorial'],
    ['peso', 'Peso', '', 'vectorial'],
    ['aceleracion', 'Aceleración', '', 'vectorial'],
    ['desplazamiento', 'Desplazamiento', '', 'vectorial'],
    ['momento', 'Cantidad de movimiento', '', 'vectorial'],
    ['rozamiento', 'Fuerza de rozamiento', '', 'vectorial'],
    ['campo', 'Campo gravitatorio', '', 'vectorial'],
    ['tension', 'Tensión de una cuerda', '', 'vectorial'],
  ],
  doradas: [
    ['peso', 'tipo', 'Es una fuerza: apunta hacia el centro de la Tierra'],
    ['desplazamiento', 'tipo', 'La distancia es escalar; el desplazamiento tiene dirección'],
    ['trabajo', 'tipo', 'Sale de una fuerza y un desplazamiento, pero es escalar'],
    ['presion', 'tipo', 'Depende de una fuerza, pero es un número con su unidad'],
    ['rapidez', 'tipo', 'Dice lo deprisa, pero no hacia dónde: es escalar'],
  ],
});

const PLACAS = coleccion({
  id: 'e34-placas', tramo: 'e34', nombre: 'Límites de placas', ejemplo: '🌋🏔️',
  criterios: [
    criterio('limite', 'Tipo de límite', '¡Ahora, por su límite!', [
      caja('divergente', 'Divergente', '↔', 'Las placas se separan y se crea litosfera nueva'),
      caja('convergente', 'Convergente', '→←', 'Las placas chocan: subducción o colisión'),
      caja('transformante', 'Transformante', '⇅', 'Las placas se deslizan una junto a otra'),
    ]),
  ],
  ejemplares: [
    ['dorsal-atlantica', 'Dorsal mesoatlántica', '', 'divergente'],
    ['islandia', 'Islandia', '', 'divergente'],
    ['rift', 'Rift de África oriental', '', 'divergente'],
    ['mar-rojo', 'Mar Rojo', '', 'divergente'],
    ['dorsal-pacifico', 'Dorsal del Pacífico oriental', '', 'divergente'],
    ['andes', 'Cordillera de los Andes', '', 'convergente'],
    ['himalaya', 'Himalaya', '', 'convergente'],
    ['japon', 'Archipiélago de Japón', '', 'convergente'],
    ['marianas', 'Fosa de las Marianas', '', 'convergente'],
    ['alpes', 'Alpes', '', 'convergente'],
    ['pirineos', 'Pirineos', '', 'convergente'],
    ['aleutianas', 'Islas Aleutianas', '', 'convergente'],
    ['peru-chile', 'Fosa de Perú-Chile', '', 'convergente'],
    ['indonesia', 'Volcanes de Indonesia', '', 'convergente'],
    ['cascadas', 'Cordillera de las Cascadas', '', 'convergente'],
    ['san-andres', 'Falla de San Andrés', '', 'transformante'],
    ['anatolia', 'Falla de Anatolia del Norte', '', 'transformante'],
    ['alpina', 'Falla Alpina de Nueva Zelanda', '', 'transformante'],
    ['mar-muerto', 'Falla del mar Muerto', '', 'transformante'],
    ['fallas-dorsal', 'Fallas que cortan una dorsal', '', 'transformante'],
  ],
  doradas: [
    ['islandia', 'limite', 'Está encima de la dorsal: las placas se separan'],
    ['mar-rojo', 'limite', 'África y Arabia se separan: un océano que nace'],
    ['pirineos', 'limite', 'Se formaron al chocar la placa ibérica con Europa'],
    ['himalaya', 'limite', 'Choque de dos continentes: la India contra Asia'],
    ['fallas-dorsal', 'limite', 'Cortan la dorsal, y allí las placas se deslizan'],
  ],
});

export const COLECCIONES_E34: readonly ColeccionBanco[] = [ENLACE, ECOSISTEMA, MAGNITUDES, PLACAS];
