/**
 * «Puzlabras», castellano, 1.º y 2.º de Primaria (docs/JUEGOS_DISENO.md, apartado 15.6): síntesis silábica, solo con
 * dibujo. «Sílabas directas» (1.º): solo sílabas de consonante y vocal o de una vocal, con la vocal cambiada como
 * gemela, y diez anagramas (`~`), en los que solo decide el dibujo. «Trabadas e inversas» (2.º): trabadas, inversas y
 * mixtas, con la trabada desordenada (pla y pal, car y cra) y la inversa al revés (is y si) como gemelas. Las sílabas
 * son las del diccionario de dibujos, ya escritas y probadas.
 */
import type { GrupoBanco } from './tipos';

export const ES_P12: readonly GrupoBanco[] = [
  {
    lengua: 'es', tramo: 'p12', foco: 'directas', palabras: `
ga-to @ani-gato ~
lo-bo @cue-lobo ~
ca-sa @lug-casa ~
va-ca @ani-vaca ~
pe-ra @com-pera ~
mo-to @tra-moto ~
co-po @nat-copo ~
ma-go @cue-mago ~
ca-ma @hog-cama ~
pa-to @ani-pato ~
a-be-ja @ani-abeja
ba-lle-na @ani-ballena
bú-ho @ani-buho
ca-ba-llo @ani-caballo
co-ne-jo @ani-conejo
ga-lli-na @ani-gallina
ji-ra-fa @ani-jirafa
ma-ri-po-sa @ani-mariposa !
mo-no @ani-mono
o-so @ani-oso
o-ve-ja @ani-oveja
pá-ja-ro @ani-pajaro
pe-rro @ani-perro
ra-na @ani-rana
zo-rro @ani-zorro
he-la-do @com-helado
pa-ta-ta @com-patata
to-ma-te @com-tomate
ca-la-ba-za @fes-calabaza !
o-jo @cue-ojo
o-re-ja @cue-oreja
ma-no @cue-mano
ha-da @cue-hada
si-re-na @cue-sirena
va-ri-ta @cue-varita
mo-li-no @cue-molino
co-ro-na @his-corona
mo-chi-la @esc-mochila
pi-za-rra @esc-pizarra
me-da-lla @esc-medalla
á-ba-co @mat-abaco
cu-bo @mat-cubo
co-no @mat-cono
lla-ve @obj-llave
ve-la @obj-vela
pi-la @cie-bateria
se-má-fo-ro @seg-semaforo !
me-sa @hog-mesa
o-lla @hog-olla
te-lé-fo-no @idi-telefono !
cá-ma-ra @tec-camara
co-che @tra-coche
pa-ti-ne-te @tra-patinete !
co-he-te @esp-cohete
lu-na @esp-luna
se-ta @nat-seta
pe-lo-ta @jue-pelota
co-me-ta @jue-cometa
pe-lu-che @jue-peluche
re-ga-lo @val-regalo
xi-ló-fo-no @mus-xilofono !
fa-ro @lug-faro
pi-rá-mi-de @his-piramide !
mé-di-co @pro-medico
co-ci-ne-ro @pro-cocinero !
pa-na-de-ro @pro-panadero !
pi-lo-to @pro-piloto
hi-po-pó-ta-mo @ani-hipopotamo !
` },
  {
    lengua: 'es', tramo: 'p12', foco: 'trabadas', palabras: `
ce-bra @ani-cebra
co-co-dri-lo @ani-cocodrilo !
bró-co-li @com-brocoli
fre-sa @com-fresa
plá-ta-no @com-platano
ce-re-bro @cue-cerebro
es-tó-ma-go @cue-estomago !
bru-ja @cue-bruja
dra-gón @cue-dragon
prin-ce-sa @cue-princesa
co-fre @obj-cofre
li-bro @esc-libro
es-tu-che @esc-estuche
es-fe-ra @mat-esfera
mi-cró-fo-no @obj-microfono !
es-co-ba @hog-escoba
gri-fo @hog-grifo
or-de-na-dor @tec-ordenador !
ta-ble-ta @tec-tablet
bi-ci-cle-ta @tra-bicicleta !
es-tre-lla @esp-estrella
is-la @nat-isla
a-bri-go @rop-abrigo
glo-bos @fes-globos
trom-pe-ta @mus-trompeta
gran-ja @lug-granja
a-gri-cul-tor @pro-agricultor !
ar-di-lla @ani-ardilla
car-ta @idi-carta
tar-ta @com-tarta
cer-do @ani-cerdo
tor-tu-ga @ani-tortuga
ca-ra-col @ani-caracol
hor-mi-ga @ani-hormiga
pul-po @ani-pulpo
cas-co @seg-casco
cas-ti-llo @his-castillo
fan-tas-ma @cue-fantasma
cas-ca-da @nat-cascada
pin-tor @pro-pintor
ves-ti-do @rop-vestido
pla-ya @lug-playa
hos-pi-tal @lug-hospital
ár-bol @nat-arbol
` },
];
