/**
 * «¡Al cajón!» en valenciano, 5.º y 6.º de Primaria (1-12-2026): la redacció de `ejemplares-p56.ts` en valencià
 * estàndard de l'AVL (DNV i GNV), amb la terminologia dels llibres de text valencians. Els rius conserven el nom que
 * tenen en valencià (l'Ebre, el Xúquer, el Túria) i, els que no en tenen, el seu. Ho ha de revisar un docent de
 * valencià (docs/REVISAR.md, apartat 8).
 */
import type { TraduccionVa } from './tipos';

export const VA_P56: Readonly<Record<string, TraduccionVa>> = {
  'p56-invertebrados': {
    nombre: 'Invertebrats',
    criterios: {
      artropodo: ['Grup d’artròpodes', 'Ara, pel seu grup d’artròpodes!', {
        insecto: ['Insecte', 'Sis potes i el cos en cap, tòrax i abdomen'],
        aracnido: ['Aràcnid', 'Huit potes i sense antenes'],
        crustaceo: ['Crustaci', 'Closca dura i dos parells d’antenes'],
        miriapodo: ['Miriàpode', 'Cos llarg d’anells amb moltíssimes potes'],
      }],
      grupo: ['Quin invertebrat és', 'Ara, pel seu grup d’invertebrats!', {
        artropodo: ['Artròpode', 'Potes articulades i un esquelet dur per fora'],
        molusco: ['Mol·lusc', 'Cos tou, moltes vegades protegit per una conquilla'],
        anelido: ['Anèl·lid', 'Cuc de cos tou format per anells'],
        equinodermo: ['Equinoderm', 'Viu en la mar i té la pell amb punxes o plaques'],
        cnidario: ['Cnidari', 'Cos tou amb tentacles que piquen'],
      }],
    },
    ejemplares: {
      abeja: 'Abella', mariposa: 'Papallona', hormiga: 'Formiga', mariquita: 'Marieta', saltamontes: 'Saltamartí',
      'gusano-seda': 'Cuc de seda', arana: 'Aranya', escorpion: 'Alacrà', garrapata: 'Paparra', cangrejo: 'Cranc',
      gamba: 'Gamba', cochinilla: 'Porquet de Sant Antoni', ciempies: 'Centpeus', milpies: 'Milpeus',
      escolopendra: 'Escolopendra', caracol: 'Caragol', babosa: 'Llimac', pulpo: 'Pop', almeja: 'Cloïssa',
      lombriz: 'Cuc de terra', sanguijuela: 'Sangonera', 'lombriz-mar': 'Cuc de mar', 'estrella-mar': 'Estrella de mar',
      'erizo-mar': 'Eriçó de mar', 'pepino-mar': 'Cogombre de mar', medusa: 'Medusa', coral: 'Corall',
      anemona: 'Anemone de mar',
    },
    doradas: {
      'arana|artropodo': 'Té huit potes: no és un insecte',
      'escorpion|artropodo': 'Té pinces com un cranc, però huit potes: és un aràcnid',
      'cochinilla|artropodo': 'Viu en terra humida, però és un crustaci, com la gamba',
      'gusano-seda|artropodo': 'Es diu cuc, però és l’eruga de la papallona de la seda',
      'gusano-seda|grupo': 'Es diu cuc, però és un insecte: un artròpode',
      'pulpo|grupo': 'No té conquilla, però és un mol·lusc',
      'babosa|grupo': 'No té conquilla, però és un mol·lusc com el caragol',
      'coral|grupo': 'Pareix una pedra o una planta, però està format per animals',
      'estrella-mar|grupo': 'Es diu estrella, però és un animal amb plaques a la pell',
    },
  },

  'p56-materiales': {
    nombre: 'Materials: el corrent i l’imant',
    criterios: {
      corriente: ['El corrent', 'Ara, pel corrent elèctric!', {
        conductor: ['Conductor', 'Deixa passar el corrent elèctric'],
        aislante: ['Aïllant', 'No deixa passar el corrent elèctric'],
      }],
      iman: ['L’atrau un imant?', 'Ara, amb l’imant!', {
        si: ['L’atrau l’imant', 'Porta ferro, níquel o cobalt: l’imant l’atrau'],
        no: ['No l’atrau', 'L’imant no l’atrau'],
      }],
    },
    ejemplares: {
      'cable-cobre': 'Cable de coure', 'papel-aluminio': 'Paper d’alumini', 'lata-refresco': 'Llanda de refresc',
      clavo: 'Clau de ferro', clip: 'Clip d’acer', tornillo: 'Caragol de ferro',
      'lata-conservas': 'Llanda de conserves d’acer', niquel: 'Tros de níquel', 'anillo-oro': 'Anell d’or',
      'mina-lapiz': 'Mina d’un llapis', 'agua-salada': 'Aigua amb sal', goma: 'Goma d’esborrar', madera: 'Fusta seca',
      vidrio: 'Got de vidre', plastico: 'Regle de plàstic', ceramica: 'Plat de ceràmica', papel: 'Paper',
      corcho: 'Tap de suro', lana: 'Llana', aire: 'Aire sec',
    },
    doradas: {
      'mina-lapiz|corriente': 'No és un metall, però el grafit deixa passar el corrent',
      'agua-salada|corriente': 'Amb sal dissolta, l’aigua conduïx el corrent',
      'aire|corriente': 'No es veu, però no deixa passar el corrent: és aïllant',
      'anillo-oro|corriente': 'És un metall: conduïx molt bé el corrent',
      'lata-refresco|iman': 'És metàl·lica, però d’alumini: l’imant no l’atrau',
      'anillo-oro|iman': 'És un metall, però l’imant no l’atrau',
      'lata-conservas|iman': 'És d’acer, que porta ferro: l’imant l’atrau',
      'cable-cobre|iman': 'Conduïx molt bé, però l’imant no atrau el coure',
    },
  },

  'p56-aparatos': {
    nombre: 'Els aparells de la nutrició',
    criterios: {
      aparato: ['Aparell', 'Ara, pel seu aparell!', {
        circulatorio: ['Circulatori', 'Porta la sang per tot el cos'],
        respiratorio: ['Respiratori', 'Pren l’oxigen de l’aire i expulsa el diòxid de carboni'],
        digestivo: ['Digestiu', 'Transforma els aliments en nutrients'],
        excretor: ['Excretor', 'Expulsa els residus de la sang: l’orina i la suor'],
      }],
    },
    ejemplares: {
      corazon: 'Cor', arterias: 'Artèries', venas: 'Venes', capilares: 'Capil·lars', sangre: 'Sang', traquea: 'Tràquea',
      pulmones: 'Pulmons', bronquios: 'Bronquis', alveolos: 'Alvèols', 'fosas-nasales': 'Fosses nasals',
      'glandulas-salivales': 'Glàndules salivals', dientes: 'Dents', esofago: 'Esòfag', estomago: 'Estómac',
      'intestino-delgado': 'Intestí prim', 'intestino-grueso': 'Intestí gros', higado: 'Fetge', rinones: 'Ronyons',
      vejiga: 'Bufeta', ureteres: 'Urèters', uretra: 'Uretra', 'glandulas-sudoriparas': 'Glàndules sudorípares',
    },
    doradas: {
      'higado|aparato': 'El menjar no hi passa, però fabrica la bilis per a digerir',
      'rinones|aparato': 'Filtren la sang i fabriquen l’orina',
      'glandulas-sudoriparas|aparato': 'La suor també expulsa residus: aparell excretor',
      'fosas-nasales|aparato': 'Pel nas entra l’aire: és la porta de l’aparell respiratori',
      'sangre|aparato': 'És líquida, però forma part de l’aparell circulatori',
    },
  },

  'p56-vertientes': {
    nombre: 'Els rius d’Espanya: vessant',
    criterios: {
      vertiente: ['Vessant', 'Ara, per la seua vessant!', {
        cantabrica: ['Cantàbrica', 'Rius curts del nord que desemboquen en el mar Cantàbric'],
        atlantica: ['Atlàntica', 'Desemboquen en l’oceà Atlàntic: solen ser llargs'],
        mediterranea: ['Mediterrània', 'Desemboquen en el mar Mediterrani'],
      }],
    },
    ejemplares: {
      nalon: 'Nalón', nervion: 'Nervión', bidasoa: 'Bidasoa', navia: 'Navia', sella: 'Sella', eo: 'Eo', tajo: 'Tajo',
      duero: 'Duero', guadiana: 'Guadiana', guadalquivir: 'Guadalquivir', mino: 'Miño', sil: 'Sil',
      guadalete: 'Guadalete', ebro: 'Ebre', jucar: 'Xúquer', segura: 'Segura', turia: 'Túria', llobregat: 'Llobregat',
      guadalhorce: 'Guadalhorce', segre: 'Segre',
    },
    doradas: {
      'ebro|vertiente': 'Naix a Cantàbria, però desemboca en el Mediterrani',
      'mino|vertiente': 'Està al nord, però desemboca en l’oceà Atlàntic',
      'sil|vertiente': 'Desemboca en el Miño, que va a l’Atlàntic',
      'segre|vertiente': 'Desemboca en l’Ebre, que va al Mediterrani',
      'guadalhorce|vertiente': 'És andalús, però desemboca en el Mediterrani, a Màlaga',
    },
  },
};
