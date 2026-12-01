/**
 * «Puzlabras», valencià, 1r i 2n de Primària (docs/JUEGOS_DISENO.md, apartat 15.6): síntesi sil·làbica, només amb
 * dibuix. **Només paraules en què la síl·laba que es diu i la que s'escriu coincideixen**: fora els dígrafs que es
 * parteixen (rr, ss, l·l, tx, tg, tj, tz, sc, xc), la «ix» i, en «Síl·labes directes» (1r), les vocals juntes; en
 * «Trabades i inverses» (2n), només els diftongs decreixents freqüents (au, eu). La ll i la ny sí que hi entren: són un
 * sol so i no es parteixen. Les paraules són les del diccionari de dibuixos sense marca `dubtosa`; les síl·labes, escrites
 * a mà i comprovades amb `silabesVa`.
 */
import type { GrupoBanco } from './tipos';

export const VA_P12: readonly GrupoBanco[] = [
  {
    lengua: 'va', tramo: 'p12', foco: 'directas', palabras: `
ca-sa @lug-casa ~
va-ca @ani-vaca ~
a-be-lla @ani-abeja
ba-le-na @ani-ballena
do-fí @ani-delfin
ga-lli-na @ani-gallina
gi-ra-fa @ani-jirafa
pa-pa-llo-na @ani-mariposa !
mi-co @ani-mono
o-ve-lla @ani-oveja
ra-bo-sa @ani-zorro
po-ma @com-manzana
pe-ra @com-pera
to-ma-ca @com-tomate
o-re-lla @cue-oreja
fa-da @cue-hada
si-re-na @cue-sirena
va-re-ta @cue-varita
mo-lí @cue-molino
co-ro-na @his-corona
me-da-lla @esc-medalla
pi-la @cie-bateria
sa-bó @hog-jabon
o-lla @hog-olla
ra-to-lí @tec-raton
cà-me-ra @tec-camara
mo-to @tra-moto
llu-na @esp-luna
i-lla @nat-isla
co-va @nat-cueva
pi-lo-ta @jue-pelota
pi-rà-mi-de @his-piramide !
` },
  {
    lengua: 'va', tramo: 'p12', foco: 'trabadas', palabras: `
ze-bra @ani-cebra
co-co-dril @ani-cocodrilo
gra-no-ta @ani-rana
plà-tan @com-platano
es-tó-mac @cue-estomago
prin-ce-sa @cue-princesa
co-fre @obj-cofre
lli-bre @esc-libro
es-fe-ra @mat-esfera
es-pel-ma @obj-vela
mi-crò-fon @obj-microfono
gra-ne-ra @hog-escoba
or-di-na-dor @tec-ordenador !
bi-ci-cle-ta @tra-bicicleta !
es-tre-lla @esp-estrella
ar-bre @nat-arbol
as-tro-nau-ta @esp-astronauta !
plu-ja @nat-lluvia
a-bric @rop-abrigo
gron-xa-dor @jue-columpio
trom-pe-ta @mus-trompeta
flau-ta @mus-flauta
gran-ja @lug-granja
ca-ra-gol @ani-caracol
co-nill @ani-conejo
ca-vall @ani-caballo
e-le-fant @ani-elefante
for-mi-ga @ani-hormiga
o-cell @ani-pajaro
tor-tu-ga @ani-tortuga
ma-mut @his-mamut
ge-lat @com-helado
ta-ron-ja @com-naranja
pas-tís @com-tarta
cer-vell @cue-cerebro
fan-tas-ma @cue-fantasma
u-ni-corn @cue-unicornio
cas-tell @his-castillo
ti-so-res @esc-tijeras
mo-ne-des @mat-monedas
cam-pa-na @obj-campana
llan-ter-na @obj-linterna
ba-lan-ça @mat-balanza
i-mant @cie-iman
ro-bot @cie-robot
se-mà-for @seg-semaforo
làm-pa-da @hog-lampara
te-lè-fon @idi-telefono
car-ta @idi-carta
mò-bil @tec-movil
pa-ti-net @tra-patinete
bo-let @nat-seta
cac-tus @nat-cactus
mun-ta-nya @nat-montana
vol-cà @nat-volcan
cas-ca-da @nat-cascada
bo-tes @tie-botas
cal-ce-tins @rop-calcetines !
ves-tit @rop-vestido
sa-ba-tes @rop-zapatos
bal-du-fa @jue-peonza
pa-tins @dep-patines
re-gal @val-regalo
tam-bor @mus-tambor
xi-lò-fon @mus-xilofono
hos-pi-tal @lug-hospital
bom-ber @pro-bombero
for-ner @pro-panadero
pi-lot @pro-piloto
pin-tor @pro-pintor
hi-po-pò-tam @ani-hipopotamo !
` },
];
