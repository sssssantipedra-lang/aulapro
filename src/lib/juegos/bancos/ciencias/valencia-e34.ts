/**
 * «¡Al cajón!» en valenciano, 3.º y 4.º de ESO (1-12-2026): la redacció de `ejemplares-e34.ts` en valencià estàndard
 * de l'AVL (DNV i GNV), amb la terminologia de Física i Química i de Biologia i Geologia dels llibres de text
 * valencians. Targetes de sis paraules com a molt. Ho ha de revisar un docent de valencià (docs/REVISAR.md, apartat 8).
 */
import type { TraduccionVa } from './tipos';

export const VA_E34: Readonly<Record<string, TraduccionVa>> = {
  'e34-enlace': {
    nombre: 'Enllaç químic',
    criterios: {
      enlace: ['Tipus d’enllaç', 'Ara, pel seu enllaç!', {
        ionico: ['Iònic', 'Un metall cedix electrons a un no-metall: es formen ions'],
        covalente: ['Covalent', 'Àtoms de no-metalls que compartixen electrons'],
        metalico: ['Metàl·lic', 'Àtoms d’un metall amb un núvol d’electrons lliures'],
      }],
      estado: ['Estat a 25 °C', 'Ara, pel seu estat a 25 °C!', {
        solido: ['Sòlid', 'A 25 °C té forma i volum propis'],
        liquido: ['Líquid', 'A 25 °C té volum fix, però no forma pròpia'],
        gas: ['Gas', 'A 25 °C ocupa tot el recipient'],
      }],
    },
    ejemplares: {
      nacl: 'NaCl (clorur de sodi)', mgo: 'MgO (òxid de magnesi)', kbr: 'KBr (bromur de potassi)',
      caf2: 'CaF₂ (fluorur de calci)', cao: 'CaO (òxid de calci)', h2o: 'H₂O (aigua)', co2: 'CO₂ (diòxid de carboni)',
      ch4: 'CH₄ (metà)', nh3: 'NH₃ (amoníac)', o2: 'O₂ (oxigen)', cl2: 'Cl₂ (clor)', br2: 'Br₂ (brom)', i2: 'I₂ (iode)',
      diamante: 'Diamant (carboni)', cuarzo: 'Quars (SiO₂)', cu: 'Cu (coure)', fe: 'Fe (ferro)', al: 'Al (alumini)',
      au: 'Au (or)', hg: 'Hg (mercuri)',
    },
    doradas: {
      'diamante|enlace': 'Només carboni, unit en una xarxa covalent gegant',
      'cuarzo|enlace': 'No forma molècules: és una xarxa covalent de silici i oxigen',
      'hg|enlace': 'És líquid, però els seus àtoms estan units per enllaç metàl·lic',
      'h2o|enlace': 'L’hidrogen i l’oxigen són no-metalls: compartixen electrons',
      'hg|estado': 'És un metall, però és líquid a temperatura ambient',
      'br2|estado': 'És un no-metall líquid a temperatura ambient',
      'i2|estado': 'És molecular, com el clor, però sòlid a temperatura ambient',
      'h2o|estado': 'És una molècula xicoteta, però els ponts d’hidrogen la fan líquida',
    },
  },

  'e34-ecosistema': {
    nombre: 'L’ecosistema i la cèl·lula',
    criterios: {
      nivel: ['Nivell tròfic', 'Ara, pel seu nivell tròfic!', {
        productor: ['Productor', 'Fabrica la seua matèria orgànica amb la llum: fotosíntesi'],
        consumidor: ['Consumidor', 'S’alimenta d’altres éssers vius'],
        descomponedor: ['Descomponedor', 'Transforma les restes d’éssers vius en matèria mineral'],
      }],
      celula: ['Tipus de cèl·lula', 'Ara, pel seu tipus de cèl·lula!', {
        procariota: ['Procariota', 'Cèl·lula sense nucli: els bacteris'],
        animal: ['Eucariota animal', 'Amb nucli, sense paret cel·lular ni cloroplasts'],
        vegetal: ['Eucariota vegetal', 'Amb nucli, paret de cel·lulosa i cloroplasts'],
        hongo: ['Eucariota de fong', 'Amb nucli, paret de quitina i sense cloroplasts'],
      }],
    },
    ejemplares: {
      encina: 'Carrasca', hierba: 'Herba d’un prat', musgo: 'Molsa', girasol: 'Gira-sol', pino: 'Pi',
      dionea: 'Planta carnívora (dionea)', cianobacteria: 'Cianobacteri', fitoplancton: 'Fitoplàncton',
      conejo: 'Conill', saltamontes: 'Saltamartí', zorro: 'Rabosa', aguila: 'Àguila', lince: 'Linx ibèric',
      tiburon: 'Tauró blanc', garrapata: 'Paparra', seta: 'Bolet', moho: 'Floridura', 'bacteria-suelo': 'Bacteris del sòl',
      levadura: 'Llevat', ecoli: 'Bacteri Escherichia coli',
    },
    doradas: {
      'dionea|nivel': 'Atrapa insectes, però fa la fotosíntesi: és productora',
      'cianobacteria|nivel': 'És un bacteri, però fa la fotosíntesi',
      'garrapata|nivel': 'És un paràsit que s’alimenta de sang: consumidor',
      'fitoplancton|nivel': 'Algues microscòpiques que fan la fotosíntesi en l’aigua',
      'seta|nivel': 'Pareix una planta, però no fa la fotosíntesi: descompon restes',
      'cianobacteria|celula': 'Fa la fotosíntesi, però no té nucli',
      'levadura|celula': 'És una sola cèl·lula, però amb nucli: un fong',
      'seta|celula': 'Pareix una planta, però les seues cèl·lules no tenen cloroplasts',
    },
  },

  'e34-magnitudes': {
    nombre: 'Magnituds escalars i vectorials',
    criterios: {
      tipo: ['Tipus de magnitud', 'Ara, pel seu tipus!', {
        escalar: ['Escalar', 'Queda definida amb un nombre i la seua unitat'],
        vectorial: ['Vectorial', 'Necessita mòdul, direcció i sentit'],
      }],
    },
    ejemplares: {
      masa: 'Massa', temperatura: 'Temperatura', energia: 'Energia', tiempo: 'Temps', volumen: 'Volum',
      densidad: 'Densitat', distancia: 'Distància recorreguda', trabajo: 'Treball', presion: 'Pressió',
      potencia: 'Potència', rapidez: 'Rapidesa', velocidad: 'Velocitat', fuerza: 'Força', peso: 'Pes',
      aceleracion: 'Acceleració', desplazamiento: 'Desplaçament', momento: 'Quantitat de moviment',
      rozamiento: 'Força de fregament', campo: 'Camp gravitatori', tension: 'Tensió d’una corda',
    },
    doradas: {
      'peso|tipo': 'És una força: apunta cap al centre de la Terra',
      'desplazamiento|tipo': 'La distància és escalar; el desplaçament té direcció',
      'trabajo|tipo': 'Ix d’una força i un desplaçament, però és escalar',
      'presion|tipo': 'Depén d’una força, però és un nombre amb la seua unitat',
      'rapidez|tipo': 'Diu com de pressa, però no cap a on: és escalar',
    },
  },

  'e34-placas': {
    nombre: 'Límits de plaques',
    criterios: {
      limite: ['Tipus de límit', 'Ara, pel seu límit!', {
        divergente: ['Divergent', 'Les plaques se separen i es crea litosfera nova'],
        convergente: ['Convergent', 'Les plaques xoquen: subducció o col·lisió'],
        transformante: ['Transformant', 'Les plaques llisquen l’una al costat de l’altra'],
      }],
    },
    ejemplares: {
      'dorsal-atlantica': 'Dorsal mesoatlàntica', islandia: 'Islàndia', rift: 'Rift de l’Àfrica oriental',
      'mar-rojo': 'Mar Roja', 'dorsal-pacifico': 'Dorsal del Pacífic oriental', andes: 'Serralada dels Andes',
      himalaya: 'Himàlaia', japon: 'Arxipèlag del Japó', marianas: 'Fossa de les Marianes', alpes: 'Alps',
      pirineos: 'Pirineus', aleutianas: 'Illes Aleutianes', 'peru-chile': 'Fossa del Perú-Xile',
      indonesia: 'Volcans d’Indonèsia', cascadas: 'Serralada de les Cascades', 'san-andres': 'Falla de Sant Andreu',
      anatolia: 'Falla d’Anatòlia del Nord', alpina: 'Falla Alpina de Nova Zelanda', 'mar-muerto': 'Falla de la mar Morta',
      'fallas-dorsal': 'Falles que tallen una dorsal',
    },
    doradas: {
      'islandia|limite': 'Està damunt de la dorsal: les plaques se separen',
      'mar-rojo|limite': 'Àfrica i Aràbia se separen: un oceà que naix',
      'pirineos|limite': 'Es van formar quan la placa ibèrica va xocar amb Europa',
      'himalaya|limite': 'Xoc de dos continents: l’Índia contra Àsia',
      'fallas-dorsal|limite': 'Tallen la dorsal, i allí les plaques llisquen',
    },
  },
};
