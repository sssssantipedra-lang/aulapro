/**
 * «¡Al cajón!», 1.º y 2.º de ESO (Biología y Geología, Física y Química y Geografía e Historia, RD 217/2022): los
 * reinos y el número de células, las rocas y los minerales, las sustancias puras y las mezclas, y el arte románico y
 * el gótico. En ESO las tarjetas son de texto, de seis palabras como mucho.
 */
import { caja, coleccion, criterio, type ColeccionBanco } from './tipos';

const REINOS = coleccion({
  id: 'e12-reinos', tramo: 'e12', nombre: 'Los seres vivos', ejemplo: '🍄🦠',
  criterios: [
    criterio('reino', 'Reino', '¡Ahora, por su reino!', [
      caja('moneras', 'Moneras', '🦠', 'Una sola célula sin núcleo: las bacterias'),
      caja('protoctistas', 'Protoctistas', '🔬', 'Células con núcleo que no son planta, hongo ni animal'),
      caja('hongos', 'Hongos', '🍄', 'No hacen la fotosíntesis y se alimentan de restos o de otros seres'),
      caja('plantas', 'Plantas', '🌿', 'Pluricelulares con tejidos que hacen la fotosíntesis'),
      caja('animales', 'Animales', '🐾', 'Pluricelulares con tejidos que se alimentan de otros seres vivos'),
    ]),
    criterio('celulas', 'Número de células', '¡Ahora, por su número de células!', [
      caja('unicelular', 'Unicelular', '①', 'Todo el ser vivo es una sola célula'),
      caja('pluricelular', 'Pluricelular', '⁂', 'Está formado por muchas células'),
    ]),
  ],
  ejemplares: [
    ['bacteria-yogur', 'Bacteria del yogur', '', 'moneras', 'unicelular'],
    ['salmonela', 'Bacteria de la salmonelosis', '', 'moneras', 'unicelular'],
    ['cianobacteria', 'Cianobacteria', '', 'moneras', null],
    ['ameba', 'Ameba', '', 'protoctistas', 'unicelular'],
    ['paramecio', 'Paramecio', '', 'protoctistas', 'unicelular'],
    ['plasmodio', 'Plasmodio de la malaria', '', 'protoctistas', 'unicelular'],
    ['laminaria', 'Alga laminaria', '', 'protoctistas', 'pluricelular'],
    ['champinon', 'Champiñón', '', 'hongos', 'pluricelular'],
    ['moho', 'Moho del pan', '', 'hongos', 'pluricelular'],
    ['levadura', 'Levadura de panadería', '', 'hongos', 'unicelular'],
    ['helecho', 'Helecho', '', 'plantas', 'pluricelular'],
    ['musgo', 'Musgo', '', 'plantas', 'pluricelular'],
    ['pino', 'Pino', '', 'plantas', 'pluricelular'],
    ['trigo', 'Trigo', '', 'plantas', 'pluricelular'],
    ['rosal', 'Rosal', '', 'plantas', 'pluricelular'],
    ['esponja', 'Esponja de mar', '', 'animales', 'pluricelular'],
    ['coral', 'Coral', '', 'animales', 'pluricelular'],
    ['medusa', 'Medusa', '', 'animales', 'pluricelular'],
    ['lombriz', 'Lombriz de tierra', '', 'animales', 'pluricelular'],
    ['aguila', 'Águila real', '', 'animales', 'pluricelular'],
  ],
  doradas: [
    ['cianobacteria', 'reino', 'Hace la fotosíntesis, pero no tiene núcleo: es una bacteria'],
    ['laminaria', 'reino', 'Parece una planta, pero no tiene raíz, tallo ni hojas'],
    ['levadura', 'reino', 'Es una sola célula, pero es un hongo'],
    ['esponja', 'reino', 'No se mueve y parece una planta, pero es un animal'],
    ['coral', 'reino', 'Parece una roca, pero está formado por animales'],
    ['levadura', 'celulas', 'Es un hongo, pero cada levadura es una sola célula'],
    ['laminaria', 'celulas', 'Es un protoctista, pero tiene muchísimas células'],
    ['moho', 'celulas', 'Parece polvo, pero son filamentos de muchas células'],
    ['plasmodio', 'celulas', 'Causa una enfermedad grave, pero es una sola célula'],
  ],
});

const ROCAS = coleccion({
  id: 'e12-rocas', tramo: 'e12', nombre: 'Rocas y minerales', ejemplo: '🪨💎',
  criterios: [
    criterio('tipo', 'Tipo de roca', '¡Ahora, por su tipo de roca!', [
      caja('magmatica', 'Magmática', '🌋', 'Se forma al enfriarse y solidificarse el magma'),
      caja('metamorfica', 'Metamórfica', '🔥', 'Otra roca transformada por la presión y la temperatura'),
      caja('sedimentaria', 'Sedimentaria', '🏜️', 'Se forma con sedimentos que se acumulan y se compactan'),
    ]),
    criterio('mineral', '¿Mineral o roca?', '¡Ahora, si es mineral o roca!', [
      caja('mineral', 'Mineral', '💎', 'Sustancia natural sólida con una composición química definida'),
      caja('roca', 'Roca', '🪨', 'Material natural que forma la corteza: suele tener uno o varios minerales'),
    ]),
  ],
  ejemplares: [
    ['granito', 'Granito', '', 'magmatica', 'roca'],
    ['basalto', 'Basalto', '', 'magmatica', 'roca'],
    ['pomez', 'Piedra pómez', '', 'magmatica', 'roca'],
    ['obsidiana', 'Obsidiana', '', 'magmatica', 'roca'],
    ['marmol', 'Mármol', '', 'metamorfica', 'roca'],
    ['pizarra', 'Pizarra', '', 'metamorfica', 'roca'],
    ['cuarcita', 'Cuarcita', '', 'metamorfica', 'roca'],
    ['gneis', 'Gneis', '', 'metamorfica', 'roca'],
    ['caliza', 'Caliza', '', 'sedimentaria', 'roca'],
    ['arenisca', 'Arenisca', '', 'sedimentaria', 'roca'],
    ['carbon', 'Carbón', '', 'sedimentaria', 'roca'],
    ['arcilla', 'Arcilla', '', 'sedimentaria', 'roca'],
    ['cuarzo', 'Cuarzo', '', null, 'mineral'],
    ['calcita', 'Calcita', '', null, 'mineral'],
    ['halita', 'Halita', '', null, 'mineral'],
    ['pirita', 'Pirita', '', null, 'mineral'],
    ['feldespato', 'Feldespato', '', null, 'mineral'],
    ['mica', 'Mica', '', null, 'mineral'],
    ['diamante', 'Diamante', '', null, 'mineral'],
    ['magnetita', 'Magnetita', '', null, 'mineral'],
  ],
  doradas: [
    ['pomez', 'tipo', 'Flota en el agua, pero es una roca volcánica'],
    ['obsidiana', 'tipo', 'Parece vidrio, pero es lava enfriada muy deprisa'],
    ['carbon', 'tipo', 'Viene de restos de plantas enterrados: es sedimentaria'],
    ['marmol', 'tipo', 'Es caliza transformada por el calor y la presión'],
    ['granito', 'mineral', 'Tiene granos de cuarzo, feldespato y mica: es una roca'],
    ['halita', 'mineral', 'Es la sal de cocina, y es un mineral'],
    ['diamante', 'mineral', 'Es una piedra preciosa, pero es un mineral: carbono puro'],
    ['carbon', 'mineral', 'No forma cristales, pero es una roca'],
    ['obsidiana', 'mineral', 'Es vidrio volcánico, sin cristales de minerales, pero es una roca'],
  ],
});

const MATERIA = coleccion({
  id: 'e12-materia', tramo: 'e12', nombre: 'Sustancias puras y mezclas', ejemplo: '🧪🥗',
  criterios: [
    criterio('tipo', 'Sustancia o mezcla', '¡Ahora, si es sustancia o mezcla!', [
      caja('pura', 'Sustancia pura', '⚗️', 'Un solo componente, con propiedades fijas'),
      caja('homogenea', 'Mezcla homogénea', '🧃', 'Varios componentes que no se distinguen a simple vista'),
      caja('heterogenea', 'Mezcla heterogénea', '🥗', 'Varios componentes que se distinguen a simple vista'),
    ]),
  ],
  ejemplares: [
    ['agua-destilada', 'Agua destilada', '', 'pura'],
    ['oro', 'Oro', '', 'pura'],
    ['oxigeno', 'Oxígeno', '', 'pura'],
    ['sal', 'Sal común (cloruro de sodio)', '', 'pura'],
    ['azucar', 'Azúcar (sacarosa)', '', 'pura'],
    ['hierro', 'Hierro', '', 'pura'],
    ['co2', 'Dióxido de carbono', '', 'pura'],
    ['agua-mar', 'Agua de mar', '', 'homogenea'],
    ['bronce', 'Bronce', '', 'homogenea'],
    ['aire', 'Aire', '', 'homogenea'],
    ['vinagre', 'Vinagre', '', 'homogenea'],
    ['acero', 'Acero', '', 'homogenea'],
    ['gasolina', 'Gasolina', '', 'homogenea'],
    ['agua-azucar', 'Agua con azúcar disuelto', '', 'homogenea'],
    ['granito', 'Granito', '', 'heterogenea'],
    ['agua-aceite', 'Agua con aceite', '', 'heterogenea'],
    ['arena-playa', 'Arena de playa', '', 'heterogenea'],
    ['ensalada', 'Ensalada', '', 'heterogenea'],
    ['hormigon', 'Hormigón', '', 'heterogenea'],
    ['sopa', 'Sopa de fideos', '', 'heterogenea'],
  ],
  doradas: [
    ['sal', 'tipo', 'Es un compuesto de dos elementos, pero una sola sustancia'],
    ['agua-mar', 'tipo', 'Parece agua sola, pero lleva sales disueltas'],
    ['bronce', 'tipo', 'Parece un metal puro, pero es cobre mezclado con estaño'],
    ['aire', 'tipo', 'No se ve, pero es una mezcla de gases'],
    ['granito', 'tipo', 'Se ven sus granos de colores: es una mezcla heterogénea'],
  ],
});

const ARTE = coleccion({
  id: 'e12-arte', tramo: 'e12', nombre: 'Arte medieval: románico o gótico', ejemplo: '⛪🏰',
  criterios: [
    criterio('estilo', 'Estilo', '¡Ahora, por su estilo!', [
      caja('romanico', 'Románico', '⌒', 'Siglos XI y XII: muros gruesos, poca luz, arco de medio punto'),
      caja('gotico', 'Gótico', '⋀', 'Siglos XIII a XV: muros finos, mucha luz, arco apuntado'),
    ]),
  ],
  ejemplares: [
    ['medio-punto', 'Arco de medio punto', '', 'romanico'],
    ['muros-gruesos', 'Muros gruesos', '', 'romanico'],
    ['canon', 'Bóveda de cañón', '', 'romanico'],
    ['ventanas-pequenas', 'Ventanas pequeñas', '', 'romanico'],
    ['interior-oscuro', 'Interior oscuro', '', 'romanico'],
    ['abside', 'Ábside semicircular', '', 'romanico'],
    ['pantocrator', 'Pantocrátor de Taüll', '', 'romanico'],
    ['fromista', 'San Martín de Frómista', '', 'romanico'],
    ['xi-xii', 'Siglos XI y XII', '', 'romanico'],
    ['apuntado', 'Arco apuntado', '', 'gotico'],
    ['cruceria', 'Bóveda de crucería', '', 'gotico'],
    ['arbotantes', 'Arbotantes', '', 'gotico'],
    ['vidrieras', 'Grandes vidrieras de colores', '', 'gotico'],
    ['pinaculos', 'Pináculos', '', 'gotico'],
    ['muros-finos', 'Muros finos y altos', '', 'gotico'],
    ['interior-luminoso', 'Interior luminoso', '', 'gotico'],
    ['burgos', 'Catedral de Burgos', '', 'gotico'],
    ['leon', 'Catedral de León', '', 'gotico'],
    ['toledo', 'Catedral de Toledo', '', 'gotico'],
    ['xiii-xv', 'Siglos XIII al XV', '', 'gotico'],
  ],
  doradas: [
    ['pantocrator', 'estilo', 'Cristo en majestad pintado en el ábside: típico del románico'],
    ['arbotantes', 'estilo', 'Arcos exteriores que llevan el peso de la bóveda hacia fuera'],
    ['leon', 'estilo', 'Tiene más vidriera que muro: es gótica'],
    ['fromista', 'estilo', 'Iglesia del Camino de Santiago: románico muy puro'],
    ['pinaculos', 'estilo', 'Pesan sobre los contrafuertes para que aguanten el empuje'],
  ],
});

export const COLECCIONES_E12: readonly ColeccionBanco[] = [REINOS, ROCAS, MATERIA, ARTE];
