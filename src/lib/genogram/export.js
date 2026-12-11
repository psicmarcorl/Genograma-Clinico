import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { jsPDF } from 'jspdf';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import DiagramContent from '@/components/genogram/DiagramContent';
import { LegendSvgContent, altoLeyenda } from '@/components/genogram/LegendArt';
import { PALETA_BASE } from './constants';

const FUENTE = 'Figtree, Helvetica, Arial, sans-serif';

export function paletaDe(genograma) {
  return {
    contorno: genograma?.paleta_contorno || PALETA_BASE.contorno,
    relleno: genograma?.paleta_relleno || PALETA_BASE.relleno,
    sombreado: genograma?.paleta_sombreado || PALETA_BASE.sombreado,
  };
}

export function fechaLarga() {
  return format(new Date(), "d 'de' MMMM 'de' yyyy", { locale: es });
}

/** SVG completo (título, código, fecha, diagrama y leyenda opcional). */
export function buildSvgString({ genograma, persons, relationships, palette, pos, incluirLeyenda, fondo = true }) {
  const puntos = Object.values(pos || {});
  const xs = puntos.map((p) => p.x);
  const ys = puntos.map((p) => p.y);
  const minX = xs.length ? Math.min(...xs) : 0;
  const maxX = xs.length ? Math.max(...xs) : 0;
  const minY = ys.length ? Math.min(...ys) : 0;
  const maxY = ys.length ? Math.max(...ys) : 0;

  const anchoDiagrama = Math.max(maxX - minX + 170, 520);
  const altoDiagrama = Math.max(maxY - minY + 230, 340);
  const ancho = Math.max(anchoDiagrama, 1080);
  const encabezado = 78;
  const leyendaAlto = incluirLeyenda ? altoLeyenda() : 0;
  const alto = encabezado + altoDiagrama + leyendaAlto + 30;

  const subtitulo = `${genograma?.codigo_caso ? `Código: ${genograma.codigo_caso} · ` : ''}${fechaLarga()}`;
  const desplazamientoX = 24 - minX + (ancho - anchoDiagrama) / 2;

  const arbol = createElement(
    'svg',
    {
      xmlns: 'http://www.w3.org/2000/svg',
      width: ancho,
      height: alto,
      viewBox: `0 0 ${ancho} ${alto}`,
    },
    fondo ? createElement('rect', { key: 'fondo', width: ancho, height: alto, fill: '#FFFFFF' }) : null,
    createElement(
      'text',
      { key: 'titulo', x: 24, y: 40, fontSize: 24, fontWeight: 700, fontFamily: FUENTE, fill: '#1F2D2C' },
      genograma?.titulo || 'Genograma',
    ),
    createElement(
      'text',
      { key: 'sub', x: 24, y: 61, fontSize: 13, fontFamily: FUENTE, fill: '#55655F' },
      subtitulo,
    ),
    createElement(
      'g',
      { key: 'diagrama', transform: `translate(${desplazamientoX}, ${encabezado - minY})` },
      createElement(DiagramContent, {
        persons,
        relationships,
        palette,
        pos,
        interactive: false,
        libre: genograma?.modo === 'libre',
        markerId: 'export-arrow',
      }),
    ),
    incluirLeyenda
      ? createElement(
          'g',
          { key: 'leyenda', transform: `translate(24, ${encabezado + altoDiagrama + 10})` },
          createElement(LegendSvgContent, { palette, width: ancho - 48 }),
        )
      : null,
  );

  return renderToStaticMarkup(arbol);
}

function nombreArchivo(genograma, extension) {
  const base = (genograma?.titulo || 'genograma')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  return `${base || 'genograma'}.${extension}`;
}

function descargar(dataUrl, nombre) {
  const enlace = document.createElement('a');
  enlace.href = dataUrl;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  enlace.remove();
}

async function svgALienzo(svg, escala) {
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  const imagen = new Image();
  await new Promise((resolver, rechazar) => {
    imagen.onload = resolver;
    imagen.onerror = rechazar;
    imagen.src = url;
  });
  const ancho = imagen.width || 1200;
  const alto = imagen.height || 900;
  const lienzo = document.createElement('canvas');
  lienzo.width = Math.round(ancho * escala);
  lienzo.height = Math.round(alto * escala);
  const ctx = lienzo.getContext('2d');
  ctx.drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return lienzo;
}

export async function exportarPNG({ fondo = true, ...resto }) {
  const svg = buildSvgString({ ...resto, fondo });
  const lienzo = await svgALienzo(svg, 3);
  if (!fondo) {
    const ctx = lienzo.getContext('2d');
    const datos = ctx.getImageData(0, 0, lienzo.width, lienzo.height);
    for (let i = 3; i < datos.data.length; i += 4) {
      if (datos.data[i - 3] > 250 && datos.data[i - 2] > 250 && datos.data[i - 1] > 250) {
        datos.data[i] = 0;
      }
    }
    ctx.putImageData(datos, 0, 0);
  }
  descargar(lienzo.toDataURL('image/png'), nombreArchivo(resto.genograma, 'png'));
}

export async function exportarPDF({ fondo = true, ...resto }) {
  const svg = buildSvgString({ ...resto, fondo: true });
  const lienzo = await svgALienzo(svg, 2);
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' });
  const anchoPagina = 792;
  const altoPagina = 612;
  const margen = 24;
  const anchoUtil = anchoPagina - margen * 2;
  const altoUtil = altoPagina - margen * 2;
  const proporcion = lienzo.width / lienzo.height;
  let ancho = anchoUtil;
  let alto = anchoUtil / proporcion;
  if (alto > altoUtil) {
    alto = altoUtil;
    ancho = altoUtil * proporcion;
  }
  pdf.addImage(
    lienzo.toDataURL('image/png'),
    'PNG',
    margen + (anchoUtil - ancho) / 2,
    margen + (altoUtil - alto) / 2,
    ancho,
    alto,
  );
  pdf.save(nombreArchivo(resto.genograma, 'pdf'));
}