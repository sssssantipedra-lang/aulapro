/**
 * El léxico de «Puzlabras» (se genera; docs/JUEGOS.md, «Puzlabras»): las palabras que existen y que se pueden formar con
 * las piezas de la mesa de alguna palabra del banco (con una pieza más, una menos o las justas), buscadas con un
 * diccionario ortográfico fuera del repositorio (Hunspell de castellano y de valenciano de la AVL) y escogidas a mano:
 * solo las corrientes, las que un niño o una niña pueden reconocer (de las 425 y 440 que salieron el 1-12-2026, sin las
 * rebuscadas, las formas verbales raras ni las malsonantes). Si el equipo monta una de ellas, el fallo lo dice: «BOLO
 * existe, pero la pista es otra»; si monta una que no está, el mensaje es el del orden o el de la regla, nunca falso.
 * El banco y los dibujos también cuentan como palabras que existen. Y `SILABAS`: palabras corrientes que se
 * añaden al inventario de piezas, para que una gemela como «ce» o «can» exista escrita en otra palabra de la lengua.
 */
export const LEXICO_ES = `
auto barba bicolor boca bolo burro cabello cabo caro casita casona cero chica chico choque coro corro corta
crecer cuco deshacer duda esta euro florería florista frutero girasol goma hilo hombre icono jardinería lana lava lave
lavo lila limpio lupa macaco mano mico mono musa odio pala para parasol paro pastelero pastelería pela pelotero pepita
pera pero pie pino pipa pipeta poco popa porque porrazo receta recorre redes rehacer relojero relojería reordenar repara
reparo retira reto rifa roba robar roca ropa rota saca series seso sota tarta toga tomo topa torta trata tratar tricolor
tutor vio zapatero zapatería librero librazo hipermercado multicolor pasamanos portapapeles sacamanchas salvaguarda
recalentar remontar descargar reconocido biciclo cascos raro tito inutilizar antihéroe reatar cazamoscas cartería
`;
export const LEXICO_VA = `
aula auto barba bassa cala caro cola coma cuca cuco ella figuera foguera illa llaura llebre lliure mapa
manto ou pala paleta pela penya pipa pipeta popa rei resina reto riu roca roure saca salto sense sorra tala teula vaca
viva xai xicot ranura riera rigor rebut raresa
`;
export const SILABAS_ES = `
belga palma barco golpe dardo borde garza calma crema tropa cloro pluma traje frase grano brazo breva drama cráter
fermento gordo bolso celda falda burbuja crayón ermita
gigante genio gente concha bondad tronco sonrisa tienda siento encaje tender lancha cinta costa ceniza cena
`;
export const SILABAS_VA = `
barca palma colp garba calma crema tropa ploma frase gra braç drama
ceba cua cançó bondat tancar tron antic onda tinta tenda encara sense seguí conte cinta costa
`;
