/**
 * «Puzlabras», valencià, 5é i 6é de Primària (docs/JUEGOS_DISENO.md, apartat 15.6), amb definició (i el dibuix si n'hi
 * ha). **Només síl·labes**: «Diftongs, hiats i dièresi» (la bessona és el tall equivocat: el diftong partit, ai-gua i
 * a-i-gua, o l'hiat ajuntat, sín-dri-a i sín-dria; la dièresi i la ix tenen la seua regla) i «Paraules llargues».
 * «Prefixos i sufixos», més avant: la segmentació l'ha de revisar abans un docent de valencià. Ho comprova `silabesVa`.
 */
import type { GrupoBanco } from './tipos';

export const VA_P56: readonly GrupoBanco[] = [
  {
    lengua: 'va', tramo: 'p56', foco: 'vocales', palabras: `
ai-gua @com-agua = Líquid transparent que bevem.
pa-rai-gua @tie-paraguas = Servix per a no banyar-se quan plou.
cre-ï-lla @com-patata = Tubercle que es menja fregit o bullit.
ra-ïm @com-uvas = Fruit de la vinya, en grans, que creix als ceps.
brui-xa @cue-bruja = Dona dels contes que fa encanteris.
ma-dui-xa @com-fresa = Fruit roig i xicotet amb llavoretes per fora.
ai-xe-ta @hog-grifo = Per on ix l'aigua a la cuina o al bany.
llau-ra-dor @pro-agricultor ! = Persona que treballa la terra.
tau-ró @ani-tiburon = Peix gran amb moltes dents.
sín-dri-a @com-sandia = Fruita grossa, verda per fora i roja per dins.
sa-fa-nò-ri-a @com-zanahoria ! = Hortalissa taronja i allargada.
di-no-sau-re @his-dinosaurio ! = Rèptil enorme que va viure fa milions d'anys.
au-ri-cu-lars @tec-auriculares ! = Aparell per a escoltar música sense molestar.
tau-la @hog-mesa = Moble amb potes per a menjar o escriure.
cui-ner @pro-cocinero = Persona que cuina en un restaurant.
lle-ó @ani-leon = Felí amb melena, el rei de la selva.
a-vi-ó @tra-avion = Vehicle amb ales que vola.
ca-mi-ó @tra-camion = Vehicle gran que porta càrregues pesades.
pi-a-no @mus-piano = Instrument de tecles blanques i negres.
vi-o-lí @mus-violin = Instrument de corda que es toca amb un arc.
rà-di-o @obj-radio = Aparell per a escoltar notícies i música.
po-ci-ó @cue-pocion = Beguda màgica dels contes.
au-to-bús @tra-autobus = Vehicle gran per a molts viatgers.
flau-ta @mus-flauta = Instrument de vent amb forats.
as-tro-nau-ta @esp-astronauta ! = Persona que viatja a l'espai.
am-bu-làn-ci-a @tra-ambulancia ! = Vehicle que porta els malalts a l'hospital.
bi-bli-o-te-ca @lug-biblioteca ! = Lloc on es lligen i es deixen llibres.
co-et @esp-cohete = Nau que puja fins a l'espai.
cai-xa = Capsa per a guardar coses.
cui-na = Lloc de la casa on es fa el menjar.
ciu-tat = Població gran amb molts carrers.
teu-la-da = Part de dalt d'una casa, que la cobrix.
fei-na = Treball que s'ha de fer.
rei-na = Dona que regna en un país.
boi-ra = Núvol baix que no deixa veure bé.
ai-re = El que respirem.
bai-xar = Anar cap avall.
coi-xí = Bossa tova per a posar el cap al llit.
pei-xe-ra = Recipient amb aigua per als peixos.
ca-laix = Caixa que s'obri estirant d'un moble.
diu-men-ge = Dia de la setmana que va després del dissabte.
ve-í = Persona que viu al teu costat.
pa-ís = Territori amb les seues fronteres.
ve-ï-na = Dona que viu al teu costat.
ru-ï-na = Restes d'un edifici molt antic.
o-ï-da = Sentit amb què sentim els sons.
po-e-ma = Text escrit en versos.
te-a-tre = Lloc on es representen obres.
o-ce-à = Mar molt gran.
mu-seu = Lloc on s'exposen obres d'art.
po-li-ci-a = Persona que vigila que es complisquen les lleis.
his-tò-ri-a = Allò que va passar fa temps.
fa-mí-li-a = Pares, germans i altres parents.
far-mà-ci-a = Botiga on venen medicines.
gà-bi-a = Caixa amb barrots per a un ocell.
au-la = Sala de l'escola on es fan les classes.
beu-re = Prendre un líquid.
veu-re = Mirar amb els ulls.
llau-na = Recipient de metall per a conserves.
pau-sa = Parada curta.
` },
  {
    lengua: 'va', tramo: 'p56', foco: 'largas', palabras: `
pa-pa-llo-na @ani-mariposa = Insecte amb ales grans de colors.
hi-po-pò-tam @ani-hipopotamo ! = Animal enorme que viu als rius d'Àfrica.
cal-cu-la-do-ra @esc-calculadora ! = Aparell per a fer comptes.
or-di-na-dor @tec-ordenador = Màquina amb pantalla per a treballar i jugar.
bi-ci-cle-ta @tra-bicicleta = Vehicle de dues rodes amb pedals.
he-li-còp-ter @tra-helicoptero ! = Aparell que vola amb unes aspes al damunt.
pi-rà-mi-de @his-piramide = Construcció de pedra amb la punta dalt.
mi-cros-co-pi @esc-microscopio = Aparell per a veure coses molt xicotetes.
co-co-dril @ani-cocodrilo = Rèptil gran de boca llarga que viu als rius.
ca-ra-bas-sa @fes-calabaza = Fruit gros i taronja de la tardor.
es-qui-rol @ani-ardilla = Animal xicotet de cua llarga que viu als arbres.
gron-xa-dor @jue-columpio = Seient penjat per a balancejar-se.
llan-ter-na @obj-linterna = Llum xicoteta que es porta a la mà.
ma-te-mà-ti-ques ! = Àrea de l'escola amb nombres, comptes i figures.
pri-ma-ve-ra = Estació de l'any en què ixen les flors.
xo-co-la-te = Dolç de cacau que es menja en rajola o es beu.
ca-mi-se-ta = Peça de roba de màniga curta.
ar-ma-ri = Moble per a guardar la roba.
gra-pa-do-ra = Màquina per a unir fulls amb grapes.
me-ra-ve-lla = Cosa que causa admiració.
a-ni-ver-sa-ri ! = Dia en què es complixen anys d'una cosa.
a-ven-tu-ra = Fet emocionant i inesperat.
car-re-te-ra = Camí ample per als cotxes.
tor-na-vís = Eina per a collar i descollar cargols.
es-pa-gue-tis = Pasta llarga i prima.
re-fri-ge-ra-dor ! = Aparell que refreda els aliments.
ve-te-ri-na-ri ! = Metge dels animals.
in-ven-tor = Persona que crea coses noves.
e-xer-ci-ci = Activitat per a practicar o fer esport.
te-le-vi-sor ! = Aparell per a veure programes i pel·lícules.
ca-len-da-ri = Full amb els dies, les setmanes i els mesos.
pa-pe-re-ra = Cubell per a tirar els papers.
di-ver-ti-ment = Allò que ens fa passar-ho bé.
mo-nu-ment = Construcció per a recordar algú o alguna cosa.
or-ques-tra = Grup de músics que toquen junts.
dic-ci-o-na-ri ! = Llibre amb les paraules i el que volen dir.
pel-lí-cu-la ! = Història que es veu al cine o a la tele.
es-co-la = Centre on van els xiquets i les xiquetes a aprendre.
cin-tu-ró = Cinta que subjecta els pantalons.
ma-gat-zem = Lloc on es guarden mercaderies.
` },
];
