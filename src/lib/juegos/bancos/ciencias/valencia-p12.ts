/**
 * «¡Al cajón!» en valenciano, 1.º y 2.º de Primaria (1-12-2026): la redacción de `ejemplares-p12.ts` en valenciano
 * estàndard de l'AVL (DNV i GNV), el registre dels llibres de text de la Comunitat Valenciana. Els noms dels dibuixos
 * del catàleg són els de `lib/juegos/dibujos.ts`. Ho ha de revisar un docent de valencià (docs/REVISAR.md, apartat 8).
 */
import type { TraduccionVa } from './tipos';

export const VA_P12: Readonly<Record<string, TraduccionVa>> = {
  'p12-animales': {
    nombre: 'Animals',
    criterios: {
      come: ['Què menja', 'Ara, pel que mengen!', {
        plantas: ['Plantes', 'Menja herba, fulles o fruits'],
        carne: ['Altres animals', 'Menja altres animals'],
        todo: ['De tot', 'Menja plantes i també animals'],
      }],
      nace: ['Com naix', 'Ara, per com naixen!', {
        huevo: ['D’un ou', 'La mare pon ous i la cria ix de l’ou'],
        barriga: ['De la panxa de la mare', 'La cria creix dins de la mare i naix d’ella'],
      }],
    },
    ejemplares: {
      vaca: 'Vaca', caballo: 'Cavall', conejo: 'Conill', gallina: 'Gallina', pato: 'Ànec', serpiente: 'Serp',
      cocodrilo: 'Cocodril', rana: 'Granota', leon: 'Lleó', oso: 'Ós', cerdo: 'Porc', delfin: 'Dofí',
    },
    doradas: {
      'rana|come': 'Menja insectes, i els insectes són animals',
      'gallina|come': 'Menja gra i també cucs i insectes',
      'delfin|come': 'Menja peixos, i els peixos són animals',
      'delfin|nace': 'Viu en l’aigua, però naix de la panxa de la mare, com tu',
      'serpiente|nace': 'No té potes ni plomes, però naix d’un ou',
      'cocodrilo|nace': 'És molt gran, però naix d’un ou',
    },
  },

  'p12-seres': {
    nombre: 'Éssers vius i coses',
    criterios: {
      vivo: ['Viu o no viu?', 'Ara, si està viu!', {
        vivo: ['Ésser viu', 'Naix, creix, s’alimenta i es reproduïx'],
        novivo: ['No viu', 'No naix, no creix i no s’alimenta'],
      }],
      origen: ['Natural o fet per persones?', 'Ara, per qui l’ha fet!', {
        natural: ['De la natura', 'Està en la natura: ningú no l’ha fabricat'],
        fabricado: ['Fet per persones', 'L’han fabricat les persones'],
      }],
    },
    ejemplares: {
      arbol: 'Arbre', flor: 'Flor', seta: 'Bolet', perro: 'Gos', mariposa: 'Papallona', sol: 'Sol', rio: 'Riu',
      nube: 'Núvol', reloj: 'Rellotge', coche: 'Cotxe', robot: 'Robot', peluche: 'Ninot de peluix',
    },
    doradas: {
      'seta|vivo': 'Naix, creix i es reproduïx, encara que no es moga',
      'sol|vivo': 'Dona llum i calor, però no s’alimenta ni es reproduïx',
      'robot|vivo': 'Es mou, però no naix, no creix ni s’alimenta',
      'arbol|vivo': 'No es mou del seu lloc, però naix, creix i es reproduïx',
      'peluche|origen': 'Pareix un animal, però l’han fabricat les persones',
      'robot|origen': 'Pareix que pensa, però l’han fabricat les persones',
      'nube|origen': 'Ningú no el fabrica: es forma amb l’aigua que puja al cel',
    },
  },

  'p12-cuerpo': {
    nombre: 'El cos',
    criterios: {
      donde: ['On està?', 'Ara, per on està!', {
        cabeza: ['Cap', 'Està en el cap'],
        tronco: ['Tronc', 'Està en el tronc: el pit i la panxa'],
        extremidades: ['Extremitats', 'Està en els braços o en les cames'],
      }],
      cuantos: ['Quants en tenim?', 'Ara, per quants en tenim!', {
        uno: ['Un', 'En tenim només un'],
        dos: ['Dos', 'En tenim dos: un a cada costat'],
      }],
    },
    ejemplares: {
      ojo: 'Ull', oreja: 'Orella', nariz: 'Nas', boca: 'Boca', dientes: 'Dents', cerebro: 'Cervell', corazon: 'Cor',
      pulmones: 'Pulmons', estomago: 'Estómac', mano: 'Mà', pies: 'Peus', brazo: 'Braç',
    },
    doradas: {
      'cerebro|donde': 'Està dins del cap, protegit pel crani',
      'corazon|donde': 'Està dins del pit, en el tronc',
      'pulmones|donde': 'Estan dins del pit, als costats del cor',
      'estomago|donde': 'Està dins de la panxa, en el tronc',
      'pulmones|cuantos': 'En tenim dos: un a cada costat del pit',
      'nariz|cuantos': 'Té dos forats, però és un sol nas',
      'corazon|cuantos': 'En tenim només un, en el pit',
    },
  },

  'p12-alimentos': {
    nombre: 'Els aliments',
    criterios: {
      origen: ['D’on ve?', 'Ara, d’on ve!', {
        planta: ['D’una planta', 'Ix d’una planta: fruit, fulla, tija, flor, arrel o llavor'],
        animal: ['D’un animal', 'Ens el dona un animal'],
      }],
      cuando: ['Cada dia o de tant en tant?', 'Ara, per quan el prenem!', {
        diario: ['Cada dia', 'És sa: el podem prendre tots els dies'],
        aveces: ['De tant en tant', 'Té molt de sucre, sal o greix: només a vegades'],
      }],
    },
    ejemplares: {
      manzana: 'Poma', platano: 'Plàtan', brocoli: 'Bròquil', zanahoria: 'Safanòria', patata: 'Creïlla', pan: 'Pa',
      'patatas-fritas': 'Creïlles fregides', huevo: 'Ou', queso: 'Formatge', pescado: 'Peix', leche: 'Llet', miel: 'Mel',
      agua: 'Aigua', helado: 'Gelat', tarta: 'Pastís', caramelos: 'Caramels',
    },
    doradas: {
      'pan|origen': 'Es fa amb farina, i la farina ix del blat',
      'queso|origen': 'Es fa amb llet de vaca, de cabra o d’ovella',
      'miel|origen': 'La fabriquen les abelles amb el nèctar de les flors',
      'patata|origen': 'És una tija gruixuda que creix davall de terra',
      'patatas-fritas|cuando': 'Ixen d’una planta, però porten molt d’oli i de sal',
      'miel|cuando': 'És natural, però té molt de sucre',
      'agua|cuando': 'La necessitem tots els dies per a viure',
    },
  },
};
