/**
 * Un analizador de expresiones de una variable (x) para las gráficas de «Ejes de coordenadas» (7-12-2026). Se
 * escribe a mano, por descenso recursivo: **nunca `eval` ni `Function`**, que ejecutarían lo que se escriba.
 *
 * Entiende lo que se escribe en clase:
 *  - números con coma o con punto decimal («2,5», «0.75»);
 *  - x, pi (o π) y e;
 *  - + − * / ^ y sus formas de teclado o de libro («·», «×», «÷», «−», «²», «³»);
 *  - paréntesis y barras de valor absoluto («|x − 1|»);
 *  - multiplicación sin signo: «2x», «3(x + 1)», «(x + 1)(x − 1)», «2sin(x)»;
 *  - funciones: sin (o sen), cos, tan (o tg), sqrt (o raiz, √), abs, log (en base 10), ln y exp;
 *  - delante, «y =» o «f(x) =», que se quitan.
 *
 * Si no entiende algo devuelve un error con su código y sus datos, para decirlo en el idioma de la app
 * (`textoDeError` en la herramienta), nunca una excepción.
 */

export type CodigoError =
  | 'vacia'
  | 'caracter'
  | 'palabra'
  | 'falta_parentesis'
  | 'sobra_parentesis'
  | 'falta_barra'
  | 'falta_numero'
  | 'numero_mal'
  | 'sobra';

export interface ErrorExpresion { codigo: CodigoError; /** Lo que no se entendió (un carácter, una palabra). */ que?: string; pos: number }

export type Analisis =
  | { ok: true; f: (x: number) => number }
  | { ok: false; error: ErrorExpresion };

type Nodo =
  | { k: 'num'; v: number }
  | { k: 'x' }
  | { k: 'neg'; a: Nodo }
  | { k: 'bin'; op: '+' | '-' | '*' | '/' | '^'; a: Nodo; b: Nodo }
  | { k: 'fun'; nombre: NombreFuncion; a: Nodo };

type NombreFuncion = 'sin' | 'cos' | 'tan' | 'sqrt' | 'abs' | 'log' | 'ln' | 'exp';

/* ── Fichas ── */

type Ficha =
  | { k: 'num'; v: number; pos: number }
  | { k: 'x'; pos: number }
  | { k: 'const'; v: number; pos: number }
  | { k: 'fun'; nombre: NombreFuncion; pos: number }
  | { k: 'op'; v: '+' | '-' | '*' | '/' | '^'; pos: number }
  | { k: '('; pos: number }
  | { k: ')'; pos: number }
  | { k: '|'; pos: number };

/** Palabras que se entienden, de la más larga a la más corta para leer «sqrt» antes que «s…». */
const PALABRAS: readonly [string, Ficha['k'], NombreFuncion | number | null][] = [
  ['sqrt', 'fun', 'sqrt'], ['raiz', 'fun', 'sqrt'], ['raíz', 'fun', 'sqrt'], ['sin', 'fun', 'sin'], ['sen', 'fun', 'sin'],
  ['cos', 'fun', 'cos'], ['tan', 'fun', 'tan'], ['abs', 'fun', 'abs'], ['log', 'fun', 'log'],
  ['exp', 'fun', 'exp'], ['tg', 'fun', 'tan'], ['ln', 'fun', 'ln'], ['pi', 'const', Math.PI],
  ['x', 'x', null], ['e', 'const', Math.E],
];

const esLetra = (c: string) => /[a-záéíóúàèòïüñç]/i.test(c);
const esCifra = (c: string) => c >= '0' && c <= '9';

/** Quita «y =», «f(x) =» y los espacios de los lados, y deja el texto en minúsculas. */
export function limpiarExpresion(texto: string): string {
  let s = texto.trim().toLowerCase();
  const m = /^(y|f\s*\(\s*x\s*\))\s*=/.exec(s);
  if (m) s = s.slice(m[0].length);
  return s.trim();
}

function trocear(s: string): Ficha[] | ErrorExpresion {
  const fichas: Ficha[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i];
    if (c === ' ' || c === '\t' || c === ' ') { i++; continue; }
    if (esCifra(c) || ((c === '.' || c === ',') && esCifra(s[i + 1] ?? ''))) {
      const ini = i;
      let txt = '';
      let separadores = 0;
      while (i < s.length && (esCifra(s[i]) || s[i] === '.' || s[i] === ',')) {
        if (s[i] === '.' || s[i] === ',') { separadores++; txt += '.'; } else txt += s[i];
        i++;
      }
      if (separadores > 1 || txt.endsWith('.')) return { codigo: 'numero_mal', que: s.slice(ini, i), pos: ini };
      fichas.push({ k: 'num', v: Number(txt), pos: ini });
      continue;
    }
    if (esLetra(c)) {
      const ini = i;
      let encontrada = false;
      for (const [p, k, v] of PALABRAS) {
        if (s.startsWith(p, i)) {
          if (k === 'fun') fichas.push({ k: 'fun', nombre: v as NombreFuncion, pos: i });
          else if (k === 'const') fichas.push({ k: 'const', v: v as number, pos: i });
          else fichas.push({ k: 'x', pos: i });
          i += p.length;
          encontrada = true;
          break;
        }
      }
      if (!encontrada) {
        let fin = ini;
        while (fin < s.length && esLetra(s[fin])) fin++;
        return { codigo: 'palabra', que: s.slice(ini, fin), pos: ini };
      }
      continue;
    }
    if (c === 'π') { fichas.push({ k: 'const', v: Math.PI, pos: i }); i++; continue; }
    if (c === '√') { fichas.push({ k: 'fun', nombre: 'sqrt', pos: i }); i++; continue; }
    if (c === '²' || c === '³') {
      fichas.push({ k: 'op', v: '^', pos: i }, { k: 'num', v: c === '²' ? 2 : 3, pos: i });
      i++; continue;
    }
    const op = ({ '+': '+', '-': '-', '−': '-', '–': '-', '*': '*', '·': '*', '×': '*', '/': '/', '÷': '/', ':': '/', '^': '^' } as Record<string, '+' | '-' | '*' | '/' | '^'>)[c];
    if (op) { fichas.push({ k: 'op', v: op, pos: i }); i++; continue; }
    if (c === '(' || c === '[') { fichas.push({ k: '(', pos: i }); i++; continue; }
    if (c === ')' || c === ']') { fichas.push({ k: ')', pos: i }); i++; continue; }
    if (c === '|') { fichas.push({ k: '|', pos: i }); i++; continue; }
    return { codigo: 'caracter', que: c, pos: i };
  }
  return fichas;
}

/* ── Gramática ──
 *   suma     := producto (('+' | '-') producto)*
 *   producto := signo (('*' | '/') signo | signo-sin-signo-delante)*
 *   signo    := ('-' | '+') signo | potencia
 *   potencia := primario ('^' signo)?          (a la derecha: 2^3^2 = 2^9)
 *   primario := número | x | constante | función (paréntesis | potencia) | '(' suma ')' | '|' suma '|'
 */

class Fallo {
  error: ErrorExpresion;
  constructor(error: ErrorExpresion) { this.error = error; }
}

function construir(fichas: Ficha[], fin: number): Nodo {
  let i = 0;
  let barras = 0;
  const ver = () => fichas[i];
  const fallar = (codigo: CodigoError, pos?: number, que?: string): never => {
    throw new Fallo({ codigo, pos: pos ?? ver()?.pos ?? fin, que });
  };

  /** Si lo que viene puede empezar un factor pegado al anterior («2x», «3(…)», «2|x|» fuera de otras barras). */
  const empiezaFactor = (f: Ficha | undefined) =>
    !!f && (f.k === 'num' || f.k === 'x' || f.k === 'const' || f.k === 'fun' || f.k === '(' || (f.k === '|' && barras === 0));

  function suma(): Nodo {
    let a = producto();
    for (let f = ver(); f && f.k === 'op' && (f.v === '+' || f.v === '-'); f = ver()) {
      i++;
      a = { k: 'bin', op: f.v, a, b: producto() };
    }
    return a;
  }
  function producto(): Nodo {
    let a = signo();
    for (;;) {
      const f = ver();
      if (f && f.k === 'op' && (f.v === '*' || f.v === '/')) {
        i++;
        a = { k: 'bin', op: f.v, a, b: signo() };
      } else if (empiezaFactor(f)) {
        a = { k: 'bin', op: '*', a, b: potencia() };
      } else return a;
    }
  }
  function signo(): Nodo {
    const f = ver();
    if (f && f.k === 'op' && f.v === '-') { i++; return { k: 'neg', a: signo() }; }
    if (f && f.k === 'op' && f.v === '+') { i++; return signo(); }
    return potencia();
  }
  function potencia(): Nodo {
    const base = primario();
    const f = ver();
    if (f && f.k === 'op' && f.v === '^') {
      i++;
      return { k: 'bin', op: '^', a: base, b: signo() };
    }
    return base;
  }
  function primario(): Nodo {
    const f = ver();
    if (!f) return fallar('falta_numero', fin);
    if (f.k === 'num') { i++; return { k: 'num', v: f.v }; }
    if (f.k === 'const') { i++; return { k: 'num', v: f.v }; }
    if (f.k === 'x') { i++; return { k: 'x' }; }
    if (f.k === 'fun') {
      i++;
      const sig = ver();
      if (sig && sig.k === '(') {
        i++;
        const a = suma();
        const cierra = ver();
        if (!cierra || cierra.k !== ')') return fallar('falta_parentesis', sig.pos);
        i++;
        return { k: 'fun', nombre: f.nombre, a };
      }
      return { k: 'fun', nombre: f.nombre, a: potencia() };
    }
    if (f.k === '(') {
      i++;
      const a = suma();
      const cierra = ver();
      if (!cierra || cierra.k !== ')') return fallar('falta_parentesis', f.pos);
      i++;
      return a;
    }
    if (f.k === '|') {
      i++;
      barras++;
      const a = suma();
      barras--;
      const cierra = ver();
      if (!cierra || cierra.k !== '|') return fallar('falta_barra', f.pos);
      i++;
      return { k: 'fun', nombre: 'abs', a };
    }
    if (f.k === ')' && fichas[i - 1]?.k !== '(') return fallar('sobra_parentesis', f.pos);
    return fallar('falta_numero', f.pos);
  }

  const raiz = suma();
  const resto = ver();
  if (resto) {
    if (resto.k === ')') fallar('sobra_parentesis', resto.pos);
    fallar('sobra', resto.pos, resto.k === 'op' ? resto.v : undefined);
  }
  return raiz;
}

const FUNCIONES: Record<NombreFuncion, (a: number) => number> = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs,
  log: Math.log10, ln: Math.log, exp: Math.exp,
};

function compilar(n: Nodo): (x: number) => number {
  switch (n.k) {
    case 'num': { const v = n.v; return () => v; }
    case 'x': return x => x;
    case 'neg': { const a = compilar(n.a); return x => -a(x); }
    case 'fun': { const a = compilar(n.a); const g = FUNCIONES[n.nombre]; return x => g(a(x)); }
    case 'bin': {
      const a = compilar(n.a), b = compilar(n.b);
      switch (n.op) {
        case '+': return x => a(x) + b(x);
        case '-': return x => a(x) - b(x);
        case '*': return x => a(x) * b(x);
        case '/': return x => { const d = b(x); return d === 0 ? NaN : a(x) / d; };
        case '^': return x => potenciaReal(a(x), b(x));
      }
    }
  }
}

/**
 * Potencia que da también las raíces impares de un negativo: (−8)^(1/3) = −2, como en clase, no NaN como en
 * `Math.pow`. Solo si el exponente es, casi exacto, una fracción de denominador impar pequeño.
 */
function potenciaReal(b: number, e: number): number {
  if (b >= 0 || Number.isInteger(e)) return Math.pow(b, e);
  for (const d of [3, 5, 7, 9]) {
    const n = Math.round(e * d);
    if (Math.abs(n / d - e) < 1e-9) {
      const r = Math.pow(-b, n / d);
      return n % 2 === 0 ? r : -r;
    }
  }
  return NaN;
}

/** Analiza el texto y devuelve la función (que da NaN donde no existe) o el error. */
export function analizarExpresion(texto: string): Analisis {
  const s = limpiarExpresion(texto);
  if (!s) return { ok: false, error: { codigo: 'vacia', pos: 0 } };
  const fichas = trocear(s);
  if (!Array.isArray(fichas)) return { ok: false, error: fichas };
  try {
    const nodo = construir(fichas, s.length);
    return { ok: true, f: compilar(nodo) };
  } catch (e) {
    if (e instanceof Fallo) return { ok: false, error: e.error };
    throw e;
  }
}
