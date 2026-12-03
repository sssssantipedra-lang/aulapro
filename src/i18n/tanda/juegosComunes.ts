/**
 * Traducciones de las piezas comunes de los juegos para la clase (30-11-2026, tanda 0 de docs/JUEGOS_DISENO.md):
 * `DosEquipos`, `FinDePartida`, `Repaso`, `AjustesJuego` y las mejoras de matemáticas (las referencias de la recta de
 * 1.º y 2.º y el «Repaso» de la cuerda y de la recta). La clave es el texto en castellano. Los bancos de contenido de
 * los juegos nunca van aquí: se cargan con su juego.
 */
export const EN: Record<string, string> = {
  // DosEquipos
  'Ver en dos mitades': 'View in two halves',
  // Repaso y FinDePartida
  'Repaso': 'Review',
  '¡Ningún fallo! No hay nada que repasar.': 'No mistakes! Nothing to review.',
  'Sin fallos': 'No mistakes',
  'Ampliar: {texto}': 'Enlarge: {texto}',
  'Repaso de {nombre}': 'Review for {nombre}',
  'Leer en voz alta': 'Read aloud',
  // La lengua del contenido (lib/juegos/lenguaContenido.ts)
  'Lengua de las tarjetas': 'Card language',
  'Castellano': 'Spanish',
  'Valenciano': 'Valencian',
  'Revancha con las difíciles': 'Rematch with the hard ones',
  'Acierto': 'Correct',
  'Fallo': 'Wrong',
  'Fallo: {cuenta}': 'Wrong: {cuenta}',
  // AjustesJuego
  'La clase {clase} es de {nivel}: este juego aún no tiene ese nivel.': 'Class {clase} is {nivel}: this game does not have that level yet.',
  'Próximamente en este tramo': 'Coming soon for this level',
  'Próximamente en este tramo: {tramos}': 'Coming soon for: {tramos}',
  'Los tramos tachados, próximamente': 'Crossed-out levels: coming soon',
  'Qué se trabaja': 'What is practised',
  'Letra para dislexia': 'Dyslexia-friendly font',
  'Lexend, más grande y con más espacio': 'Lexend, larger and with more spacing',
  'Con la voz del navegador; el juego funciona igual sin ella': 'With the browser’s voice; the game works the same without it',
  'Sí@@juego': 'Yes',
  'No@@juego': 'No',
  // La recta: las referencias de 1.º y 2.º y el repaso
  'Todas las marcas con número': 'Number every mark',
  'Si no, solo el 0, el 5, el 10… para que se estime': 'Otherwise only 0, 5, 10… so that they estimate',
  'Está justo en la marca del {a}': 'It is right on the {a} mark',
  'Justo en medio entre {a} y {b}': 'Right in the middle of {a} and {b}',
  'Entre {a} y {b}, más cerca de {c}': 'Between {a} and {b}, closer to {c}',
};

export const CA: Record<string, string> = {
  'Ver en dos mitades': 'Veure en dues meitats',
  'Repaso': 'Repàs',
  '¡Ningún fallo! No hay nada que repasar.': 'Cap errada! No hi ha res per repassar.',
  'Sin fallos': 'Sense errades',
  'Ampliar: {texto}': 'Ampliar: {texto}',
  'Repaso de {nombre}': 'Repàs de {nombre}',
  'Leer en voz alta': 'Llegir en veu alta',
  'Lengua de las tarjetas': 'Llengua de les targetes',
  'Castellano': 'Castellà',
  'Valenciano': 'Valencià',
  'Revancha con las difíciles': 'Revenja amb les difícils',
  'Acierto': 'Encert',
  'Fallo': 'Errada',
  'Fallo: {cuenta}': 'Errada: {cuenta}',
  'La clase {clase} es de {nivel}: este juego aún no tiene ese nivel.': 'La classe {clase} és de {nivel}: aquest joc encara no té aquest nivell.',
  'Próximamente en este tramo': 'Pròximament en aquest tram',
  'Próximamente en este tramo: {tramos}': 'Pròximament en aquests trams: {tramos}',
  'Los tramos tachados, próximamente': 'Els trams ratllats, pròximament',
  'Qué se trabaja': 'Què es treballa',
  'Letra para dislexia': 'Lletra per a dislèxia',
  'Lexend, más grande y con más espacio': 'Lexend, més gran i amb més espai',
  'Con la voz del navegador; el juego funciona igual sin ella': 'Amb la veu del navegador; el joc funciona igual sense ella',
  'Sí@@juego': 'Sí',
  'No@@juego': 'No',
  'Todas las marcas con número': 'Totes les marques amb número',
  'Si no, solo el 0, el 5, el 10… para que se estime': 'Si no, només el 0, el 5, el 10… perquè s’estime',
  'Está justo en la marca del {a}': 'És just a la marca del {a}',
  'Justo en medio entre {a} y {b}': 'Just al mig entre {a} i {b}',
  'Entre {a} y {b}, más cerca de {c}': 'Entre {a} i {b}, més a prop de {c}',
};
