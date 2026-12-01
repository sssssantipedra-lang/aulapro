/**
 * «Puzlabras», castellano, 3.º y 4.º de Primaria (docs/JUEGOS_DISENO.md, apartado 15.6), con dibujo o definición.
 * «Palabras largas»: de 3 a 5 sílabas, con los diptongos sin partir. «Ortografía de la sílaba»: la gemela es la misma
 * sílaba con otra grafía (qu y c, gu y g, gü y gu, m y n delante de p y b, la h que no suena) o, con la rr, la sílaba
 * con una sola r («pe-ro» es otra palabra) y el corte equivocado («per-ro»). Sin s, z y c (seseo), ll e y (yeísmo) ni b
 * y v. Las palabras que empiezan por hue- no entran: «ue» no es una sílaba que exista sola.
 */
import type { GrupoBanco } from './tipos';

export const ES_P34: readonly GrupoBanco[] = [
  {
    lengua: 'es', tramo: 'p34', foco: 'largas', palabras: `
e-le-fan-te @ani-elefante
ma-ri-po-sa @ani-mariposa
co-co-dri-lo @ani-cocodrilo
ser-pien-te @ani-serpiente
ti-bu-rón @ani-tiburon
tor-tu-ga @ani-tortuga
di-no-sau-rio @his-dinosaurio !
man-za-na @com-manzana
na-ran-ja @com-naranja
za-na-ho-ria @com-zanahoria
cas-ta-ñas @fes-castanas
co-ra-zón @cue-corazon
pul-mo-nes @cue-pulmones
fan-tas-ma @cue-fantasma
u-ni-cor-nio @cue-unicornio
cas-ti-llo @his-castillo
ti-je-ras @esc-tijeras
lá-pi-ces @esc-lapices
cal-cu-la-do-ra @esc-calculadora !
pe-ga-men-to @esc-pegamento
pin-ce-les @art-pinceles
mo-ne-das @mat-monedas
lin-ter-na @obj-linterna
ba-lan-za @mat-balanza
au-ri-cu-la-res @tec-auriculares !
au-to-bús @tra-autobus
sub-ma-ri-no @tra-submarino
mon-ta-ña @nat-montana
cas-ca-da @nat-cascada
cal-ce-ti-nes @rop-calcetines !
ves-ti-do @rop-vestido
za-pa-tos @rop-zapatos
pa-ti-nes @dep-patines
ma-ra-cas @mus-maracas
bi-ci-cle-ta @tra-bicicleta
or-de-na-dor @tec-ordenador
mi-cros-co-pio @esc-microscopio !
as-tro-nau-ta @esp-astronauta !
es-tre-lla @esp-estrella
pa-na-de-ro @pro-panadero
co-ci-ne-ro @pro-cocinero
te-lé-fo-no @idi-telefono
se-má-fo-ro @seg-semaforo
a-gri-cul-tor @pro-agricultor
pe-lu-che @jue-peluche
co-ro-na @his-corona
va-ri-ta @cue-varita
ma-te-má-ti-cas ! = Área de la escuela con números, cuentas y figuras.
cho-co-la-te = Dulce de cacao que se come en tableta o se bebe.
ca-ra-me-lo = Golosina dulce y pequeña que se chupa.
ve-ra-no = Estación del año más calurosa, la de las vacaciones.
in-vier-no = Estación del año más fría.
o-to-ño = Estación en la que se caen las hojas de los árboles.
pri-ma-ve-ra ! = Estación del año en la que salen las flores.
sá-ba-do = Día de la semana que va antes del domingo.
do-min-go = Último día de la semana.
miér-co-les = Día de la semana que va entre el martes y el jueves.
dic-cio-na-rio ! = Libro con las palabras y lo que significan.
ma-ri-ne-ro = Persona que trabaja en un barco.
mú-si-ca = Arte de combinar sonidos.
pe-lí-cu-la ! = Historia que se ve en el cine o en la tele.
ca-mi-se-ta = Prenda de manga corta para el cuerpo.
pan-ta-lo-nes ! = Prenda que cubre cada pierna por separado.
` },
  {
    lengua: 'es', tramo: 'p34', foco: 'ortografia', palabras: `
que-so @com-queso
es-que-le-to @cue-esqueleto !
par-que @lug-parque
blo-ques @jue-bloques
pa-que-te = Caja envuelta que se envía o se regala.
ra-que-ta = Pala con red para jugar al tenis.
má-qui-na = Aparato que hace un trabajo él solo.
mos-qui-to = Insecto pequeño que pica y zumba.
es-qui-na = Lugar donde se juntan dos calles.
pe-que-ño = Lo contrario de grande.
ma-qui-lla-je ! = Pinturas que se ponen en la cara.
ta-qui-lla = Ventanilla donde se compran las entradas.
mo-que-ta = Tela gruesa que cubre el suelo de una habitación.
tran-qui-lo = Que está en calma, sin nervios.
ar-que-ro = Persona que dispara flechas con un arco.
quie-to = Que no se mueve.
e-qui-po = Grupo de personas que juegan juntas.
ban-que-ta = Asiento pequeño sin respaldo.
e-ti-que-ta ! = Papel pegado que dice el precio o el nombre.
gui-ta-rra @mus-guitarra
pin-güi-no @ani-pinguino
ci-güe-ña = Ave grande de patas largas que anida en los campanarios.
pa-ra-güe-ro ! = Mueble donde se dejan los paraguas.
bi-lin-güe = Que habla dos lenguas.
an-ti-güe-dad ! = Objeto muy viejo y de mucho valor.
len-güe-ta = Tira de piel del zapato que queda bajo los cordones.
gui-san-te = Legumbre verde, pequeña y redonda.
ju-gue-te = Objeto que sirve para jugar.
ho-gue-ra = Fuego grande que se hace al aire libre.
man-gue-ra = Tubo largo de goma para regar.
gue-par-do = Felino muy rápido con manchas negras.
á-gui-la = Ave grande que vuela muy alto y caza.
gui-ño = Gesto de cerrar un ojo un momento para avisar.
hor-mi-gue-ro ! = Lugar donde viven las hormigas.
cam-pa-na @obj-campana
bom-be-ro @pro-bombero
tam-bor @mus-tambor
trom-pe-ta @mus-trompeta
com-ba = Cuerda para saltar.
am-bu-lan-cia @tra-ambulancia !
cam-bio = Dinero que te devuelven al pagar.
cam-pa-men-to ! = Lugar con tiendas de campaña para pasar unos días.
som-bre-ro = Prenda que se pone en la cabeza para el sol.
hom-bro = Parte del cuerpo donde empieza el brazo.
tiem-po = Lo que miden los relojes.
som-bra = Zona oscura que deja algo que tapa la luz.
ham-bur-gue-sa ! = Carne picada y redonda que se come en un pan.
bom-bi-lla = Lo que da luz en una lámpara.
im-por-tan-te = Que tiene mucho valor o interés.
lim-pio = Que no tiene suciedad.
siem-pre = En todo momento.
tam-bién = Igualmente, además.
em-pu-jar = Mover algo haciendo fuerza contra ello.
tem-pes-tad = Tormenta muy fuerte.
cam-pe-ón = Quien gana una competición.
tem-pra-no = Antes de la hora de siempre.
em-bu-do = Cono para pasar un líquido a una botella.
som-bri-lla = Paraguas grande para la playa.
ham-bre = Ganas de comer.
pe-rro @ani-perro
zo-rro @ani-zorro
pi-za-rra @esc-pizarra
ca-rro = Vehículo con ruedas del que tira un caballo.
to-rre = Edificio alto y estrecho.
ba-rro = Tierra mojada y blanda.
ce-rro = Monte pequeño.
ja-rra = Recipiente con asa para servir el agua.
pa-rra = Planta que trepa y da uvas.
go-rro = Prenda de lana para la cabeza.
ca-rre-te-ra ! = Camino ancho para los coches.
a-rroz = Grano blanco que se cuece y se come.
ta-rro = Recipiente de cristal con tapa.
ma-rrón = Color de la tierra y del chocolate.
te-rre-mo-to ! = Movimiento fuerte del suelo.
ca-rre-ra = Competición para ver quién corre más.
bo-rra-dor = Lo que sirve para borrar.
ce-rra-du-ra ! = Mecanismo de la puerta que se abre con la llave.
co-rre-o = Servicio que lleva las cartas.
ba-rri-ga = Tripa, parte del cuerpo donde está el ombligo.
he-la-do @com-helado
hor-mi-ga @ani-hormiga
ha-da @cue-hada
hos-pi-tal @lug-hospital
he-li-cóp-te-ro @tra-helicoptero !
hi-po-pó-ta-mo @ani-hipopotamo !
ho-ja = Parte verde y plana que crece en las ramas.
hi-lo = Hebra fina para coser.
ha-ri-na = Polvo blanco con el que se hace el pan.
ho-ra = Cada una de las veinticuatro partes del día.
hu-mo = Lo que sale cuando algo se quema.
ha-cha = Herramienta para cortar madera.
her-ma-no = Persona que tiene los mismos padres que tú.
hor-no = Aparato de la cocina para asar.
ha-bi-ta-ción ! = Cada parte de una casa con su puerta.
hu-ra-cán = Viento muy fuerte que gira.
ha-ma-ca = Red que se cuelga para descansar.
ho-tel = Edificio donde se duerme cuando se va de viaje.
hon-go = Ser vivo como la seta o el moho.
ho-yo = Agujero en la tierra.
hi-gue-ra = Árbol que da higos.
` },
];
