/**
 * «Puzlabras», castellano, 5.º y 6.º de Primaria (docs/JUEGOS_DISENO.md, apartado 15.6), con definición (y el dibujo
 * si lo hay). «Prefijos y sufijos»: solo derivación transparente, sin interfijos ni cambios en la raíz (panadero y
 * cafetera, fuera); la gemela es otro prefijo u otro sufijo, y su glosa (`glosas.ts`) dice por qué no va. «Palabras
 * compuestas»: solo las que se unen sin cambio, ni siquiera de tilde (paraguas, arcoíris, pelirrojo y cortaúñas, fuera); las
 * gemelas son otra primera palabra (corta+) o otra segunda (+corchos), así que hay que leer la definición entera. «Diptongos e hiatos»: la gemela es el corte equivocado, el diptongo partido o el hiato juntado.
 */
import type { GrupoBanco } from './tipos';

export const ES_P56: readonly GrupoBanco[] = [
  {
    lengua: 'es', tramo: 'p56', foco: 'morfemas', palabras: `
in>visible [im> des>] = Que no se puede ver.
im>posible [in> re>] = Que no puede ser.
in>útil [im> des>] = Que no sirve para nada.
in>justo [im> des>] = Que no es justo.
in>cómodo [des> im>] = Que no es cómodo.
im>paciente [in> des>] = Que no sabe esperar.
im>perfecto [in> super>] = Que tiene algún fallo.
im>par [in> bi>] = Número entero que no se puede dividir exactamente entre dos.
des>hacer [re> in>] = Lo contrario de hacer.
des>atar [re> in>] = Soltar lo que estaba atado.
des>ordenar [re> sub>] = Quitar el orden de algo.
des>conocido [re> in>] = Que no se conoce.
des>tapar [re> sub>] = Quitar la tapa.
des>montar [re> sub>] = Separar las piezas de algo montado.
des>enchufar ! [re> in>] = Sacar un aparato del enchufe.
des>abrochar ! [re> in>] = Soltar los botones.
re>leer [des> pre>] = Volver a leer.
re>hacer [des> pre>] = Volver a hacer.
re>calentar [pre> des>] = Volver a calentar.
re>escribir [des> sub>] = Volver a escribir.
re>utilizar ! [des> in>] = Volver a usar.
re>cargar [des> pre>] = Volver a cargar.
sub>marino [super> inter>] @tra-submarino = Barco que navega bajo el agua.
sub>rayar [super> re>] = Poner una raya debajo de lo escrito.
sub>suelo ! [super> inter>] = Capa de tierra que está debajo de la superficie.
super>mercado ! [sub> hiper>] = Tienda muy grande donde se vende de todo.
super>héroe [sub> anti>] = Personaje de cómic con poderes extraordinarios.
pre>historia ! [re> sub>] = Época anterior a la escritura.
pre>calentar [re> des>] = Calentar antes, por ejemplo el horno.
bi>color [tri> multi>] = De dos colores.
tri>ciclo [bi> multi>] = Bicicleta de tres ruedas.
tri>color [bi> multi>] = De tres colores.
multi>color [bi> tri>] = De muchos colores.
semi>círculo ! [bi> tri>] = La mitad de un círculo.
co>piloto [sub> anti>] = Persona que ayuda a quien pilota.
anti>niebla [sub> pre>] = Que alumbra o sirve cuando hay niebla.
ex>alumno [pre> co>] = Persona que estudió antes en un centro.
semi>final [bi> tri>] = Partido anterior a la final de un campeonato.
inter>nacional ! [sub> super>] = Que es de varias naciones.
zapat<ero [<ería <ista] = Persona que hace o arregla zapatos.
zapat<ería [<ero <ista] = Tienda donde venden zapatos.
libr<ería [<ero <ista] = Tienda donde venden libros.
libr<ito [<azo <ona] = Libro pequeño.
flor<ero* [<ista <ería] = Recipiente para poner flores.
frut<ería [<ero <ista] = Tienda donde venden fruta.
pastel<ería ! [<ero <ista] = Tienda donde venden pasteles.
pastel<ero [<ería <ista] = Persona que hace pasteles.
reloj<ería ! [<ero <ista] = Tienda donde arreglan relojes.
reloj<ero [<ería <ista] = Persona que arregla relojes.
jardin<ero [<ería <ista] = Persona que cuida un jardín.
cart<ero [<ería <ista] = Persona que reparte las cartas.
granj<ero [<ería <ista] = Persona que trabaja en una granja.
cocin<ero [<ería <ista] = Persona que cocina en un restaurante.
pian<ista [<ero <ería] = Persona que toca el piano.
guitarr<ista ! [<ero <ería] = Persona que toca la guitarra.
violin<ista ! [<ero <ería] = Persona que toca el violín.
futbol<ista [<ero <ería] = Persona que juega al fútbol.
cas<ita [<azo <ona] = Casa pequeña.
cas<ona [<ita <azo] = Casa grande.
gat<ito [<azo <ona] = Gato pequeño.
mes<ita [<azo <ona] = Mesa pequeña.
pat<ito [<azo <ona] = Pato pequeño.
os<ito [<azo <ona] = Oso pequeño.
balon<azo [<ito <ero] = Golpe dado con un balón.
cod<azo [<ito <ero] = Golpe dado con el codo.
zapat<azo [<ito <ero] = Golpe dado con un zapato.
pelot<azo [<ito <ero] = Golpe dado con una pelota.
cabez<azo [<ito <ero] = Golpe dado con la cabeza.
aren<oso [<ero <ito] = Que tiene mucha arena.
ruid<oso [<ero <ito] = Que hace mucho ruido.
mied<oso [<ero <ito] = Que tiene miedo de todo.
nub<oso [<ero <ito] = Con muchas nubes.
jug<oso [<ero <ito] = Que tiene mucho jugo.
cariñ<oso ! [<ero <ito] = Que da mucho cariño.
lav<able [<oso <ero] = Que se puede lavar.
recicl<able ! [<oso <ero] = Que se puede reciclar.
pleg<able [<oso <ero] = Que se puede doblar.
` },
  {
    lengua: 'es', tramo: 'p56', foco: 'compuestas', palabras: `
gira+sol [para+ +brisas pasa+] = Flor grande y amarilla que mira hacia el sol.
saca+puntas [corta+ +corchos pisa+] = Sirve para afilar los lápices.
abre+latas [lava+ +platos quita+] = Sirve para abrir las latas.
lava+platos [abre+ +manos quita+] = Máquina que friega los platos.
cumple+años [pasa+ +tiempo cuenta+] = Día en que se celebra que naciste.
rasca+cielos [para+ +papeles toca+] = Edificio altísimo.
salva+vidas [rasca+ +manteles cuenta+] = Flotador para no hundirse en el agua.
para+caídas [rasca+ +brisas salva+] = Tela que frena al saltar desde un avión.
mata+moscas [caza+ +manchas espanta+] = Pala para aplastar moscas.
pasa+montañas [quita+ +tiempo saca+] = Gorro que tapa la cabeza y la cara.
guarda+bosques [salva+ +nieves corta+] = Persona que cuida un bosque.
porta+aviones [salva+ +minas pasa+] = Barco grande donde aterrizan aviones.
corta+césped [quita+ +puntas pisa+] = Máquina para cortar la hierba.
pisa+papeles [porta+ +manos saca+] = Objeto pesado que sujeta los papeles.
saca+corchos [abre+ +puntas quita+] = Sirve para quitar el corcho de una botella.
rompe+cabezas ! [saca+ +discos corta+] = Juego de piezas que encajan para formar una imagen.
cuenta+gotas [saca+ +minas pasa+] = Tubo para echar un líquido gota a gota.
caza+mariposas ! [mata+ +moscas espanta+] = Red para atrapar mariposas.
espanta+pájaros ! [caza+ +moscas mata+] = Muñeco del campo que asusta a los pájaros.
quita+nieves [saca+ +manchas lava+] = Máquina que aparta la nieve de la carretera.
quita+manchas [lava+ +nieves saca+] = Producto para limpiar las manchas.
pasa+tiempo [mata+ +montañas cuenta+] = Juego o afición para entretenerse.
para+sol [gira+ +brisas pisa+] = Sombrilla grande para dar sombra.
para+brisas [corta+ +caídas lava+] = Cristal de delante del coche.
toca+discos [saca+ +gotas pasa+] = Aparato que hace sonar los discos.
porta+minas [saca+ +aviones lava+] = Lápiz al que se le ponen minas.
salva+manteles [quita+ +vidas lava+] = Pieza que protege la mesa de las ollas calientes.
lava+manos [saca+ +platos corta+] = Lavabo pequeño para lavarse las manos.
` },
  {
    lengua: 'es', tramo: 'p56', foco: 'vocales', palabras: `
a-vión @tra-avion = Vehículo con alas que vuela.
ca-mión @tra-camion = Vehículo grande que lleva cargas pesadas.
le-ón @ani-leon = Felino grande de África; el macho tiene melena.
san-dí-a @com-sandia = Fruta grande, verde por fuera y roja por dentro.
za-na-ho-ria @com-zanahoria = Hortaliza naranja y alargada.
di-no-sau-rio @his-dinosaurio ! = Reptil enorme que vivió hace millones de años.
bi-blio-te-ca @lug-biblioteca ! = Lugar donde se leen y se prestan libros.
au-ri-cu-la-res @tec-auriculares ! = Aparato para oír música sin molestar.
pia-no @mus-piano = Instrumento de teclas blancas y negras.
vio-lín @mus-violin = Instrumento de cuerda que se toca con un arco.
cua-der-no @esc-cuaderno = Hojas cosidas para escribir.
puen-te @lug-puente = Paso por encima de un río.
cue-va @nat-cueva = Hueco grande bajo la tierra o en una montaña.
llu-via @nat-lluvia = Agua que cae de las nubes.
ser-pien-te @ani-serpiente = Reptil largo y sin patas.
po-ción @cue-pocion = Bebida mágica de los cuentos.
ra-dio @obj-radio = Aparato para oír noticias y música.
co-lum-pio @jue-columpio = Asiento colgado para balancearse.
mi-cros-co-pio @esc-microscopio ! = Aparato para ver cosas muy pequeñas.
am-bu-lan-cia @tra-ambulancia ! = Vehículo que lleva a los enfermos al hospital.
as-tro-nau-ta @esp-astronauta ! = Persona que viaja al espacio.
flau-ta @mus-flauta = Instrumento de viento con agujeros.
rí-o @nat-rio = Corriente de agua que va hasta el mar.
pe-on-za @jue-peonza = Juguete que baila girando sobre una punta.
ar-co-í-ris @nat-arcoiris ! = Franja de colores en el cielo tras la lluvia.
hue-vo @com-huevo = Lo ponen las gallinas.
au-to-bús @tra-autobus = Vehículo grande para muchos viajeros.
ciu-dad = Población grande con muchas calles y edificios.
rue-da = Pieza redonda que gira.
nie-ve = Agua helada que cae del cielo en copos.
vien-to = Aire que se mueve.
hie-lo = Agua congelada.
cie-lo = Lo que vemos sobre nosotros, de color azul.
fue-go = Llamas que dan luz y calor.
es-cue-la = Lugar donde se aprende.
pie-dra = Trozo de roca.
fies-ta = Celebración con música y alegría.
bai-le = Movimientos que se hacen al ritmo de la música.
vein-te = Número que va después del diecinueve.
jau-la = Caja con barrotes para un pájaro.
cuen-to = Historia corta e inventada.
sue-ño = Ganas de dormir.
can-ción = Música con letra para cantar.
ma-íz = Cereal amarillo de las palomitas.
ba-úl = Caja grande con tapa para guardar cosas.
pa-ís = Territorio con sus fronteras y su gobierno.
o-í-do = Sentido con el que oímos.
po-e-ta = Persona que escribe poemas.
te-a-tro = Lugar donde se representan obras.
o-cé-a-no ! = Masa de agua salada muy grande.
mu-se-o = Lugar donde se exponen obras de arte.
pa-se-o = Camino que se hace andando por gusto.
ca-no-a = Barca estrecha que se mueve con remos.
ca-ca-o = Semilla con la que se hace el chocolate.
grú-a = Máquina para levantar cosas pesadas.
dí-a = Tiempo en que hay luz del sol.
frí-o = Lo contrario de caliente.
hé-ro-e = Persona que hace algo muy valiente.
` },
];
