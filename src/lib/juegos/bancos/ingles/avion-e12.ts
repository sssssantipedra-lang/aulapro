/**
 * «El avión de las frases», 1.º y 2.º de ESO (2-12-2026, tanda 3, docs/JUEGOS_DISENO.md, apartado 8): frases escritas
 * a mano en inglés británico, con **todas** sus ordenaciones válidas (`otras`: el complemento de tiempo delante, la
 * oración con «when» o «while» delante con su coma, que pone la app), sus trampas con su regla (`avion-reglas.ts`) y,
 * en algunas, la palabra dorada. Seis focos: el pasado en preguntas y negaciones, el pasado continuo con when y while,
 * el futuro (going to y will), should, must y have to, much, many y How often, y superlativos y orden de adjetivos.
 *
 * Criterios: los complementos de tiempo (yesterday, last night, last weekend) se aceptan también delante, en
 * preguntas y en afirmaciones; los de lugar, delante solo cuando es natural («In the library, we must be quiet»,
 * «At the concert there weren't many people»). Las trampas que solo decide el sentido («don't» en una frase que ya
 * pasó) las decide el billete. Sin nombres de personas.
 */
import { escribirFrase, type Billete, type FraseAvion, type TrampaCorta } from './avion-tipos';

const E12 = ['e12'] as const;
const F = (foco: string, id: string, frase: string, trampas: readonly TrampaCorta[], billete: Billete, extra: Parameters<typeof escribirFrase>[6] = {}) =>
  escribirFrase(E12, `e12-${foco}`, `e12-${id}`, frase, trampas, billete, extra);

const A = (o: Omit<Billete, 'marca'> = {}): Billete => ({ marca: '.', ...o });
const Q = (o: Omit<Billete, 'marca'> = {}): Billete => ({ marca: '?', ...o });
const d = (...ids: string[]) => ids.map(id => ({ id }));
const AYER = { cuando: 'ayer' } as const;
const MANANA = { cuando: 'manana' } as const;
const NINO = 'per-nino', NINA = 'per-nina';

const pDid = (claves: string[], ej: string) => ({ regla: 'pregunta-did', claves, ej });
const pQ = (claves: string[], ej: string) => ({ regla: 'pregunta-q', claves, ej });
const pWas = (claves: string[], ej: string) => ({ regla: 'pregunta-was', claves, ej });
const orden = (claves: string[]) => ({ regla: 'orden-adj', claves });

/* ── El pasado: preguntas y negaciones ── */

const PASADO: FraseAvion[] = [
  F('pasado', 'match', 'v:did | s:you | v:watch | o:the match | t:last night', [['watched', 'did-base', 'watch', 'did you watch'], ['do', 'pasado-cuando', 'did']],
    Q({ ...AYER, dibujos: d('dep-futbol', 'tie-noche') }), { otras: ['t:last night, | v:did | s:you | v:watch | o:the match'], patron: pDid(['you'], 'Did you watch the match?') }),
  F('pasado', 'jacket', 'x:where | v:did | s:you | v:buy | o:that coat', [['bought', 'did-base', 'buy', 'where did you buy']], Q({ ...AYER, dibujos: d('rop-abrigo') }),
    { patron: pQ(['did', 'you'], 'Where did you buy it?') }),
  F('pasado', 'film-start', 'x:what time | v:did | s:the film | v:start', [['started', 'did-base', 'start', 'did the film start']], Q({ ...AYER, dibujos: d('mat-reloj') }),
    { patron: pQ(['did'], 'What time did the film start?') }),
  F('pasado', 'friends-weekend', "s:I | v:didn't see | o:my friends | t:last weekend", [['seeing', 'did-base', 'see', "I didn't see"], ["don't", 'pasado-cuando', "didn't"]],
    A({ ...AYER, dibujos: d('val-amigos') }), { otras: ["t:last weekend, | s:I | v:didn't see | o:my friends"] }),
  F('pasado', 'homework', "s:she | v:didn't finish | o:her homework", [['finishing', 'did-base', 'finish', "she didn't finish"]], A({ ...AYER, dibujos: d(NINA, 'esc-cuaderno') })),
  F('pasado', 'parents-car', 'v:did | s:your parents | v:buy | o:a new car', [['bought', 'did-base', 'buy', 'did your parents buy']], Q({ ...AYER, dibujos: d('tra-coche') }),
    { patron: pDid(['your', 'parents'], 'Did your parents buy it?') }),
  F('pasado', 'party', "x:why | v:didn't | s:you | v:come | l:to the party", [['came', 'did-base', 'come', "why didn't you come"]], Q({ ...AYER, dibujos: d('fes-globos') }),
    { patron: pQ(["didn't", 'you'], "Why didn't you come?") }),
  F('pasado', 'school-yesterday', "s:we | v:didn't go | l:to school | t:yesterday", [['going', 'did-base', 'go', "we didn't go"]], A({ ...AYER, dibujos: d('esc-mochila') }),
    { otras: ["t:yesterday | s:we | v:didn't go | l:to school"] }),
  F('pasado', 'museum-open', 'v:was | s:the museum | o:open | t:last Sunday', [['were', 'was-were', 'was'], ['is', 'pasado-cuando', 'was']], Q({ ...AYER, dibujos: d('his-anfora') }),
    { otras: ['t:last Sunday, | v:was | s:the museum | o:open'], patron: pWas(['museum'], 'Was the museum open?') }),
  F('pasado', 'station', 'x:who | v:did | s:you | v:meet | l:at the station', [['meeting', 'did-base', 'meet', 'who did you meet']], Q({ ...AYER, dibujos: d('tra-tren') }),
    { patron: pQ(['did', 'you'], 'Who did you meet?') }),
  F('pasado', 'home-night', "s:they | v:weren't | l:at home | t:last night", [["wasn't", 'was-were', "weren't"]], A({ ...AYER, dibujos: d('lug-casa', 'tie-noche') }),
    { otras: ["t:last night | s:they | v:weren't | l:at home"] }),
  F('pasado', 'get-here', 'x:how | v:did | s:you | v:get | l:here', [['got', 'did-base', 'get', 'how did you get']], Q(AYER),
    { patron: pQ(['did', 'you'], 'How did you get here?') }),
  F('pasado', 'snow-winter', 'v:did | s:it | v:snow | x:a lot | t:last winter', [['snowed', 'did-base', 'snow', 'did it snow'], ['does', 'pasado-cuando', 'did']],
    Q({ ...AYER, dibujos: d('nat-copo') }), { otras: ['t:last winter, | v:did | s:it | v:snow | x:a lot'], patron: pDid(['it'], 'Did it snow a lot?') }),
  F('pasado', 'phone-me', "s:my brother | v:didn't phone | o:me", [['phoning', 'did-base', 'phone', "he didn't phone"]], A({ ...AYER, dibujos: d(NINO, 'idi-telefono') })),
  F('pasado', 'concert', 'v:did | s:you | v:enjoy | o:the concert', [['enjoyed', 'did-base', 'enjoy', 'did you enjoy']], Q({ ...AYER, dibujos: d('mus-guitarra') }),
    { patron: pDid(['you'], 'Did you enjoy the concert?'), dorada: { palabra: 'really', en: ['v:did | s:you | x:really | v:enjoy | o:the concert'] } }),
  F('pasado', 'dinner', 'x:what | v:did | s:you | v:have | x:for dinner', [['had', 'did-base', 'have', 'what did you have']], Q({ ...AYER, dibujos: d('hog-cubiertos') }),
    { patron: pQ(['did', 'you'], 'What did you have?') }),
];

/* ── El pasado continuo: lo que estaba pasando (con when y while) ── */

const CONTINUO: FraseAvion[] = [
  F('continuo', 'reading-phone', 's:he | v:was reading | x:when the phone rang', [['rung', 'pasado-part', 'rang'], ['ringing', 'when-corta', 'rang', 'when the phone rang']],
    A({ ...AYER, dibujos: d('per-nino-leyendo', 'idi-telefono') }), { otras: ['x:when the phone rang, | s:he | v:was reading'] }),
  F('continuo', 'football-rain', 's:we | v:were playing | o:football | x:when it started to rain', [['was', 'was-were', 'were']],
    A({ ...AYER, dibujos: d('dep-futbol', 'nat-lluvia') }), { otras: ['x:when it started to rain, | s:we | v:were playing | o:football'] }),
  F('continuo', 'shower', 's:I | v:was having | o:a shower | x:when you called', [['calling', 'when-corta', 'called', 'when you called']],
    A({ ...AYER, dibujos: d('hog-jabon', 'idi-telefono') }), { otras: ['x:when you called, | s:I | v:was having | o:a shower'] }),
  F('continuo', 'eight', "x:what | v:were | s:you | v:doing | t:at eight o'clock", [['did', 'past-cont', 'were', 'what were you doing'], ['was', 'was-were', 'were']],
    Q({ ...AYER, dibujos: d('mat-reloj') }), { otras: ["t:at eight o'clock, | x:what | v:were | s:you | v:doing"] }),
  F('continuo', 'baby', 's:the baby | v:was sleeping | x:when we arrived', [['were', 'was-were', 'was'], ['arriving', 'when-corta', 'arrived', 'when we arrived']],
    A({ ...AYER, dibujos: d('per-nino-durmiendo') }), { otras: ['x:when we arrived, | s:the baby | v:was sleeping'] }),
  F('continuo', 'walking-snow', 'x:while we were walking home, | s:it | v:started | o:to snow', [['walk', 'past-cont', 'walking', 'we were walking']],
    A({ ...AYER, dibujos: d('nat-copo') }), { otras: ['s:it | v:started | o:to snow | x:while we were walking home'] }),
  F('continuo', 'listening', 'v:were | s:you | v:listening | x:to the teacher', [['listen', 'past-cont', 'listening', 'were you listening']],
    Q({ ...AYER, dibujos: d('pro-docente') }), { patron: pWas(['you'], 'Were you listening?') }),
  F('continuo', 'raining-left', "s:it | v:wasn't raining | x:when we left", [["weren't", 'was-were', "wasn't"], ['leaving', 'when-corta', 'left', 'when we left']],
    A({ ...AYER, dibujos: d('tie-paraguas') }), { otras: ["x:when we left, | s:it | v:wasn't raining"] }),
  F('continuo', 'waiting-bus', 's:she | v:was waiting | l:outside | x:when the bus came', [['coming', 'when-corta', 'came', 'when the bus came']],
    A({ ...AYER, dibujos: d(NINA, 'tra-autobus') }), { otras: ['x:when the bus came, | s:she | v:was waiting | l:outside'] }),
  F('continuo', 'lights-out', 's:they | v:were watching | o:TV | x:when the lights went out', [['was', 'was-were', 'were']],
    A({ ...AYER, dibujos: d('hog-lampara') }), { otras: ['x:when the lights went out, | s:they | v:were watching | o:TV'] }),
  F('continuo', 'phoned', "s:I | v:wasn't sleeping | x:when you phoned", [['sleep', 'past-cont', 'sleeping', "I wasn't sleeping"], ['phone', 'when-corta', 'phoned', 'when you phoned']],
    A({ ...AYER, dibujos: d('idi-telefono') }), { otras: ["x:when you phoned, | s:I | v:wasn't sleeping"] }),
  F('continuo', 'sister-garden', 'x:what | v:was | s:your sister | v:doing | l:in the garden', [['were', 'was-were', 'was']], Q({ ...AYER, dibujos: d(NINA, 'nat-flor') })),
  F('continuo', 'parents-cooking', 's:my parents | v:were cooking | o:dinner | x:when I got home', [['was', 'was-were', 'were']],
    A({ ...AYER, dibujos: d('pro-cocinero', 'lug-casa') }), { otras: ['x:when I got home, | s:my parents | v:were cooking | o:dinner'] }),
  F('continuo', 'woke-up', 'v:was | s:it | v:snowing | x:when you woke up', [['woken', 'pasado-part', 'woke'], ['were', 'was-were', 'was']],
    Q({ ...AYER, dibujos: d('nat-copo') }), { otras: ['x:when you woke up, | v:was | s:it | v:snowing'], patron: pWas(['it'], 'Was it snowing?') }),
  F('continuo', 'dog-barking', 's:the dog | v:was barking | t:all night', [['bark', 'past-cont', 'barking', 'the dog was barking']],
    A({ ...AYER, dibujos: d('ani-perro', 'tie-noche') }), { otras: ['t:all night | s:the dog | v:was barking'] }),
  F('continuo', 'reading-rang', 'x:while she was reading, | s:the phone | v:rang', [['ringed', 'pasado-irr', 'rang', 'ring, rang']],
    A({ ...AYER, dibujos: d('per-nina-leyendo', 'idi-telefono') }), { otras: ['s:the phone | v:rang | x:while she was reading'] }),
];

/* ── El futuro: going to (planes) y will ── */

const FUTURO: FraseAvion[] = [
  F('futuro', 'grandparents', 's:we | v:are going to visit | o:our grandparents', [['visits', 'going-base', 'visit', 'going to visit']],
    A({ ...MANANA, dibujos: d('per-abuela', 'per-abuelo') }),
    { dorada: { palabra: 'tomorrow', en: ['s:we | v:are going to visit | o:our grandparents | t:tomorrow', 't:tomorrow | s:we | v:are going to visit | o:our grandparents'] } }),
  F('futuro', 'medicine', 's:she | v:is going to study | o:medicine', [['are', 'be-persona', 'is']], A({ ...MANANA, dibujos: d(NINA, 'pro-medico') })),
  F('futuro', 'tennis', 'v:are | s:you | v:going to play | o:tennis | t:tomorrow', [['plays', 'going-base', 'play', 'going to play']],
    Q({ ...MANANA, dibujos: d('dep-tenis') }), { otras: ['t:tomorrow, | v:are | s:you | v:going to play | o:tennis'], patron: { regla: 'pregunta-be', claves: ['you'], ej: 'Are you going to play?' } }),
  F('futuro', 'sunny', 's:it | v:will be | o:sunny | t:at the weekend', [['being', 'will-base', 'be', 'it will be']], A({ ...MANANA, dibujos: d('nat-sol') }),
    { otras: ['t:at the weekend | s:it | v:will be | o:sunny'] }),
  F('futuro', 'secret', "s:I | v:won't tell | o:anyone | o:your secret", [['tells', 'will-base', 'tell', "I won't tell"]], A(MANANA)),
  F('futuro', 'help', 'v:will | s:you | v:help | o:me | x:with my homework', [['helping', 'will-base', 'help', 'will you help'], ['helps', 'will-base', 'help', 'will you help']],
    Q({ dibujos: d('esc-cuaderno') })),
  F('futuro', 'new-house', "s:they | v:aren't going to buy | o:a new house", [['buys', 'going-base', 'buy', 'going to buy'], ["isn't", 'be-persona', "aren't"]],
    A({ ...MANANA, dibujos: d('lug-casa') })),
  F('futuro', 'rain', 's:it | v:is going to rain', [['rains', 'going-base', 'rain', 'going to rain']], A({ ...MANANA, dibujos: d('nat-tormenta') })),
  F('futuro', 'call-later', 's:I | v:will call | o:you | t:later', [['calls', 'will-base', 'call', 'I will call']], A({ dibujos: d('idi-telefono') }),
    { otras: ['t:later, | s:I | v:will call | o:you'] }),
  F('futuro', 'pilot', 's:he | v:is going to be | o:a pilot', [['been', 'going-base', 'be', 'going to be']], A({ ...MANANA, dibujos: d(NINO, 'pro-piloto') })),
  F('futuro', 'late', 's:we | v:will be | o:late | x:for school', [['being', 'will-base', 'be', 'we will be']], A({ ...MANANA, dibujos: d('mat-reloj', 'esc-mochila') })),
  F('futuro', 'summer', 'x:what | v:are | s:you | v:going to do | t:this summer', [['does', 'going-base', 'do', 'going to do'], ['is', 'be-persona', 'are']],
    Q({ ...MANANA, dibujos: d('est-verano') }), { otras: ['t:this summer, | x:what | v:are | s:you | v:going to do'] }),
  F('futuro', 'not-cold', "s:it | v:won't be | o:cold | t:tomorrow", [["isn't", 'futuro-cuando', "won't"]], A({ ...MANANA, dibujos: d('nat-sol') }),
    { otras: ["t:tomorrow | s:it | v:won't be | o:cold"] }),
  F('futuro', 'sister-come', 'v:is | s:your sister | v:going to come', [['comes', 'going-base', 'come', 'going to come'], ['are', 'be-persona', 'is']],
    Q({ ...MANANA, dibujos: d(NINA) })),
  F('futuro', 'love-film', 's:you | v:will love | o:this film', [['loves', 'will-base', 'love', 'you will love']], A()),
];

/* ── should, must y have to ── */

const MODALES: FraseAvion[] = [
  F('modales', 'helmet', 's:you | v:should wear | o:a helmet', [['to', 'modal-to', 'wear', 'you should wear']], A({ dibujos: d('seg-casco') })),
  F('modales', 'ice-cream', "s:you | v:shouldn't eat | o:so much ice cream", [['eats', 'modal-base', 'eat', "you shouldn't eat"], ['many', 'much-many', 'much', 'so much ice cream']],
    A({ dibujos: d('com-helado') })),
  F('modales', 'library', 's:we | v:must be | o:quiet | l:in the library', [['to', 'modal-to', 'be', 'we must be']], A({ dibujos: d('lug-biblioteca') }),
    { otras: ['l:in the library, | s:we | v:must be | o:quiet'] }),
  F('modales', 'umbrella', 'v:should | s:I | v:take | o:an umbrella', [['to', 'modal-to', 'take', 'should I take']], Q({ dibujos: d('tie-paraguas') }),
    { patron: { regla: 'pregunta-should', claves: ['I'], ej: 'Should I take an umbrella?' } }),
  F('modales', 'exam', "s:you | v:mustn't use | o:your phone | l:in the exam", [['to', 'modal-to', 'use', "you mustn't use"], ['uses', 'modal-base', 'use', "you mustn't use"]],
    A({ dibujos: d('tec-movil') }), { otras: ["l:in the exam, | s:you | v:mustn't use | o:your phone"] }),
  F('modales', 'bed', 's:she | v:should go | l:to bed | t:early', [['going', 'modal-base', 'go', 'she should go']], A({ dibujos: d(NINA, 'hog-cama') })),
  F('modales', 'project', 's:he | v:must finish | o:his project | t:today', [['finishing', 'modal-base', 'finish', 'he must finish']], A({ dibujos: d(NINO) }),
    { otras: ['t:today | s:he | v:must finish | o:his project'] }),
  F('modales', 'what-now', 'x:what | v:should | s:we | v:do | t:now', [['to', 'modal-to', 'do', 'what should we do']], Q(),
    { otras: ['t:now, | x:what | v:should | s:we | v:do'], patron: pQ(['should', 'we'], 'What should we do?') }),
  F('modales', 'uniform', 's:students | v:must wear | o:a uniform', [['to', 'modal-to', 'wear', 'students must wear']], A({ dibujos: d('rop-ropa') })),
  F('modales', 'water', 's:you | v:should drink | o:more water', [['drinking', 'modal-base', 'drink', 'you should drink']], A({ dibujos: d('com-agua') }),
    { dorada: { palabra: 'really', en: ['s:you | x:really | v:should | v:drink | o:more water', 's:you | v:should | x:really | v:drink | o:more water'] } }),
  F('modales', 'get-up', 's:they | v:have to get up | t:early', [['has', 'have-to', 'have']], A({ dibujos: d('tie-amanecer') })),
  F('modales', 'walk-dog', 's:she | v:has to walk | o:the dog', [['have', 'have-to', 'has']], A({ dibujos: d(NINA, 'ani-perro') })),
  F('modales', 'dictionary', 'v:do | s:we | v:have to bring | o:a dictionary', [['has', 'have-to', 'have'], ['does', 'do-does', 'do']], Q({ dibujos: d('esc-libro') })),
  F('modales', 'dont-have-to', "s:you | v:don't have to come | x:with us", [["doesn't", 'do-does', "don't"]], A()),
  F('modales', 'waste', "s:we | v:shouldn't waste | o:water", [['wasting', 'modal-base', 'waste', "we shouldn't waste"]], A({ dibujos: d('hog-grifo') })),
  F('modales', 'red-light', 's:you | v:must stop | l:at a red light', [['stops', 'modal-base', 'stop', 'you must stop'], ['to', 'modal-to', 'stop', 'you must stop']],
    A({ dibujos: d('seg-semaforo') }), { otras: ['l:at a red light, | s:you | v:must stop'] }),
];

/* ── much, many, a few, a little y How often ── */

const often = (ej: string) => ({ regla: 'how-often', claves: ['often'], ej });

const CANTIDAD: FraseAvion[] = [
  F('cantidad', 'concert-people', "v:there weren't | o:many people | l:at the concert", [['much', 'much-many', 'many', 'many people']], A({ ...AYER, dibujos: d('mus-guitarra') }),
    { otras: ["l:at the concert | v:there weren't | o:many people"] }),
  F('cantidad', 'tennis-often', 'x:how often | v:do | s:you | v:play | o:tennis', [['plays', 'does-base', 'play', 'do you play'], ['does', 'do-does', 'do']],
    Q({ pista: 'Twice a week.', dibujos: d('dep-tenis') }), { patron: often('How often do you play?') }),
  F('cantidad', 'milk', 'x:how much milk | v:do | s:we | v:need', [['many', 'much-many', 'much', 'how much milk']], Q({ dibujos: d('mat-jarra') })),
  F('cantidad', 'books', 'x:how many books | v:have | s:you | v:got', [['much', 'much-many', 'many', 'how many books']], Q({ dibujos: [{ id: 'esc-libro', n: 3 }] })),
  F('cantidad', 'time', "s:we | v:haven't got | o:much time", [['many', 'much-many', 'much', 'much time']], A({ dibujos: d('mat-reloj') })),
  F('cantidad', 'sugar', 'v:there is | o:a little sugar | l:in my tea', [['few', 'few-little', 'little', 'a little sugar']], A(),
    { otras: ['l:in my tea | v:there is | o:a little sugar'] }),
  F('cantidad', 'london', 's:I | v:have | o:a few friends | l:in London', [['little', 'few-little', 'few', 'a few friends']], A({ dibujos: d('val-amigos') }),
    { otras: ['l:in London, | s:I | v:have | o:a few friends'] }),
  F('cantidad', 'swimming', 'x:how often | v:does | s:your brother | v:go | o:swimming', [['goes', 'does-base', 'go', 'does your brother go'], ['do', 'do-does', 'does']],
    Q({ pista: 'Every Saturday.', dibujos: d(NINO, 'dep-natacion') }), { patron: often('How often does he go?') }),
  F('cantidad', 'money', 'v:did | s:you | v:spend | o:much money', [['many', 'much-many', 'much', 'much money']], Q({ ...AYER, dibujos: d('mat-monedas') })),
  F('cantidad', 'hours', 'x:how many hours | v:do | s:you | v:sleep', [['much', 'much-many', 'many', 'how many hours']], Q({ dibujos: d('per-nino-durmiendo') })),
  F('cantidad', 'coffee', "s:she | v:doesn't drink | o:much coffee", [['many', 'much-many', 'much', 'much coffee']], A({ dibujos: d(NINA) })),
  F('cantidad', 'cars', 'v:there are | o:too many cars | l:in the city', [['much', 'much-many', 'many', 'too many cars']], A({ dibujos: d('lug-ciudad', 'tra-coche') }),
    { otras: ['l:in the city | v:there are | o:too many cars'] }),
  F('cantidad', 'cinema', 'x:how often | v:do | s:they | v:go | l:to the cinema', [['does', 'do-does', 'do'], ['goes', 'does-base', 'go', 'do they go']],
    Q({ pista: 'Once a month.' }), { patron: often('How often do they go?') }),
  F('cantidad', 'meat', "s:I | v:don't eat | o:much meat", [['many', 'much-many', 'much', 'much meat']], A({ cara: 'no' })),
  F('cantidad', 'space', "v:there isn't | o:much space | l:in my bedroom", [['many', 'much-many', 'much', 'much space']], A({ dibujos: d('hog-cama') }),
    { otras: ["l:in my bedroom | v:there isn't | o:much space"] }),
  F('cantidad', 'jacket-cost', 'x:how much | v:does | s:this coat | v:cost', [['many', 'much-many', 'much', 'how much'], ['costs', 'does-base', 'cost', 'does this coat cost']],
    Q({ dibujos: d('rop-abrigo') })),
];

/* ── Describir: superlativos y orden de los adjetivos ── */

const DESCRIBIR: FraseAvion[] = [
  F('describir', 'wooden-house', 's:she | v:lives | l:in a beautiful old wooden house', [['live', '3sg', 'lives', 'she lives']], A({ dibujos: d(NINA, 'lug-casa') }),
    { patron: orden(['beautiful', 'old', 'wooden']) }),
  F('describir', 'tallest', 's:it | v:is | o:the tallest building | l:in the world', [['of', 'sup-in', 'in', 'the tallest building in the world'], ['most', 'sup-est', 'tallest', 'the tallest']],
    A({ dibujos: d('lug-ciudad') })),
  F('describir', 'restaurant', 's:this | v:is | o:the most expensive restaurant | l:in town', [['expensivest', 'sup-most', 'most', 'the most expensive']],
    A({ dibujos: d('pro-cocinero') })),
  F('describir', 'black-dog', 's:he | v:has got | o:a small black dog', [['have', 'has-got', 'has']], A({ dibujos: d(NINO, 'ani-perro') }),
    { patron: orden(['small', 'black']) }),
  F('describir', 'worst-film', 's:that | v:was | o:the worst film | x:of the year', [['baddest', 'sup-irr', 'worst']], A(AYER)),
  F('describir', 'best-student', 's:she | v:is | o:the best student | l:in the class', [['goodest', 'sup-irr', 'best'], ['of', 'sup-in', 'in', 'the best student in the class']],
    A({ dibujos: d(NINA, 'esc-medalla') })),
  F('describir', 'hotel', 's:we | v:stayed | l:in a lovely little hotel', [['stay', 'pasado-cuando', 'stayed']], A(AYER), { patron: orden(['lovely', 'little']) }),
  F('describir', 'round-table', 's:my grandmother | v:has | o:a big round table', [['have', 'have-has', 'has']], A({ dibujos: d('per-abuela', 'hog-mesa') }),
    { patron: orden(['big', 'round']) }),
  F('describir', 'easiest', 's:this | v:is | o:the easiest exercise | x:of all', [['easyest', 'comp-y', 'easiest', 'the easiest']], A({ dibujos: d('esc-cuaderno') })),
  F('describir', 'river', 'x:which | v:is | o:the longest river | l:in Spain', [['longer', 'sup-est', 'longest', 'the longest']], Q({ dibujos: d('nat-rio') })),
  F('describir', 'italian-car', 's:he | v:bought | o:an expensive Italian car', [['a', 'an-vocal', 'an', 'an expensive car']], A({ ...AYER, dibujos: d('tra-coche') }),
    { patron: orden(['expensive', 'Italian']) }),
  F('describir', 'hottest', 's:it | v:was | o:the hottest day | x:of the year', [['hotest', 'comp-doble', 'hottest', 'the hottest'], ['most', 'sup-est', 'hottest', 'the hottest']],
    A({ ...AYER, dibujos: d('nat-sol') })),
  F('describir', 'brown-hair', 's:she | v:has got | o:long brown hair', [['have', 'has-got', 'has']], A({ dibujos: d(NINA) }), { patron: orden(['long', 'brown']) }),
  F('describir', 'interesting', 's:this | v:is | o:the most interesting book', [['interestingest', 'sup-most', 'most', 'the most interesting']], A({ dibujos: d('esc-libro') })),
  F('describir', 'big-old', 's:they | v:live | l:in a big old house', [['lives', 'no-3sg', 'live', 'they live']], A({ dibujos: d('lug-casa') }), { patron: orden(['big', 'old']) }),
  F('describir', 'funniest', 's:he | v:is | o:the funniest person | x:I know', [['funnyest', 'comp-y', 'funniest', 'the funniest'], ['most', 'sup-est', 'funniest', 'the funniest']],
    A({ dibujos: d(NINO) })),
];

export const FRASES_E12: readonly FraseAvion[] = [...PASADO, ...CONTINUO, ...FUTURO, ...MODALES, ...CANTIDAD, ...DESCRIBIR];
