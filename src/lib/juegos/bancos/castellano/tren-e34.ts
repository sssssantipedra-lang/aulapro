/**
 * El banco de 3.º y 4.º de ESO de «El tren de las frases» (2-12-2026, docs/JUEGOS_DISENO.md, apartado 4): pares de
 * proposiciones escritos a mano, con la relación que los une y el modo que pide cada nexo. Cada vagón es una pieza: una
 * proposición o un nexo; la puntuación (la coma tras la subordinada que va delante, la de «así que» y «pero», los
 * signos de pregunta) la pone el código.
 *
 * - Cada proposición tiene sus formas: la buena y las de otro modo o tiempo, que son las trampas («lo entiendas» y
 *   «lo entiendes» tras «para que»). Las claves: `ind` (indicativo, presente o pasado), `fut` (futuro), `subj`
 *   (presente de subjuntivo) y `subjp` (pretérito de subjuntivo).
 * - `uniones`: las uniones correctas (la primera es la de la consigna): el nexo, a qué proposición introduce y con qué
 *   forma. Lo que pide cada nexo está en `NEXOS` (`lib/juegos/trenFrase.ts`): un modo que el nexo no admite es error
 *   siempre; una unión con el modo bueno que no está aquí va al docente («¿Pasa?»).
 * - Sin formas en primera persona del plural de subjuntivo, que solas serían una exhortación correcta («salgamos»), ni
 *   imperativos negativos («no te mojes»): solas, una proposición en subjuntivo es un error, y así no se acusa de error a
 *   una frase buena.
 * Sin nombres de personas: «mi abuela», «la profesora».
 */
import type { FormasProp, ParE34, Relacion, UnionE34 } from './tren-tipos';

const u = (nexo: string, introduce: 'x' | 'y', forma: string): UnionE34 => ({ nexo, introduce, forma });
let n = 0;
const par = (relacion: Relacion, x: FormasProp, y: FormasProp, uniones: UnionE34[], pregunta = false): ParE34 =>
  ({ id: `e34-${relacion}-${++n}`, relacion, x, y, uniones, ...(pregunta ? { pregunta } : {}) });

export const PARES_E34: readonly ParE34[] = [
  /* Condicional: «si» con indicativo (nunca con futuro ni con presente de subjuntivo) */
  par('condicional', { fut: 'te lo prestaré' }, { ind: 'me lo devuelves mañana', subj: 'me lo devuelvas mañana', fut: 'me lo devolverás mañana' }, [u('si', 'y', 'ind')]),
  par('condicional', { fut: 'iremos a la playa' }, { ind: 'hace buen tiempo', subj: 'haga buen tiempo', fut: 'hará buen tiempo' }, [u('si', 'y', 'ind'), u('cuando', 'y', 'subj')]),
  par('condicional', { fut: 'aprobarás el examen' }, { ind: 'estudias cada día', subj: 'estudies cada día', fut: 'estudiarás cada día' }, [u('si', 'y', 'ind')]),
  par('condicional', { fut: 'la tarta saldrá rica' }, { ind: 'sigues la receta', subj: 'sigas la receta', fut: 'seguirás la receta' }, [u('si', 'y', 'ind')]),
  par('condicional', { fut: 'la planta crecerá' }, { ind: 'la riegas a menudo', subj: 'la riegues a menudo', fut: 'la regarás a menudo' }, [u('si', 'y', 'ind')]),
  par('condicional', { fut: 'te sentirás mejor' }, { ind: 'descansas un poco', subj: 'descanses un poco', fut: 'descansarás un poco' }, [u('si', 'y', 'ind')]),
  par('condicional', { ind: 'el hielo se derrite' }, { ind: 'sube la temperatura', subj: 'suba la temperatura', fut: 'subirá la temperatura' }, [u('si', 'y', 'ind'), u('cuando', 'y', 'ind')]),
  par('condicional', { fut: 'ganaréis el partido' }, { ind: 'jugáis en equipo', subj: 'juguéis en equipo', fut: 'jugaréis en equipo' }, [u('si', 'y', 'ind')]),
  par('condicional', { fut: 'podrás salir al patio' }, { ind: 'terminas la tarea', subj: 'termines la tarea', fut: 'terminarás la tarea' }, [u('si', 'y', 'ind'), u('cuando', 'y', 'subj')]),
  par('condicional', { ind: 'el agua hierve' }, { ind: 'llega a cien grados', subj: 'llegue a cien grados', fut: 'llegará a cien grados' }, [u('si', 'y', 'ind'), u('cuando', 'y', 'ind')]),

  /* Final: «para que» con subjuntivo */
  par('final', { ind: 'te explico el ejercicio' }, { subj: 'lo entiendas', ind: 'lo entiendes', fut: 'lo entenderás' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'abrimos las ventanas' }, { subj: 'entre aire fresco', ind: 'entra aire fresco', fut: 'entrará aire fresco' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'la profesora habla despacio' }, { subj: 'todos la entiendan', ind: 'todos la entienden', fut: 'todos la entenderán' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'riego las plantas' }, { subj: 'las hojas no se sequen', ind: 'las hojas no se secan', fut: 'las hojas no se secarán' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'te dejo mi paraguas' }, { subj: 'no se moje tu ropa', ind: 'no se moja tu ropa', fut: 'no se mojará tu ropa' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'hablamos bajito' }, { subj: 'el bebé duerma', ind: 'el bebé duerme', fut: 'el bebé dormirá' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'ponemos carteles' }, { subj: 'nadie se pierda', ind: 'nadie se pierde', fut: 'nadie se perderá' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'te escribo la dirección' }, { subj: 'la encuentres sin problemas', ind: 'la encuentras sin problemas', fut: 'la encontrarás sin problemas' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'enciendo la luz' }, { subj: 'veas mejor', ind: 'ves mejor', fut: 'verás mejor' }, [u('para que', 'y', 'subj')]),
  par('final', { ind: 'guardo el pan en una bolsa' }, { subj: 'no se ponga duro', ind: 'no se pone duro', fut: 'no se pondrá duro' }, [u('para que', 'y', 'subj')]),

  /* Temporal: «cuando» con subjuntivo para lo que aún no ha pasado (nunca con futuro) */
  par('temporal', { fut: 'te llamaré' }, { subj: 'llegue a casa', subjp: 'llegara a casa', fut: 'llegaré a casa' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'iremos al parque' }, { subj: 'deje de llover', subjp: 'dejara de llover', fut: 'dejará de llover' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'cenaremos' }, { subj: 'vuelva la abuela', subjp: 'volviera la abuela', fut: 'volverá la abuela' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'te prestaré el libro' }, { subj: 'lo termine', subjp: 'lo terminara', fut: 'lo terminaré' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'apagaremos la luz' }, { subj: 'acabe la película', subjp: 'acabara la película', fut: 'acabará la película' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'podrás jugar' }, { subj: 'termines los deberes', subjp: 'terminaras los deberes', fut: 'terminarás los deberes' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'saldremos al recreo' }, { subj: 'suene el timbre', subjp: 'sonara el timbre', fut: 'sonará el timbre' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'el pastel estará listo' }, { subj: 'se dore por arriba', subjp: 'se dorara por arriba', fut: 'se dorará por arriba' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'nos lo contarás' }, { subj: 'vuelvas del viaje', subjp: 'volvieras del viaje', fut: 'volverás del viaje' }, [u('cuando', 'y', 'subj')]),
  par('temporal', { fut: 'recogeremos las mesas' }, { subj: 'acabe la comida', subjp: 'acabara la comida', fut: 'acabará la comida' }, [u('cuando', 'y', 'subj')]),

  /* Causal: «porque» con indicativo («como», delante) */
  par('causal', { ind: 'nos quedamos en casa' }, { ind: 'llovía mucho', subjp: 'lloviera mucho', subj: 'llueva mucho' }, [u('porque', 'y', 'ind'), u('como', 'y', 'ind')]),
  par('causal', { ind: 'llevo el abrigo' }, { ind: 'hace frío', subj: 'haga frío', subjp: 'hiciera frío' }, [u('porque', 'y', 'ind'), u('como', 'y', 'ind')]),
  par('causal', { ind: 'el suelo está mojado' }, { ind: 'ha llovido', subj: 'haya llovido', subjp: 'hubiera llovido' }, [u('porque', 'y', 'ind')]),
  par('causal', { ind: 'tengo sueño' }, { ind: 'me acosté tarde', subjp: 'me acostara tarde', subj: 'me acueste tarde' }, [u('porque', 'y', 'ind'), u('como', 'y', 'ind')]),
  par('causal', { ind: 'el perro ladra' }, { ind: 'oye un ruido', subj: 'oiga un ruido', subjp: 'oyera un ruido' }, [u('porque', 'y', 'ind')]),
  par('causal', { ind: 'la planta se secó' }, { ind: 'nadie la regó', subjp: 'nadie la regara', subj: 'nadie la riegue' }, [u('porque', 'y', 'ind'), u('como', 'y', 'ind')]),
  par('causal', { ind: 'llegamos tarde' }, { ind: 'el autobús se averió', subjp: 'el autobús se averiara', subj: 'el autobús se averíe' }, [u('porque', 'y', 'ind'), u('como', 'y', 'ind')]),
  par('causal', { ind: 'no salimos al patio' }, { ind: 'hacía mucho viento', subjp: 'hiciera mucho viento', subj: 'haga mucho viento' }, [u('porque', 'y', 'ind'), u('como', 'y', 'ind')]),
  par('causal', { ind: 'la clase está en silencio' }, { ind: 'hay un examen', subj: 'haya un examen', subjp: 'hubiera un examen' }, [u('porque', 'y', 'ind')]),
  par('causal', { ind: 'el río baja muy lleno' }, { ind: 'se ha derretido la nieve', subj: 'se haya derretido la nieve', subjp: 'se hubiera derretido la nieve' }, [u('porque', 'y', 'ind'), u('ya que', 'y', 'ind')]),

  /* Consecutiva: «así que» con indicativo */
  par('consecutiva', { ind: 'estudió toda la semana' }, { ind: 'aprobó el examen', subjp: 'aprobara el examen' }, [u('así que', 'y', 'ind'), u('porque', 'x', 'ind')]),
  par('consecutiva', { ind: 'hacía mucho frío' }, { ind: 'encendimos la chimenea', subjp: 'encendiéramos la chimenea' }, [u('así que', 'y', 'ind'), u('porque', 'x', 'ind'), u('como', 'x', 'ind')]),
  par('consecutiva', { ind: 'el río se desbordó' }, { ind: 'cortaron el puente', subjp: 'cortaran el puente' }, [u('así que', 'y', 'ind'), u('porque', 'x', 'ind')]),
  par('consecutiva', { ind: 'se me olvidó la llave' }, { ind: 'esperé en el portal', subjp: 'esperara en el portal' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind')]),
  par('consecutiva', { ind: 'el museo estaba cerrado' }, { ind: 'fuimos al parque', subjp: 'fuéramos al parque' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind')]),
  par('consecutiva', { ind: 'ya es tarde' }, { ind: 'nos vamos a dormir', subj: 'nos vayamos a dormir' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind')]),
  par('consecutiva', { ind: 'tenía hambre' }, { ind: 'preparé un bocadillo', subjp: 'preparara un bocadillo' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind'), u('porque', 'x', 'ind')]),
  par('consecutiva', { ind: 'la tienda estaba llena' }, { ind: 'volvimos más tarde', subjp: 'volviéramos más tarde' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind')]),
  par('consecutiva', { ind: 'perdimos el autobús' }, { ind: 'fuimos andando', subjp: 'fuéramos andando' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind')]),
  par('consecutiva', { ind: 'no quedaba leche' }, { ind: 'desayuné zumo', subjp: 'desayunara zumo' }, [u('así que', 'y', 'ind'), u('como', 'x', 'ind')]),

  /* Adversativa: «pero» con indicativo (y, a veces, la concesiva con «aunque») */
  par('adversativa', { ind: 'llovía mucho' }, { ind: 'salimos a jugar', subjp: 'saliéramos a jugar' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'el examen era difícil' }, { ind: 'lo aprobé', subjp: 'lo aprobara' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'quería ir al cine' }, { ind: 'no tenía dinero', subjp: 'no tuviera dinero' }, [u('pero', 'y', 'ind')]),
  par('adversativa', { ind: 'la sopa estaba caliente' }, { ind: 'me la tomé', subjp: 'me la tomara' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'el camino era largo' }, { ind: 'llegamos pronto', subjp: 'llegáramos pronto' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'estaba cansada' }, { ind: 'terminó la carrera', subjp: 'terminara la carrera' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'el agua estaba fría' }, { ind: 'nos bañamos', subjp: 'nos bañáramos' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'hacía sol' }, { ind: 'llevé el paraguas', subjp: 'llevara el paraguas' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'la película era larga' }, { ind: 'no me aburrí', subjp: 'no me aburriera' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),
  par('adversativa', { ind: 'el problema parecía fácil' }, { ind: 'nadie lo resolvió', subjp: 'nadie lo resolviera' }, [u('pero', 'y', 'ind'), u('aunque', 'x', 'ind')]),

  /* Copulativa: «y» con indicativo */
  par('copulativa', { ind: 'mi abuela cocinó una tarta' }, { ind: 'todos la probamos', subjp: 'todos la probáramos' }, [u('y', 'y', 'ind')]),
  par('copulativa', { ind: 'sonó el timbre' }, { ind: 'salimos al patio', subjp: 'saliéramos al patio' }, [u('y', 'y', 'ind'), u('cuando', 'x', 'ind')]),
  par('copulativa', { ind: 'abrí la ventana' }, { ind: 'entró una mariposa', subjp: 'entrara una mariposa' }, [u('y', 'y', 'ind'), u('cuando', 'x', 'ind')]),
  par('copulativa', { ind: 'mi hermano toca la guitarra' }, { ind: 'mi hermana canta', subj: 'mi hermana cante' }, [u('y', 'y', 'ind')]),
  par('copulativa', { ind: 'recogimos la mesa' }, { ind: 'fregamos los platos', subjp: 'fregáramos los platos' }, [u('y', 'y', 'ind')]),
  par('copulativa', { ind: 'el perro ladró' }, { ind: 'el gato se escondió', subjp: 'el gato se escondiera' }, [u('y', 'y', 'ind'), u('cuando', 'x', 'ind')]),
  par('copulativa', { ind: 'llegó la primavera' }, { ind: 'florecieron los almendros', subjp: 'florecieran los almendros' }, [u('y', 'y', 'ind'), u('cuando', 'x', 'ind')]),
  par('copulativa', { ind: 'apagamos las luces' }, { ind: 'empezó la película', subjp: 'empezara la película' }, [u('y', 'y', 'ind'), u('cuando', 'x', 'ind')]),
  par('copulativa', { ind: 'el árbitro pitó' }, { ind: 'empezó el partido', subjp: 'empezara el partido' }, [u('y', 'y', 'ind'), u('cuando', 'x', 'ind')]),

  /* Disyuntiva: «o», en pregunta */
  par('disyuntiva', { ind: 'vienes al cine' }, { ind: 'te quedas en casa', subj: 'te quedes en casa' }, [u('o', 'y', 'ind')], true),
  par('disyuntiva', { ind: 'prefieres zumo' }, { ind: 'quieres agua', subj: 'quieras agua' }, [u('o', 'y', 'ind')], true),
  par('disyuntiva', { fut: 'viajaréis en tren' }, { fut: 'cogeréis el autobús', subj: 'cojáis el autobús' }, [u('o', 'y', 'fut')], true),
  par('disyuntiva', { ind: 'juegas al fútbol' }, { ind: 'prefieres el baloncesto', subj: 'prefieras el baloncesto' }, [u('o', 'y', 'ind')], true),
  par('disyuntiva', { ind: 'te pones el abrigo' }, { ind: 'te llevas la chaqueta', subj: 'te lleves la chaqueta' }, [u('o', 'y', 'ind')], true),
  par('disyuntiva', { fut: 'leerás el libro' }, { fut: 'verás la película', subj: 'veas la película' }, [u('o', 'y', 'fut')], true),
  par('disyuntiva', { ind: 'comes en el comedor' }, { ind: 'vuelves a casa', subj: 'vuelvas a casa' }, [u('o', 'y', 'ind')], true),
  par('disyuntiva', { ind: 'llegó en bici' }, { ind: 'vino andando', subjp: 'viniera andando' }, [u('o', 'y', 'ind')], true),
  par('disyuntiva', { ind: 'dibujas un paisaje' }, { ind: 'haces un retrato', subj: 'hagas un retrato' }, [u('o', 'y', 'ind')], true),
];
