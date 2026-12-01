/**
 * «¡Al cajón!», 3.º y 4.º de Primaria (Conocimiento del Medio Natural, Social y Cultural, RD 157/2022, segundo ciclo;
 * en la Comunitat Valenciana, Ciències de la Naturalesa y Ciències Socials, Decreto 106/2022): los grupos de
 * vertebrados y cómo nacen, vertebrados e invertebrados y lo que comen, los estados de la materia y los sectores
 * económicos. Desde 3.º, las cajas llevan icono y palabra.
 */
import { caja, coleccion, criterio, type ColeccionBanco } from './tipos';

const VERTEBRADOS = coleccion({
  id: 'p34-vertebrados', tramo: 'p34', nombre: 'Vertebrados', ejemplo: '🐶🦉',
  criterios: [
    criterio('grupo', 'Grupo', '¡Ahora, por su grupo!', [
      caja('mamifero', 'Mamífero', '🍼', 'Sus crías maman la leche de su madre'),
      caja('ave', 'Ave', '🪶', 'Tiene plumas y pico, y pone huevos'),
      caja('reptil', 'Reptil', '🦎', 'Tiene la piel con escamas y respira por pulmones'),
      caja('pez', 'Pez', '🐟', 'Vive en el agua, tiene aletas y respira por branquias'),
      caja('anfibio', 'Anfibio', '🐸', 'Tiene la piel fina y húmeda; de cría vive en el agua'),
    ]),
    criterio('nace', 'Cómo nace', '¡Ahora, por cómo nacen!', [
      caja('oviparo', 'Ovíparo', '🥚', 'Nace de un huevo que pone la madre'),
      caja('viviparo', 'Vivíparo', '🤰', 'Se forma dentro de su madre y nace de ella'),
    ]),
  ],
  ejemplares: [
    ['perro', 'Perro', 'ani-perro', 'mamifero', 'viviparo'],
    ['caballo', 'Caballo', 'ani-caballo', 'mamifero', 'viviparo'],
    ['conejo', 'Conejo', 'ani-conejo', 'mamifero', 'viviparo'],
    ['delfin', 'Delfín', 'ani-delfin', 'mamifero', 'viviparo'],
    ['ballena', 'Ballena', 'ani-ballena', 'mamifero', 'viviparo'],
    ['murcielago', 'Murciélago', '🦇', 'mamifero', 'viviparo'],
    ['buho', 'Búho', 'ani-buho', 'ave', 'oviparo'],
    ['gallina', 'Gallina', 'ani-gallina', 'ave', 'oviparo'],
    ['pato', 'Pato', 'ani-pato', 'ave', 'oviparo'],
    ['pinguino', 'Pingüino', 'ani-pinguino', 'ave', 'oviparo'],
    ['loro', 'Loro', '🦜', 'ave', 'oviparo'],
    ['cocodrilo', 'Cocodrilo', 'ani-cocodrilo', 'reptil', 'oviparo'],
    ['tortuga', 'Tortuga', 'ani-tortuga', 'reptil', 'oviparo'],
    ['lagarto', 'Lagarto', '', 'reptil', 'oviparo'],
    ['serpiente', 'Serpiente', 'ani-serpiente', 'reptil', null],
    ['tiburon', 'Tiburón', 'ani-tiburon', 'pez', null],
    ['pez-payaso', 'Pez payaso', 'ani-pez', 'pez', 'oviparo'],
    ['pez-globo', 'Pez globo', '🐡', 'pez', 'oviparo'],
    ['caballito-de-mar', 'Caballito de mar', '', 'pez', null],
    ['rana', 'Rana', 'ani-rana', 'anfibio', 'oviparo'],
    ['salamandra', 'Salamandra', '', 'anfibio', null],
    ['triton', 'Tritón', '', 'anfibio', 'oviparo'],
  ],
  doradas: [
    ['murcielago', 'grupo', 'Vuela, pero tiene pelo y da de mamar a sus crías'],
    ['pinguino', 'grupo', 'No vuela, pero tiene plumas y pico'],
    ['ballena', 'grupo', 'Vive en el mar, pero respira aire y da de mamar'],
    ['tiburon', 'grupo', 'Es enorme y tiene muchos dientes, pero respira por branquias'],
    ['caballito-de-mar', 'grupo', 'No se parece a un pez, pero tiene aletas y branquias'],
    ['tortuga', 'grupo', 'Tiene caparazón, pero también escamas: es un reptil'],
    ['ballena', 'nace', 'Vive en el mar como los peces, pero nace de su madre'],
    ['murcielago', 'nace', 'Vuela como un pájaro, pero no pone huevos'],
    ['pinguino', 'nace', 'Vive en el hielo y no vuela, pero pone huevos'],
  ],
});

const ANIMALES = coleccion({
  id: 'p34-animales', tramo: 'p34', nombre: 'Animales', ejemplo: '🐌🦁',
  criterios: [
    criterio('esqueleto', '¿Tiene esqueleto por dentro?', '¡Ahora, por su esqueleto!', [
      caja('vertebrado', 'Vertebrado', '🦴', 'Tiene un esqueleto de huesos por dentro, con columna vertebral'),
      caja('invertebrado', 'Invertebrado', '🪲', 'No tiene huesos ni columna vertebral'),
    ]),
    criterio('come', 'Qué come', '¡Ahora, por lo que comen!', [
      caja('herbivoro', 'Herbívoro', '🌿', 'Se alimenta de plantas'),
      caja('carnivoro', 'Carnívoro', '🍖', 'Se alimenta de otros animales'),
      caja('omnivoro', 'Omnívoro', '🥕🍖', 'Come plantas y también animales'),
    ]),
  ],
  ejemplares: [
    ['vaca', 'Vaca', 'ani-vaca', 'vertebrado', 'herbivoro'],
    ['jirafa', 'Jirafa', 'ani-jirafa', 'vertebrado', 'herbivoro'],
    ['elefante', 'Elefante', 'ani-elefante', 'vertebrado', 'herbivoro'],
    ['leon', 'León', 'ani-leon', 'vertebrado', 'carnivoro'],
    ['tiburon', 'Tiburón', 'ani-tiburon', 'vertebrado', 'carnivoro'],
    ['buho', 'Búho', 'ani-buho', 'vertebrado', 'carnivoro'],
    ['serpiente', 'Serpiente', 'ani-serpiente', 'vertebrado', 'carnivoro'],
    ['oso', 'Oso', 'ani-oso', 'vertebrado', 'omnivoro'],
    ['cerdo', 'Cerdo', 'ani-cerdo', 'vertebrado', 'omnivoro'],
    ['gallina', 'Gallina', 'ani-gallina', 'vertebrado', 'omnivoro'],
    ['caracol', 'Caracol', 'ani-caracol', 'invertebrado', 'herbivoro'],
    ['saltamontes', 'Saltamontes', '🦗', 'invertebrado', 'herbivoro'],
    ['oruga', 'Oruga', '🐛', 'invertebrado', 'herbivoro'],
    ['mariposa', 'Mariposa', 'ani-mariposa', 'invertebrado', 'herbivoro'],
    ['abeja', 'Abeja', 'ani-abeja', 'invertebrado', 'herbivoro'],
    ['arana', 'Araña', '🕷️', 'invertebrado', 'carnivoro'],
    ['mariquita', 'Mariquita', '🐞', 'invertebrado', 'carnivoro'],
    ['pulpo', 'Pulpo', 'ani-pulpo', 'invertebrado', 'carnivoro'],
    ['hormiga', 'Hormiga', 'ani-hormiga', 'invertebrado', 'omnivoro'],
    ['cangrejo', 'Cangrejo', '🦀', 'invertebrado', 'omnivoro'],
  ],
  doradas: [
    ['pulpo', 'esqueleto', 'Es grande y muy listo, pero no tiene ni un hueso'],
    ['cangrejo', 'esqueleto', 'Tiene un caparazón duro por fuera, pero no tiene huesos'],
    ['serpiente', 'esqueleto', 'No tiene patas, pero tiene columna vertebral y costillas'],
    ['caracol', 'esqueleto', 'Su concha es dura, pero por dentro no tiene huesos'],
    ['mariquita', 'come', 'Es pequeña y bonita, pero se come a los pulgones'],
    ['arana', 'come', 'Atrapa insectos en su tela para comérselos'],
    ['gallina', 'come', 'Come grano, pero también gusanos e insectos'],
    ['abeja', 'come', 'Se alimenta del néctar y del polen de las flores'],
  ],
});

const MATERIA = coleccion({
  id: 'p34-materia', tramo: 'p34', nombre: 'Estados de la materia', ejemplo: '🧊💧',
  criterios: [
    criterio('estado', 'Estado', '¡Ahora, por su estado!', [
      caja('solido', 'Sólido', '🧱', 'Tiene forma propia: no se derrama'),
      caja('liquido', 'Líquido', '💧', 'Se derrama y toma la forma del recipiente'),
      caja('gas', 'Gas', '💨', 'No tiene forma ni volumen fijos: ocupa todo el sitio'),
    ]),
  ],
  ejemplares: [
    ['piedra', 'Piedra', '🪨', 'solido'],
    ['hielo', 'Hielo', '🧊', 'solido'],
    ['madera', 'Madera', '🪵', 'solido'],
    ['lapices', 'Lápices', 'esc-lapices', 'solido'],
    ['monedas', 'Monedas', 'mat-monedas', 'solido'],
    ['arena', 'Arena', '', 'solido'],
    ['sal', 'Sal', '🧂', 'solido'],
    ['nieve', 'Nieve', 'nat-copo', 'solido'],
    ['agua', 'Agua', 'com-agua', 'liquido'],
    ['zumo', 'Zumo de naranja', '🧃', 'liquido'],
    ['leche', 'Leche', '🥛', 'liquido'],
    ['aceite', 'Aceite', '', 'liquido'],
    ['miel', 'Miel', '🍯', 'liquido'],
    ['lluvia', 'Lluvia', 'nat-lluvia', 'liquido'],
    ['vinagre', 'Vinagre', '', 'liquido'],
    ['aire-globo', 'Aire de un globo', 'fes-globos', 'gas'],
    ['vapor', 'Vapor de agua', '', 'gas'],
    ['burbujas', 'Burbujas de un refresco', '', 'gas'],
    ['oxigeno', 'Oxígeno que respiramos', '', 'gas'],
    ['aire-rueda', 'Aire de una rueda de bici', '', 'gas'],
  ],
  doradas: [
    ['hielo', 'estado', 'Es agua, pero congelada: tiene forma propia'],
    ['arena', 'estado', 'Se derrama, pero cada granito es un sólido'],
    ['sal', 'estado', 'Cae como un líquido, pero cada grano es sólido'],
    ['miel', 'estado', 'Es espesa y lenta, pero toma la forma del bote'],
    ['burbujas', 'estado', 'Están dentro de un líquido, pero son gas'],
  ],
});

const SECTORES = coleccion({
  id: 'p34-sectores', tramo: 'p34', nombre: 'Los trabajos y los sectores', ejemplo: '🚜🏗️',
  criterios: [
    criterio('sector', 'Sector', '¡Ahora, por su sector!', [
      caja('primario', 'Primario', '🌾', 'Obtiene lo que da la naturaleza: campo, mar, monte o mina'),
      caja('secundario', 'Secundario', '🏭', 'Transforma materias primas en fábricas o construye'),
      caja('terciario', 'Terciario', '🤝', 'Ofrece servicios a las personas'),
    ]),
  ],
  ejemplares: [
    ['agricultor', 'Agricultor', 'pro-agricultor', 'primario'],
    ['pescador', 'Pescador', 'pro-pescador', 'primario'],
    ['ganadera', 'Ganadera', 'lug-granja', 'primario'],
    ['minero', 'Minero', '⛏️', 'primario'],
    ['lenadora', 'Leñadora', '🪓', 'primario'],
    ['apicultor', 'Apicultor', 'ani-abeja', 'primario'],
    ['albanil', 'Albañil', 'pro-albanil', 'secundario'],
    ['obrera', 'Obrera de una fábrica de coches', '🚗', 'secundario'],
    ['carpintero', 'Carpintero que hace muebles', '🪚', 'secundario'],
    ['costurera', 'Costurera de un taller de ropa', '🧵', 'secundario'],
    ['medica', 'Médica', 'pro-medico', 'terciario'],
    ['cartero', 'Cartero', 'pro-cartero', 'terciario'],
    ['docente', 'Docente', 'pro-docente', 'terciario'],
    ['policia', 'Policía', 'pro-policia', 'terciario'],
    ['bombero', 'Bombero', 'pro-bombero', 'terciario'],
    ['veterinaria', 'Veterinaria', 'pro-veterinario', 'terciario'],
    ['cocinero', 'Cocinero de un restaurante', 'pro-cocinero', 'terciario'],
    ['piloto', 'Piloto de avión', 'pro-piloto', 'terciario'],
    ['dependienta', 'Dependienta de una tienda', 'lug-tienda', 'terciario'],
    ['conductor', 'Conductora de autobús', 'tra-autobus', 'terciario'],
  ],
  doradas: [
    ['minero', 'sector', 'Saca del suelo lo que da la naturaleza: sector primario'],
    ['albanil', 'sector', 'No trabaja en una fábrica, pero construye: sector secundario'],
    ['cocinero', 'sector', 'Prepara comida, pero da un servicio a los clientes'],
    ['apicultor', 'sector', 'Cuida abejas para obtener miel: sector primario'],
  ],
});

export const COLECCIONES_P34: readonly ColeccionBanco[] = [VERTEBRADOS, ANIMALES, MATERIA, SECTORES];
