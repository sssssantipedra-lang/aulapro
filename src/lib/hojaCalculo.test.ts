import { describe, it, expect } from 'vitest';
import * as XLSX from 'xlsx';
import {
  anchosDe, celdaSheetJS, conFormatosPropios, conImpresion, conPanelFijo, entero, fecha, fechaHora, filaDeMedias, libroXlsx,
  nombreDeArchivo, nombreDeHoja, nota, nota1, notaEscrita, numero, porcentaje, serialDeFecha, texto, type Hoja,
} from './hojaCalculo';

// El módulo de verdad, como lo carga la app al exportar
const X = XLSX as unknown as Parameters<typeof libroXlsx>[0];

describe('celdas', () => {
  it('un texto vacío o ausente es una celda vacía', () => {
    expect(texto('')).toBeNull();
    expect(texto(null)).toBeNull();
    expect(texto('Hola')).toEqual({ t: 'texto', v: 'Hola' });
  });

  it('un número que no es finito no se escribe', () => {
    expect(numero(NaN)).toBeNull();
    expect(numero(Infinity)).toBeNull();
    expect(nota(null)).toBeNull();
  });

  it('una nota calculada se guarda sin redondear (la hoja redondea una sola vez); la oficial, a un decimal; la escrita, tal cual', () => {
    expect(nota(20 / 3)).toEqual({ t: 'numero', v: 20 / 3, f: 'nota' });
    expect(nota1(6.66)).toEqual({ t: 'numero', v: 6.7, f: 'nota1' });
    expect(notaEscrita(7.25)).toEqual({ t: 'numero', v: 7.25 });
  });

  it('un texto con «_x0041_» se ve tal cual, no como «A»', () => {
    expect(texto('a_x0041_b')).toEqual({ t: 'texto', v: 'a_x005F_x0041_b' });
  });

  it('un día con su hora', () => {
    expect(fechaHora(new Date(2026, 11, 1, 9, 5))).toEqual({ t: 'fecha', v: '2026-12-01 09:05' });
    expect(fechaHora('no')).toBeNull();
    expect(serialDeFecha('2026-12-01 12:00')).toBe(46357.5);
    expect(celdaSheetJS(fechaHora(new Date(2026, 11, 1, 9, 5)))).toMatchObject({ z: 'm/d/yy h:mm' });
  });

  it('un porcentaje de 0 a 100 se guarda como fracción', () => {
    expect(porcentaje(40)).toEqual({ t: 'numero', v: 0.4, f: 'porcentaje' });
    expect(porcentaje(100 / 3)).toEqual({ t: 'numero', v: 0.3333, f: 'porcentaje' });
  });

  it('una fecha imposible no se convierte en otra', () => {
    expect(fecha('2026-02-31')).toBeNull();
    expect(fecha('')).toBeNull();
    expect(fecha('2026-10-03T10:00:00Z')).toEqual({ t: 'fecha', v: '2026-10-03' });
  });

  it('el número de serie de una fecha es el de las hojas de cálculo', () => {
    expect(serialDeFecha('1900-03-01')).toBe(61);
    expect(serialDeFecha('2026-12-01')).toBe(46357);
  });

  it('un texto que empieza por = + - @ sigue siendo texto, nunca fórmula', () => {
    for (const s of ['=1+1', '+34 600', '-x', '@SUMA(A1)', '=HYPERLINK("http://x")']) {
      const c = celdaSheetJS(texto(s));
      expect(c).toEqual({ t: 's', v: s });
      expect(c).not.toHaveProperty('f');
    }
  });
});

describe('nombres', () => {
  it('un nombre de hoja válido en Excel: sin caracteres prohibidos y de 31 como mucho', () => {
    expect(nombreDeHoja('1.ª evaluación')).toBe('1.ª evaluación');
    expect(nombreDeHoja('Notas: 3/4 [ESO] *?')).toBe('Notas 3 4 ESO');
    expect(nombreDeHoja("'Resumen'")).toBe('Resumen');
    expect(nombreDeHoja('x'.repeat(40))).toHaveLength(31);
    expect(nombreDeHoja('   ')).toBe('Hoja');
    // Un apóstrofo rompería las referencias a la hoja: pasa a ser tipográfico
    expect(nombreDeHoja("Students' marks")).toBe('Students’ marks');
  });

  it('dos hojas no se llaman igual', () => {
    expect(nombreDeHoja('Resumen', ['resumen'])).toBe('Resumen (2)');
    expect(nombreDeHoja('a'.repeat(31), ['a'.repeat(31)])).toBe(`${'a'.repeat(27)} (2)`);
  });

  it('un nombre de archivo sin caracteres prohibidos y con .xlsx', () => {
    expect(nombreDeArchivo('notas 5º A: 1ª evaluación / Mates?')).toBe('notas 5º A 1ª evaluación Mates.xlsx');
    expect(nombreDeArchivo('1.º ESO A/B: Matemáticas?')).toBe('1.º ESO A B Matemáticas.xlsx');
    // Sin partir un emoji por la mitad
    expect(nombreDeArchivo(`${'a'.repeat(119)}😀😀`)).toBe(`${'a'.repeat(119)}😀.xlsx`);
    expect(nombreDeArchivo('acta.xlsx')).toBe('acta.xlsx');
    expect(nombreDeArchivo('...')).toBe('aulapro.xlsx');
  });
});

describe('anchos y paneles', () => {
  it('cada columna mide lo que su texto más largo, con un tope', () => {
    const hoja: Hoja = { nombre: 'x', filas: [[texto('Alumno'), texto('Examen del tema 1')], [texto('a'.repeat(80)), nota(5)]] };
    const [a, b] = anchosDe(hoja);
    // La de los nombres, con un tope más bajo para que en el móvil quede sitio a las notas
    expect(a).toBe(30);
    expect(b).toBe(19);
  });

  it('fuera de la tabla solo mide fechas y números: los textos largos se desbordan', () => {
    const hoja: Hoja = {
      nombre: 'x',
      filas: [[texto('Un título muy largo de la hoja de notas')], [null, fecha('2026-12-01')], [texto('Alumno 1'), texto('13:36')]],
      medir: { desde: 2, hasta: 2 },
    };
    expect(anchosDe(hoja)).toEqual([16, 12]);
  });

  it('fuera de la tabla, un texto con algo a su derecha sí cuenta: no se puede desbordar', () => {
    const hoja: Hoja = {
      nombre: 'x',
      filas: [[texto('Clase'), texto('1.º ESO A'), texto('Exportado el'), fecha('2026-12-01')], [texto('Alumno 1'), notaEscrita(5), notaEscrita(6)]],
      medir: { desde: 1, hasta: 1 },
    };
    expect(anchosDe(hoja)).toEqual([16, 11, 14, 12]);
  });

  it('el panel fijo se escribe dentro de la vista de la hoja', () => {
    const xml = '<sheetViews><sheetView workbookViewId="0"/></sheetViews>';
    expect(conPanelFijo(xml, { filas: 9, columnas: 1 }))
      .toBe('<sheetViews><sheetView workbookViewId="0"><pane xSplit="1" ySplit="9" topLeftCell="B10" activePane="bottomRight" state="frozen"/><selection pane="bottomRight" activeCell="B10" sqref="B10"/></sheetView></sheetViews>');
    expect(conPanelFijo(xml, { filas: 0, columnas: 0 })).toBe(xml);
  });
});

describe('filaDeMedias', () => {
  it('hace la media de cada columna con números, sin contar los vacíos', () => {
    const datos = [[texto('A'), nota(4), null], [texto('B'), nota(6), porcentaje(50)]];
    expect(filaDeMedias('Media', datos, 3, 1)).toEqual([texto('Media'), nota(5), { t: 'numero', v: 0.5, f: 'porcentaje' }]);
  });

  it('con los valores sin redondear, y las oficiales a un decimal, como el acta', () => {
    expect(filaDeMedias('M', [[null, nota(7.2467)], [null, nota(7.2467)], [null, nota(7.25)]], 2, 1)[1]).toEqual(nota((7.2467 * 2 + 7.25) / 3));
    expect(filaDeMedias('M', [[null, nota1(6.3)], [null, nota1(7)], [null, nota1(7)]], 2, 1)[1]).toEqual({ t: 'numero', v: 6.8, f: 'nota1' });
    // Solo en las columnas pedidas
    expect(filaDeMedias('M', [[null, entero(2), porcentaje(50)]], 3, 1, [2])).toEqual([texto('M'), null, { t: 'numero', v: 0.5, f: 'porcentaje' }]);
  });
});

describe('libroXlsx con SheetJS', () => {
  const hoja: Hoja = {
    nombre: 'Notas: 1.ª',
    filas: [
      [texto('Clase'), texto('5.º A')],
      [],
      [texto('Alumno'), texto('Examen'), texto('Fecha'), texto('Peso')],
      [texto('=CMD|calc'), nota(7.456), fecha('2026-10-03'), porcentaje(40)],
      [texto('Alumno 2'), nota(null), null, entero(3)],
    ],
    fijar: { filas: 3, columnas: 1 },
    filtro: { fila: 2, hasta: 4, columnas: 4 },
  };
  const bytes = libroXlsx(X, { hojas: [hoja, { nombre: 'Notas: 1.ª', filas: [[texto('otra')]] }] });

  it('se vuelve a leer con cada dato en su columna y su fila', () => {
    const wb = XLSX.read(bytes, { type: 'array' });
    expect(wb.SheetNames).toEqual(['Notas 1.ª', 'Notas 1.ª (2)']);
    const ws = wb.Sheets['Notas 1.ª'];
    expect(ws.A1.v).toBe('Clase');
    expect(ws.B1.v).toBe('5.º A');
    expect(ws.A4).toMatchObject({ t: 's', v: '=CMD|calc' });
    expect(ws.A4.f).toBeUndefined();
    expect(ws.B4).toMatchObject({ t: 'n', v: 7.456, w: '7.5' });
    expect(ws.C4).toMatchObject({ t: 'n', v: serialDeFecha('2026-10-03') });
    expect(ws.D4).toMatchObject({ t: 'n', v: 0.4 });
    expect(ws.B5).toBeUndefined();
    expect(ws['!autofilter']).toEqual({ ref: 'A3:D5' });
  });

  it('escribe los formatos, el panel fijo y ninguna fórmula', () => {
    const zip = XLSX.CFB.read(bytes, { type: 'array' });
    const leer = (p: string) => new TextDecoder().decode(new Uint8Array(XLSX.CFB.find(zip, p)!.content as ArrayLike<number>));
    const hoja1 = leer('/xl/worksheets/sheet1.xml');
    expect(hoja1).toContain('<pane xSplit="1" ySplit="3" topLeftCell="B4" activePane="bottomRight" state="frozen"/>');
    expect(hoja1).not.toContain('<f>');
    expect(leer('/xl/worksheets/sheet2.xml')).not.toContain('<pane');
    const estilos = leer('/xl/styles.xml');
    expect(estilos).toContain('formatCode="0.0%"');
    expect(estilos).toMatch(/numFmtId="14"/);
    // Los formatos propios desde el 164, como Excel, y sin el formato chino que SheetJS copia sin usar
    expect(estilos).not.toContain('numFmtId="56"');
    const propios = [...estilos.matchAll(/<numFmt numFmtId="(\d+)"/g)].map(m => +m[1]);
    expect(propios.length).toBeGreaterThan(0);
    expect(propios.every(id => id >= 164)).toBe(true);
    // Apaisado y con todas las columnas en el ancho de la hoja al imprimir, en el orden que pide el formato
    expect(hoja1).toContain('<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>');
    expect(hoja1).toMatch(/<autoFilter [^>]*\/>.*<pageMargins [^>]*\/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"\/>.*<ignoredErrors>/);
  });

  it('el filtro con referencia absoluta y oculto, como lo escribe Excel, y la cabecera repetida al imprimir', () => {
    const zip = XLSX.CFB.read(bytes, { type: 'array' });
    const libro = new TextDecoder().decode(new Uint8Array(XLSX.CFB.find(zip, '/xl/workbook.xml')!.content as ArrayLike<number>));
    expect(libro).toContain('<definedName name="_xlnm._FilterDatabase" localSheetId="0" hidden="1">\'Notas 1.ª\'!$A$3:$D$5</definedName>');
    expect(libro).toContain('<definedName name="_xlnm.Print_Titles" localSheetId="0">\'Notas 1.ª\'!$A:$A,\'Notas 1.ª\'!$1:$3</definedName>');
    expect(libro.match(/_FilterDatabase/g)).toHaveLength(1);
  });

  it('el XML de impresión y de formatos, por partes', () => {
    expect(conImpresion('<worksheet a="1"><sheetData/></worksheet>'))
      .toBe('<worksheet a="1"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><sheetData/><pageMargins left="0.4" right="0.4" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>');
    expect(conFormatosPropios('<numFmts count="2"><numFmt numFmtId="56" formatCode="x"/><numFmt numFmtId="60" formatCode="0.0"/></numFmts><xf numFmtId="60"/><xf numFmtId="14"/>'))
      .toBe('<numFmts count="1"><numFmt numFmtId="164" formatCode="0.0"/></numFmts><xf numFmtId="164"/><xf numFmtId="14"/>');
  });
});
