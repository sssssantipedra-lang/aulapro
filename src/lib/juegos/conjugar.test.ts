import { describe, expect, it } from 'vitest';
import { conjugar, grupoDe, tiempoEntero, personaDe, CAMBIOS, IRREGULARES, PERSONAS, TIEMPOS } from './conjugar';
import { VERBOS_TREN } from './bancos/castellano/tren-primaria';
import { VALENCIAS_E12 } from './bancos/castellano/tren-e12';

/** Formas escritas a mano (las seis personas), para comparar con lo que hace el código. */
const ESPERADO: Record<string, Partial<Record<'pres' | 'pret' | 'fut' | 'impf' | 'subj', string>>> = {
  cantar: {
    pres: 'canto cantas canta cantamos cantáis cantan',
    pret: 'canté cantaste cantó cantamos cantasteis cantaron',
    fut: 'cantaré cantarás cantará cantaremos cantaréis cantarán',
    impf: 'cantaba cantabas cantaba cantábamos cantabais cantaban',
    subj: 'cante cantes cante cantemos cantéis canten',
  },
  comer: {
    pres: 'como comes come comemos coméis comen',
    pret: 'comí comiste comió comimos comisteis comieron',
    fut: 'comeré comerás comerá comeremos comeréis comerán',
    impf: 'comía comías comía comíamos comíais comían',
    subj: 'coma comas coma comamos comáis coman',
  },
  escribir: {
    pres: 'escribo escribes escribe escribimos escribís escriben',
    pret: 'escribí escribiste escribió escribimos escribisteis escribieron',
    fut: 'escribiré escribirás escribirá escribiremos escribiréis escribirán',
    subj: 'escriba escribas escriba escribamos escribáis escriban',
  },
  buscar: { pret: 'busqué buscaste buscó buscamos buscasteis buscaron', subj: 'busque busques busque busquemos busquéis busquen' },
  llegar: { pres: 'llego llegas llega llegamos llegáis llegan', pret: 'llegué llegaste llegó llegamos llegasteis llegaron', subj: 'llegue llegues llegue lleguemos lleguéis lleguen' },
  cazar: { pret: 'cacé cazaste cazó cazamos cazasteis cazaron' },
  empezar: { pres: 'empiezo empiezas empieza empezamos empezáis empiezan', pret: 'empecé empezaste empezó empezamos empezasteis empezaron', subj: 'empiece empieces empiece empecemos empecéis empiecen' },
  coger: { pres: 'cojo coges coge cogemos cogéis cogen', subj: 'coja cojas coja cojamos cojáis cojan' },
  hacer: { pres: 'hago haces hace hacemos hacéis hacen', pret: 'hice hiciste hizo hicimos hicisteis hicieron', fut: 'haré harás hará haremos haréis harán' },
  pensar: { pres: 'pienso piensas piensa pensamos pensáis piensan', subj: 'piense pienses piense pensemos penséis piensen' },
  volar: { pres: 'vuelo vuelas vuela volamos voláis vuelan', pret: 'volé volaste voló volamos volasteis volaron' },
  jugar: { pres: 'juego juegas juega jugamos jugáis juegan', pret: 'jugué jugaste jugó jugamos jugasteis jugaron' },
  dormir: {
    pres: 'duermo duermes duerme dormimos dormís duermen',
    pret: 'dormí dormiste durmió dormimos dormisteis durmieron',
    subj: 'duerma duermas duerma durmamos durmáis duerman',
  },
  pedir: { pres: 'pido pides pide pedimos pedís piden', pret: 'pedí pediste pidió pedimos pedisteis pidieron', subj: 'pida pidas pida pidamos pidáis pidan' },
  sentir: { pres: 'siento sientes siente sentimos sentís sienten', pret: 'sentí sentiste sintió sentimos sentisteis sintieron', subj: 'sienta sientas sienta sintamos sintáis sientan' },
  divertir: { pres: 'divierto diviertes divierte divertimos divertís divierten', pret: 'divertí divertiste divirtió divertimos divertisteis divirtieron' },
  volver: { pres: 'vuelvo vuelves vuelve volvemos volvéis vuelven' },
  devolver: { pres: 'devuelvo devuelves devuelve devolvemos devolvéis devuelven', subj: 'devuelva devuelvas devuelva devolvamos devolváis devuelvan', fut: 'devolveré devolverás devolverá devolveremos devolveréis devolverán' },
  entender: { pres: 'entiendo entiendes entiende entendemos entendéis entienden', subj: 'entienda entiendas entienda entendamos entendáis entiendan' },
  encontrar: { pres: 'encuentro encuentras encuentra encontramos encontráis encuentran', pret: 'encontré encontraste encontró encontramos encontrasteis encontraron' },
  merendar: { pres: 'meriendo meriendas merienda merendamos merendáis meriendan' },
  despertar: { pres: 'despierto despiertas despierta despertamos despertáis despiertan' },
  repetir: { pres: 'repito repites repite repetimos repetís repiten' },
  llover: { pres: 'llovo llueves llueve llovemos llovéis llueven'.replace('llovo', 'lluevo') },
  leer: { pret: 'leí leíste leyó leímos leísteis leyeron', pres: 'leo lees lee leemos leéis leen' },
  construir: { pres: 'construyo construyes construye construimos construís construyen', pret: 'construí construiste construyó construimos construisteis construyeron' },
  poner: { pret: 'puse pusiste puso pusimos pusisteis pusieron', fut: 'pondré pondrás pondrá pondremos pondréis pondrán' },
  tener: { pres: 'tengo tienes tiene tenemos tenéis tienen', pret: 'tuve tuviste tuvo tuvimos tuvisteis tuvieron' },
  salir: { pres: 'salgo sales sale salimos salís salen', pret: 'salí saliste salió salimos salisteis salieron', fut: 'saldré saldrás saldrá saldremos saldréis saldrán' },
  traer: { pret: 'traje trajiste trajo trajimos trajisteis trajeron' },
  ir: { pres: 'voy vas va vamos vais van', pret: 'fui fuiste fue fuimos fuisteis fueron', fut: 'iré irás irá iremos iréis irán', impf: 'iba ibas iba íbamos ibais iban' },
  ser: { pres: 'soy eres es somos sois son', impf: 'era eras era éramos erais eran' },
  estar: { pres: 'estoy estás está estamos estáis están', pret: 'estuve estuviste estuvo estuvimos estuvisteis estuvieron' },
  reír: { pres: 'río ríes ríe reímos reís ríen', pret: 'reí reíste rio reímos reísteis rieron' },
  ver: { pret: 'vi viste vio vimos visteis vieron' },
  conocer: { pres: 'conozco conoces conoce conocemos conocéis conocen' },
  parecer: { pres: 'parezco pareces parece parecemos parecéis parecen', pret: 'parecí pareciste pareció parecimos parecisteis parecieron' },
  llover2: {},
  vencer: { pres: 'venzo vences vence vencemos vencéis vencen', subj: 'venza venzas venza venzamos venzáis venzan' },
  explicar: { pret: 'expliqué explicaste explicó explicamos explicasteis explicaron', subj: 'explique expliques explique expliquemos expliquéis expliquen' },
  regalar: { pret: 'regalé regalaste regaló regalamos regalasteis regalaron' },
  hervir: { pres: 'hiervo hierves hierve hervimos hervís hierven', pret: 'herví herviste hirvió hervimos hervisteis hirvieron' },
  elegir: { pres: 'elijo eliges elige elegimos elegís eligen', pret: 'elegí elegiste eligió elegimos elegisteis eligieron' },
  seguir: { pres: 'sigo sigues sigue seguimos seguís siguen', pret: 'seguí seguiste siguió seguimos seguisteis siguieron' },
  oír: { pres: 'oigo oyes oye oímos oís oyen', pret: 'oí oíste oyó oímos oísteis oyeron' },
  decir: { pres: 'digo dices dice decimos decís dicen', fut: 'diré dirás dirá diremos diréis dirán' },
  dar: { pret: 'di diste dio dimos disteis dieron' },
  atender: { pres: 'atiendo atiendes atiende atendemos atendéis atienden', pret: 'atendí atendiste atendió atendimos atendisteis atendieron' },
  enviar: { pres: 'envío envías envía enviamos enviáis envían', subj: 'envíe envíes envíe enviemos enviéis envíen', pret: 'envié enviaste envió enviamos enviasteis enviaron' },
  cocinar: { fut: 'cocinaré cocinarás cocinará cocinaremos cocinaréis cocinarán', pret: 'cociné cocinaste cocinó cocinamos cocinasteis cocinaron' },
};

/** El presente de cada verbo de los bancos del tren, escrito a mano: un verbo nuevo del banco entra aquí. */
const PRESENTE_DEL_BANCO: Record<string, string> = {
  acompañar: 'acompaño acompañas acompaña acompañamos acompañáis acompañan',
  aplaudir: 'aplaudo aplaudes aplaude aplaudimos aplaudís aplauden',
  atender: 'atiendo atiendes atiende atendemos atendéis atienden',
  ayudar: 'ayudo ayudas ayuda ayudamos ayudáis ayudan',
  bailar: 'bailo bailas baila bailamos bailáis bailan',
  beber: 'bebo bebes bebe bebemos bebéis beben',
  buscar: 'busco buscas busca buscamos buscáis buscan',
  caminar: 'camino caminas camina caminamos camináis caminan',
  cantar: 'canto cantas canta cantamos cantáis cantan',
  celebrar: 'celebro celebras celebra celebramos celebráis celebran',
  cocinar: 'cocino cocinas cocina cocinamos cocináis cocinan',
  comer: 'como comes come comemos coméis comen',
  comprar: 'compro compras compra compramos compráis compran',
  construir: 'construyo construyes construye construimos construís construyen',
  contar: 'cuento cuentas cuenta contamos contáis cuentan',
  correr: 'corro corres corre corremos corréis corren',
  dar: 'doy das da damos dais dan',
  descansar: 'descanso descansas descansa descansamos descansáis descansan',
  devolver: 'devuelvo devuelves devuelve devolvemos devolvéis devuelven',
  dibujar: 'dibujo dibujas dibuja dibujamos dibujáis dibujan',
  dormir: 'duermo duermes duerme dormimos dormís duermen',
  encontrar: 'encuentro encuentras encuentra encontramos encontráis encuentran',
  enseñar: 'enseño enseñas enseña enseñamos enseñáis enseñan',
  entrar: 'entro entras entra entramos entráis entran',
  entregar: 'entrego entregas entrega entregamos entregáis entregan',
  enviar: 'envío envías envía enviamos enviáis envían',
  escribir: 'escribo escribes escribe escribimos escribís escriben',
  esperar: 'espero esperas espera esperamos esperáis esperan',
  estar: 'estoy estás está estamos estáis están',
  estudiar: 'estudio estudias estudia estudiamos estudiáis estudian',
  explicar: 'explico explicas explica explicamos explicáis explican',
  explorar: 'exploro exploras explora exploramos exploráis exploran',
  felicitar: 'felicito felicitas felicita felicitamos felicitáis felicitan',
  flotar: 'floto flotas flota flotamos flotáis flotan',
  hacer: 'hago haces hace hacemos hacéis hacen',
  invitar: 'invito invitas invita invitamos invitáis invitan',
  jugar: 'juego juegas juega jugamos jugáis juegan',
  lanzar: 'lanzo lanzas lanza lanzamos lanzáis lanzan',
  leer: 'leo lees lee leemos leéis leen',
  llamar: 'llamo llamas llama llamamos llamáis llaman',
  llegar: 'llego llegas llega llegamos llegáis llegan',
  merendar: 'meriendo meriendas merienda merendamos merendáis meriendan',
  mostrar: 'muestro muestras muestra mostramos mostráis muestran',
  nadar: 'nado nadas nada nadamos nadáis nadan',
  parar: 'paro paras para paramos paráis paran',
  parecer: 'parezco pareces parece parecemos parecéis parecen',
  pasear: 'paseo paseas pasea paseamos paseáis pasean',
  patinar: 'patino patinas patina patinamos patináis patinan',
  pintar: 'pinto pintas pinta pintamos pintáis pintan',
  preparar: 'preparo preparas prepara preparamos preparáis preparan',
  prestar: 'presto prestas presta prestamos prestáis prestan',
  regalar: 'regalo regalas regala regalamos regaláis regalan',
  regresar: 'regreso regresas regresa regresamos regresáis regresan',
  reír: 'río ríes ríe reímos reís ríen',
  rescatar: 'rescato rescatas rescata rescatamos rescatáis rescatan',
  salir: 'salgo sales sale salimos salís salen',
  saltar: 'salto saltas salta saltamos saltáis saltan',
  saludar: 'saludo saludas saluda saludamos saludáis saludan',
  ser: 'soy eres es somos sois son',
  terminar: 'termino terminas termina terminamos termináis terminan',
  tocar: 'toco tocas toca tocamos tocáis tocan',
  trabajar: 'trabajo trabajas trabaja trabajamos trabajáis trabajan',
  traer: 'traigo traes trae traemos traéis traen',
  vender: 'vendo vendes vende vendemos vendéis venden',
  viajar: 'viajo viajas viaja viajamos viajáis viajan',
  visitar: 'visito visitas visita visitamos visitáis visitan',
  volar: 'vuelo vuelas vuela volamos voláis vuelan',
  volver: 'vuelvo vuelves vuelve volvemos volvéis vuelven',
};

describe('los verbos de los bancos del tren', () => {
  const lemas = [...new Set([...VERBOS_TREN.map(v => v.lema), ...Object.keys(VALENCIAS_E12)])];
  for (const lema of lemas) {
    it(`${lema}, presente`, () => {
      expect(PRESENTE_DEL_BANCO[lema], `falta «${lema}» en PRESENTE_DEL_BANCO`).toBeDefined();
      expect(tiempoEntero(lema, 'pres').join(' ')).toBe(PRESENTE_DEL_BANCO[lema]);
    });
  }
});

describe('conjugar', () => {
  for (const [lema, tiempos] of Object.entries(ESPERADO)) {
    if (lema === 'llover2') continue;
    for (const [t, formas] of Object.entries(tiempos)) {
      it(`${lema}, ${t}`, () => {
        expect(tiempoEntero(lema, t as 'pres').join(' ')).toBe(formas);
      });
    }
  }

  it('sabe el grupo de cada infinitivo, también oír y reír', () => {
    expect(grupoDe('cantar')).toBe('ar');
    expect(grupoDe('oír')).toBe('ir');
    expect(grupoDe('reír')).toBe('ir');
    expect(() => grupoDe('casa')).toThrow();
  });

  it('las tablas tienen seis formas y ninguna vacía', () => {
    for (const [lema, tiempos] of Object.entries(IRREGULARES)) {
      for (const [t, formas] of Object.entries(tiempos)) {
        expect(formas, `${lema} ${t}`).toHaveLength(6);
        for (const f of formas!) expect(f.trim(), `${lema} ${t}`).toBe(f);
      }
    }
    for (const lema of Object.keys(CAMBIOS)) for (const t of TIEMPOS) for (const p of PERSONAS) expect(conjugar(lema, t, p)).toMatch(/^[a-záéíóúüñ]+$/);
  });

  it('da la persona de un sujeto', () => {
    expect(personaDe(1, true)).toBe('1p');
    expect(personaDe(3, false)).toBe('3s');
  });
});
