/**
 * «¡Al cajón!» en valenciano, 3.º y 4.º de Primaria (1-12-2026): la redacció de `ejemplares-p34.ts` en valencià
 * estàndard de l'AVL (DNV i GNV), amb la terminologia de Ciències de la Naturalesa i Ciències Socials dels llibres de
 * text de la Comunitat Valenciana. Ho ha de revisar un docent de valencià (docs/REVISAR.md, apartat 8).
 */
import type { TraduccionVa } from './tipos';

export const VA_P34: Readonly<Record<string, TraduccionVa>> = {
  'p34-vertebrados': {
    nombre: 'Vertebrats',
    criterios: {
      grupo: ['Grup', 'Ara, pel seu grup!', {
        mamifero: ['Mamífer', 'Les seues cries mamen la llet de la mare'],
        ave: ['Au', 'Té plomes i bec, i pon ous'],
        reptil: ['Rèptil', 'Té la pell amb escates i respira per pulmons'],
        pez: ['Peix', 'Viu en l’aigua, té aletes i respira per brànquies'],
        anfibio: ['Amfibi', 'Té la pell fina i humida; de larva viu en l’aigua'],
      }],
      nace: ['Com naix', 'Ara, per com naixen!', {
        oviparo: ['Ovípar', 'Naix d’un ou que pon la mare'],
        viviparo: ['Vivípar', 'Es forma dins de la mare i naix d’ella'],
      }],
    },
    // «Mussol» per al búho (1-12-2026, revisió): és el nom genèric de l'au rapinyaire nocturna en els llibres valencians
    // de Primària, i amb qualsevol espècie va a les mateixes caixes (au, ovípar, vertebrat, carnívor). En dibujos.ts
    // continua dubtosa perquè allí la paraula és la resposta d'un joc de paraules.
    ejemplares: {
      perro: 'Gos', caballo: 'Cavall', conejo: 'Conill', delfin: 'Dofí', ballena: 'Balena', murcielago: 'Ratpenat',
      buho: 'Mussol', gallina: 'Gallina', pato: 'Ànec', pinguino: 'Pingüí', loro: 'Lloro', cocodrilo: 'Cocodril',
      tortuga: 'Tortuga', lagarto: 'Llangardaix', serpiente: 'Serp', tiburon: 'Tauró', 'pez-payaso': 'Peix pallasso',
      'pez-globo': 'Peix globus', 'caballito-de-mar': 'Cavallet de mar', rana: 'Granota', salamandra: 'Salamandra',
      triton: 'Tritó',
    },
    doradas: {
      'murcielago|grupo': 'Vola, però té pèl i dona de mamar a les seues cries',
      'pinguino|grupo': 'No vola, però té plomes i bec',
      'ballena|grupo': 'Viu en la mar, però respira aire i dona de mamar',
      'tiburon|grupo': 'És enorme i té moltes dents, però respira per brànquies',
      'caballito-de-mar|grupo': 'No pareix un peix, però té aletes i brànquies',
      'tortuga|grupo': 'Té closca, però també escates: és un rèptil',
      'ballena|nace': 'Viu en la mar com els peixos, però naix de la mare',
      'murcielago|nace': 'Vola com un ocell, però no pon ous',
      'pinguino|nace': 'No vola i neda molt bé, però pon ous',
    },
  },

  'p34-animales': {
    nombre: 'Animals',
    criterios: {
      esqueleto: ['Té esquelet per dins?', 'Ara, pel seu esquelet!', {
        vertebrado: ['Vertebrat', 'Té un esquelet d’ossos per dins, amb columna vertebral'],
        invertebrado: ['Invertebrat', 'No té ossos ni columna vertebral'],
      }],
      come: ['Què menja', 'Ara, pel que mengen!', {
        herbivoro: ['Herbívor', 'S’alimenta de plantes'],
        carnivoro: ['Carnívor', 'S’alimenta d’altres animals'],
        omnivoro: ['Omnívor', 'Menja plantes i també animals'],
      }],
    },
    ejemplares: {
      vaca: 'Vaca', jirafa: 'Girafa', elefante: 'Elefant', leon: 'Lleó', tiburon: 'Tauró', buho: 'Mussol',
      serpiente: 'Serp', oso: 'Ós', cerdo: 'Porc', gallina: 'Gallina', caracol: 'Caragol', saltamontes: 'Saltamartí',
      oruga: 'Eruga', mariposa: 'Papallona', abeja: 'Abella', arana: 'Aranya', mariquita: 'Marieta', pulpo: 'Pop',
      hormiga: 'Formiga', cangrejo: 'Cranc',
    },
    doradas: {
      'pulpo|esqueleto': 'És gran i molt llest, però no té cap os',
      'cangrejo|esqueleto': 'Té una closca dura per fora, però no té ossos',
      'serpiente|esqueleto': 'No té potes, però té columna vertebral i costelles',
      'caracol|esqueleto': 'La seua closca és dura, però per dins no té ossos',
      'mariquita|come': 'És xicoteta i bonica, però es menja els pugons',
      'arana|come': 'Atrapa insectes en la seua teranyina per a menjar-se’ls',
      'gallina|come': 'Menja gra, però també cucs i insectes',
      'abeja|come': 'S’alimenta del nèctar i del pol·len de les flors',
    },
  },

  'p34-materia': {
    nombre: 'Estats de la matèria',
    criterios: {
      estado: ['Estat', 'Ara, pel seu estat!', {
        solido: ['Sòlid', 'Té forma pròpia: no es vessa'],
        liquido: ['Líquid', 'Es vessa i pren la forma del recipient'],
        gas: ['Gas', 'No té forma ni volum fixos: ocupa tot l’espai'],
      }],
    },
    ejemplares: {
      piedra: 'Pedra', hielo: 'Gel', madera: 'Fusta', lapices: 'Llapis', monedas: 'Monedes', arena: 'Arena', sal: 'Sal',
      nieve: 'Neu', agua: 'Aigua', zumo: 'Suc de taronja', leche: 'Llet', aceite: 'Oli', miel: 'Mel', lluvia: 'Pluja',
      vinagre: 'Vinagre', 'aire-globo': 'Aire d’un globus', vapor: 'Vapor d’aigua', burbujas: 'Bombolles d’un refresc',
      oxigeno: 'Oxigen que respirem', 'aire-rueda': 'Aire d’una roda de bici',
    },
    doradas: {
      'hielo|estado': 'És aigua, però gelada: té forma pròpia',
      'arena|estado': 'Es vessa, però cada gra és un sòlid',
      'sal|estado': 'Cau com un líquid, però cada gra és sòlid',
      'miel|estado': 'És espessa i lenta, però pren la forma del pot',
      'burbujas|estado': 'Estan dins d’un líquid, però són gas',
    },
  },

  'p34-sectores': {
    nombre: 'Els treballs i els sectors',
    criterios: {
      sector: ['Sector', 'Ara, pel seu sector!', {
        primario: ['Primari', 'Obté el que dona la natura: camp, mar, bosc o mina'],
        secundario: ['Secundari', 'Transforma matèries primeres en fàbriques o construïx'],
        terciario: ['Terciari', 'Oferix serveis a les persones'],
      }],
    },
    ejemplares: {
      agricultor: 'Llaurador', pescador: 'Pescador', ganadera: 'Ramadera', minero: 'Miner', lenadora: 'Llenyatera',
      apicultor: 'Apicultor', albanil: 'Paleta', obrera: 'Obrera d’una fàbrica de cotxes',
      carpintero: 'Fuster que fa mobles', costurera: 'Cosidora d’un taller de roba', medica: 'Metgessa',
      cartero: 'Carter', docente: 'Docent', policia: 'Policia', bombero: 'Bomber', veterinaria: 'Veterinària',
      cocinero: 'Cuiner d’un restaurant', piloto: 'Pilot d’avió', dependienta: 'Dependenta d’una botiga',
      conductor: 'Conductora d’autobús',
    },
    doradas: {
      'minero|sector': 'Trau de la terra el que dona la natura: sector primari',
      'albanil|sector': 'No treballa en una fàbrica, però construïx: sector secundari',
      'cocinero|sector': 'Prepara menjar, però dona un servei als clients',
      'apicultor|sector': 'Cuida abelles per a obtindre mel: sector primari',
    },
  },
};
