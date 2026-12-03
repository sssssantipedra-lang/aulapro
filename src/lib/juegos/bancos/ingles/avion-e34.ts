/**
 * «El avión de las frases», 3.º y 4.º de ESO (2-12-2026, tanda 3, docs/JUEGOS_DISENO.md, apartado 8): frases escritas
 * a mano en inglés británico, con **todas** sus ordenaciones válidas (`otras`), sus trampas con su regla
 * (`avion-reglas.ts`) y, en algunas, la palabra dorada. Siete focos: presente perfecto (for, since, yet, already, just,
 * ever, never), pasiva, primer y segundo condicional (en los dos órdenes, con la coma que pone la app), relativos (who,
 * which, where, whose), estilo indirecto (said, told, asked, con lo que se dijo en el billete), phrasal verbs con
 * pronombre (it o them, según el billete) y used to y be used to.
 *
 * Lo que se ha evitado a propósito: «that» como globo en los relativos (vale casi siempre en lugar de who o which); el
 * tiempo del verbo como trampa en el estilo indirecto («is» también vale en «She said that she was tired»); «was» como
 * trampa en «If I were you» (se admite); «sometimes» y los adverbios que van en tres sitios. Sin nombres de personas.
 */
import { escribirFrase, type Billete, type FraseAvion, type TrampaCorta } from './avion-tipos';

const E34 = ['e34'] as const;
const F = (foco: string, id: string, frase: string, trampas: readonly TrampaCorta[], billete: Billete, extra: Parameters<typeof escribirFrase>[6] = {}) =>
  escribirFrase(E34, `e34-${foco}`, `e34-${id}`, frase, trampas, billete, extra);

const A = (o: Omit<Billete, 'marca'> = {}): Billete => ({ marca: '.', ...o });
const Q = (o: Omit<Billete, 'marca'> = {}): Billete => ({ marca: '?', ...o });
const d = (...ids: string[]) => ids.map(id => ({ id }));
const AYER = { cuando: 'ayer' } as const;
const HASTA = { cuando: 'hasta-ahora' } as const;
const ANTES = { cuando: 'antes' } as const;
const PUEDE = { cuando: 'puede' } as const;
const IMAGINA = { cuando: 'imagina' } as const;
const NINO = 'per-nino', NINA = 'per-nina';

/* ── Presente perfecto: for, since, yet, already, just, ever, never ── */

const yet = (ej: string) => ({ regla: 'yet', claves: ['yet'], ej });
const adv = (w: string, ej: string) => ({ regla: 'adv-perfecto', claves: [w], ej });

const PERFECTO: FraseAvion[] = [
  F('perfecto', 'five-years', 's:I | v:have lived | l:here | t:for five years', [['since', 'for'], ['living', 'perfecto', 'lived', 'I have lived']],
    A({ ...HASTA, dibujos: d('lug-casa') }), { otras: ['t:for five years, | s:I | v:have lived | l:here'] }),
  F('perfecto', 'since-2020', 's:she | v:has worked | l:here | t:since 2020', [['for', 'since']], A({ ...HASTA, dibujos: d(NINA) }),
    { otras: ['t:since 2020, | s:she | v:has worked | l:here'] }),
  F('perfecto', 'homework-yet', "s:I | v:haven't finished | o:my homework | t:yet", [['finishing', 'perfecto', 'finished', "I haven't finished"]],
    A({ dibujos: d('esc-cuaderno') }), { patron: yet("I haven't finished it yet") }),
  F('perfecto', 'london', 'v:have | s:you | t:ever | v:been | l:to London', [['went', 'perfecto', 'been', 'have you ever been']], Q({ dibujos: d('tra-avion') }),
    { patron: adv('ever', 'have you ever been') }),
  F('perfecto', 'already-film', 's:we | v:have | t:already | v:seen | o:this film', [['seeing', 'perfecto', 'seen', 'we have seen']], A(),
    { otras: ['s:we | v:have seen | o:this film | t:already'], patron: { regla: 'already', claves: ['already'], ej: 'we have already seen' } }),
  F('perfecto', 'just-arrived', 's:he | v:has | t:just | v:arrived', [['arrive', 'perfecto', 'arrived', 'he has just arrived']], A({ dibujos: d(NINO) }),
    { patron: adv('just', 'he has just arrived') }),
  F('perfecto', 'exams-yet', 'v:has | s:she | v:finished | o:her exams | t:yet', [['finish', 'perfecto', 'finished', 'has she finished'], ['have', 'have-has', 'has']],
    Q({ dibujos: d(NINA, 'esc-diploma') }), { patron: yet('Has she finished them yet?') }),
  F('perfecto', 'childhood', 's:they | v:have known | o:each other | t:since childhood', [['knowing', 'perfecto', 'known', 'they have known'], ['for', 'since']],
    A({ ...HASTA, dibujos: d('val-amigos') }), { otras: ['t:since childhood, | s:they | v:have known | o:each other'] }),
  F('perfecto', 'sushi', 's:I | v:have | t:never | v:eaten | o:sushi', [['eated', 'participio-irr', 'eaten', 'eat, eaten']], A({ dibujos: d('com-pescado') }),
    { patron: adv('never', 'I have never eaten') }),
  F('perfecto', 'had-dog', 'x:how long | v:have | s:you | v:had | o:your dog', [['has', 'have-has', 'have']], Q({ ...HASTA, pista: 'For two years.', dibujos: d('ani-perro') })),
  F('perfecto', 'rained', 's:it | v:has rained | x:a lot | t:this week', [['rain', 'perfecto', 'rained', 'it has rained']], A({ dibujos: d('nat-lluvia') }),
    { otras: ['t:this week, | s:it | v:has rained | x:a lot'] }),
  F('perfecto', 'cousins', "s:we | v:haven't seen | o:our cousins | t:for months", [['since', 'for']], A({ ...HASTA, dibujos: d('val-familia') }),
    { otras: ["t:for months, | s:we | v:haven't seen | o:our cousins"] }),
  F('perfecto', 'done-homework', 'v:have | s:you | v:done | o:your homework | t:yet', [['did', 'perfecto', 'done', 'have you done']], Q({ dibujos: d('esc-cuaderno') }),
    { patron: yet('Have you done it yet?') }),
  F('perfecto', 'ill', 's:she | v:has been | o:ill | t:since Monday', [['for', 'since'], ['being', 'perfecto', 'been', 'she has been']],
    A({ ...HASTA, dibujos: d(NINA, 'cue-botiquin') }), { otras: ['t:since Monday, | s:she | v:has been | o:ill'] }),
  F('perfecto', 'lost-keys', 's:I | v:have lost | o:my keys', [['losed', 'participio-irr', 'lost', 'lose, lost']], A({ dibujos: [{ id: 'obj-llave', n: 2 }] })),
  F('perfecto', 'broken-arm', 's:he | v:has broken | o:his arm', [['breaked', 'participio-irr', 'broken', 'break, broken']], A({ dibujos: d(NINO, 'cue-botiquin') })),
];

/* ── La pasiva ── */

const PASIVA: FraseAvion[] = [
  F('pasiva', 'bridge', 's:the bridge | v:was built | t:in 1890', [['builded', 'participio-irr', 'built', 'build, built']], A({ ...AYER, dibujos: d('lug-puente') }),
    { otras: ['t:in 1890, | s:the bridge | v:was built'] }),
  F('pasiva', 'english', 's:English | v:is spoken | l:all over the world', [['speaked', 'participio-irr', 'spoken', 'speak, spoken']], A({ dibujos: d('val-planeta') }),
    { otras: ['l:all over the world, | s:English | v:is spoken'] }),
  F('pasiva', 'photos', 's:these photos | v:were taken | x:by my uncle', [['was', 'was-were', 'were'], ['took', 'pasiva', 'taken', 'were taken']],
    A({ ...AYER, dibujos: d('tec-camara') })),
  F('pasiva', 'windows', 's:the windows | v:are cleaned | t:every week', [['is', 'be-persona', 'are']], A({ dibujos: d('hog-escoba') }),
    { otras: ['t:every week, | s:the windows | v:are cleaned'] }),
  F('pasiva', 'thief', 's:the thief | v:was caught | x:by the police', [['catched', 'participio-irr', 'caught', 'catch, caught'], ['were', 'was-were', 'was']],
    A({ ...AYER, dibujos: d('pro-policia') })),
  F('pasiva', 'shoes', 'x:where | v:were | s:these shoes | v:made', [['maked', 'participio-irr', 'made', 'make, made']], Q({ dibujos: d('rop-zapatos') })),
  F('pasiva', 'paper', 's:paper | v:is made | x:from wood', [['make', 'pasiva', 'made', 'is made']], A({ dibujos: d('nat-arbol') })),
  F('pasiva', 'letters', 's:the letters | v:are delivered | t:in the morning', [['is', 'be-persona', 'are']], A({ dibujos: d('pro-cartero', 'idi-carta') }),
    { otras: ['t:in the morning, | s:the letters | v:are delivered'] }),
  F('pasiva', 'author', 's:the book | v:was written | x:by a famous author', [['wrote', 'pasiva', 'written', 'was written'], ['of', 'by-agente', 'by', 'written by an author']],
    A({ dibujos: d('esc-libro') })),
  F('pasiva', 'stolen', 's:our car | v:was stolen | t:last night', [['stealed', 'participio-irr', 'stolen', 'steal, stolen']], A({ ...AYER, dibujos: d('tra-coche', 'tie-noche') }),
    { otras: ['t:last night, | s:our car | v:was stolen'] }),
  F('pasiva', 'museum', 's:the museum | v:is visited | x:by thousands of people', [['visit', 'pasiva', 'visited', 'is visited']], A({ dibujos: d('his-anfora') })),
  F('pasiva', 'rice', 's:rice | v:is grown | l:in many countries', [['growed', 'participio-irr', 'grown', 'grow, grown']], A({ dibujos: d('nat-germinacion') }),
    { otras: ['l:in many countries, | s:rice | v:is grown'] }),
  F('pasiva', 'cancelled', 's:the match | v:was cancelled', [['cancel', 'pasiva', 'cancelled', 'was cancelled']], A({ ...AYER, dibujos: d('dep-futbol', 'nat-lluvia') })),
  F('pasiva', 'invited', 'v:were | s:you | v:invited | x:to the party', [['invite', 'pasiva', 'invited', 'were you invited'], ['was', 'was-were', 'were']],
    Q({ ...AYER, dibujos: d('fes-globos') })),
  F('pasiva', 'telephone', 's:the telephone | v:was invented | t:in 1876', [['invent', 'pasiva', 'invented', 'was invented']], A({ ...AYER, dibujos: d('idi-telefono') }),
    { otras: ['t:in 1876, | s:the telephone | v:was invented'] }),
  F('pasiva', 'mobiles', 's:mobile phones | v:are not allowed', [['allow', 'pasiva', 'allowed', 'are not allowed']], A({ dibujos: d('tec-movil') })),
];

/* ── Condicionales: primero (puede pasar) y segundo (imaginado) ── */

const CONDICIONAL: FraseAvion[] = [
  F('condicional', 'rains', 'x:if it rains, | s:we | v:will stay | l:at home', [['would', 'cond1']], A({ ...PUEDE, dibujos: d('nat-lluvia', 'lug-casa') }),
    { otras: ['s:we | v:will stay | l:at home | x:if it rains'] }),
  F('condicional', 'were-you', 'x:if I were you, | s:I | v:would apologise', [['will', 'if-were']], A(IMAGINA),
    { otras: ['s:I | v:would apologise | x:if I were you'] }),
  F('condicional', 'hurry', 'x:if we hurry, | s:we | v:will catch | o:the bus', [['hurried', 'cond1']], A({ ...PUEDE, dibujos: d('tra-autobus') }),
    { otras: ['s:we | v:will catch | o:the bus | x:if we hurry'] }),
  F('condicional', 'japanese', 'x:if I had more time, | s:I | v:would learn | o:Japanese', [['will', 'cond2'], ['has', 'cond2']], A(IMAGINA),
    { otras: ['s:I | v:would learn | o:Japanese | x:if I had more time'] }),
  F('condicional', 'lottery', 'x:what | v:would | s:you | v:do | x:if you won the lottery', [['will', 'cond2']], Q({ ...IMAGINA, dibujos: d('mat-monedas') }),
    { otras: ['x:if you won the lottery, | x:what | v:would | s:you | v:do'] }),
  F('condicional', 'pass', 'x:if she studies, | s:she | v:will pass', [['studied', 'cond1']], A({ ...PUEDE, dibujos: d(NINA, 'esc-diploma') }),
    { otras: ['s:she | v:will pass | x:if she studies'] }),
  F('condicional', 'sea', 'x:if I lived by the sea, | s:I | v:would swim', [['live', 'cond2']], A({ ...IMAGINA, dibujos: d('lug-playa') }),
    { otras: ['s:I | v:would swim | x:if I lived by the sea'] }),
  F('condicional', 'train', "x:if you don't hurry, | s:you | v:will miss | o:the train", [['would', 'cond1']], A({ ...PUEDE, dibujos: d('tra-tren') }),
    { otras: ["s:you | v:will miss | o:the train | x:if you don't hurry"] }),
  F('condicional', 'go-out', 's:we | v:would go out | x:if it stopped raining', [['stops', 'cond2']], A({ ...IMAGINA, dibujos: d('nat-lluvia') }),
    { otras: ['x:if it stopped raining, | s:we | v:would go out'] }),
  F('condicional', 'calls', 'x:if he calls, | s:I | v:will tell | o:him', [['call', '3sg', 'calls', 'if he calls'], ['would', 'cond1']], A({ ...PUEDE, dibujos: d('idi-telefono') }),
    { otras: ['s:I | v:will tell | o:him | x:if he calls'] }),
  F('condicional', 'car', 'x:if they had a car, | s:they | v:would drive', [['has', 'cond2'], ['will', 'cond2']], A({ ...IMAGINA, dibujos: d('tra-coche') }),
    { otras: ['s:they | v:would drive | x:if they had a car'] }),
  F('condicional', 'sunny', 'x:if it is sunny, | s:we | v:will swim', [['was', 'cond1']], A({ ...PUEDE, dibujos: d('nat-sol', 'lug-playa') }),
    { otras: ['s:we | v:will swim | x:if it is sunny'] }),
  F('condicional', 'asked', 'v:would | s:you | v:help | o:me | x:if I asked', [['will', 'cond2'], ['helping', 'cond2']], Q(IMAGINA),
    { otras: ['x:if I asked, | v:would | s:you | v:help | o:me'] }),
  F('condicional', 'hello', 'x:if I see her, | s:I | v:will say | o:hello', [['seen', 'cond1'], ['would', 'cond1']], A({ ...PUEDE, dibujos: d(NINA) }),
    { otras: ['s:I | v:will say | o:hello | x:if I see her'] }),
  F('condicional', 'rich', 'x:if I were rich, | s:I | v:would buy | o:a house', [['will', 'cond2']], A({ ...IMAGINA, dibujos: d('lug-casa') }),
    { otras: ['s:I | v:would buy | o:a house | x:if I were rich'] }),
];

/* ── Relativos: who, which, where, whose ── */

const RELATIVOS: FraseAvion[] = [
  F('relativos', 'next-door', 's:the woman | x:who lives next door | v:is | o:a doctor', [['which', 'who', 'who', 'the woman who lives']], A({ dibujos: d('pro-medico', 'lug-casa') })),
  F('relativos', 'born', 's:this | v:is | o:the house | x:where I was born', [['which', 'where-rel', 'where', 'the house where I was born']], A({ dibujos: d('lug-casa') })),
  F('relativos', 'whose-father', 's:I | v:have | o:a friend | x:whose father is a pilot', [['who', 'whose', 'whose', 'a friend whose father']], A({ dibujos: d('val-amigos', 'pro-piloto') })),
  F('relativos', 'boring', 's:the book | x:which I read | v:was | o:boring', [['who', 'which', 'which', 'the book which I read']], A({ ...AYER, dibujos: d('esc-libro') }),
    { dorada: { palabra: 'very', en: ['s:the book | x:which I read | v:was | o:very boring'] } }),
  F('relativos', 'singing', 'v:do | s:you | v:know | o:the boy | x:who is singing', [['which', 'who', 'who', 'the boy who is singing']], Q({ dibujos: d(NINO, 'obj-microfono') })),
  F('relativos', 'clothes', 's:that | v:is | o:the shop | x:where I buy my clothes', [['which', 'where-rel', 'where', 'the shop where I buy']], A({ dibujos: d('lug-tienda', 'rop-ropa') })),
  F('relativos', 'cake', 's:the cake | x:which you made | v:was | o:delicious', [['who', 'which', 'which', 'the cake which you made'], ['maked', 'pasado-irr', 'made', 'make, made']],
    A({ ...AYER, dibujos: d('com-tarta') })),
  F('relativos', 'helped', 's:he | v:is | o:the man | x:who helped us', [['which', 'who', 'who', 'the man who helped us'], ['whose', 'whose-no', 'who', 'the man who helped us']], A()),
  F('relativos', 'pilot', 's:a pilot | v:is | o:a person | x:who flies planes', [['which', 'who', 'who', 'a person who flies'], ['fly', '3sg', 'flies', 'a person who flies']],
    A({ dibujos: d('pro-piloto', 'tra-avion') })),
  F('relativos', 'film', 's:the film | x:which we saw | v:was | o:great', [['who', 'which', 'which', 'the film which we saw'], ['seen', 'pasado-part', 'saw']], A(AYER)),
  F('relativos', 'bike', 's:this | v:is | o:the girl | x:whose bike was stolen', [['who', 'whose', 'whose', 'the girl whose bike'], ['which', 'whose', 'whose', 'the girl whose bike']],
    A({ dibujos: d(NINA, 'tra-bicicleta') })),
  F('relativos', 'bus', 'v:is | s:this | o:the bus | x:which goes to the beach', [['who', 'which', 'which', 'the bus which goes'], ['go', '3sg', 'goes', 'the bus which goes']],
    Q({ dibujos: d('tra-autobus', 'lug-playa') })),
  F('relativos', 'town', 's:the town | x:where my grandparents live | v:is | o:small', [['which', 'where-rel', 'where', 'the town where they live']],
    A({ dibujos: d('per-abuela', 'per-abuelo') })),
  F('relativos', 'students', 's:students | x:who work hard | v:pass | o:their exams', [['which', 'who', 'who', 'students who work hard'], ['works', 'no-3sg', 'work', 'students who work']],
    A({ dibujos: d('esc-diploma') })),
  F('relativos', 'phone', 's:the phone | x:which I bought | v:is | o:broken', [['who', 'which', 'which', 'the phone which I bought']], A({ dibujos: d('tec-movil') })),
];

/* ── Estilo indirecto: said, told y asked (lo que se dijo va en el billete) ── */

const preg = (w: string, ej: string) => ({ regla: 'indirecto-preg', claves: [w], ej });

const INDIRECTO: FraseAvion[] = [
  F('indirecto', 'tired', 's:she | v:said | x:that she was tired', [['told', 'said-told']], A({ pista: '“I am tired.”', dibujos: d(NINA) }),
    { dorada: { palabra: 'very', en: ['s:she | v:said | x:that she was very tired'] } }),
  F('indirecto', 'hungry', 's:he | v:told | o:me | x:that he was hungry', [['said', 'said-told']], A({ pista: '“I am hungry.”', dibujos: d(NINO) })),
  F('indirecto', 'where-lived', 's:she | v:asked | o:me | x:where I lived', [['did', 'indirecto-did', undefined, 'where I lived'], ['do', 'indirecto-did', undefined, 'where I lived']],
    A({ pista: '“Where do you live?”', dibujos: d(NINA) }), { patron: preg('lived', 'where I lived') }),
  F('indirecto', 'football', 's:he | v:asked | o:me | x:if I liked football', [['that', 'asked-if', 'if', 'he asked me if'], ['did', 'indirecto-did', undefined, 'if I liked football']],
    A({ pista: '“Do you like football?”', dibujos: d(NINO, 'dep-futbol') }), { patron: preg('liked', 'if I liked football') }),
  F('indirecto', 'door', 's:the teacher | v:told | o:us | x:to close the door', [['said', 'said-told'], ['closing', 'told-to', 'close', 'told us to close']],
    A({ pista: '“Close the door.”', dibujos: d('pro-docente') })),
  F('indirecto', 'careful', 's:my mum | v:told | o:me | x:to be careful', [['said', 'said-told']], A({ pista: '“Be careful.”' })),
  F('indirecto', 'lost', 's:they | v:said | x:that they were lost', [['told', 'said-told']], A({ pista: '“We are lost.”', dibujos: d('val-amigos') })),
  F('indirecto', 'come', "s:she | v:told | o:him | x:that she couldn't come", [['said', 'said-told']], A({ pista: '“I can’t come.”', dibujos: d(NINA) })),
  F('indirecto', 'what-time', 's:he | v:asked | o:me | x:what time it was', [['said', 'asked-preg', 'asked', 'he asked me what time it was']], A({ pista: '“What time is it?”', dibujos: d('mat-reloj') }),
    { patron: preg('was', 'what time it was') }),
  F('indirecto', 'worry', 's:she | v:told | o:me | x:not to worry', [['said', 'said-told'], ["don't", 'told-not', 'not', 'told me not to worry']], A({ pista: '“Don’t worry.”' })),
  F('indirecto', 'call', 's:he | v:said | x:that he would call | t:later', [['told', 'said-told']], A({ pista: '“I will call later.”', dibujos: d('idi-telefono') })),
  F('indirecto', 'ready', 's:they | v:asked | o:us | x:if we were ready', [['that', 'asked-if', 'if', 'they asked us if']], A({ pista: '“Are you ready?”' }),
    { patron: preg('were', 'if we were ready') }),
  F('indirecto', 'sad', 's:she | v:asked | o:me | x:why I was sad', [['said', 'asked-preg', 'asked', 'she asked me why I was sad']], A({ pista: '“Why are you sad?”', dibujos: d(NINA) }),
    { patron: preg('was', 'why I was sad') }),
  F('indirecto', 'closed', 's:he | v:told | o:us | x:that the museum was closed', [['said', 'said-told']], A({ pista: '“The museum is closed.”' })),
  F('indirecto', 'bed', 's:the doctor | v:told | o:me | x:to stay in bed', [['said', 'said-told'], ['staying', 'told-to', 'stay', 'told me to stay']],
    A({ pista: '“Stay in bed.”', dibujos: d('pro-medico', 'hog-cama') })),
];

/* ── Phrasal verbs: con it o them, el pronombre en medio ── */

const pron = (w: string, ej: string) => ({ regla: 'phrasal-pron', claves: [w], ej });

const PHRASAL: FraseAvion[] = [
  F('phrasal', 'radio-off', 'v:turn | o:it | v:off', [['them', 'it-them']], A({ dibujos: d('obj-radio') }), { patron: pron('off', 'turn it off') }),
  F('phrasal', 'glasses-on', 'v:put | o:them | v:on', [['it', 'it-them']], A({ dibujos: d('tie-gafas') }), { patron: pron('on', 'put them on') }),
  F('phrasal', 'ball-up', 'v:pick | o:it | v:up', [['them', 'it-them']], A({ dibujos: d('jue-pelota') }), { patron: pron('up', 'pick it up') }),
  F('phrasal', 'radio-down', 'v:can | s:you | v:turn | o:it | v:down', [['them', 'it-them'], ['turning', 'modal-base', 'turn', 'can you turn']],
    Q({ dibujos: d('obj-radio') }), { patron: pron('down', 'turn it down') }),
  F('phrasal', 'give-back', 'v:give | o:them | v:back | x:to me', [['it', 'it-them']], A({ dibujos: d('esc-lapices') }), { patron: pron('back', 'give them back') }),
  F('phrasal', 'looked-up', 's:I | v:looked | o:it | v:up | x:in the dictionary', [['look', 'pasado-cuando', 'looked']], A({ ...AYER, dibujos: d('esc-libro') }),
    { patron: pron('up', 'looked it up') }),
  F('phrasal', 'music-down', 'v:turn | o:the music | v:down', [['turns', 'imperativo', 'turn', 'turn the music down']], A({ dibujos: d('mus-clave') }),
    { otras: ['v:turn | v:down | o:the music'] }),
  F('phrasal', 'lights-off', 'v:could | s:you | v:switch | o:the lights | v:off', [['switching', 'modal-base', 'switch', 'could you switch']],
    Q({ dibujos: [{ id: 'hog-lampara', n: 2 }] }), { otras: ['v:could | s:you | v:switch | v:off | o:the lights'] }),
  F('phrasal', 'pick-you-up', 's:I | v:will pick | o:you | v:up | t:at six', [['picking', 'will-base', 'pick', 'I will pick']], A({ cuando: 'manana', dibujos: d('mat-reloj') }),
    { otras: ['t:at six, | s:I | v:will pick | o:you | v:up'] }),
  F('phrasal', 'read-out', 'v:read | o:it | v:out', [['them', 'it-them']], A({ dibujos: d('idi-carta') }), { patron: pron('out', 'read it out') }),
  F('phrasal', 'throw-away', 'v:throw | o:them | v:away', [['it', 'it-them']], A({ dibujos: d('rop-calcetines') }), { patron: pron('away', 'throw them away') }),
  F('phrasal', 'give-up', "v:don't give | v:up", [['giving', 'imperativo', 'give', "don't give up"], ['gives', 'imperativo', 'give', "don't give up"]], A()),
  F('phrasal', 'looking-after', 's:she | v:is looking after | o:her little brother', [['look', 'be-ing', 'looking', 'she is looking']],
    A({ cuando: 'ahora', dibujos: d(NINA, NINO) })),
  F('phrasal', 'ran-out', 's:we | v:ran out | o:of milk', [['runned', 'pasado-irr', 'ran', 'run, ran'], ['run', 'pasado-cuando', 'ran']], A({ ...AYER, dibujos: d('mat-jarra') })),
  F('phrasal', 'write-down', 'v:write | o:it | v:down', [['them', 'it-them'], ['writes', 'imperativo', 'write', 'write it down']], A({ dibujos: d('idi-telefono') }),
    { patron: pron('down', 'write it down') }),
  F('phrasal', 'lamps-on', 'v:turn | o:them | v:on', [['it', 'it-them']], A({ dibujos: [{ id: 'hog-lampara', n: 2 }] }), { patron: pron('on', 'turn them on') }),
  F('phrasal', 'tv-off', 'v:could | s:you | v:turn | o:the TV | v:off', [['turning', 'modal-base', 'turn', 'could you turn']], Q(),
    { otras: ['v:could | s:you | v:turn | v:off | o:the TV'] }),
  F('phrasal', 'took-back', 's:I | v:took | o:it | v:back | l:to the shop', [['them', 'it-them']], A({ ...AYER, dibujos: d('rop-vestido') }),
    { patron: pron('back', 'took it back') }),
  F('phrasal', 'switched-off', 's:he | v:switched | o:them | v:off', [['it', 'it-them']], A({ ...AYER, dibujos: [{ id: 'hog-lampara', n: 3 }] }),
    { patron: pron('off', 'switched them off') }),
  F('phrasal', 'look-after', 'v:can | s:you | v:look after | o:my dog', [['looking', 'modal-base', 'look', 'can you look']], Q({ dibujos: d('ani-perro') })),
];

/* ── used to (antes sí, ahora no) y be used to (estar acostumbrado) ── */

const COSTUMBRE: FraseAvion[] = [
  F('costumbre', 'piano', 's:I | v:used to play | o:the piano', [['playing', 'used-to', 'play', 'used to play']], A({ ...ANTES, dibujos: d('mus-piano') })),
  F('costumbre', 'getting-up', 's:she | v:is used to getting up | t:early', [['get', 'be-used-to', 'getting', 'used to getting up'], ['are', 'be-persona', 'is']],
    A({ cuando: 'cada-dia', dibujos: d(NINA, 'tie-amanecer') })),
  F('costumbre', 'paris', 's:she | v:used to live | l:in Paris', [['living', 'used-to', 'live', 'used to live']], A({ ...ANTES, dibujos: d(NINA) })),
  F('costumbre', 'city', 's:he | v:is used to living | l:in a big city', [['live', 'be-used-to', 'living', 'used to living'], ['are', 'be-persona', 'is']],
    A({ dibujos: d(NINO, 'lug-ciudad') })),
  F('costumbre', 'long-hair', 'v:did | s:you | v:use to have | o:long hair', [['used', 'didnt-use', 'use', 'did you use to'], ['do', 'pasado-cuando', 'did']], Q(ANTES)),
  F('costumbre', 'vegetables', "s:he | v:didn't use to like | o:vegetables", [['used', 'didnt-use', 'use', "didn't use to"]], A({ ...ANTES, dibujos: d(NINO, 'com-brocoli') })),
  F('costumbre', 'walk', 's:my grandparents | v:used to walk | l:to school', [['walking', 'used-to', 'walk', 'used to walk']], A({ ...ANTES, dibujos: d('per-abuela', 'per-abuelo') })),
  F('costumbre', 'left', "s:she | v:isn't used to driving | l:on the left", [['drive', 'be-used-to', 'driving', 'used to driving'], ["aren't", 'be-persona', "isn't"]],
    A({ dibujos: d(NINA, 'tra-coche') })),
  F('costumbre', 'cinema', 'v:there used to be | o:a cinema | l:here', [['are', 'used-to', 'be', 'there used to be']], A({ ...ANTES, dibujos: d('lug-ciudad') })),
  F('costumbre', 'cold', 's:they | v:are used to | o:the cold', [['use', 'be-used-to', 'used', 'they are used to']], A({ dibujos: d('est-invierno') })),
  F('costumbre', 'dark', 's:I | v:used to be | o:afraid of the dark', [['been', 'used-to', 'be', 'used to be'], ['being', 'used-to', 'be', 'used to be']],
    A({ ...ANTES, dibujos: d('tie-noche') })),
  F('costumbre', 'glasses', 'v:are | s:you | v:used to wearing | o:glasses', [['wear', 'be-used-to', 'wearing', 'used to wearing']], Q({ dibujos: d('tie-gafas') })),
  F('costumbre', 'camping', 's:we | v:used to go | o:camping | t:every summer', [['going', 'used-to', 'go', 'used to go']], A({ ...ANTES, dibujos: d('est-verano') }),
    { otras: ['t:every summer, | s:we | v:used to go | o:camping'] }),
  F('costumbre', 'shy', 's:he | v:used to be | o:very shy', [['being', 'used-to', 'be', 'used to be']], A({ ...ANTES, dibujos: d(NINO) })),
];

export const FRASES_E34: readonly FraseAvion[] = [...PERFECTO, ...PASIVA, ...CONDICIONAL, ...RELATIVOS, ...INDIRECTO, ...PHRASAL, ...COSTUMBRE];
