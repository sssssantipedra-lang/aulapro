/**
 * «¡Al cajón!» en valenciano, 1.º y 2.º de ESO (1-12-2026): la redacció de `ejemplares-e12.ts` en valencià estàndard
 * de l'AVL (DNV i GNV), amb la terminologia de Biologia i Geologia, Física i Química i Geografia i Història dels
 * llibres de text valencians. Targetes de sis paraules com a molt. Ho ha de revisar un docent de valencià
 * (docs/REVISAR.md, apartat 8).
 */
import type { TraduccionVa } from './tipos';

export const VA_E12: Readonly<Record<string, TraduccionVa>> = {
  'e12-reinos': {
    nombre: 'Els éssers vius',
    criterios: {
      reino: ['Regne', 'Ara, pel seu regne!', {
        moneras: ['Moneres', 'Una sola cèl·lula sense nucli: els bacteris'],
        protoctistas: ['Protoctists', 'Cèl·lules amb nucli que no són planta, fong ni animal'],
        hongos: ['Fongs', 'No fan la fotosíntesi i s’alimenten de restes o d’altres éssers'],
        plantas: ['Plantes', 'Pluricel·lulars amb teixits que fan la fotosíntesi'],
        animales: ['Animals', 'Pluricel·lulars amb teixits que s’alimenten d’altres éssers vius'],
      }],
      celulas: ['Nombre de cèl·lules', 'Ara, pel seu nombre de cèl·lules!', {
        unicelular: ['Unicel·lular', 'Tot l’ésser viu és una sola cèl·lula'],
        pluricelular: ['Pluricel·lular', 'Està format per moltes cèl·lules'],
      }],
    },
    ejemplares: {
      'bacteria-yogur': 'Bacteri del iogurt', salmonela: 'Bacteri de la salmonel·losi', cianobacteria: 'Cianobacteri',
      ameba: 'Ameba', paramecio: 'Parameci', plasmodio: 'Plasmodi de la malària', laminaria: 'Alga laminària',
      champinon: 'Xampinyó', moho: 'Floridura del pa', levadura: 'Llevat de forner', helecho: 'Falguera',
      musgo: 'Molsa', pino: 'Pi', trigo: 'Blat', rosal: 'Roser', esponja: 'Esponja de mar', coral: 'Corall',
      medusa: 'Medusa', lombriz: 'Cuc de terra', aguila: 'Àguila reial',
    },
    doradas: {
      'cianobacteria|reino': 'Fa la fotosíntesi, però no té nucli: és un bacteri',
      'laminaria|reino': 'Pareix una planta, però no té arrel, tija ni fulles',
      'levadura|reino': 'És una sola cèl·lula, però és un fong',
      'esponja|reino': 'No es mou i pareix una planta, però és un animal',
      'coral|reino': 'Pareix una roca, però està format per animals',
      'levadura|celulas': 'És un fong, però cada llevat és una sola cèl·lula',
      'laminaria|celulas': 'És un protoctist, però té moltíssimes cèl·lules',
      'moho|celulas': 'Pareix pols, però són filaments de moltes cèl·lules',
      'plasmodio|celulas': 'Causa una malaltia greu, però és una sola cèl·lula',
    },
  },

  'e12-rocas': {
    nombre: 'Roques i minerals',
    criterios: {
      tipo: ['Tipus de roca', 'Ara, pel seu tipus de roca!', {
        magmatica: ['Magmàtica', 'Es forma quan el magma es refreda i se solidifica'],
        metamorfica: ['Metamòrfica', 'Una altra roca transformada per la pressió i la temperatura'],
        sedimentaria: ['Sedimentària', 'Es forma amb sediments que s’acumulen i es compacten'],
      }],
      mineral: ['Mineral o roca?', 'Ara, si és mineral o roca!', {
        mineral: ['Mineral', 'Substància natural sòlida amb una composició química definida'],
        roca: ['Roca', 'Material natural que forma l’escorça: sol tindre un o diversos minerals'],
      }],
    },
    ejemplares: {
      granito: 'Granit', basalto: 'Basalt', pomez: 'Pumicita (pedra tosca)', obsidiana: 'Obsidiana', marmol: 'Marbre',
      pizarra: 'Pissarra', cuarcita: 'Quarsita', gneis: 'Gneis', caliza: 'Calcària', arenisca: 'Gres', carbon: 'Carbó',
      arcilla: 'Argila', cuarzo: 'Quars', calcita: 'Calcita', halita: 'Halita', pirita: 'Pirita', feldespato: 'Feldspat',
      mica: 'Mica', diamante: 'Diamant', magnetita: 'Magnetita',
    },
    doradas: {
      'pomez|tipo': 'Sura en l’aigua, però és una roca volcànica',
      'obsidiana|tipo': 'Pareix vidre, però és lava refredada molt de pressa',
      'carbon|tipo': 'Ve de restes de plantes soterrades: és sedimentària',
      'marmol|tipo': 'És calcària transformada per la calor i la pressió',
      'granito|mineral': 'Té grans de quars, feldspat i mica: és una roca',
      'halita|mineral': 'És la sal de cuina, i és un mineral',
      'diamante|mineral': 'És una pedra preciosa, però és un mineral: carboni pur',
      'carbon|mineral': 'No forma cristalls, però és una roca',
      'obsidiana|mineral': 'És vidre volcànic, sense cristalls de minerals, però és una roca',
    },
  },

  'e12-materia': {
    nombre: 'Substàncies pures i mescles',
    criterios: {
      tipo: ['Substància o mescla', 'Ara, si és substància o mescla!', {
        pura: ['Substància pura', 'Un sol component, amb propietats fixes'],
        homogenea: ['Mescla homogènia', 'Diversos components que no es distingixen a simple vista'],
        heterogenea: ['Mescla heterogènia', 'Diversos components que es distingixen a simple vista'],
      }],
    },
    ejemplares: {
      'agua-destilada': 'Aigua destil·lada', oro: 'Or', oxigeno: 'Oxigen', sal: 'Sal comuna (clorur de sodi)',
      azucar: 'Sucre (sacarosa)', hierro: 'Ferro', co2: 'Diòxid de carboni', 'agua-mar': 'Aigua de mar',
      bronce: 'Bronze', aire: 'Aire', vinagre: 'Vinagre', acero: 'Acer', gasolina: 'Gasolina',
      'agua-azucar': 'Aigua amb sucre dissolt', granito: 'Granit', 'agua-aceite': 'Aigua amb oli',
      'arena-playa': 'Arena de platja', ensalada: 'Ensalada', hormigon: 'Formigó', sopa: 'Sopa de fideus',
    },
    doradas: {
      'sal|tipo': 'És un compost de dos elements, però una sola substància',
      'agua-mar|tipo': 'Pareix aigua sola, però porta sals dissoltes',
      'bronce|tipo': 'Pareix un metall pur, però és coure mesclat amb estany',
      'aire|tipo': 'No es veu, però és una mescla de gasos',
      'granito|tipo': 'Es veuen els seus grans de colors: és una mescla heterogènia',
    },
  },

  'e12-arte': {
    nombre: 'Art medieval: romànic o gòtic',
    criterios: {
      estilo: ['Estil', 'Ara, pel seu estil!', {
        romanico: ['Romànic', 'Segles XI i XII: murs gruixuts, poca llum, arc de mig punt'],
        gotico: ['Gòtic', 'Del segle XIII al XV: murs prims, molta llum, arc apuntat'],
      }],
    },
    ejemplares: {
      'medio-punto': 'Arc de mig punt', 'muros-gruesos': 'Murs gruixuts', canon: 'Volta de canó',
      'ventanas-pequenas': 'Finestres xicotetes', 'interior-oscuro': 'Interior fosc', abside: 'Absis semicircular',
      pantocrator: 'Pantocràtor de Taüll', fromista: 'Sant Martí de Frómista', 'xi-xii': 'Segles XI i XII',
      apuntado: 'Arc apuntat', cruceria: 'Volta de creueria', arbotantes: 'Arcbotants',
      vidrieras: 'Grans vidrieres de colors', pinaculos: 'Pinacles', 'muros-finos': 'Murs prims i alts',
      'interior-luminoso': 'Interior lluminós', burgos: 'Catedral de Burgos', leon: 'Catedral de Lleó',
      toledo: 'Catedral de Toledo', 'xiii-xv': 'Del segle XIII al XV',
    },
    doradas: {
      'pantocrator|estilo': 'Crist en majestat pintat en l’absis: típic del romànic',
      'arbotantes|estilo': 'Arcs exteriors que porten el pes de la volta cap a fora',
      'leon|estilo': 'Té més vidriera que mur: és gòtica',
      'fromista|estilo': 'Església del Camí de Sant Jaume: romànic molt pur',
      'pinaculos|estilo': 'Pesen sobre els contraforts perquè aguanten l’empenta',
    },
  },
};
